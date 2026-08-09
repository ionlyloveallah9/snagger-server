require("dotenv").config();
const express = require("express");
const cors = require("cors");

const downloadRoutes = require("./routes/downloadRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "tiktok-downloader-api" });
});

app.use("/api", downloadRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Only listen when run directly (node server.js). On Vercel, the exported
// `app` is used as the serverless function handler instead.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
