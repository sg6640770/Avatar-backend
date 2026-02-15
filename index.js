require("dotenv").config();
const express = require("express");
const cors = require("cors");

const connectDB = require("./db");
const audioRoutes = require("./routes/audio.routes");
const sessionRoutes = require("./routes/session.routes");
const livekitRoutes = require("./routes/livekit.routes");
const didRoutes = require("./routes/did.routes")

const app = express();
connectDB();

app.use(cors({
  origin: "*",
  methods: ["GET", "POST"],
  credentials: true
}));


app.use(express.json());

app.use("/api/audio", audioRoutes);
app.use("/api/session", sessionRoutes);
app.use("/api/livekit", livekitRoutes);
app.use("/api/did", didRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT,"0.0.0.0", () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
