import {configReady, readRepoFile, writeRepoFile, send, verify} from "../../lib/github.js";

export default async function handler(req, res) {
  if (req.method !== "PUT") return send(res, 405, {error:"Method tidak diizinkan."});
  if (!configReady()) return send(res, 500, {error:"Server belum dikonfigurasi."});
  if (!verify(req)) return send(res, 401, {error:"Sesi admin tidak valid. Silakan login kembali."});
  try {
    const data = req.body?.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) return send(res, 400, {error:"Format JSON tidak valid."});
    const serialized = JSON.stringify(data, null, 2);
    if (serialized.length > 900000) return send(res, 413, {error:"Data terlalu besar."});
    const current = await readRepoFile("data/site.json");
    await writeRepoFile("data/site.json", serialized, "Update konten website Kampung Karang Mangu", current.sha);
    return send(res, 200, {ok:true, message:"Data berhasil disimpan ke GitHub."});
  } catch (error) {
    return send(res, 502, {error:"Gagal menyimpan ke GitHub.", detail:error.message});
  }
}
