const Session = require("../models/session");

/**
 * CREATE SESSION
 * Called once at session start
 */
async function createSession(sessionId, persona = "parent") {
  const existing = await Session.findById(sessionId);
  if (existing) return existing;

  const session = new Session({
    _id: sessionId,
    persona,
    transcript: [],
    status: "active",
  });

  return session.save();
}

/**
 * ADD MESSAGE (LIVE SIMULATION)
 * Appends parent / counsellor messages
 */
async function addMessage(sessionId, speaker, text) {
  if (!sessionId || !speaker || !text) return null;

  return Session.findByIdAndUpdate(
    sessionId,
    {
      $push: {
        transcript: { speaker, text },
      },
    },
    { new: true }
  );
}

/**
 * SAVE EVALUATION (END SESSION)
 * Prevents double evaluation overwrite
 */
async function saveEvaluation(sessionId, evaluation) {
  if (!sessionId || !evaluation) return null;

  return Session.findOneAndUpdate(
    {
      _id: sessionId,
      evaluation: { $exists: false },
    },
    {
      evaluation,
      status: "completed",
      completedAt: new Date(),
    },
    { new: true }
  );
}

/**
 * CHECK IF SESSION ALREADY EVALUATED
 */
async function hasEvaluation(sessionId) {
  const session = await Session.findById(sessionId).select("evaluation");
  return Boolean(session?.evaluation);
}

/**
 * GET SESSION
 */
async function getSession(sessionId) {
  if (!sessionId) return null;
  return Session.findById(sessionId);
}

module.exports = {
  createSession,
  addMessage,
  saveEvaluation,
  hasEvaluation,
  getSession,
};
