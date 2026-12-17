
import {
  configReady,
  readRepoFile,
  send
} from "../lib/github.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return send(res, 405, {
      error: "Method tidak diizinkan."
    });
  }

  if (!configReady()) {
    return send(res, 500, {
      error: "Server belum dikonfigurasi."
    });
  }

  try {
    const { content } = await readRepoFile("data/site.json");

    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate"
    );

    return send(res, 200, JSON.parse(content));

  } catch (error) {
    return send(res, 502, {
      error: "Gagal membaca data GitHub.",
      detail: error.message
    });
  }
}
