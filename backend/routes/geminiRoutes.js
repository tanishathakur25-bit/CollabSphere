
import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const router = express.Router();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Common AI generation function
const generateWithGemini = async (prompt) => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text || "No content generated.";
};

// Existing Gemini Assistant
router.post("/ask", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question?.trim()) {
      return res.status(400).json({
        message: "Question is required",
      });
    }

    const answer = await generateWithGemini(`
      You are CollabSphere's helpful AI assistant.
      Explain concepts clearly using beginner-friendly English.
      Use headings, examples and Markdown where useful.

      User Question: ${question}
    `);

    res.json({ answer });
  } catch (error) {
    console.error("Gemini error:", error.message);
    res.status(500).json({
      message: "Gemini AI request failed",
    });
  }
});


// Explain Content using Gemini
router.post("/explain", async (req, res) => {
  try {
    const { text, content, note, code, question, type } = req.body;

    const input = [text, content, note, code, question].find(
      (value) => typeof value === "string" && value.trim()
    );

    if (!input) {
      return res.status(400).json({
        message: "Content is required",
      });
    }

    const prompt = `
You are CollabSphere's AI explanation assistant.

Explain the following ${type || "content"} in simple,
beginner-friendly English.

If it is code:
- Explain its purpose.
- Explain the important parts.
- Describe how it works.
- Give a simple example if useful.

If it is a note or concept:
- Explain the main idea.
- Break it into understandable points.
- Give examples where useful.

Content:
${input}

Return the explanation in clear Markdown.
`;

    const explanation = await generateWithGemini(prompt);

    res.json({
      success: true,
      explanation,
      answer: explanation,
    });
  } catch (error) {
    console.error("Gemini Explain Error:", error.message);

    res.status(500).json({
      message: "Unable to explain content",
    });
  }
});

// Suggest Improvements for Notes or Code
router.post("/improve", async (req, res) => {
  try {
    const { content, note, text, type } = req.body;

    const input = [content, note, text].find(
      (value) => typeof value === "string" && value.trim()
    );

    if (!input) {
      return res.status(400).json({
        message: "Content is required",
      });
    }

    const prompt = `
You are CollabSphere's AI improvement assistant.

Review the following ${type || "note"} and suggest
clear, practical improvements in beginner-friendly English.

Include:
1. What is already good.
2. What can be improved.
3. Specific suggestions or corrections.
4. A better version if useful.

Content:
${input}

Return your suggestions in clear Markdown.
`;

    const suggestions = await generateWithGemini(prompt);

    res.json({
      success: true,
      suggestions,
    });
  } catch (error) {
    console.error("Gemini Improve Error:", error.message);

    res.status(500).json({
      message: "Unable to suggest improvements",
    });
  }
});

// Generate Project Documentation
router.post(["/generate-docs", "/docs"], async (req, res) => {
  try {
    const {
      projectName,
      description,
      techStack,
      features,
    } = req.body;

    if (!projectName?.trim()) {
      return res.status(400).json({
        message: "Project name is required",
      });
    }

    const prompt = `
You are a professional technical documentation writer.

Generate complete project documentation in Markdown.

Project Name: ${projectName}
Description: ${description || "Not provided"}
Technology Stack: ${techStack || "Not provided"}
Features: ${features || "Not provided"}

Include these sections:
1. Project Overview
2. Project Objectives
3. Technologies Used
4. Main Features
5. System Requirements
6. Installation and Setup
7. Project Structure (use a generic example if unavailable)
8. How to Run the Project
9. Future Improvements

Use clear, professional and beginner-friendly English.
Do not invent specific implementation details that were not provided.
Return only Markdown documentation.
`;

    const documentation = await generateWithGemini(prompt);

    res.json({
      success: true,
      documentation,
    });
  } catch (error) {
    console.error("Documentation error:", error.message);

    res.status(500).json({
      message: "Unable to generate documentation",
    });
  }
});

// Generate README
router.post(["/generate-readme", "/readme"], async (req, res) => {
  try {
    const {
      projectName,
      description,
      techStack,
      features,
    } = req.body;

    if (!projectName?.trim()) {
      return res.status(400).json({
        message: "Project name is required",
      });
    }

    const prompt = `
You are an expert GitHub README writer.

Create a professional README.md file in Markdown.

Project Name: ${projectName}
Description: ${description || "Not provided"}
Technology Stack: ${techStack || "Not provided"}
Features: ${features || "Not provided"}

Include:
1. Project Title
2. Description
3. Features
4. Tech Stack
5. Installation
6. Environment Variables (use placeholders, never invent API keys)
7. Running the Project
8. Project Structure (generic if unavailable)
9. Future Scope
10. Contributing

Keep it clean, professional and GitHub-ready.
Do not invent implementation details.
Return only Markdown content.
`;

    const readme = await generateWithGemini(prompt);

    res.json({
      success: true,
      readme,
    });
  } catch (error) {
    console.error("README error:", error.message);

    res.status(500).json({
      message: "Unable to generate README",
    });
  }
});

export default router;
