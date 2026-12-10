# Islam Sayed — Portfolio

Personal portfolio of **Islam Sayed**, Founder & CEO of Viora Travel. Built with Next.js (App Router), GSAP and Lenis, with a small file-based CMS — no database.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Content (CMS)

Every text on the site lives in **`content/site.json`**.

- `GET /api/content` returns the content as JSON.
- `PUT /api/content` replaces it (admin session required).
- Go to **`/login`**, sign in, and you get the same site in edit mode: click any text to change it, use **Links** for emails, phone numbers, URLs and file paths, then **Save changes**.

Headings support `*word*` for the gold italic accent and a line break (`\n`).

### Where saves go

| Environment | What Save does |
|---|---|
| Local (`npm run dev`) | Writes `content/site.json` directly |
| Hosted (Vercel etc.) | Commits `content/site.json` to GitHub; the host redeploys with the new text |

### Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `ADMIN_USER` | `admin` | Login username |
| `ADMIN_PASS` | `admin` | Login password — **change it before going live** |
| `SESSION_SECRET` | dev value | Signs the login cookie — set a long random string in production |
| `GITHUB_TOKEN` | — | Fine-grained token with *Contents: read & write* on this repo (hosted saves) |
| `GITHUB_REPO` | — | `owner/repo`, e.g. `AdhamAjlan/islam-sayed-portfolio` |
| `GITHUB_BRANCH` | `main` | Branch to commit to |

## Images & files

In edit mode:

- **Hero photo** — press *Upload photo / Change photo* on the hero. The background is removed in the browser (no server or API key; the AI model downloads once, ~30 s), then choose **Use cut-out** (person steps out of the globe) or **Use original as card** (framed card). The style can be switched later in **Links → Hero photo style** (`person.photoMode`: `cutout` | `card`).
- **Logo** — click the Viora logo, or use **Links**.
- **CV** — **Links → CV (PDF) → Upload**.

Uploads (PNG, JPG, WEBP, AVIF, PDF, max 4 MB) go to `public/assets/uploads/`: written to disk locally, committed to GitHub when hosted (the site then uses the file's `raw.githubusercontent.com` link so it shows immediately).

Background removal uses [`@imgly/background-removal`](https://github.com/imgly/background-removal-js), licensed AGPL-3.0 — this repository's source stays public to comply.
