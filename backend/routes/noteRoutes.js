
import express from "express";
import mongoose from "mongoose";

import Note from "../models/Note.js";
import Project from "../models/Project.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Check whether logged-in user has access to project
const checkProjectAccess = async (projectId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return false;
  }

  const project = await Project.findOne({
    _id: projectId,
    $or: [
      { owner: userId },
      { members: userId }
    ]
  });

  return Boolean(project);
};

// CREATE NOTE
router.post("/:projectId", async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required"
      });
    }

    const hasAccess = await checkProjectAccess(
      projectId,
      req.userId
    );

    if (!hasAccess) {
      return res.status(403).json({
        message: "You do not have access to this project"
      });
    }

    const note = await Note.create({
      projectId,
      title,
      content
    });

    res.status(201).json(note);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// GET PROJECT NOTES
router.get("/:projectId", async (req, res) => {
  try {
    const { projectId } = req.params;

    const hasAccess = await checkProjectAccess(
      projectId,
      req.userId
    );

    if (!hasAccess) {
      return res.status(403).json({
        message: "You do not have access to this project"
      });
    }

    const notes = await Note.find({ projectId })
      .sort({ createdAt: -1 });

    res.json(notes);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// UPDATE NOTE
router.put("/:noteId", async (req, res) => {
  try {
    const { noteId } = req.params;
    const { title, content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({
        message: "Invalid note ID"
      });
    }

    const note = await Note.findById(noteId);

    if (!note) {
      return res.status(404).json({
        message: "Note not found"
      });
    }

    const hasAccess = await checkProjectAccess(
      note.projectId,
      req.userId
    );

    if (!hasAccess) {
      return res.status(403).json({
        message: "You do not have access to this project"
      });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    await note.save();

    res.json(note);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// DELETE NOTE
router.delete("/:noteId", async (req, res) => {
  try {
    const { noteId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({
        message: "Invalid note ID"
      });
    }

    const note = await Note.findById(noteId);

    if (!note) {
      return res.status(404).json({
        message: "Note not found"
      });
    }

    const hasAccess = await checkProjectAccess(
      note.projectId,
      req.userId
    );

    if (!hasAccess) {
      return res.status(403).json({
        message: "You do not have access to this project"
      });
    }

    await Note.findByIdAndDelete(noteId);

    res.json({
      message: "Note deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

export default router;
