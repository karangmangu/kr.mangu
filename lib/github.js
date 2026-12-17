import crypto from "node:crypto";

const owner = process.env.GITHUB_OWNER;
const repo = process.env.GITHUB_REPO;
const branch = process.env.GITHUB_BRANCH || "main";
const token = process.env.GITHUB_TOKEN;

export function configReady() {
  return Boolean(owner && repo && token && process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET);
}
export function send(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8").send(JSON.stringify(body));
}
export function sign(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", process.env.SESSION_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}
export function verify(req) {
  const header = req.headers.authorization || "";
  const tokenValue = header.startsWith("Bearer ") ? header.slice(7) : "";
  const [data, sig] = tokenValue.split(".");
  if (!data || !sig) return false;
  const expected = crypto.createHmac("sha256", process.env.SESSION_SECRET).update(data).digest();
  let actual;
  try { actual = Buffer.from(sig, "base64url"); } catch { return false; }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return false;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString());
    return payload.exp > Date.now() && payload.role === "admin";
  } catch { return false; }
}
async function gh(path, options={}) {
  const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    ...options,
    headers: {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || `GitHub API error ${response.status}`);
  return result;
}
export async function readRepoFile(path) {
  const result = await gh(path, {method:"GET"});
  return {sha:result.sha, content:Buffer.from(result.content, "base64").toString("utf8")};
}
export async function writeRepoFile(path, content, message, sha) {
  return gh(path, {method:"PUT", body:JSON.stringify({
    message, content:Buffer.from(content).toString("base64"), branch, ...(sha ? {sha} : {})
  })});
}
export function rawUrl(path) {
  return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path}`;
}
