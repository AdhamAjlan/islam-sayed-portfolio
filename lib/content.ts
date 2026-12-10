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
  const token = process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPO;
  if (token && repo) return commitToGitHub(json, token, repo, process.env.GITHUB_BRANCH || "main");
  try {
    await fs.writeFile(FILE, json, "utf8");
    return { ok: true, mode: "file" };
  } catch (e) {
    return { ok: false, error: `Could not write content/site.json (${(e as Error).message}). On a hosted site set GITHUB_TOKEN and GITHUB_REPO.` };
  }
}

async function commitToGitHub(json: string, token: string, repo: string, branch: string): Promise<SaveResult> {
  const url = `https://api.github.com/repos/${repo}/contents/${REPO_PATH}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "islam-portfolio-cms" };
  const current = await fetch(`${url}?ref=${branch}`, { headers, cache: "no-store" });
  const sha = current.ok ? ((await current.json()) as { sha: string }).sha : undefined;
  const res = await fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({ message: "Update site content from CMS", content: Buffer.from(json, "utf8").toString("base64"), sha, branch }),
  });
  return res.ok ? { ok: true, mode: "github" } : { ok: false, error: `GitHub commit failed (${res.status})` };
}

/** Light shape check so a bad request can't wipe the file. */
export function isContent(v: unknown): v is Content {
  if (!v || typeof v !== "object") return false;
  return (Object.keys(seed) as (keyof Content)[]).every(k => k in (v as Record<string, unknown>));
}
