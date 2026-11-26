(function () {
  "use strict";
  var CFG = window.PORTFOLIO || {};
  var USER = CFG.githubUser;
  var DETAILS = CFG.details || {};
  var root = document.documentElement;
  var lang = "en";
  var repos = null;          // repos from GitHub, or null if not loaded / failed
  var db = {};               // data/repos.json made by the GitHub Action: trailer content + video paths
  var thumbs = [];           // live trailer thumbnails currently on the page
  var CACHE_KEY = "gh-cache-v2", CACHE_MIN = 30;

  var T = {
    en: { trailer: "Watch trailer", code: "Source code", live: "Live demo", updated: "Updated", nodesc: "No description yet.",
          isNew: "new", sending: "Sending…", stillSending: "Still sending… this can take up to 15 seconds. Please keep this page open.", sent: "Thanks! Your message was sent. I'll get back to you soon.",
          failed: "Sending failed. Please email me directly at ", invalid: "Please fill in your name, a valid email, a subject and a message.",
          copied: "Copied", copy: "Copy", mailOpened: "Your email app should open now with the message filled in." },
    de: { trailer: "Trailer ansehen", code: "Quellcode", live: "Live-Demo", updated: "Aktualisiert", nodesc: "Noch keine Beschreibung.",
          isNew: "neu", sending: "Wird gesendet…", stillSending: "Wird noch gesendet… das kann bis zu 15 Sekunden dauern. Bitte lassen Sie die Seite geöffnet.", sent: "Danke! Ihre Nachricht wurde gesendet. Ich melde mich bald.",
          failed: "Senden fehlgeschlagen. Bitte schreiben Sie mir direkt an ", invalid: "Bitte Name, gültige E-Mail, Betreff und Nachricht ausfüllen.",
          copied: "Kopiert", copy: "Kopieren", mailOpened: "Ihr E-Mail-Programm sollte sich jetzt mit der Nachricht öffnen." }
  };
  var LANG_COLORS = { Java: "#b07219", Python: "#3572A5", TypeScript: "#3178c6", JavaScript: "#f1e05a",
    HTML: "#e34c26", CSS: "#563d7c", Kotlin: "#A97BFF", "C#": "#178600", "C++": "#f34b7d", C: "#555555",
    Go: "#00ADD8", PHP: "#4F5D95", Shell: "#89e051", Dart: "#00B4AB", "Jupyter Notebook": "#DA5B0B", Vue: "#41b883" };

  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function pick(obj) { return obj && typeof obj === "object" ? (obj[lang] || obj.en) : obj; }
  function prettyName(n) { return window.TrailerData.prettyName(n); }

  function ago(iso) {
    var diff = (new Date(iso) - Date.now()) / 1000, rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
    var units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
    for (var i = 0; i < units.length; i++) if (Math.abs(diff) >= units[i][1]) return rtf.format(Math.round(diff / units[i][1]), units[i][0]);
    return rtf.format(0, "minute");
  }

  /* ---------- theme ---------- */
  var savedTheme = store("theme"); if (savedTheme) root.dataset.theme = savedTheme;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("#themeBtn").addEventListener("click", function (e) {
    var cur = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var next = cur === "dark" ? "light" : "dark";
    function apply() { root.dataset.theme = next; store("theme", next); }
    if (!document.startViewTransition || calm) return apply();
    var r = e.currentTarget.getBoundingClientRect();   // new colours grow in a circle from the button
    root.style.setProperty("--vx", (r.left + r.width / 2) + "px");
    root.style.setProperty("--vy", (r.top + r.height / 2) + "px");
    document.startViewTransition(apply);
  });

  /* ---------- language ---------- */
  var nodes = document.querySelectorAll("[data-de]");
  nodes.forEach(function (n) { n.dataset.en = n.innerHTML; });
  var cvBtn = $("#cvBtn"); cvBtn.dataset.hrefEn = cvBtn.getAttribute("href");

  function setLang(l) {
    lang = l; root.lang = l;
    nodes.forEach(function (n) { n.innerHTML = n.dataset[l]; });
    document.querySelectorAll("[data-ph-de]").forEach(function (n) {   // input placeholders
      if (n.dataset.phEn === undefined) n.dataset.phEn = n.placeholder;
      n.placeholder = l === "de" ? n.dataset.phDe : n.dataset.phEn;
    });
    $("#langBtn").textContent = l === "de" ? "EN" : "DE";
    cvBtn.setAttribute("href", l === "de" ? cvBtn.dataset.hrefDe : cvBtn.dataset.hrefEn);
    checkCv();
    store("lang", l);
    var url = new URL(location.href); url.searchParams.set("lang", l); history.replaceState(null, "", url);
    renderProjects();
  }
  $("#langBtn").addEventListener("click", function () {
    var next = lang === "de" ? "en" : "de";
    if (!document.startViewTransition || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return setLang(next);
    root.classList.add("lang-swap");   // soft crossfade between languages
    var vt = document.startViewTransition(function () { setLang(next); });
    vt.finished.then(function () { root.classList.remove("lang-swap"); }, function () { root.classList.remove("lang-swap"); });
  });

  /* Show the CV button only if the PDF for the current language exists */
  function checkCv() {
    var href = cvBtn.getAttribute("href");
    fetch(href, { method: "HEAD" }).then(function (r) { cvBtn.hidden = !r.ok; }, function () { cvBtn.hidden = true; });
  }

  /* ---------- GitHub ---------- */
  function splitDesc(d) {
    if (!d) return null;
    var parts = d.split("||");
    return parts.length > 1 ? { en: parts[0].trim(), de: parts[1].trim() } : d.trim();
  }

  // First real paragraph of a README, as plain text
  function readmeSummary(md) {
    md = md.replace(/```[\s\S]*?```/g, "").replace(/<[^>]+>/g, " ");
    var paras = md.split(/\n\s*\n/);
    for (var i = 0; i < paras.length; i++) {
      var p = paras[i].trim();
      if (!p || /^(#|!\[|\[!\[|\||>|-{3,}|[-*+] |\d+\. )/.test(p)) continue;
      p = p.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
           .replace(/[*_`~]/g, "").replace(/\s+/g, " ").trim();
      if (p.length < 30) continue;
      return p.length > 260 ? p.slice(0, 257).replace(/\s+\S*$/, "") + "…" : p;
    }
    return null;
  }

  function fetchJSON(url) {
    return fetch(url, { headers: { Accept: "application/vnd.github+json" } }).then(function (r) {
      if (!r.ok) throw new Error(r.status); return r.json();
    });
  }

  function loadRepos() {
    var cached = null;
    try { cached = JSON.parse(store(CACHE_KEY) || "null"); } catch (e) {}
    if (cached && Date.now() - cached.t < CACHE_MIN * 60000) return Promise.resolve(cached.repos);

    return fetchJSON("https://api.github.com/users/" + USER + "/repos?per_page=100&sort=pushed").then(function (list) {
      var exclude = (CFG.exclude || []).map(function (s) { return s.toLowerCase(); });
      list = list.filter(function (r) {
        return !r.fork && !r.private && r.size > 0 && exclude.indexOf(r.name.toLowerCase()) < 0 &&
               (r.topics || []).indexOf("portfolio-hide") < 0;
      }).map(function (r) {
        var home = /^https?:\/\/[^/]+\.github\.io\/?$/i.test(r.homepage || "") ? "" : r.homepage;   // the portfolio itself isn't a demo
        return { name: r.name, url: r.html_url, homepage: home, desc: r.description, lang: r.language,
                 topics: r.topics || [], stars: r.stargazers_count, pushed: r.pushed_at, created: r.created_at,
                 branch: r.default_branch };
      });
      // No GitHub description? Take the first paragraph of the README instead.
      return Promise.all(list.map(function (r) {
        if (r.desc || DETAILS[r.name]) return r;
        return fetch("https://api.github.com/repos/" + USER + "/" + r.name + "/readme",
          { headers: { Accept: "application/vnd.github.raw" } })
          .then(function (x) { return x.ok ? x.text() : ""; })
          .then(function (md) { r.desc = readmeSummary(md); return r; }, function () { return r; });
      }));
    }).then(function (list) {
      store(CACHE_KEY, JSON.stringify({ t: Date.now(), repos: list }));
      return list;
    }).catch(function (e) {
      if (cached) return cached.repos;   // stale cache beats nothing
      throw e;
    });
  }

  /* ---------- trailers ---------- */
  function liveRepo(name) {
    return (repos || []).filter(function (r) { return r.name === name; })[0] ||
      { name: name, url: "https://github.com/" + USER + "/" + name };
  }
  function trailerData(name) {
    if (db[name] && db[name].trailer) return db[name].trailer;
    return window.TrailerData.build(liveRepo(name), null, null, DETAILS[name]);   // new repo, not recorded yet
  }
  function videoFor(name) { return db[name] && db[name].video && db[name].video[lang]; }

  function mediaHTML(name) {
    var v = videoFor(name), poster = db[name] && db[name].poster && db[name].poster[lang];
    return '<button class="media" type="button" data-trailer="' + esc(name) + '" aria-label="' + esc(T[lang].trailer) + '">' +
      (v && poster ? '<img src="' + esc(poster) + '" alt="" loading="lazy">'
         : v ? '<video src="' + esc(v) + '#t=1.4" preload="metadata" muted playsinline tabindex="-1"></video>'
         : '<div class="thumb" data-thumb="' + esc(name) + '"></div>') +
      '<span class="play"><i>▶</i>' + esc(T[lang].trailer) + "</span></button>";
  }
  function mountThumbs() {
    thumbs.forEach(function (p) { p.destroy(); }); thumbs = [];
    if (!window.Trailer) return;
    document.querySelectorAll("[data-thumb]").forEach(function (el) {
      var p = window.Trailer.create(el, trailerData(el.dataset.thumb), lang, { user: USER, noClick: true });
      p.seek(3.8); thumbs.push(p);
    });
  }

  var dlg = $("#trailerDlg"), dlgBox = $("#trailerBox"), player = null;
  function openTrailer(name) {
    dlgBox.innerHTML = ""; player = null;
    var v = videoFor(name);
    if (v) {
      var vid = document.createElement("video");
      vid.src = v; vid.controls = true; vid.autoplay = true; vid.playsInline = true;
      dlgBox.appendChild(vid);
    } else {
      player = window.Trailer.create(dlgBox, trailerData(name), lang, { user: USER, loop: true });
      player.play();
    }
    dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }
  function closeTrailer() {
    if (player) { player.destroy(); player = null; }
    dlgBox.innerHTML = "";
    if (dlg.open) dlg.close ? dlg.close() : dlg.removeAttribute("open");
  }
  dlg.addEventListener("close", closeTrailer);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeTrailer(); });   // click on backdrop
  $("#trailerClose").addEventListener("click", closeTrailer);
  $("#projects").addEventListener("click", function (e) {
    var b = e.target.closest("[data-trailer]");
    if (b) openTrailer(b.dataset.trailer);
  });

  function chips(items) {
    return '<div class="chips">' + items.map(function (i) { return '<span class="chip">' + esc(i) + "</span>"; }).join("") + "</div>";
  }

  function featuredHTML(name, repo, idx) {
    var d = DETAILS[name] || {}, t = T[lang];
    var url = repo ? repo.url : "https://github.com/" + USER + "/" + name;
    var feats = pick(d.features) || [];
    var flow = pick(d.flow) || [];
    var side = (d.stack || []).map(function (g) {
      return '<div class="stack-group"><span class="label">' + esc(pick(g.label)) + "</span>" + chips(g.items) + "</div>";
    }).join("");
    if (!d.stack && repo) {   // project without hand-written details: language + topics from GitHub
      var tech = (repo.lang ? [repo.lang] : []).concat((repo.topics || []).filter(function (x) { return x !== "portfolio-hide"; }));
      if (tech.length) side += '<div class="stack-group"><span class="label">' + (lang === "de" ? "Technik" : "Tech") + "</span>" + chips(tech.slice(0, 8)) + "</div>";
    }
    if (flow.length) side += '<div class="flow">' + flow.map(esc).join(" <b>→</b> ") + "</div>";
    side = mediaHTML(name) + side;
    var isNew = repo && Date.now() - new Date(repo.created) < 30 * 86400000;
    return '<article class="proj">' + (idx != null ? '<span class="proj-num" aria-hidden="true">' + String(idx + 1).padStart(2, "0") + "</span>" : "") +
      '<div class="proj-main">' +
      '<span class="label">' + esc(pick(d.kind) || (lang === "de" ? "GitHub-Projekt" : "GitHub project")) +
      (isNew ? '<span class="badge">' + t.isNew + "</span>" : "") + "</span>" +
      "<h3>" + esc(pick(d.title) || prettyName(name)) + "</h3>" +
      "<p>" + esc(pick(d.summary) || pick(splitDesc(repo && repo.desc)) || t.nodesc) + "</p>" +
      (feats.length ? '<ul class="feat">' + feats.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="links"><a href="' + esc(url) + '" target="_blank" rel="noopener">' + t.code + " ↗</a>" +
      (repo && repo.homepage ? '<a href="' + esc(repo.homepage) + '" target="_blank" rel="noopener">' + t.live + " ↗</a>" : "") +
      (repo ? '<span class="meta">' + t.updated + " " + ago(repo.pushed) + "</span>" : "") +
      "</div></div>" + (side ? '<aside class="proj-side">' + side + "</aside>" : "") + "</article>";
  }

  function repoHTML(r) {
    var t = T[lang], d = DETAILS[r.name] || {};
    var isNew = Date.now() - new Date(r.created) < 30 * 86400000;
    var tags = r.topics.filter(function (x) { return x !== "portfolio-hide"; }).slice(0, 5);
    return '<article class="repo">' + mediaHTML(r.name) +
      "<h4>" + esc(pick(d.title) || prettyName(r.name)) + (isNew ? '<span class="badge">' + t.isNew + "</span>" : "") + "</h4>" +
      "<p>" + esc(pick(d.summary) || pick(splitDesc(r.desc)) || t.nodesc) + "</p>" +
      (r.lang ? '<span class="meta"><i class="lang-dot" style="background:' + (LANG_COLORS[r.lang] || "#8a8f98") + '"></i>' + esc(r.lang) +
        (r.stars ? " · ★ " + r.stars : "") + " · " + t.updated + " " + ago(r.pushed) + "</span>" : "") +
      (tags.length ? chips(tags) : "") +
      '<div class="links"><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + t.code + " ↗</a>" +
      (r.homepage ? '<a href="' + esc(r.homepage) + '" target="_blank" rel="noopener">' + t.live + " ↗</a>" : "") +
      "</div></article>";
  }

  /* ---------- 3D project carousel ---------- */
  var carCur = 0, carNames = [], carRO = null, swiped = false, deepLinked = false;
  var calmMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function pad(x) { return String(x).padStart(2, "0"); }
  function shortTitle(name) { var x = pick((DETAILS[name] || {}).title) || prettyName(name); return x.split(":")[0]; }

  function renderCarousel(names, byName) {
    carNames = names;
    var n = names.length;
    if (carCur >= n) carCur = 0;
    if (!deepLinked) {   // ?project=KarriereScout or ?project=2 opens that project first (handy in applications)
      var want = new URLSearchParams(location.search).get("project");
      if (!want) deepLinked = true;
      else {
        var at = names.map(function (x) { return x.toLowerCase(); }).indexOf(want.toLowerCase());
        if (at < 0 && /^\d+$/.test(want) && +want >= 1 && +want <= n) at = +want - 1;
        if (at >= 0) { carCur = at; deepLinked = true; }
      }
    }
    var de = lang === "de";
    $("#featured").innerHTML =
      '<div class="carousel' + (calmMotion ? " calm" : "") + '" tabindex="0" role="region" aria-roledescription="carousel" aria-label="' + (de ? "Projekte" : "Projects") + '">' +
      '<div class="car-head">' +
        '<div class="car-count" aria-live="polite"><span class="car-cur"><span>' + pad(carCur + 1) + '</span></span><span class="car-total">/ ' + pad(n) + "</span></div>" +
        '<div class="car-tabs" role="tablist">' + names.map(function (nm, i) {
          return '<button type="button" role="tab" class="car-tab" data-go="' + i + '"><b>' + pad(i + 1) + "</b>" + esc(shortTitle(nm)) + "</button>"; }).join("") + "</div>" +
        '<div class="car-nav"><button type="button" class="car-btn" data-step="-1" aria-label="' + (de ? "Vorheriges Projekt" : "Previous project") + '">←</button>' +
        '<button type="button" class="car-btn" data-step="1" aria-label="' + (de ? "Nächstes Projekt" : "Next project") + '">→</button></div>' +
      "</div>" +
      '<div class="car-stage"><div class="car-track">' + names.map(function (nm, i) {
        return '<div class="slide" data-i="' + i + '">' + featuredHTML(nm, byName[nm], i) + "</div>"; }).join("") + "</div></div>" +
      '<div class="car-progress">' + names.map(function (_, i) { return '<i data-go="' + i + '"></i>'; }).join("") + "</div>" +
      '<p class="car-hint">' + (de ? "Ziehen oder wischen, um zu drehen · Pfeiltasten ← → · Seitenkarte anklicken" : "Drag or swipe to spin · arrow keys ← → · click a side card") + "</p>" +
      "</div>";
    if (carRO) carRO.disconnect();
    if (window.ResizeObserver) {
      carRO = new ResizeObserver(carHeight);
      document.querySelectorAll("#featured .slide > .proj").forEach(function (a) { carRO.observe(a); });
    }
    ring.pos = ring.target = carCur; ring.peek = ring.peekTarget = 0; ring.cascaded = carCur; ring.drag = null;
    carLayout(0);
    carRender();
  }

  function carHeight() {
    var act = document.querySelector("#featured .slide.is-active > .proj"), track = document.querySelector("#featured .car-track");
    if (act && track) track.style.height = act.offsetHeight + "px";
  }

  /* The cards sit on a 3D cylinder; `ring.pos` is a continuous position (1 = one card further).
     Drag, flick, trackpad, buttons, tabs and keys all just move `ring.target`; an animation loop
     eases `ring.pos` towards it and redraws every card at its angle on the cylinder. */
  var ring = { pos: 0, target: 0, peek: 0, peekTarget: 0, raf: 0, last: 0, drag: null, cascaded: 0 };
  function mod(a, n) { return ((a % n) + n) % n; }
  function wrapD(i, p, n) { var d = mod(i - p, n); return d > n / 2 ? d - n : d; }
  function carGeom() {
    var s = document.querySelector("#featured .slide"), w = s ? s.offsetWidth : 900;
    var step = innerWidth < 720 ? 62 : 38;   // degrees between neighbouring cards
    return { w: w, step: step, r: (w / 2) / Math.tan(step / 2 * Math.PI / 180) * 1.05 };
  }

  function carRender() {
    var n = carNames.length, slides = document.querySelectorAll("#featured .slide");
    if (!n || !slides.length) return;
    var g = carGeom(), p = ring.pos + ring.peek;
    slides.forEach(function (s) {
      var i = +s.dataset.i, d = n > 1 ? wrapD(i, p, n) : 0, a = Math.abs(d);
      var op = a <= 1 ? 1 - 0.55 * a : Math.max(0, 0.45 * (1.5 - a) / 0.5);
      if (calmMotion) { op = i === mod(Math.round(ring.pos), n) ? 1 : 0; d = 0; }
      s.style.transform = "translateX(-50%) translateZ(" + (-g.r) + "px) rotateY(" + (d * g.step) + "deg) translateZ(" + g.r + "px)";
      s.style.opacity = op;
      s.style.zIndex = 100 - Math.round(a * 20);
      s.style.visibility = op < 0.01 ? "hidden" : "";
      s.style.filter = a > 0.02 ? "brightness(" + (1 - Math.min(1, a) * 0.35) + ") saturate(" + (1 - Math.min(1, a) * 0.5) + ")" : "";
    });
    var idx = mod(Math.round(ring.pos), n);
    if (idx !== carCur) { var dir = wrapD(idx, carCur, n) > 0 ? 1 : -1; carCur = idx; carLayout(dir); }
  }

  function carTick(now) {
    var dt = Math.min(0.05, (now - ring.last) / 1000); ring.last = now;
    if (!ring.drag) ring.pos += (ring.target - ring.pos) * (1 - Math.exp(-dt * 7));
    ring.peek += (ring.peekTarget - ring.peek) * (1 - Math.exp(-dt * 6));
    var settled = !ring.drag && Math.abs(ring.target - ring.pos) < 0.0008 && Math.abs(ring.peekTarget - ring.peek) < 0.0008;
    if (settled) { ring.pos = ring.target; ring.peek = ring.peekTarget; }
    carRender();
    if (settled) { ring.raf = 0; carSettled(); return; }
    ring.raf = requestAnimationFrame(carTick);
  }
  function carKick() {
    if (calmMotion) { ring.pos = ring.target; ring.peek = 0; carRender(); carSettled(); return; }
    if (!ring.raf) { ring.last = performance.now(); ring.raf = requestAnimationFrame(carTick); }
  }
  function carSettled() {   // replay the content cascade on the card that just arrived
    if (ring.cascaded === carCur) return;
    ring.cascaded = carCur;
    var s = document.querySelector('#featured .slide[data-i="' + carCur + '"]');
    if (s && !calmMotion) { s.classList.remove("enter"); void s.offsetWidth; s.classList.add("enter"); }
  }
  function carStep(k) { ring.target = Math.round(ring.target) + k; carKick(); }

  function carLayout(dir) {
    document.querySelectorAll("#featured .slide").forEach(function (s) {
      var on = +s.dataset.i === carCur;
      s.classList.toggle("is-active", on);
      s.setAttribute("aria-hidden", on ? "false" : "true");
      if (!on) { s.classList.remove("enter"); var pj = s.firstElementChild; if (pj) pj.style.transform = ""; }
    });
    document.querySelectorAll("#featured .car-tab").forEach(function (b, i) { b.setAttribute("aria-selected", i === carCur ? "true" : "false"); });
    document.querySelectorAll("#featured .car-progress i").forEach(function (b, i) {
      b.classList.toggle("on", i === carCur); b.classList.toggle("done", i < carCur);
    });
    var cur = document.querySelector("#featured .car-cur");
    if (cur && dir) {   // rolling number: old one leaves, new one arrives
      var old = cur.lastElementChild, neu = document.createElement("span");
      neu.textContent = pad(carCur + 1);
      neu.className = dir > 0 ? "in-up" : "in-down";
      if (old) { old.className = dir > 0 ? "out-up" : "out-down"; setTimeout(function () { old.remove(); }, 500); }
      cur.appendChild(neu);
    }
    carHeight();
  }

  function carGo(i) {   // go to card i the short way round the cylinder
    var n = carNames.length;
    if (!n) return;
    var from = mod(Math.round(ring.target), n), k = wrapD(mod(i, n), from, n);
    if (k) carStep(Math.round(k));
  }

  (function bindCarousel() {
    var box = $("#featured"), hover = window.matchMedia && matchMedia("(hover: hover)").matches, wheelAcc = 0;
    box.addEventListener("click", function (e) {
      if (swiped) { swiped = false; e.preventDefault(); e.stopPropagation(); return; }
      var st = e.target.closest("[data-step]"), go = e.target.closest("[data-go]"), sl = e.target.closest(".slide");
      if (st) return carStep(+st.dataset.step);
      if (go) return carGo(+go.dataset.go);
      if (sl && !sl.classList.contains("is-active")) { e.preventDefault(); e.stopPropagation(); carGo(+sl.dataset.i); }
    });
    box.addEventListener("keydown", function (e) {
      if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === "ArrowRight") { e.preventDefault(); carStep(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); carStep(-1); }
    });

    // drag (mouse) / swipe (touch): the cylinder follows your hand, then snaps; a quick flick throws it on
    box.addEventListener("pointerdown", function (e) {
      var stage = e.target.closest(".car-stage");
      if (!stage || (e.pointerType === "mouse" && e.button !== 0) || calmMotion) return;
      ring.drag = { x: e.clientX, y: e.clientY, start: ring.pos, lx: e.clientX, lt: e.timeStamp, v: 0, moved: false, id: e.pointerId, stage: stage };
    });
    box.addEventListener("pointermove", function (e) {
      var dr = ring.drag, stage = e.target.closest && e.target.closest(".car-stage");
      if (dr && e.pointerId === dr.id) {
        var dx = e.clientX - dr.x, dy = e.clientY - dr.y;
        if (!dr.moved) {
          if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) { if (Math.abs(dy) > 10) ring.drag = null; return; }
          dr.moved = true; dr.stage.classList.add("dragging");
          try { dr.stage.setPointerCapture(e.pointerId); } catch (x) {}
        }
        var dt = Math.max(1, e.timeStamp - dr.lt);
        dr.v = 0.7 * dr.v + 0.3 * ((e.clientX - dr.lx) / dt); dr.lx = e.clientX; dr.lt = e.timeStamp;
        // follow the hand, but never further than one card either way (with a soft "rubber band" at the edge)
        var off = -dx / (carGeom().w * 0.8);
        if (Math.abs(off) > 1) off = Math.sign(off) * (1 + (Math.abs(off) - 1) * 0.15);
        ring.pos = dr.start + Math.max(-1.25, Math.min(1.25, off));
        ring.target = ring.pos; ring.peekTarget = 0;
        carKick();
        return;
      }
      // just moving the mouse left/right turns the cylinder a little towards that side (a peek)
      if (hover && stage && !ring.drag) {
        var r = stage.getBoundingClientRect(), rel = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ring.peekTarget = Math.max(-1, Math.min(1, rel)) * 0.14;
        carKick();
        var card = e.target.closest(".slide.is-active > .proj");
        if (card) {   // and the front card tilts towards the mouse
          var cr = card.getBoundingClientRect(), x = (e.clientX - cr.left) / cr.width - 0.5, y = (e.clientY - cr.top) / cr.height - 0.5;
          card.style.transform = "rotateY(" + (x * 5).toFixed(2) + "deg) rotateX(" + (-y * 5).toFixed(2) + "deg)";
        }
      }
    });
    function endDrag(e) {
      var dr = ring.drag;
      if (!dr || e.pointerId !== dr.id) return;
      ring.drag = null;
      dr.stage.classList.remove("dragging");
      if (!dr.moved) return;
      swiped = true; setTimeout(function () { swiped = false; }, 0);
      // one drag = one project: right/left decided by how far you dragged or how fast you flicked
      var base = Math.round(dr.start), moved = ring.pos - dr.start, flick = -dr.v;   // v in px/ms, drag left → next
      var dir = Math.abs(moved) > 0.18 ? Math.sign(moved) : (Math.abs(flick) > 0.35 ? Math.sign(flick) : 0);
      ring.target = base + dir;
      carKick();
    }
    box.addEventListener("pointerup", endDrag);
    box.addEventListener("pointercancel", endDrag);
    box.addEventListener("pointerout", function (e) {
      var stage = e.target.closest && e.target.closest(".car-stage");
      if (stage && !stage.contains(e.relatedTarget)) { ring.peekTarget = 0; carKick(); }
      var card = e.target.closest && e.target.closest(".slide > .proj");
      if (card && !card.contains(e.relatedTarget)) card.style.transform = "";
    });
    box.addEventListener("dragstart", function (e) { if (e.target.closest(".car-stage")) e.preventDefault(); });

    // sideways scroll (touchpad swipe, tilt wheel, or Shift + mouse wheel): one gesture = one project.
    // A swipe fires many events and keeps going for a moment ("momentum"), so after a step we ignore
    // further scrolling until the events have stopped for a short pause.
    // Touchpads keep sending weaker and weaker events after the fingers lift ("momentum"); a NEW swipe
    // makes them strong again. So after a step we ignore the fading tail but react at once to a new swipe.
    var wheelLock = false, wheelQuiet = 0, lockAt = 0, lockDir = 0, minMag = Infinity, lastStepAt = 0;
    function wheelStep(dir, now, mag) {
      carStep(dir); wheelAcc = 0; wheelLock = true; lockAt = now; lockDir = dir; minMag = mag; lastStepAt = now;
    }
    box.addEventListener("wheel", function (e) {
      if (!e.target.closest(".car-stage")) return;
      var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx) return;
      e.preventDefault();
      if (e.deltaMode === 1) dx *= 33;   // line-based wheels (Firefox) → pixels
      var now = performance.now(), mag = Math.abs(dx), dir = dx > 0 ? 1 : -1;
      clearTimeout(wheelQuiet);
      wheelQuiet = setTimeout(function () { wheelLock = false; wheelAcc = 0; }, 140);

      // mouse wheel with notches (big, even steps): one notch = one project
      if (mag >= 50 && Number.isInteger(dx)) {
        if (now - lastStepAt > 260) wheelStep(dir, now, mag);
        return;
      }
      // touchpad
      if (wheelLock) {
        minMag = Math.min(minMag, mag);
        var newSwipe = dir !== lockDir || (now - lockAt > 180 && mag > Math.max(6, minMag * 2.2));
        if (!newSwipe) return;
        wheelLock = false; wheelAcc = 0;
      }
      wheelAcc += dx;
      if (Math.abs(wheelAcc) > 22) wheelStep(dir, now, mag);
    }, { passive: false });

    addEventListener("resize", function () { carRender(); carHeight(); });
  })();


  function renderProjects() {
    var featured = CFG.featured || [];
    var byName = {};
    (repos || []).forEach(function (r) { byName[r.name] = r; });

    // Featured first (shown even if GitHub failed: the curated text is enough), then every other repo
    var names = featured.filter(function (n) { return !repos || byName[n]; });
    (repos || []).forEach(function (r) { if (names.indexOf(r.name) < 0) names.push(r.name); });
    renderCarousel(names, byName);
    $("#moreWrap").hidden = true;
    mountThumbs();
    if (!repos) return;

    // Quick stats
    var langs = {};
    repos.forEach(function (r) { if (r.lang) langs[r.lang] = 1; });
    $("#statRepos").textContent = repos.length;
    $("#statLangs").textContent = Object.keys(langs).length || "–";
  }

  /* ---------- contact form ---------- */
  var form = $("#contactForm"), msg = $("#formMsg");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = T[lang], fd = new FormData(form);
    if (fd.get("botcheck")) return;
    var name = (fd.get("name") || "").trim(), email = (fd.get("email") || "").trim(), text = (fd.get("message") || "").trim();
    var topic = (fd.get("subject") || "").trim();
    if (!name || !text || !topic || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.className = "form-msg err"; msg.textContent = t.invalid; return; }
    var company = (fd.get("company") || "").trim();
    var subject = topic;   // arrives in your inbox with exactly the subject the visitor wrote
    var owner = $("#email").textContent;

    var target = CFG.formsubmitCode || CFG.contactEmail;
    if (!CFG.web3formsKey && !target) {   // nothing configured: open the visitor's mail app
      location.href = "mailto:" + owner + "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(text + "\n\n— " + name + (company ? ", " + company : "") + "\n" + email);
      msg.className = "form-msg"; msg.textContent = t.mailOpened; return;
    }

    var req = CFG.web3formsKey
      ? { url: "https://api.web3forms.com/submit", body: { access_key: CFG.web3formsKey, subject: subject, from_name: "Portfolio contact form",
          name: name, email: email, replyto: email, company: company || "-", message: text, language: lang } }
      : { url: "https://formsubmit.co/ajax/" + encodeURIComponent(target), body: { _subject: subject, _template: "box",
          _replyto: email, From: name + (company ? " · " + company : ""), Email: email, Subject: topic, Message: text } };

    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.classList.add("loading");
    msg.className = "form-msg"; msg.textContent = t.sending;
    var slow = setTimeout(function () { msg.textContent = t.stillSending; }, 4000);   // reassure on slow delivery
    var ctrl = window.AbortController ? new AbortController() : null;
    var limit = setTimeout(function () { ctrl && ctrl.abort(); }, 30000);             // give up after 30 s
    fetch(req.url, {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(req.body), signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!(res.success === true || res.success === "true")) throw new Error(res.message);
      form.reset(); msg.className = "form-msg"; msg.textContent = "";
      playSent();
    }).catch(function () {
      msg.className = "form-msg err"; msg.textContent = t.failed + owner;
    }).then(function () { clearTimeout(slow); clearTimeout(limit); btn.disabled = false; btn.classList.remove("loading"); });
  });

  /* ---------- "sent" animation: the window folds into a paper plane that flies off, then a success screen ---------- */
  var mailBox = form.querySelector(".mail"), sentPanel = $("#mailSent");
  function playSent() {
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    mailBox.style.minHeight = mailBox.offsetHeight + "px";   // keep the size so the page doesn't jump
    function done() {
      mailBox.classList.remove("folding", "flying");
      mailBox.classList.add("is-sent");
      sentPanel.hidden = false;
      var again = $("#sendAnother"); if (again) again.focus({ preventScroll: true });
    }
    if (calm) return done();
    mailBox.classList.add("folding");
    setTimeout(function () { mailBox.classList.add("flying"); }, 380);
    setTimeout(done, 1500);
  }
  $("#sendAnother").addEventListener("click", function () {
    mailBox.classList.remove("is-sent");
    sentPanel.hidden = true;
    mailBox.style.minHeight = "";
    var first = form.querySelector("input[name=name]"); if (first) first.focus();
  });

  /* ---------- copy buttons ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = document.getElementById(b.dataset.copy).textContent;
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text).then(function () {
        b.textContent = "✓ " + T[lang].copied; b.classList.add("done");
        setTimeout(function () { b.textContent = T[lang].copy; b.classList.remove("done"); }, 1500);
      });
    });
  });

  /* ---------- start ---------- */
  $("#year").textContent = new Date().getFullYear();
  var qp = new URLSearchParams(location.search).get("lang");
  var startLang = (qp === "de" || qp === "en") ? qp : (store("lang") || ((navigator.language || "").slice(0, 2) === "de" ? "de" : "en"));
  setLang(startLang);   // renders the curated featured projects immediately; GitHub data fills in after

  // data/repos.json (from the GitHub Action) holds trailer content and video paths; the live API list is always fresh.
  var generated = fetch("data/repos.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
    .catch(function () { return null; }).then(function (j) {
      (j && j.repos || []).forEach(function (r) { db[r.name] = r; });
      return j;
    });
  generated.then(function () {
    renderProjects();   // featured panels now show their videos
    return loadRepos().then(function (list) { repos = list; renderProjects(); }, function () {
      var saved = Object.keys(db).map(function (k) { return db[k]; });   // GitHub API down: use the last build
      repos = saved.length ? saved : null;
      $("#ghError").hidden = false; renderProjects();
    });
  });
})();
