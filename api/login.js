import crypto from "node:crypto";
import {configReady, send, sign} from "../lib/github.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, {error:"Method tidak diizinkan."});
  if (!configReady()) return send(res, 500, {error:"Konfigurasi Vercel belum lengkap. Periksa Environment Variables."});
  const password = String(req.body?.password || "");
  const expected = process.env.ADMIN_PASSWORD;
  const a = Buffer.from(password), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return send(res, 401, {error:"Password admin salah."});
  const token = sign({role:"admin", exp:Date.now() + 8 * 60 * 60 * 1000});
  return send(res, 200, {token, expiresIn:28800});
}
