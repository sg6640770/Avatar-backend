const express = require("express");
const {
  getSession,
  saveEvaluation,
  hasEvaluation,
} = require("../services/session.service");
const { callEvaluation } = require("../services/n8n.service");

const router = express.Router();

/**
 * END SESSION → TRIGGER EVALUATION
 * (Only change added to existing flow)
 */
router.post("/end", async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: "sessionId required" });
    }

    const session = await getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    // ✅ If already evaluated, return saved result (idempotent)
    if (await hasEvaluation(sessionId)) {
      return res.json(session.evaluation);
    }

    // 🔥 ONLY send sessionId to n8n
    const evaluation = await callEvaluation(sessionId);

    await saveEvaluation(sessionId, evaluation);

    res.json(evaluation);
  } catch (err) {
    console.error("Evaluation error:", err);
    res.status(500).json({ error: "Evaluation failed" });
  }
});

/**
 * GET SESSION (UNCHANGED)
 */
router.get("/:id", async (req, res) => {
  const session = await getSession(req.params.id);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }
  res.json(session);
});

module.exports = router;
