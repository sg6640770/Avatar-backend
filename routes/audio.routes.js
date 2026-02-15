const express = require("express");
const multer = require("multer");
const { v4: uuid } = require("uuid");

const {
  createSession,
  addMessage,
} = require("../services/session.service");
const { callSimulation } = require("../services/n8n.service");

const router = express.Router();

// Memory storage (required for binary forwarding)
const upload = multer({
  storage: multer.memoryStorage(),
});

router.post("/", upload.single("audio"), async (req, res) => {
  try {
    //  Validate audio
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        error: "No audio file received",
      });
    }

    console.log("🎙 Audio received:", req.file.size, "bytes");

    //  Session handling
    let { sessionId } = req.body;

    if (!sessionId) {
      sessionId = uuid();
      await createSession(sessionId);
    }

    // TEMP user transcript (until STT)
    let userText = "User spoke real audio";
    let audioUrl = null;

    // Default fallback AI text
    let aiText = "Thanks for sharing. Can you tell me more?";

    try {
      // PASS FULL FILE OBJECT (CRITICAL FIX)
      const aiResponse = await callSimulation(req.file, sessionId);

      const data = Array.isArray(aiResponse)
        ? aiResponse[0]
        : aiResponse;

      if (data?.humanText) humanText = data.humanText;
      if (data?.aiText) aiText = data.aiText;
      if (data?.audioUrl) audioUrl = data.audioUrl;

    } catch (n8nErr) {
      console.error(" n8n FAILED:", n8nErr.message);
      // fallback keeps system alive
    }

    await addMessage(sessionId, "user", humanText);
    await addMessage(sessionId, "ai", aiText);
    await addMessage(sessionId,"url",audioUrl);

     return res.json({
      sessionId,
      humanText,   // FRONTEND EXPECTS THIS
      aiText,
      audioUrl,
    });

  } catch (err) {
    console.error("AUDIO ROUTE CRASH:", err);
    return res.status(500).json({
      error: "Audio processing failed",
    });
  }
});

module.exports = router;
