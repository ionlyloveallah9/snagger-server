const { Readable } = require("stream");
const { resolveTikTok, safeFilename } = require("../lib/tikwm");

function isValidTikTokUrl(url) {
  return typeof url === "string" && url.includes("tiktok.com");
}

/** POST /api/resolve — returns lightweight metadata for the preview card. */
async function resolveVideo(req, res, next) {
  try {
    const { url } = req.body;
    if (!isValidTikTokUrl(url)) {
      return res.status(400).json({ detail: "Please paste a valid TikTok video link" });
    }

    const data = await resolveTikTok(url);
    const videoUrl = data.hdplay || data.play;
    if (!videoUrl) {
      return res.status(404).json({ detail: "No downloadable video found for this link" });
    }

    res.json({
      title: data.title || "",
      author: (data.author && data.author.nickname) || "",
      cover: data.cover || data.origin_cover || null,
      duration: data.duration || null,
      hd_available: Boolean(data.hdplay),
      filename: `${safeFilename(data.title)}.mp4`,
    });
  } catch (err) {
    next(err);
  }
}

/** POST /api/download — resolves again, then streams the MP4 bytes straight through. */
async function downloadVideo(req, res, next) {
  try {
    const { url } = req.body;
    if (!isValidTikTokUrl(url)) {
      return res.status(400).json({ detail: "Please paste a valid TikTok video link" });
    }

    const data = await resolveTikTok(url);
    const videoUrl = data.hdplay || data.play;
    if (!videoUrl) {
      return res.status(404).json({ detail: "No downloadable video found for this link" });
    }

    const filename = `${safeFilename(data.title)}.mp4`;

    const videoResp = await fetch(videoUrl);
    if (!videoResp.ok || !videoResp.body) {
      return res.status(502).json({ detail: "Could not fetch the video from its source" });
    }

    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    // Pipe the upstream web ReadableStream straight into the Express response —
    // nothing is buffered in memory or written to disk on this server.
    Readable.fromWeb(videoResp.body).pipe(res);
  } catch (err) {
    next(err);
  }
}

module.exports = { resolveVideo, downloadVideo };
