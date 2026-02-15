const express = require("express");
const { AccessToken } = require("livekit-server-sdk");

const router = express.Router();

// ✅ NOTE: async is REQUIRED here
router.get("/token", async (req, res) => {
  try {
    const roomName = "sales-room";
    const identity = `user-${Date.now()}`;

    const token = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      { identity }
    );

    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
    });

    // ✅ THIS IS ASYNC IN YOUR SDK VERSION
    const jwt = await token.toJwt();

    console.log("JWT TYPE:", typeof jwt);
    console.log("JWT VALUE:", jwt);

    return res.json({
      token: jwt,
      url: process.env.LIVEKIT_URL,
      room: roomName,
      identity,
    });
  } catch (err) {
    console.error("LIVEKIT TOKEN ERROR:", err);
    res.status(500).json({ error: "Failed to generate token" });
  }
});

module.exports = router;
