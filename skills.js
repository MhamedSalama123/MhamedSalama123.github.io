/*
 * SKILLS + ROLES
 * Edit the lists below to change what the Skills section shows.
 * A skill is written as "Name" or { en: "English", de: "Deutsch" } when the German differs.
 * Each role lists the skills it combines (use the English names exactly as in CATEGORIES).
 * Loaded before app.js so the DE/EN switch picks up the generated text.
 */
(function () {
  "use strict";

  var CATEGORIES = [
    { en: "Languages", de: "Sprachen",
      items: ["Java", "Python", "TypeScript", "JavaScript", "SQL", "HTML", "CSS"] },
    { en: "Frameworks & libraries", de: "Frameworks & Bibliotheken",
      items: ["Spring Boot", "Spring Security", "JPA / Hibernate", "Angular", "React", "RxJS", "Flask", "FastAPI", "Tailwind CSS"] },
    { en: "Databases", de: "Datenbanken",
      items: ["PostgreSQL", "MariaDB", "SQLite", "Flyway"] },
    { en: "APIs & real-time", de: "APIs & Echtzeit",
      items: ["REST APIs", "WebSocket / STOMP", "JWT", "OAuth 2.0"] },
    { en: "AI & LLMs", de: "KI & LLMs",
      items: ["Claude API", "Prompt engineering", { en: "LLM document parsing", de: "LLM-Dokumentenanalyse" },
              { en: "AI output evaluation", de: "KI-Output-Bewertung" }, "ChatGPT", "Cursor", "GitHub Copilot"] },
    { en: "Data & automation", de: "Daten & Automatisierung",
      items: ["Web scraping", "Playwright", "BeautifulSoup", { en: "Data cleaning", de: "Datenbereinigung" }, "Excel",
              { en: "Reporting", de: "Berichte & Reporting" }, { en: "PDF / DOCX parsing", de: "PDF-/DOCX-Auslesen" },
              { en: "Scheduled jobs", de: "Geplante Abläufe" }] },
    { en: "Testing & quality", de: "Testing & Qualität",
      items: ["JUnit", "Testcontainers", "Vitest", "Jasmine / Karma", { en: "Integration tests", de: "Integrationstests" }] },
    { en: "Tools & DevOps", de: "Tools & DevOps",
      items: ["Git", "GitHub Actions", "Docker", "Docker Compose", "Gradle", "npm", "Microsoft 365"] },
    { en: "Design & UX", de: "Design & UX",
      items: [{ en: "Responsive design", de: "Responsives Design" }, { en: "Design systems", de: "Designsysteme" },
              { en: "UI animation", de: "UI-Animation" }, { en: "Light / dark themes", de: "Hell-/Dunkelmodus" }] },
    { en: "Methods & concepts", de: "Methoden & Konzepte",
      items: ["Requirements engineering", { en: "Software architecture", de: "Softwarearchitektur" },
              { en: "Code reviews", de: "Code-Reviews" }, "Cloud & fog computing",
              { en: "Data structures & algorithms", de: "Datenstrukturen & Algorithmen" }] }
  ];

  var ROLES = [
    { tag: "FS", en: "Full-Stack Developer", de: "Full-Stack-Entwickler",
      desc: { en: "Builds the whole app: interface, API and database.", de: "Baut die ganze App: Oberfläche, API und Datenbank." },
      proof: "TeamFlow · SEP",
      skills: ["Java", "TypeScript", "Spring Boot", "Angular", "REST APIs", "WebSocket / STOMP", "PostgreSQL", "Tailwind CSS", "Docker Compose", "Responsive design"] },
    { tag: "BE", en: "Backend Developer", de: "Backend-Entwickler",
      desc: { en: "Secure, tested services and APIs.", de: "Sichere, getestete Services und APIs." },
      proof: "TeamFlow · SEP",
      skills: ["Java", "Spring Boot", "Spring Security", "JPA / Hibernate", "REST APIs", "WebSocket / STOMP", "JWT", "OAuth 2.0", "PostgreSQL", "Flyway", "JUnit", "Testcontainers"] },
    { tag: "SE", en: "Software Engineer", de: "Softwareentwickler",
      desc: { en: "From requirements to clean, reviewed, shipped code.", de: "Von den Anforderungen bis zu sauberem, geprüftem Code." },
      proof: "TeamFlow · SEP · KarriereScout",
      skills: ["Java", "Python", "TypeScript", "Requirements engineering", "Software architecture", "Code reviews", "Git", "GitHub Actions", "Docker", "JUnit", "Integration tests", "Data structures & algorithms"] },
    { tag: "AI", en: "AI Engineer (LLM apps)", de: "KI-Engineer (LLM-Anwendungen)",
      desc: { en: "Adds AI features to products and checks that they work.", de: "Bringt KI-Funktionen in Produkte und prüft, dass sie funktionieren." },
      proof: "TeamFlow · SEP · Telus Digital",
      skills: ["Python", "Java", "Claude API", "Prompt engineering", "LLM document parsing", "AI output evaluation", "REST APIs", "FastAPI"] },
    { tag: "DA", en: "Data Analyst", de: "Datenanalyst",
      desc: { en: "Collects, cleans and explains data in clear reports.", de: "Sammelt, bereinigt und erklärt Daten in klaren Berichten." },
      proof: "KarriereScout · Excel 1.3",
      skills: ["Python", "SQL", "PostgreSQL", "SQLite", "Excel", "Data cleaning", "Reporting", "Web scraping", "PDF / DOCX parsing"] },
    { tag: "QA", en: "Automation & QA Engineer", de: "Automatisierung & QA",
      desc: { en: "Automates repetitive work and makes sure it is tested.", de: "Automatisiert wiederkehrende Arbeit und sorgt für Tests." },
      proof: "KarriereScout · Telus Digital",
      skills: ["Python", "Playwright", "BeautifulSoup", "Scheduled jobs", "JUnit", "Vitest", "Testcontainers", "GitHub Actions", "AI output evaluation"] }
  ];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function en(x) { return typeof x === "string" ? x : x.en; }
  function deAttr(x) { return typeof x === "string" ? "" : ' data-de="' + esc(x.de) + '"'; }

  var cats = document.getElementById("skillCats"), roles = document.getElementById("roles"), section = document.getElementById("skills");
  if (!cats || !roles) return;

  cats.innerHTML = CATEGORIES.map(function (c) {
    return '<div class="scat"><h3 data-de="' + esc(c.de) + '">' + esc(c.en) + '</h3><div class="chips">' +
      c.items.map(function (it) { return '<span class="chip" data-skill="' + esc(en(it)) + '"' + deAttr(it) + ">" + esc(en(it)) + "</span>"; }).join("") +
      "</div></div>";
  }).join("");

  roles.innerHTML = ROLES.map(function (r, i) {
    return '<button type="button" class="role" data-role="' + i + '" aria-pressed="false">' +
      '<span class="role-tag">' + esc(r.tag) + "</span>" +
      '<h4 data-de="' + esc(r.de) + '">' + esc(r.en) + "</h4>" +
      '<p data-de="' + esc(r.desc.de) + '">' + esc(r.desc.en) + "</p>" +
      '<span class="role-meta"><b>' + r.skills.length + '</b> <span data-de="Fähigkeiten">skills</span> · ' + esc(r.proof) + "</span>" +
      "</button>";
  }).join("");

  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PALETTE = ["#8b8dff", "#2bc8ff", "#4ade80", "#ffbe5c", "#ff7eb3", "#c084fc", "#38bdf8", "#f472b6", "#a3e635", "#fb923c"];
  var itemOf = {}, catIdx = {};
  CATEGORIES.forEach(function (c, ci) { c.items.forEach(function (it) { itemOf[en(it)] = it; catIdx[en(it)] = ci; }); });
  function L() { return document.documentElement.lang === "de" ? "de" : "en"; }
  function tr(x) { return typeof x === "string" ? x : (L() === "de" ? x.de : x.en); }

  /* ---------- static highlight (used by ?role= links): the role's skills glow in the grid ---------- */
  var pinned = null;
  function highlight(i) {
    var set = i == null ? null : ROLES[i].skills;
    cats.classList.toggle("focus", !!set);
    var order = 0;
    cats.querySelectorAll(".scat").forEach(function (sc) {
      var any = false;
      sc.querySelectorAll(".chip").forEach(function (ch) {
        var hit = !!set && set.indexOf(ch.dataset.skill) >= 0;
        ch.classList.toggle("hit", hit);
        ch.style.transitionDelay = hit ? (order++ * 45) + "ms" : "0ms";
        if (hit) any = true;
      });
      sc.classList.toggle("nohit", !!set && !any);
    });
    roles.querySelectorAll(".role").forEach(function (b, k) { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
  }

  /* ---------- network view: the role flies to the middle, its skills gather around it in a net ---------- */
  var net = null, cooldown = 0;
  function rel(r, base) { return { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top }; }

  function open(i, pointer) {
    if (net && net.i === i) return;
    if (net) closeNow();
    if (pinned != null) { pinned = null; highlight(null); }
    var role = ROLES[i], lang = L(), base = section.getBoundingClientRect();
    var W = base.width, H = base.height, narrow = innerWidth < 720;
    var rx = narrow ? Math.min(W * 0.36, 150) : Math.min(W * 0.43, 440), ry = narrow ? 260 : 230;
    var cx = W / 2, cy = Math.max(ry + 110, Math.min(H - ry - 110, innerHeight / 2 - base.top));
    var card = roles.querySelector('[data-role="' + i + '"]'), cardC = rel(card.getBoundingClientRect(), base);
    var tagBg = getComputedStyle(card.querySelector(".role-tag")).backgroundImage;
    var n = role.skills.length;

    var box = document.createElement("div");
    box.className = "role-net no-anim" + (calm ? " calm" : "");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", role[lang]);

    // positions on an ellipse; every second skill sits a bit closer so labels don't collide
    var pts = role.skills.map(function (s, k) {
      var a = -Math.PI / 2 + k * 2 * Math.PI / n, f = n > 7 && k % 2 ? 0.8 : 1;
      return { x: cx + rx * f * Math.cos(a), y: cy + ry * f * Math.sin(a) };
    });
    var spokes = pts.map(function (p, k) {   // gently curved line from the centre to each skill
      var mx = (cx + p.x) / 2, my = (cy + p.y) / 2, dx = p.x - cx, dy = p.y - cy, len = Math.hypot(dx, dy) || 1, bend = (k % 2 ? 1 : -1) * 22;
      return '<path class="spoke" style="animation-delay:' + (0.3 + k * 0.04) + "s,0s\" d=\"M" + cx + " " + cy + " Q" + (mx - dy / len * bend) + " " + (my + dx / len * bend) + " " + p.x + " " + p.y + '"/>';
    }).join("");
    var ring = pts.map(function (p, k) {   // and a faint net between neighbouring skills
      var q = pts[(k + 1) % n];
      return n > 2 ? '<path class="ring" d="M' + p.x + " " + p.y + " L" + q.x + " " + q.y + '"/>' : "";
    }).join("");
    box.innerHTML =
      '<svg class="net-lines" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true">' +
      '<defs><linearGradient id="netGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + W + '" y2="' + H + '">' +
      '<stop offset="0" stop-color="#8b8dff"/><stop offset=".5" stop-color="#2bc8ff"/><stop offset="1" stop-color="#ff7eb3"/></linearGradient></defs>' +
      '<ellipse class="halo" cx="' + cx + '" cy="' + cy + '" rx="' + rx * 0.87 + '" ry="' + ry * 0.87 + '"/>' + ring + spokes + "</svg>" +
      role.skills.map(function (s) {
        var col = PALETTE[catIdx[s] % PALETTE.length], cat = CATEGORIES[catIdx[s]];
        return '<div class="nn" style="--c:' + col + '"><span class="nn-cat">' + esc(cat ? cat[lang] : "") + "</span><b>" + esc(tr(itemOf[s] || s)) + "</b></div>";
      }).join("") +
      '<div class="nc"><button type="button" class="nc-close" aria-label="' + (lang === "de" ? "Schließen" : "Close") + '">×</button>' +
      '<span class="role-tag" style="background-image:' + tagBg + '">' + esc(role.tag) + "</span>" +
      "<h4>" + esc(role[lang]) + "</h4><p>" + esc(role.desc[lang]) + "</p>" +
      '<span class="role-meta"><b>' + n + "</b> " + (lang === "de" ? "Fähigkeiten" : "skills") + " · " + esc(role.proof) + "</span></div>";
    section.appendChild(box);
    section.classList.add("netting");

    // FLIP: everything starts where it is now (the card, the chips in the grid) and flies to the net
    var nodes = Array.prototype.slice.call(box.querySelectorAll(".nn")), nc = box.querySelector(".nc");
    var from = role.skills.map(function (s) {
      var ch = cats.querySelector('.chip[data-skill="' + s.replace(/"/g, '\\"') + '"]');
      return ch ? rel(ch.getBoundingClientRect(), base) : { x: cx, y: cy };
    });
    function place(el, p, scale) { el.style.transform = "translate(" + (p.x - el.offsetWidth / 2) + "px," + (p.y - el.offsetHeight / 2) + "px) scale(" + (scale || 1) + ")"; }
    nodes.forEach(function (el, k) { place(el, from[k], 0.9); });
    place(nc, cardC, 0.85);
    void box.offsetWidth;
    box.classList.remove("no-anim");
    nodes.forEach(function (el, k) { el.style.transitionDelay = (k * 0.035) + "s"; place(el, pts[k]); });
    place(nc, { x: cx, y: cy });

    var start = pointer ? { x: pointer.clientX - base.left, y: pointer.clientY - base.top } : cardC;
    net = { i: i, box: box, nodes: nodes, nc: nc, from: from, cardC: cardC, cx: cx, cy: cy, rx: rx, ry: ry, entered: false, sx: start.x, sy: start.y, place: place };
  }

  function close() {
    if (!net) return;
    var n = net; net = null; cooldown = Date.now() + 300;
    n.box.classList.add("closing");
    n.nodes.forEach(function (el, k) { el.style.transitionDelay = ((n.nodes.length - k) * 0.02) + "s"; n.place(el, n.from[k], 0.9); el.style.opacity = "0"; });
    n.place(n.nc, n.cardC, 0.85); n.nc.style.opacity = "0";
    section.classList.remove("netting");
    setTimeout(function () { n.box.remove(); }, calm ? 0 : 650);
  }
  function closeNow() { if (!net) return; net.box.remove(); section.classList.remove("netting"); net = null; }

  // open: mouse onto a role card · tap a role (touch) · Tab to a role (keyboard)
  roles.addEventListener("pointerover", function (e) {
    var b = e.target.closest(".role");
    if (b && e.pointerType === "mouse" && Date.now() > cooldown) open(+b.dataset.role, e);
  });
  roles.addEventListener("click", function (e) { var b = e.target.closest(".role"); if (b) open(+b.dataset.role, e); });
  roles.addEventListener("focusin", function (e) { var b = e.target.closest(".role"); if (b && b.matches(":focus-visible")) open(+b.dataset.role); });

  // close: move the mouse away from the net · leave the section · Esc · tap outside · ×
  section.addEventListener("pointermove", function (e) {
    if (!net || e.pointerType !== "mouse") return;
    var b = section.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    var dx = (x - net.cx) / (net.rx + 120), dy = (y - net.cy) / (net.ry + 80), inside = dx * dx + dy * dy < 1;
    if (inside) net.entered = true;
    else if (net.entered || Math.hypot(x - net.sx, y - net.sy) > 240) close();
  });
  section.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") close(); });
  section.addEventListener("click", function (e) {
    if (!net) return;
    if (e.target.closest(".nc-close") || (!e.target.closest(".nc") && !e.target.closest(".nn") && !e.target.closest(".role"))) close();
  });
  addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  addEventListener("resize", closeNow);
  addEventListener("scroll", function () {   // scrolled the net out of view: put everything back
    if (!net) return;
    var r = net.nc.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) close();
  }, { passive: true });
  new MutationObserver(function () { closeNow(); if (pinned != null) highlight(pinned); })   // DE/EN switch
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // ?role=ai (or fs, be, se, da, qa, or a number): that role's skills glow in the grid — handy in applications
  var want = (new URLSearchParams(location.search).get("role") || "").toLowerCase();
  if (want) {
    var at = ROLES.map(function (r) { return r.tag.toLowerCase(); }).indexOf(want);
    if (at < 0 && /^\d+$/.test(want) && +want >= 1 && +want <= ROLES.length) at = +want - 1;
    if (at >= 0) { pinned = at; highlight(at); }
  }
})();
