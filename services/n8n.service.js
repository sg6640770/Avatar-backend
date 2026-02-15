const axios = require("axios");
const FormData = require("form-data");

// =========================
// LIVE SIMULATION (UNCHANGED)
// =========================
async function callSimulation(file, sessionId) {
  if (!file || !file.buffer) {
    throw new Error("Invalid audio file: buffer missing");
  }

  const audioBuffer = Buffer.isBuffer(file.buffer)
    ? file.buffer
    : Buffer.from(file.buffer);

  const formData = new FormData();

  formData.append("audio", audioBuffer, {
    filename: "audio.webm",
    contentType: file.mimetype || "audio/webm",
    knownLength: audioBuffer.length,
  });

  formData.append("sessionId", sessionId);
  formData.append("persona", "parent");

  try {
    const res = await axios.post(
      process.env.N8N_SIMULATION_URL,
      formData,
      {
        headers: formData.getHeaders(),
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      }
    );

    console.log("Simulation response:", res.data);
    return res.data;
  } catch (err) {
    console.error(
      "n8n simulation failed:",
      err.response?.status,
      err.response?.data || err.message
    );
    throw err;
  }
}

// =========================
// SESSION EVALUATION (NEW)
// =========================
async function callEvaluation(sessionId) {
  if (!sessionId) {
    throw new Error("sessionId is required for evaluation");
  }

  try {
    const res = await axios.post(
      process.env.N8N_EVALUATION_URL,
      { sessionId },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 60000,
      }
    );

    console.log("Evaluation response:", res.data);
    return res.data;
  } catch (err) {
    console.error(
      "n8n evaluation failed:",
      err.response?.status,
      err.response?.data || err.message
    );
    throw err;
  }
}

module.exports = {
  callSimulation,
  callEvaluation,
};
