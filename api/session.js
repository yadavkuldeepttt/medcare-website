import { isAuthed, setSession } from "./_lib/auth.js";

// GET: am I signed in?  DELETE: sign out.
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "DELETE") {
    setSession(res, "", 0);
    return res.status(200).json({ ok: true });
  }
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  res.status(200).json({ authed: isAuthed(req) });
}
