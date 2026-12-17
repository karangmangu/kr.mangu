import path from "node:path";
import {configReady, readRepoFile, writeRepoFile, rawUrl, send, verify} from "../../lib/github.js";

export const config = { api: { bodyParser: { sizeLimit: "4mb" } } };

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, {error:"Method tidak diizinkan."});
  if (!configReady()) return send(res, 500, {error:"Server belum dikonfigurasi."});
  if (!verify(req)) return send(res, 401, {error:"Sesi admin tidak valid."});
  try {
    const {fileName, dataUrl} = req.body || {};
    if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) return send(res, 400, {error:"Hanya file gambar yang didukung untuk upload langsung."});
    const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return send(res, 400, {error:"Format gambar harus JPG, PNG, WEBP, atau GIF."});
    const bytes = Buffer.from(match[2], "base64");
    if (bytes.length > 2.5 * 1024 * 1024) return send(res, 413, {error:"Ukuran gambar maksimal 2,5 MB."});
    const ext = {"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"}[match[1]];
    const safe = path.basename(String(fileName || "foto")).replace(/[^a-zA-Z0-9_-]/g, "-").slice(0,40) || "foto";
    const filePath = `public/uploads/${Date.now()}-${safe}.${ext}`;
    const content = bytes.toString("base64");
    // GitHub Contents API accepts base64 file content. Existing names are unique by timestamp.
    const url = `https://api.github.com/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/contents/${filePath}`;
    const response = await fetch(url, {
      method:"PUT",
      headers:{
        "Authorization":`Bearer ${process.env.GITHUB_TOKEN}`,
        "Accept":"application/vnd.github+json",
        "X-GitHub-Api-Version":"2022-11-28",
        "Content-Type":"application/json"
      },
      body:JSON.stringify({message:"Upload dokumentasi Kampung Karang Mangu",content,branch:process.env.GITHUB_BRANCH || "main"})
    });
    const result = await response.json().catch(()=>({}));
    if (!response.ok) throw new Error(result.message || `GitHub API error ${response.status}`);
    // Raw GitHub URL must include the real repository path, including "public/".
    // The previous code removed "public/", creating a URL that returned 404.
    const publicUrl = rawUrl(filePath);
    return send(res, 200, {ok:true,url:publicUrl,path:filePath});
  } catch (error) {
    return send(res, 502, {error:"Upload gagal.",detail:error.message});
  }
}
