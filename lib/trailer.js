/*
 * Animated project trailer (1280×720 stage, ~25–30 s).
 * Every frame is a pure function of time t, so it can play live in the page
 * or be recorded frame by frame into an MP4 (scripts/build.mjs).
 *
 *   var p = Trailer.create(containerEl, trailerData, "en", { user: "MhamedSalama123" });
 *   p.play(); p.pause(); p.seek(12.5); p.duration; p.destroy();
 */
(function (root) {
  "use strict";

  var CSS = `
.tr-box{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:#0b0f19;border-radius:inherit;cursor:pointer}
.tr-stage{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;overflow:hidden;background:#0b0f19;color:#eef1f8;
  font-family:"IBM Plex Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.tr-blob{position:absolute;border-radius:50%;filter:blur(90px);opacity:.55}
.tr-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:40px 40px}
.tr-top{position:absolute;left:40px;right:40px;top:28px;display:flex;justify-content:space-between;align-items:center;z-index:3}
.tr-brand{display:flex;align-items:center;gap:10px;font:700 17px "Bricolage Grotesque",sans-serif;max-width:640px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tr-brand i{width:12px;height:12px;border-radius:4px;background:linear-gradient(135deg,#7aa2ff,#ff7eb3);flex:none}
.tr-handle{font:500 14px "IBM Plex Mono",monospace;color:#9aa3b8}
.tr-prog{position:absolute;left:0;bottom:0;height:4px;background:linear-gradient(90deg,#8b8dff,#2bc8ff,#ff7eb3,#ffbe5c);z-index:3}
.tr-scene{position:absolute;inset:0;padding:96px 80px 60px;z-index:2}
.tr-kicker{font:500 14px "IBM Plex Mono",monospace;letter-spacing:.12em;text-transform:uppercase;background:linear-gradient(90deg,#8b8dff,#2bc8ff,#ff7eb3);-webkit-background-clip:text;background-clip:text;color:transparent;display:inline-block}
.tr-h2{font:800 46px/1.1 "Bricolage Grotesque",sans-serif;letter-spacing:-.02em;margin:8px 0 0;max-width:1100px}
.tr-center{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:60px 80px}
.tr-title{font:800 120px/1.02 "Bricolage Grotesque",sans-serif;letter-spacing:-.03em;background:linear-gradient(90deg,#8b8dff,#2bc8ff 35%,#ff7eb3 70%,#ffbe5c);-webkit-background-clip:text;background-clip:text;color:transparent;max-width:1120px;text-wrap:balance;padding-bottom:.06em}
.tr-tag{font:700 34px/1.25 "Bricolage Grotesque",sans-serif;margin-top:22px;max-width:1000px;text-wrap:balance}
.tr-chips{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:34px}
.tr-chip{display:inline-flex;align-items:center;gap:9px;font:600 17px "IBM Plex Sans",sans-serif;padding:9px 16px;border-radius:999px;background:rgba(22,27,40,.85);border:1px solid rgba(255,255,255,.08)}
.tr-chip b{width:8px;height:8px;border-radius:50%}
.tr-card{background:rgba(24,29,43,.88);border:1px solid rgba(255,255,255,.08);border-radius:18px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.tr-what{display:grid;grid-template-columns:1.5fr 1fr;gap:28px;margin-top:40px;align-items:start}
.tr-sum{padding:34px 36px;font:400 29px/1.5 "IBM Plex Sans",sans-serif;min-height:250px}
.tr-caret{display:inline-block;width:3px;height:1em;background:#2bc8ff;vertical-align:-3px;margin-left:2px}
.tr-info{padding:28px 30px;display:grid;gap:0;align-content:start}
.tr-row{display:flex;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px dashed rgba(255,255,255,.08);font-size:19px}
.tr-row span{color:#9aa3b8}.tr-row strong{font-weight:600;text-align:right}
.tr-feats{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:40px}
.tr-feat{padding:26px 28px;display:flex;gap:20px;align-items:center;min-height:110px}
.tr-num{flex:none;width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font:700 19px "IBM Plex Mono",monospace;color:#0b0f19}
.tr-feat h4{margin:2px 0 8px;font:700 25px/1.2 "Bricolage Grotesque",sans-serif}
.tr-feat p{margin:0;color:#aab3c7;font-size:18px;line-height:1.45}
.tr-pipe{display:flex;align-items:center;margin-top:70px}
.tr-node{padding:22px 14px;text-align:center;min-width:0;flex:1 1 0}
.tr-node h4{margin:0;font:700 22px "Bricolage Grotesque",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tr-link{position:relative;width:44px;height:2px;background:rgba(122,162,255,.35);flex:none}
.tr-dot{position:absolute;top:-4px;width:10px;height:10px;border-radius:50%;background:#e8f6ff;box-shadow:0 0 12px #2bc8ff}
.tr-langs{margin-top:64px;max-width:1120px}
.tr-bar{display:flex;height:16px;border-radius:999px;overflow:hidden;background:rgba(255,255,255,.06)}
.tr-legend{display:flex;gap:26px;flex-wrap:wrap;margin-top:18px;font:500 17px "IBM Plex Mono",monospace;color:#c4cbdb}
.tr-legend b{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}
.tr-url{font:500 26px "IBM Plex Mono",monospace;color:#9aa3b8;margin-top:26px;max-width:1150px;overflow-wrap:anywhere}
.tr-live{font:600 22px "IBM Plex Sans",sans-serif;color:#2bc8ff;margin-top:14px}
`;
  var PALETTE = ["#8b8dff", "#2bc8ff", "#ff7eb3", "#ffbe5c", "#4ade80", "#c084fc"];
  var LANG_COLORS = { Java: "#e8a33d", Python: "#4b8bd4", TypeScript: "#3178c6", JavaScript: "#f1e05a", HTML: "#e34c26",
    CSS: "#8b6bd6", Kotlin: "#A97BFF", "C#": "#2fbf71", "C++": "#f34b7d", Go: "#00ADD8", PHP: "#7a86c2", Shell: "#89e051", Dockerfile: "#5ab0e6" };
  var L = {
    en: { what: "What it does", feat: "Key features", featH: "What it can do", stack: "Under the hood", stackH: "Built with",
          lang: "Language", stars: "Stars", updated: "Updated", topics: "Topics", langs: "Languages", live: "Live demo" },
    de: { what: "Worum es geht", feat: "Funktionen", featH: "Was es kann", stack: "Technik", stackH: "Gebaut mit",
          lang: "Sprache", stars: "Sterne", updated: "Aktualisiert", topics: "Themen", langs: "Sprachen", live: "Live-Demo" }
  };

  function injectCss() {
    if (document.getElementById("tr-css")) return;
    var s = document.createElement("style"); s.id = "tr-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }

  function create(container, data, lang, opts) {
    injectCss();
    opts = opts || {};
    lang = lang === "de" ? "de" : "en";
    var t = L[lang];
    function pick(v) { return v && typeof v === "object" && !Array.isArray(v) ? (v[lang] || v.en) : v; }

    var title = pick(data.title) || data.name;
    var tagline = pick(data.tagline) || "";
    var summary = pick(data.summary) || "";
    var features = pick(data.features) || [];
    var stack = (data.stack || []).slice(0, 5);
    var langs = data.languages || [];
    var user = opts.user || (data.url || "").split("/")[3] || "";

    var box = document.createElement("div"); box.className = "tr-box";
    var stage = document.createElement("div"); stage.className = "tr-stage";
    box.appendChild(stage); container.appendChild(box);

    stage.innerHTML =
      '<div class="tr-blob" style="width:620px;height:620px;background:#5b4bb7;left:-160px;top:-160px"></div>' +
      '<div class="tr-blob" style="width:560px;height:560px;background:#0e6f8f;right:-140px;top:120px"></div>' +
      '<div class="tr-blob" style="width:640px;height:520px;background:#a5505f;left:380px;bottom:-300px"></div>' +
      '<div class="tr-grid"></div>' +
      '<div class="tr-top"><div class="tr-brand"><i></i>' + esc(title) + '</div><div class="tr-handle">github.com/' + esc(user) + "</div></div>" +
      '<div class="tr-prog"></div>';
    var blobs = stage.querySelectorAll(".tr-blob"), prog = stage.querySelector(".tr-prog");

    var scenes = [], n = 0;
    function kicker(label) { n++; return '<div class="tr-kicker">' + String(n).padStart(2, "0") + " · " + esc(label) + "</div>"; }
    function addScene(dur, html, setup) {
      var s = el('<div class="tr-scene">' + html + "</div>");
      stage.insertBefore(s, prog);
      var sc = { dur: dur, el: s, items: [] };
      setup && setup(sc, s);
      scenes.push(sc);
    }
    function appearAll(sc, root, sel, start, step) {
      root.querySelectorAll(sel).forEach(function (x, i) { sc.items.push({ kind: "in", el: x, at: start + i * step }); });
    }

    // 0 · Intro
    var tSize = Math.max(56, Math.min(120, Math.round(120 * 13 / Math.max(13, title.length))));
    addScene(5, '<div class="tr-scene tr-center" style="position:static;padding:0;height:100%">' +
      '<div class="tr-title" style="font-size:' + tSize + 'px">' + esc(title) + "</div>" +
      (tagline ? '<div class="tr-tag">' + esc(tagline) + "</div>" : "") +
      '<div class="tr-chips">' + stack.slice(0, 4).map(function (s, i) {
        return '<span class="tr-chip"><b style="background:' + PALETTE[i % PALETTE.length] + '"></b>' + esc(s) + "</span>"; }).join("") +
      "</div></div>", function (sc, s) {
        sc.items.push({ kind: "zoom", el: s.querySelector(".tr-title"), at: 0.2 });
        var tg = s.querySelector(".tr-tag"); if (tg) sc.items.push({ kind: "in", el: tg, at: 0.9 });
        appearAll(sc, s, ".tr-chip", 2.0, 0.18);
      });

    // 1 · What it does
    if (summary) {
      var d = data.updated ? new Date(data.updated) : null;
      var rows = [
        [t.lang, (langs[0] && langs[0].name) || "–"],
        [t.stars, "★ " + (data.stars || 0)],
        [t.updated, d ? d.toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", { month: "short", year: "numeric" }) : "–"]
      ];
      if (data.topics && data.topics.length) rows.push([t.topics, data.topics.slice(0, 3).join(" · ")]);
      var typeDur = Math.min(3.6, Math.max(1.6, summary.length / 75));
      addScene(3.2 + typeDur + 1.2,
        kicker(t.what) + '<div class="tr-h2">' + esc(title) + "</div>" +
        '<div class="tr-what"><div class="tr-card tr-sum"><span class="tr-type"></span><span class="tr-caret"></span></div>' +
        '<div class="tr-card tr-info">' + rows.map(function (r) {
          return '<div class="tr-row"><span>' + esc(r[0]) + "</span><strong>" + esc(r[1]) + "</strong></div>"; }).join("") + "</div></div>",
        function (sc, s) {
          sc.items.push({ kind: "in", el: s.querySelector(".tr-h2"), at: 0.1 });
          sc.items.push({ kind: "in", el: s.querySelector(".tr-sum"), at: 0.4 });
          sc.items.push({ kind: "type", el: s.querySelector(".tr-type"), caret: s.querySelector(".tr-caret"), text: summary, at: 0.9, dur: typeDur });
          appearAll(sc, s, ".tr-row", 1.2, 0.35);
        });
    }

    // 2 · Features
    if (features.length) {
      var colors = PALETTE;
      addScene(2.2 + features.length * 1.1 + 1.6,
        kicker(t.feat) + '<div class="tr-h2">' + esc(t.featH) + "</div>" +
        '<div class="tr-feats">' + features.map(function (f, i) {
          return '<div class="tr-card tr-feat"><div class="tr-num" style="background:' + colors[i % colors.length] + '">' + (i + 1) +
            "</div><div><h4>" + esc(f.title) + "</h4>" + (f.detail ? "<p>" + esc(f.detail) + "</p>" : "") + "</div></div>"; }).join("") +
        "</div>", function (sc, s) {
          sc.items.push({ kind: "in", el: s.querySelector(".tr-h2"), at: 0.1 });
          appearAll(sc, s, ".tr-feat", 0.8, 1.1);
        });
    }

    // 3 · Stack + languages
    if (stack.length || langs.length) {
      addScene(6.5,
        kicker(t.stack) + '<div class="tr-h2">' + esc(t.stackH) + "</div>" +
        (stack.length ? '<div class="tr-pipe">' + stack.map(function (s, i) {
          return (i ? '<div class="tr-link"><i class="tr-dot"></i><i class="tr-dot"></i></div>' : "") +
            '<div class="tr-card tr-node"' + (i === 0 ? ' style="border-color:rgba(43,200,255,.6)"' : "") + "><h4>" + esc(s) + "</h4></div>"; }).join("") + "</div>" : "") +
        (langs.length ? '<div class="tr-langs"><div class="tr-bar">' + langs.map(function (l, i) {
          return '<i style="display:block;height:100%;background:' + (LANG_COLORS[l.name] || PALETTE[i % PALETTE.length]) + '" data-w="' + l.pct + '"></i>'; }).join("") +
          '</div><div class="tr-legend">' + langs.map(function (l, i) {
            return "<span><b style=\"background:" + (LANG_COLORS[l.name] || PALETTE[i % PALETTE.length]) + '"></b>' + esc(l.name) + " " + l.pct + "%</span>"; }).join("") +
          "</div></div>" : ""),
        function (sc, s) {
          sc.items.push({ kind: "in", el: s.querySelector(".tr-h2"), at: 0.1 });
          appearAll(sc, s, ".tr-node", 0.6, 0.35);
          s.querySelectorAll(".tr-link").forEach(function (lk, i) { sc.items.push({ kind: "in", el: lk, at: 0.8 + i * 0.35 }); });
          s.querySelectorAll(".tr-dot").forEach(function (dt, i) { sc.items.push({ kind: "dot", el: dt, phase: (i % 2) * 0.5 }); });
          var lg = s.querySelector(".tr-langs"); if (lg) sc.items.push({ kind: "in", el: lg, at: 2.4 });
          s.querySelectorAll(".tr-bar i").forEach(function (b) { sc.items.push({ kind: "grow", el: b, at: 2.7, w: +b.dataset.w }); });
        });
    }

    // 4 · Outro
    addScene(4.5, '<div class="tr-scene tr-center" style="position:static;padding:0;height:100%">' +
      '<div class="tr-title" style="font-size:' + Math.round(tSize * 0.6) + 'px">' + esc(title) + "</div>" +
      (tagline ? '<div class="tr-tag" style="font-size:28px">' + esc(tagline) + "</div>" : "") +
      '<div class="tr-url">' + esc((data.url || "").replace(/^https?:\/\//, "")) + "</div>" +
      (data.homepage ? '<div class="tr-live">' + esc(t.live) + ": " + esc(data.homepage.replace(/^https?:\/\//, "")) + "</div>" : "") +
      "</div>", function (sc, s) {
        sc.items.push({ kind: "zoom", el: s.querySelector(".tr-title"), at: 0.2 });
        var tg = s.querySelector(".tr-tag"); if (tg) sc.items.push({ kind: "in", el: tg, at: 0.6 });
        sc.items.push({ kind: "in", el: s.querySelector(".tr-url"), at: 1.0 });
        var lv = s.querySelector(".tr-live"); if (lv) sc.items.push({ kind: "in", el: lv, at: 1.3 });
      });
    scenes[scenes.length - 1].last = true;

    var total = scenes.reduce(function (a, s) { return a + s.dur; }, 0);

    function renderAt(time) {
      time = Math.max(0, Math.min(total, time));
      // slow drifting background
      blobs.forEach(function (b, i) {
        b.style.transform = "translate(" + Math.sin(time * 0.25 + i * 2) * 50 + "px," + Math.cos(time * 0.2 + i) * 40 + "px)";
      });
      prog.style.width = (time / total * 100) + "%";
      var start = 0;
      scenes.forEach(function (sc, idx) {
        var lt = time - start; start += sc.dur;
        var active = lt >= 0 && (lt < sc.dur || (sc.last && lt <= sc.dur));
        sc.el.style.display = active ? "" : "none";
        if (!active) return;
        var fadeIn = idx === 0 ? 1 : ease(lt / 0.45), fadeOut = sc.last ? 1 : clamp((sc.dur - lt) / 0.4);
        sc.el.style.opacity = Math.min(fadeIn, fadeOut);
        sc.items.forEach(function (it) {
          var p;
          if (it.kind === "in") { p = ease((lt - it.at) / 0.6); it.el.style.opacity = p; it.el.style.transform = "translateY(" + (1 - p) * 18 + "px)"; }
          else if (it.kind === "zoom") { p = ease((lt - it.at) / 0.9); it.el.style.opacity = p; it.el.style.transform = "scale(" + (0.92 + 0.08 * p) + ")"; it.el.style.filter = "blur(" + (1 - p) * 8 + "px)"; }
          else if (it.kind === "type") {
            p = clamp((lt - it.at) / it.dur);
            it.el.textContent = it.text.slice(0, Math.round(it.text.length * p));
            it.caret.style.opacity = p >= 1 ? (Math.floor(lt * 2) % 2 ? 0 : 1) : 1;
          }
          else if (it.kind === "grow") { it.el.style.width = ease((lt - it.at) / 1.2) * it.w + "%"; }
          else if (it.kind === "dot") { it.el.style.left = (((lt * 0.7 + it.phase) % 1) * 100) + "%"; it.el.style.marginLeft = "-5px"; }
        });
      });
    }

    function fit() { var w = box.clientWidth || 1280; stage.style.transform = "scale(" + (w / 1280) + ")"; }
    var ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
    ro ? ro.observe(box) : window.addEventListener("resize", fit);
    fit();

    var cur = 0, raf = 0, last = 0, playing = false;
    function frame(now) {
      cur += (now - last) / 1000; last = now;
      if (cur >= total) { cur = total; renderAt(cur); playing = false; if (opts.loop) { cur = 0; play(); } else opts.onEnd && opts.onEnd(); return; }
      renderAt(cur); raf = requestAnimationFrame(frame);
    }
    function play() { if (playing) return; if (cur >= total) cur = 0; playing = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    function pause() { playing = false; cancelAnimationFrame(raf); }
    if (!opts.noClick) box.addEventListener("click", function () { playing ? pause() : play(); });

    renderAt(0);
    return {
      duration: total, play: play, pause: pause,
      seek: function (x) { cur = x; renderAt(x); },
      isPlaying: function () { return playing; },
      destroy: function () { pause(); ro && ro.disconnect(); box.remove(); }
    };
  }

  root.Trailer = { create: create };
})(typeof self !== "undefined" ? self : this);
