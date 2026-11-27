/* Page animations: scroll reveal, scrollspy, scroll progress, count-up, card spotlight, photo tilt, back-to-top.
 * Everything is skipped for visitors who ask their system for reduced motion. */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  if (!reduce && "IntersectionObserver" in window) root.classList.add("js-motion");

  /* ---------- scroll progress + back-to-top ---------- */
  var bar = document.getElementById("scrollBar"), toTop = document.getElementById("toTop"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
      if (toTop) toTop.classList.toggle("show", scrollY > 700);
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (toTop) toTop.addEventListener("click", function () { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

  /* ---------- scrollspy: highlight the nav link of the section in view ---------- */
  var links = {};
  document.querySelectorAll(".nav ul a[href^='#']").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.toggle("active", k === e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- hero background network (shown in light mode): glowing nodes linked to their nearest neighbours ---------- */
  (function drawNet() {
    var bgEl = document.querySelector(".hero-bg");
    if (!bgEl) return;
    var W = 1200, H = 760, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }   // deterministic
    var pts = [];
    for (var k = 0; k < 34; k++) pts.push({ x: 30 + rnd() * (W - 60), y: 30 + rnd() * (H - 60), r: 2 + rnd() * 3.5 });
    var lines = "", seen = {};
    pts.forEach(function (p, i) {
      pts.map(function (q, j) { return { j: j, d: Math.hypot(p.x - q.x, p.y - q.y) }; })
        .filter(function (o) { return o.j !== i; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 3)
        .forEach(function (o) {
          var key = Math.min(i, o.j) + "-" + Math.max(i, o.j);
          if (seen[key] || o.d > 260) return; seen[key] = 1;
          var q = pts[o.j];
          lines += '<line x1="' + p.x.toFixed(1) + '" y1="' + p.y.toFixed(1) + '" x2="' + q.x.toFixed(1) + '" y2="' + q.y.toFixed(1) + '"/>';
        });
    });
    var dots = pts.map(function (p, i) {
      return '<circle class="' + (i % 4 === 0 ? "pulse" : "") + '" style="animation-delay:' + (i % 7) * 0.45 + 's" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + p.r.toFixed(1) + '"/>';
    }).join("");
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "hero-net"); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.innerHTML = '<g class="net-l">' + lines + '</g><g class="net-d">' + dots + "</g>";
    bgEl.appendChild(svg);
  })();

  if (reduce || !("IntersectionObserver" in window)) return;

  /* ---------- reveal on scroll (staggered inside groups) ---------- */
  var SEL = ".sec-head, .carousel, .repo, .scat, .role, .timeline > li, .stats, .about > div, h3.sub, .help .caps li";
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target, sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains("rv"); }) : [];
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 5) * 90 + "ms";
      el.classList.add("in");
      if (el.parentElement) el.parentElement.dataset.shown = "1";   // re-rendered content here appears without fading again
      io.unobserve(el);
      if (el.classList.contains("stats")) el.querySelectorAll("b").forEach(countUp);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  function watch(scope) {
    (scope || document).querySelectorAll(SEL).forEach(function (el) {
      if (el.classList.contains("rv")) return;
      if (el.parentElement && el.parentElement.dataset.shown) { el.classList.add("rv", "in"); return; }
      el.classList.add("rv"); io.observe(el);
    });
  }
  watch();
  // projects are rendered later (from GitHub) and again on language switch
  ["featured", "more"].forEach(function (id) {
    var box = document.getElementById(id);
    if (box) new MutationObserver(function () { watch(box); }).observe(box, { childList: true });
  });

  /* ---------- count-up numbers ---------- */
  function countUp(b) {
    var target = parseInt(b.textContent, 10);
    if (isNaN(target) || b.dataset.counted) return;
    b.dataset.counted = "1";
    var t0 = performance.now(), dur = 900;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      b.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step); else b.textContent = target;
    })(t0);
  }
  // numbers arrive from GitHub after load: count them up if the row is already visible
  document.querySelectorAll(".stats b[id]").forEach(function (b) {
    new MutationObserver(function () {
      if (!b.dataset.counted && b.closest(".stats").classList.contains("in")) countUp(b);
    }).observe(b, { childList: true, characterData: true, subtree: true });
  });

  /* ---------- spotlight that follows the cursor on cards ---------- */
  document.addEventListener("pointermove", function (e) {
    var card = e.target.closest && e.target.closest(".proj, .repo, .skill, .mail");
    if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty("--mx", (e.clientX - r.left) + "px");
    card.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  /* ---------- gentle 3D tilt of the photo ---------- */
  var hero = document.querySelector(".hero"), photo = document.querySelector(".hero-photo img");
  if (hero && photo && matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", function (e) {
      var r = photo.getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) / innerWidth, y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      photo.style.transform = "perspective(1200px) rotateY(" + (x * 6).toFixed(2) + "deg) translate(" + (x * 10).toFixed(1) + "px," + (y * 6).toFixed(1) + "px)";
    });
    hero.addEventListener("pointerleave", function () { photo.style.transform = ""; });
  }
})();
