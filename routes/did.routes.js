const express = require("express");
const fetch = require("node-fetch");

const router = express.Router();

const DID_API_KEY = process.env.DID_API_KEY;
const DID_AUTH = Buffer.from(`${DID_API_KEY}:`).toString("base64");

/**
 * SIMPLE LANGUAGE DETECTOR
 */
function detectLanguage(text) {
  // Hindi unicode range
  const hindiRegex = /[\u0900-\u097F]/;

  if (hindiRegex.test(text)) return "hi";
  return "en";
}

/**
 * CREATE TALK
 */
router.post("/talk", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Text is required" });
    }

    const lang = detectLanguage(text);

    // Microsoft voices
    const voice =
      lang === "hi"
        ? "hi-IN-SwaraNeural" // Hindi
        : "en-IN-NeerjaNeural"; // English

    const response = await fetch("https://api.d-id.com/talks", {
      method: "POST",
      headers: {
        Authorization: `Basic ${DID_AUTH}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source_url:
          "https://res.cloudinary.com/dug7kcspe/image/upload/v1769913953/OIP_ra3b0u.jpg",
        script: {
          type: "text",
          input: text,
          provider: {
            type: "microsoft",
            voice_id: voice,
          },
        },
        config: { stitch: true },
      }),
    });

    const data = await response.json();

    if (!data.id) {
      console.error("D-ID response:", data);
      return res.status(400).json({ error: "D-ID did not return id" });
    }

    res.json({
      id: data.id,
      language: lang,
      voice,
    });
  } catch (err) {
    console.error("D-ID error:", err);
    res.status(500).json({ error: "Avatar generation failed" });
  }
});

/**
 * POLL STATUS
 */
router.get("/talk/:id", async (req, res) => {
  try {
    const response = await fetch(
      `https://api.d-id.com/talks/${req.params.id}`,
      {
        headers: {
          Authorization: `Basic ${DID_AUTH}`,
        },
      }
    );

    const data = await response.json();
    res.json(data);
  } catch {
    res.status(500).json({ error: "Status fetch failed" });
  }
});

/**
 * VIDEO PROXY
 */
router.get("/video", async (req, res) => {
  try {
    const response = await fetch(req.query.url);
    const buffer = await response.arrayBuffer();

    res.setHeader("Content-Type", "video/mp4");
    res.send(Buffer.from(buffer));
  } catch {
    res.status(500).send("Video fetch failed");
  }
});

module.exports = router;
