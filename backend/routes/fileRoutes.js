
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

import File from "../models/File.js";
import Project from "../models/Project.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadFolder = path.resolve(__dirname, "../uploads");

if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder);
  },

  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${path.basename(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.use(authMiddleware);

// CHECK PROJECT ACCESS
const checkProjectAccess = async (projectId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return false;
  }

  const project = await Project.findOne({
    _id: projectId,
    $or: [
      { owner: userId },
      { members: userId },
    ],
  });

  return Boolean(project);
};

// UPLOAD
router.post("/:projectId", async (req, res, next) => {
  try {
    const hasAccess = await checkProjectAccess(
      req.params.projectId,
      req.userId
    );

    if (!hasAccess) {
      return res.status(403).json({
        message: "You do not have access to this project",
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a file",
      });
    }

    const savedFile = await File.create({
      projectId: req.params.projectId,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });

    res.status(201).json({
      message: "File uploaded successfully",
      file: savedFile,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET FILES
router.get("/:projectId", async (req, res) => {
  try {
    const hasAccess = await checkProjectAccess(
      req.params.projectId,
      req.userId
    );

    if (!hasAccess) {
      return res.status(403).json({
        message: "You do not have access to this project",
      });
    }

    const files = await File.find({
      projectId: req.params.projectId,
    }).sort({ createdAt: -1 });

    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DOWNLOAD
router.get("/:projectId/download/:fileId", async (req, res) => {
  try {
    const hasAccess = await checkProjectAccess(
      req.params.projectId,
      req.userId
    );

    if (!hasAccess) {
      return res.status(403).json({
        message: "You do not have access to this project",
      });
    }

    const file = await File.findOne({
      _id: req.params.fileId,
      projectId: req.params.projectId,
    });

    if (!file) {
      return res.status(404).json({
        message: "File not found",
      });
    }

    const filePath = path.resolve(uploadFolder, file.fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: "File is missing from storage",
      });
    }

    return res.download(filePath, file.originalName);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE
router.delete("/:projectId/:fileId", async (req, res) => {
  try {
    const hasAccess = await checkProjectAccess(
      req.params.projectId,
      req.userId
    );

    if (!hasAccess) {
      return res.status(403).json({
        message: "You do not have access to this project",
      });
    }

    const file = await File.findOne({
      _id: req.params.fileId,
      projectId: req.params.projectId,
    });

    if (!file) {
      return res.status(404).json({
        message: "File not found",
      });
    }

    const filePath = path.resolve(uploadFolder, file.fileName);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await File.deleteOne({ _id: file._id });

    res.json({
      message: "File deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
