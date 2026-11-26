# Portfolio – Mohamed Salama

Live at **https://mhamedsalama123.github.io** (after step 1).
German version for the German CV: **https://mhamedsalama123.github.io/?lang=de**

## What happens automatically
| You do on GitHub | The portfolio does |
|---|---|
| Create a new public repo | Shows up on the site **immediately** (live from GitHub) with a trailer that plays in the browser |
| Wait up to 6 hours (or press *Run workflow*) | The GitHub Action records a real **MP4 trailer in English and German** and a poster image, then redeploys |
| Edit the repo's description or README | The trailer is re-recorded on the next run |
| Add the topic `portfolio-hide` | Repo disappears from the site; its auto video is deleted |

Trailer content comes from: the repo description (or the first README paragraph), the README's *Features* list
(or "…with X, Y and Z" in the description), the tech named in the description/README, and GitHub's language stats.
**Tip:** a good one-line description + a `## Features` bullet list in the README = a good trailer.
Bilingual description: write it as `English text || Deutscher Text`.

## Files
| File | What it is |
|---|---|
| `index.html`, `styles.css`, `app.js` | The website |
| `projects.js` | **Settings**: GitHub user, contact-form key, featured projects with hand-written EN/DE texts |
| `lib/trailer-data.js` | Turns a repo + README into trailer content |
| `lib/trailer.js` | The animation (also plays live in the browser) |
| `trailer.html` | Preview any trailer: `trailer.html?repo=teamflow&lang=de` |
| `scripts/build.mjs` | Run by the Action: fetches repos, records MP4s with headless Chrome + ffmpeg |
| `.github/workflows/update.yml` | Runs every 6 h, on every push, and on demand; deploys the site |
| `data/repos.json`, `videos/` | Generated (don't edit by hand) – except your own videos, see below |

## 1. Put it online (one time)
1. Upload everything in this folder (including the hidden `.github` folder) to the repo `MhamedSalama123.github.io`.
2. Repo → **Settings → Pages → Source: GitHub Actions**.
3. Repo → **Actions** → "Update projects, trailers & deploy" → **Run workflow**. The first run takes ~5 minutes.
4. The site is live at https://mhamedsalama123.github.io

## 2. Contact form → your Gmail
Uses **Web3Forms** (key already set in `projects.js` → `web3formsKey`). Messages arrive in your Gmail in about a second;
the subject is what the visitor typed, and *Reply* goes straight to them. Manage the form at https://app.web3forms.com.
If you ever remove the key, the form falls back to FormSubmit (sending to `contactEmail`).

## 3. Your own (hand-made) videos
Put them in `videos/` named `<repo-name>-en.mp4` and `<repo-name>-de.mp4` (+ optional `.jpg` poster with the same name).
Hand-made videos are **never overwritten**. SEP and KarriereScout already use yours.
To switch a project back to auto-generated: delete its files from `videos/`.

## 4. CV download button
Put `assets/CV_Mohamed_Salama_EN.pdf` and `assets/Lebenslauf_Mohamed_Salama_DE.pdf` here; the button appears by itself.
