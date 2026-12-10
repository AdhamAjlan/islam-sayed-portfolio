import "server-only";
import { promises as fs } from "fs";
import path from "path";
import seed from "@/content/site.json";

export type Content = typeof seed;

const FILE = path.join(process.cwd(), "content", "site.json");
const REPO_PATH = "content/site.json";

export async function readContent(): Promise<Content> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Content;
  } catch {
    return seed; // bundled copy (e.g. if the file isn't on the server's disk)
  }
}

export type SaveResult = { ok: true; mode: "file" | "github" } | { ok: false; error: string };

/**
 * Locally: writes content/site.json directly.
 * In production (read-only disk): commits the file to GitHub when GITHUB_TOKEN + GITHUB_REPO
 * are set, and the host (Vercel) redeploys with the new text.
 */
export async function saveContent(content: Content): Promise<SaveResult> {
  const json = JSON.stringify(content, null, 2) + "\n";
  const gh = github();
  if (gh) {
    const ok = await gh.put(REPO_PATH, Buffer.from(json, "utf8"), "Update site content from CMS");
    return ok === true ? { ok: true, mode: "github" } : { ok: false, error: ok };
  }
  try {
    await fs.writeFile(FILE, json, "utf8");
    return { ok: true, mode: "file" };
  } catch (e) {
    return { ok: false, error: `Could not write content/site.json (${(e as Error).message}). On a hosted site set GITHUB_TOKEN and GITHUB_REPO.` };
  }
}

/* ── uploads: images / PDFs go to public/assets/uploads ── */

export const UPLOAD_TYPES: Record<string, string> = {
  "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/avif": "avif", "application/pdf": "pdf",
};
export const MAX_UPLOAD = 4 * 1024 * 1024; // stays under the host's request-body limit

export type UploadResult = { ok: true; url: string; mode: "file" | "github" } | { ok: false; error: string };

/**
 * Locally: saves to public/assets/uploads and returns "/assets/uploads/<name>".
 * Hosted: commits the file to the repo and returns its raw.githubusercontent.com link,
 * which works immediately (no need to wait for the redeploy).
 */
export async function saveAsset(file: File): Promise<UploadResult> {
  const ext = UPLOAD_TYPES[file.type];
  if (!ext) return { ok: false, error: "Only PNG, JPG, WEBP, AVIF or PDF files" };
  if (file.size > MAX_UPLOAD) return { ok: false, error: "File is larger than 4 MB" };
  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
  const name = `${base}-${Date.now().toString(36)}.${ext}`;
  const repoPath = `public/assets/uploads/${name}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const gh = github();
  if (gh) {
    const ok = await gh.put(repoPath, bytes, `Upload ${name} from CMS`);
    return ok === true ? { ok: true, mode: "github", url: gh.rawUrl(repoPath) } : { ok: false, error: ok };
  }
  try {
    const dir = path.join(process.cwd(), "public", "assets", "uploads");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), bytes);
    return { ok: true, mode: "file", url: `/assets/uploads/${name}` };
  } catch (e) {
    return { ok: false, error: `Could not save the file (${(e as Error).message})` };
  }
}

/* ── GitHub contents API ── */

function github() {
  const token = process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPO;
  if (!token || !repo) return null;
  const branch = process.env.GITHUB_BRANCH || "main";
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "islam-portfolio-cms" };
  return {
    rawUrl: (p: string) => `https://raw.githubusercontent.com/${repo}/${branch}/${p}`,
    /** create or update a file; returns true or an error message */
    async put(p: string, bytes: Buffer, message: string): Promise<true | string> {
      const url = `https://api.github.com/repos/${repo}/contents/${p}`;
      const current = await fetch(`${url}?ref=${branch}`, { headers, cache: "no-store" });
      const sha = current.ok ? ((await current.json()) as { sha: string }).sha : undefined;
      const res = await fetch(url, { method: "PUT", headers, body: JSON.stringify({ message, content: bytes.toString("base64"), sha, branch }) });
      return res.ok ? true : `GitHub commit failed (${res.status})`;
    },
  };
}

/** Light shape check so a bad request can't wipe the file. */
export function isContent(v: unknown): v is Content {
  if (!v || typeof v !== "object") return false;
  return (Object.keys(seed) as (keyof Content)[]).every(k => k in (v as Record<string, unknown>));
}
