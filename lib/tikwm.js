const TIKWM_ENDPOINT = "https://api.tikwmapi.com/";

/**
 * Calls the TikWM API for a given TikTok video URL and returns its `data` object
 * (title, author, cover, play/hdplay URLs, etc). Throws an Error with a `.status`
 * property on failure so the route handlers can forward a sensible HTTP code.
 */
async function resolveTikTok(videoUrl) {
  const apiKey = process.env.TIKWM_API_KEY;
  if (!apiKey) {
    const err = new Error("Server is missing TIKWM_API_KEY (check environment variables)");
    err.status = 500;
    throw err;
  }

  const params = new URLSearchParams({ url: videoUrl, hd: "1" });
  const resp = await fetch(`${TIKWM_ENDPOINT}?${params.toString()}`, {
    headers: { "x-tikwmapi-key": apiKey },
  });

  if (!resp.ok) {
    const err = new Error("TikWM API returned an error");
    err.status = resp.status;
    throw err;
  }

  const payload = await resp.json();
  if (payload.code !== 0) {
    const err = new Error(payload.msg || "TikWM could not process this link");
    err.status = 400;
    throw err;
  }

  return payload.data || {};
}

/** Turns a video title into a safe filename, e.g. "My Cool Vid! 😄" -> "My_Cool_Vid" */
function safeFilename(title, fallback = "tiktok_video") {
  let name = (title || "").trim() || fallback;
  name = name.replace(/[^\w\s-]/g, "");
  name = name.replace(/\s+/g, "_").replace(/^_+|_+$/g, "");
  return (name || fallback).slice(0, 80);
}

module.exports = { resolveTikTok, safeFilename };
