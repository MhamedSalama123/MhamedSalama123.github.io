// Fetches your GitHub repos, builds data/repos.json and records an MP4 trailer (EN + DE) per project.
// Runs in the GitHub Action (.github/workflows/update.yml). Locally:  node scripts/build.mjs --no-video
//
// Videos you made yourself: put them in videos/<repo-name>-en.mp4 / -de.mp4. They are never overwritten.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import vm from "node:vm";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const TrailerData = require(path.join(ROOT, "lib/trailer-data.js"));
const NO_VIDEO = process.argv.includes("--no-video");
const FPS = 25;
const LANGS = ["en", "de"];

// ---- settings from projects.js ----
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "projects.js"), "utf8"), sandbox);
const CFG = sandbox.window.PORTFOLIO;
const USER = CFG.githubUser;
const exclude = (CFG.exclude || []).map((s) => s.toLowerCase());

// ---- GitHub API ----
const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-builder" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
async function gh(url, raw) {
  const r = await fetch(url, { headers: raw ? { ...headers, Accept: "application/vnd.github.raw" } : headers });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${url} → ${r.status} ${await r.text()}`);
  return raw ? r.text() : r.json();
}

const list = await gh(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed&type=owner`);
const repos = [];
for (const r of list) {
  if (r.fork || r.private || r.size === 0) continue;
  if (exclude.includes(r.name.toLowerCase()) || (r.topics || []).includes("portfolio-hide")) continue;
  const homepage = /^https?:\/\/[^/]+\.github\.io\/?$/i.test(r.homepage || "") ? "" : r.homepage;   // link to the portfolio itself isn't a demo
  const repo = { name: r.name, url: r.html_url, homepage, desc: r.description, lang: r.language,
    topics: r.topics || [], stars: r.stargazers_count, pushed: r.pushed_at, created: r.created_at };
  const [readme, languages] = await Promise.all([
    gh(`https://api.github.com/repos/${USER}/${r.name}/readme`, true).catch(() => null),
    gh(`https://api.github.com/repos/${USER}/${r.name}/languages`).catch(() => null),
  ]);
  repo.trailer = TrailerData.build(repo, readme, languages, (CFG.details || {})[r.name]);
  if (!repo.desc && repo.trailer.summary) repo.desc = typeof repo.trailer.summary === "string" ? repo.trailer.summary : repo.trailer.summary.en;
  repos.push(repo);
  console.log(`• ${r.name}: ${repo.trailer.features.length || (repo.trailer.features.en || []).length} features, stack [${repo.trailer.stack.join(", ")}]`);
}

// ---- decide which videos to (re)make ----
const VID = path.join(ROOT, "videos");
fs.mkdirSync(VID, { recursive: true });
const manifestPath = path.join(VID, "manifest.json");
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};
const jobs = [];
for (const repo of repos) {
  repo.video = {};
  const { stars, updated, ...stable } = repo.trailer;   // don't re-render just because stars/dates moved
  const hash = crypto.createHash("sha1").update(JSON.stringify(stable)).digest("hex").slice(0, 12);
  for (const lang of LANGS) {
    const file = `${repo.name}-${lang}.mp4`, full = path.join(VID, file), key = file;
    const exists = fs.existsSync(full), auto = manifest[key]?.auto;
    if (exists && !auto) { repo.video[lang] = `videos/${file}`; continue; }            // hand-made: keep
    if (exists && manifest[key].hash === hash) { repo.video[lang] = `videos/${file}`; continue; }
    const hasContent = repo.trailer.summary || (repo.trailer.features || []).length;
    if (!hasContent) { console.log(`  skip video ${file}: repo has no description or README yet`); if (exists) repo.video[lang] = `videos/${file}`; continue; }
    if (NO_VIDEO) { if (exists) repo.video[lang] = `videos/${file}`; continue; }
    jobs.push({ repo, lang, file, full, key, hash });
  }
}
// remove auto videos of repos that disappeared / were hidden
for (const key of Object.keys(manifest)) {
  if (manifest[key].auto && !repos.some((r) => key.startsWith(r.name + "-"))) {
    fs.rmSync(path.join(VID, key), { force: true }); fs.rmSync(path.join(VID, key.replace(/\.mp4$/, ".jpg")), { force: true });
    delete manifest[key]; console.log(`  removed ${key}`);
  }
}

// ---- write data first (the trailer page reads it) ----
fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });
const writeData = () => fs.writeFileSync(path.join(ROOT, "data/repos.json"),
  JSON.stringify({ generated: new Date().toISOString(), user: USER, repos }, null, 2));
writeData();
console.log(`data/repos.json: ${repos.length} repos · ${jobs.length} video(s) to record`);

// ---- record ----
if (jobs.length) {
  const pwDir = process.env.PW_DIR;
  const { chromium } = pwDir ? createRequire(path.join(pwDir, "x.js"))("playwright") : require("playwright");
  const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png" };
  const server = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });

  for (const job of jobs) {
    const t0 = Date.now();
    await page.goto(`${base}/trailer.html?repo=${encodeURIComponent(job.repo.name)}&lang=${job.lang}&record=1`);
    await page.waitForFunction(() => window.__trailerReady || window.__trailerError, null, { timeout: 30000 });
    const err = await page.evaluate(() => window.__trailerError);
    if (err) { console.log(`  ✗ ${job.file}: ${err}`); continue; }
    const duration = await page.evaluate(() => window.__trailer.duration);
    const tmp = job.full + ".tmp.mp4";
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
      "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", tmp], { stdio: ["pipe", "inherit", "inherit"] });
    const done = new Promise((ok, bad) => ff.on("close", (c) => (c === 0 ? ok() : bad(new Error("ffmpeg exit " + c)))));
    const frames = Math.round(duration * FPS);
    for (let i = 0; i <= frames; i++) {
      await page.evaluate((t) => window.__trailer.seek(t), i / FPS);
      const buf = await page.screenshot({ type: "jpeg", quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise((ok) => ff.stdin.once("drain", ok));
    }
    ff.stdin.end();
    await done;
    fs.renameSync(tmp, job.full);
    await page.evaluate(() => window.__trailer.seek(3.8));                    // poster = title frame
    fs.writeFileSync(job.full.replace(/\.mp4$/, ".jpg"), await page.screenshot({ type: "jpeg", quality: 85 }));
    manifest[job.key] = { auto: true, hash: job.hash };
    job.repo.video[job.lang] = `videos/${job.file}`;
    console.log(`  ✓ ${job.file} (${duration.toFixed(1)} s, ${((Date.now() - t0) / 1000).toFixed(0)} s to render)`);
  }
  await browser.close();
  server.close();
}
// poster images (videos/<repo>-<lang>.jpg) shown before the video plays
for (const repo of repos) {
  repo.poster = {};
  for (const lang of Object.keys(repo.video)) {
    const jpg = `videos/${repo.name}-${lang}.jpg`;
    if (fs.existsSync(path.join(ROOT, jpg))) repo.poster[lang] = jpg;
  }
}
writeData();
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
