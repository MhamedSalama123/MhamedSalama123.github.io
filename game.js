/*
 * Game mode: scrolling through the portfolio is a journey through levels.
 *  - a rocket flies along a level map on the right edge (one checkpoint per section)
 *  - each section reached for the first time is a checkpoint: a short toast slides in
 *  - reaching Contact completes the quest: confetti
 *  - the 🎮 button in the navbar turns it off (remembered); off by default for "reduce motion"
 */
(function () {
  "use strict";
  var LEVELS = [
    { id: "top",        en: "Start",      de: "Start" },
    { id: "projects",   en: "Projects",   de: "Projekte" },
    { id: "skills",     en: "Skills",     de: "Kenntnisse" },
    { id: "experience", en: "Experience", de: "Werdegang" },
    { id: "contact",    en: "Contact",    de: "Kontakt" }
  ];
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  function L() { return root.lang === "de" ? "de" : "en"; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  var saved = store("gameMode");
  var on = saved ? saved === "on" : !reduce;

  /* ---------- navbar: on/off switch ---------- */
  var tools = document.querySelector(".nav-tools");
  var toggle = document.createElement("button");
  toggle.type = "button"; toggle.className = "pill game-btn"; toggle.textContent = "🎮";
  tools.insertBefore(toggle, tools.firstChild);

  /* ---------- level map with the rocket ---------- */
  var rail = document.createElement("div");
  rail.className = "game-rail"; rail.setAttribute("aria-hidden", "true");
  rail.innerHTML = '<i class="rail-line"><i class="rail-fill"></i></i>' +
    LEVELS.map(function (lv, i) { return '<span class="cp" data-i="' + i + '"><i></i><em>' + (i + 1) + "</em></span>"; }).join("") +
    '<span class="rocket"><svg viewBox="0 0 32 32"><path class="hull" d="M16 2c5 4 7 10 7 16l-3 5h-8l-3-5c0-6 2-12 7-16z"/>' +
    '<circle class="win" cx="16" cy="13" r="3"/><path class="fin" d="M9 18l-5 6 6-1M23 18l5 6-6-1"/>' +
    '<path class="flame" d="M13 24c0 4 3 7 3 7s3-3 3-7z"/></svg></span>';
  document.body.appendChild(rail);
  var rocket = rail.querySelector(".rocket"), fill = rail.querySelector(".rail-fill"), cps = rail.querySelectorAll(".cp");

  var toasts = document.createElement("div");
  toasts.className = "game-toasts"; toasts.setAttribute("aria-live", "polite");
  document.body.appendChild(toasts);

  /* ---------- state ---------- */
  var unlocked = [true, false, false, false, false];   // Start is unlocked from the beginning
  var marks = [];        // checkpoint positions (0..1 of the page)
  var pos = 0, target = 0, lastY = scrollY, dir = 1, speed = 0, raf = 0, lastTrail = 0;

  function measure() {
    var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    marks = LEVELS.map(function (lv) {
      var el = document.getElementById(lv.id);
      return el ? Math.min(1, Math.max(0, (el.getBoundingClientRect().top + scrollY - innerHeight * 0.35) / max)) : 0;
    });
    marks[0] = 0;
    cps.forEach(function (c, i) { c.style.top = (marks[i] * 100) + "%"; });
  }

  function toast(i) {
    var lv = LEVELS[i], de = L() === "de", last = i === LEVELS.length - 1;
    var t = document.createElement("div");
    t.className = "game-toast" + (last ? " boss" : "");
    t.innerHTML = '<span class="gt-ico">' + (last ? "🏆" : "⭐") + "</span><span><small>" +
      (last ? (de ? "QUEST ABGESCHLOSSEN" : "QUEST COMPLETE") : "CHECKPOINT " + (i + 1) + " / " + LEVELS.length) +
      "</small><b>" + (last ? (de ? "Du hast mich gefunden! Schreib mir." : "You found me! Let's talk.") : lv[de ? "de" : "en"]) +
      "</b></span>";
    toasts.appendChild(t);
    setTimeout(function () { t.classList.add("out"); setTimeout(function () { t.remove(); }, 450); }, last ? 3600 : 2600);
    if (last) confetti();
  }

  function confetti() {
    var colors = ["#8b8dff", "#2bc8ff", "#ff7eb3", "#ffbe5c", "#4ade80", "#c084fc"];
    var box = document.createElement("div"); box.className = "confetti";
    for (var k = 0; k < 70; k++) {
      var p = document.createElement("i");
      p.style.setProperty("--x", (Math.random() * 2 - 1) * 46 + "vw");
      p.style.setProperty("--y", (55 + Math.random() * 45) + "vh");
      p.style.setProperty("--r", (Math.random() * 900 - 450) + "deg");
      p.style.left = (45 + Math.random() * 10) + "%";
      p.style.background = colors[k % colors.length];
      p.style.animationDelay = (Math.random() * 0.25) + "s";
      if (k % 3 === 0) p.style.borderRadius = "50%";
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 2600);
  }

  function check(silent) {   // unlock every checkpoint the visitor has scrolled past
    var max = Math.max(1, document.documentElement.scrollHeight - innerHeight), p = scrollY / max;
    var nearBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    for (var i = 1; i < LEVELS.length; i++) {
      if (!unlocked[i] && (p >= marks[i] - 0.001 || (i === LEVELS.length - 1 && nearBottom))) {
        unlocked[i] = true;
        if (on && !silent) { toast(i); cps[i].classList.add("hit"); }
      }
    }
    cps.forEach(function (c, i) { c.classList.toggle("done", unlocked[i]); c.classList.toggle("here", p >= marks[i] - 0.001 && (i === LEVELS.length - 1 || p < marks[i + 1])); });
  }

  /* ---------- the rocket follows the scroll, eased ---------- */
  function frame(now) {
    pos += (target - pos) * 0.14;
    var moving = Math.abs(target - pos) > 0.0008 || speed > 0.2;
    rocket.style.top = (pos * 100) + "%";
    rocket.style.transform = "translate(-50%,-50%) rotate(" + (dir > 0 ? 180 : 0) + "deg) scale(" + (1 + Math.min(speed, 6) * 0.03) + ")";
    rocket.classList.toggle("boost", speed > 1.2);
    fill.style.height = (pos * 100) + "%";
    if (speed > 1.2 && now - lastTrail > 45 && !reduce) {   // glowing trail when scrolling fast
      lastTrail = now;
      var r = rocket.getBoundingClientRect(), d = document.createElement("i");
      d.className = "trail"; d.style.left = (r.left + r.width / 2) + "px"; d.style.top = (r.top + r.height / 2 - dir * 10) + "px";
      document.body.appendChild(d); setTimeout(function () { d.remove(); }, 650);
    }
    speed *= 0.9;
    if (moving) raf = requestAnimationFrame(frame); else raf = 0;
  }
  function onScroll() {
    var y = scrollY, dy = y - lastY; lastY = y;
    if (dy) { dir = dy > 0 ? 1 : -1; speed = Math.min(8, speed * 0.6 + Math.abs(dy) / 18); }
    var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    target = Math.min(1, Math.max(0, y / max));
    check();
    if (on && !raf) raf = requestAnimationFrame(frame);
  }

  function apply() {
    root.classList.toggle("game-on", on);
    toggle.setAttribute("aria-pressed", on ? "true" : "false");
    var de = L() === "de";
    toggle.setAttribute("aria-label", on ? (de ? "Spielmodus ausschalten" : "Turn game mode off") : (de ? "Spielmodus einschalten" : "Turn game mode on"));
    toggle.title = toggle.getAttribute("aria-label");
    if (on) { measure(); onScroll(); }
  }
  toggle.addEventListener("click", function () { on = !on; store("gameMode", on ? "on" : "off"); apply(); });

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", function () { measure(); onScroll(); });
  addEventListener("load", function () { measure(); onScroll(); });
  if (window.ResizeObserver) new ResizeObserver(function () { measure(); }).observe(document.body);
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["lang"] });

  measure();
  pos = target = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
  check(true);        // sections already passed on load (e.g. after a reload) count as unlocked, silently
  apply();})();
