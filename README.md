# Snagger — server

Express backend that hides the TikWM API key and streams TikTok videos through
to the client. No database, so `models/` isn't included.

## Layout
- `lib/tikwm.js` — the only file that talks to TikWM / touches the API key
- `controllers/downloadController.js` — `/api/resolve` and `/api/download` handlers
- `routes/downloadRoutes.js` — route wiring
- `middleware/errorHandler.js` — centralized error → JSON response
- `server.js` — Express app; `app.listen` locally, exported as a handler on Vercel

## Local dev
```bash
npm install
npm run dev
```
Runs on `http://localhost:5000`. Requires `TIKWM_API_KEY` in `.env` (already filled in).

## Deploying to Vercel
1. Push this `server/` folder as its own GitHub repo (or point Vercel at this
   subfolder if you keep client+server in one repo).
2. Import it in Vercel — the included `vercel.json` routes everything to `server.js`.
3. In the Vercel project's **Environment Variables**, add `TIKWM_API_KEY`
   (don't rely on `.env` — it's git-ignored and won't be deployed).
4. Deploy. Note the resulting URL (e.g. `https://your-backend.vercel.app`) —
   the client needs it in its own `VITE_API_URL` env var.
5. **Test a real download immediately after deploying**, not just `/api/resolve`.
   If the file comes back truncated/corrupted or the request times out, that's
   Vercel's function payload/streaming limits biting — see the note in the
   root-level conversation this was built from, or fall back to hosting this
   folder on Render instead (same code, no changes needed).
