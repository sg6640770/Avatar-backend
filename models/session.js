const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  speaker: {
    type: String,
    enum: ["user", "ai"],
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const SessionSchema = new mongoose.Schema(
  {
    _id: {
      type: String, // UUID
    },
    persona: {
      type: String,
      default: "parent",
    },
    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active",
    },
    transcript: [MessageSchema],
    evaluation: {
      type: Object,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Session", SessionSchema);
