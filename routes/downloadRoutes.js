const express = require("express");
const { resolveVideo, downloadVideo } = require("../controllers/downloadController");

const router = express.Router();

router.post("/resolve", resolveVideo);
router.post("/download", downloadVideo);

module.exports = router;
