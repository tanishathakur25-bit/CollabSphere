import express from "express";
import nodemailer from "nodemailer";
import Project from "../models/Project.js";
import User from "../models/User.js";
import Invitation from "../models/Invitation.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// CREATE PROJECT
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ message: "Project name is required" });
    }

    const project = await Project.create({
      name: name.trim(),
      description: description || "",
      owner: req.userId,
      members: [req.userId],
    });

    return res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET MY PROJECTS
router.get("/", async (req, res) => {
  try {
    await Project.updateMany(
      { owner: null },
      {
        $set: { owner: req.userId },
        $addToSet: { members: req.userId },
      }
    );

    const projects = await Project.find({
      $or: [{ owner: req.userId }, { members: req.userId }],
    }).populate("owner", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    return res.json(projects);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET MY PENDING INVITATIONS
router.get("/invitations", async (req, res) => {
  try {
    const invitations = await Invitation.find({
      invitedUser: req.userId,
      status: "pending",
    })
      .populate("project", "name description")
      .populate("invitedBy", "name email")
      .sort({ createdAt: -1 });

    return res.json(invitations);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ACCEPT INVITATION
router.post("/invitations/:invitationId/accept", async (req, res) => {
  try {
    const invitation = await Invitation.findOne({
      _id: req.params.invitationId,
      invitedUser: req.userId,
      status: "pending",
    });

    if (!invitation) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    const project = await Project.findById(invitation.project);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    await Project.updateOne(
      { _id: project._id },
      { $addToSet: { members: req.userId } }
    );

    invitation.status = "accepted";
    await invitation.save();

    return res.json({ message: "Invitation accepted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// REJECT INVITATION
router.post("/invitations/:invitationId/reject", async (req, res) => {
  try {
    const invitation = await Invitation.findOneAndUpdate(
      {
        _id: req.params.invitationId,
        invitedUser: req.userId,
        status: "pending",
      },
      { status: "rejected" },
      { new: true }
    );

    if (!invitation) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    return res.json({ message: "Invitation rejected" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// INVITE REGISTERED USER BY EMAIL (OWNER ONLY)
router.post("/:id/invitations", async (req, res) => {
  let invitation;

  try {
    const { email } = req.body;

    if (!email?.trim()) {
      return res.status(400).json({ message: "Email is required" });
    }

    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or you are not the owner",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const invitedUser = await User.findOne({ email: normalizedEmail });

    if (!invitedUser) {
      return res.status(404).json({
        message: "This email is not registered in CollabSphere",
      });
    }

    if (invitedUser._id.toString() === req.userId.toString()) {
      return res.status(400).json({
        message: "You cannot invite yourself",
      });
    }

    if (project.members.some(
      (member) => member.toString() === invitedUser._id.toString()
    )) {
      return res.status(400).json({
        message: "This user is already a project member",
      });
    }

    const existingInvitation = await Invitation.findOne({
      project: project._id,
      invitedUser: invitedUser._id,
      status: "pending",
    });

    if (existingInvitation) {
      return res.status(409).json({
        message: "An invitation is already pending for this user",
      });
    }

    const {
      SMTP_HOST,
      SMTP_PORT,
      SMTP_USER,
      SMTP_PASS,
      EMAIL_FROM,
      CLIENT_URL,
    } = process.env;

    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !EMAIL_FROM) {
      return res.status(503).json({
        message: "Email service is not configured yet",
      });
    }

    invitation = await Invitation.create({
      project: project._id,
      invitedBy: req.userId,
      invitedUser: invitedUser._id,
      email: normalizedEmail,
    });

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: Number(SMTP_PORT || 587) === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    const inviteLink = `${CLIENT_URL || "http://localhost:5173"}/invitations`;

    await transporter.sendMail({
      from: EMAIL_FROM,
      to: normalizedEmail,
      subject: `Invitation to join ${project.name} on CollabSphere`,
      text: `You have been invited to join the project "${project.name}" on CollabSphere. Log in to your registered account and open the Invitations section: ${inviteLink}`,
      html: `
        <h2>CollabSphere Project Invitation</h2>
        <p>You have been invited to join <strong>${project.name}</strong>.</p>
        <p>Log in using this email address to view and accept your invitation.</p>
        <a href="${inviteLink}">Open CollabSphere</a>
      `,
    });

    return res.status(201).json({
      message: "Invitation email sent successfully",
    });
  } catch (error) {
    if (invitation) {
      await Invitation.findByIdAndDelete(invitation._id);
    }

    return res.status(500).json({
      message: "Unable to send invitation email",
    });
  }
});

// GET PROJECT DETAILS
router.get("/:id", async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      $or: [{ owner: req.userId }, { members: req.userId }],
    })
      .populate("owner", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    return res.json(project);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE PROJECT (OWNER ONLY)
router.delete("/:id", async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or you are not the owner",
      });
    }

    await Project.findByIdAndDelete(req.params.id);

    return res.json({ message: "Project deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;
