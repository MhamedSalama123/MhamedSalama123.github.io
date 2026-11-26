/*
 * Turns a GitHub repo (+ its README and language stats) into the content of an animated trailer.
 * Used in the browser (window.TrailerData) and by scripts/build.mjs in the GitHub Action.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TrailerData = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function plain(s) {
    return String(s || "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, " ")
      .replace(/[*_`~]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  function cut(s, n) { return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; }
  function splitLang(d) {
    if (!d) return null;
    var p = d.split("||");
    return p.length > 1 ? { en: p[0].trim(), de: p[1].trim() } : d.trim();
  }
  function mapText(v, fn) {
    if (v && typeof v === "object" && !Array.isArray(v)) return { en: fn(v.en), de: fn(v.de || v.en) };
    return fn(v);
  }

  // README → sections: [{heading, body}]
  function sections(md) {
    md = String(md || "").replace(/\r/g, "").replace(/```[\s\S]*?```/g, "");
    var out = [], cur = { heading: "", body: [] };
    md.split("\n").forEach(function (line) {
      var h = line.match(/^#{1,4}\s+(.*)/);
      if (h) { out.push(cur); cur = { heading: plain(h[1]), body: [] }; }
      else cur.body.push(line);
    });
    out.push(cur);
    return out;
  }
  function listItems(lines) {
    var items = [];
    lines.forEach(function (l) {
      var m = l.match(/^\s{0,3}(?:[-*+]|\d+\.)\s+(.*)/);
      if (m) items.push(plain(m[1]));
    });
    return items;
  }
  var looksLikeCommand = /(^|\s)(cd|npm|pip|python|git|docker|gradlew|\.\/|venv)\b|\\|\/[a-z]+\//i;

  function readmeSummary(md) {
    var paras = String(md || "").replace(/\r/g, "").replace(/```[\s\S]*?```/g, "").replace(/<[^>]+>/g, " ").split(/\n\s*\n/);
    for (var i = 0; i < paras.length; i++) {
      var p = paras[i].trim();
      if (!p || /^(#|!\[|\[!\[|\||>|-{3,}|[-*+] |\d+\. )/.test(p)) continue;
      p = plain(p);
      if (p.length >= 30) return cut(p, 260);
    }
    return null;
  }

  // "Multi-source scraping — StepStone, Indeed…" → {title, detail}
  function readmeFeatures(md) {
    var secs = sections(md), items = [];
    for (var i = 0; i < secs.length && !items.length; i++)
      if (/feature|funktion|highlight|what it does|merkmale|capabilit/i.test(secs[i].heading)) items = listItems(secs[i].body);
    if (!items.length) {
      for (var j = 0; j < secs.length && !items.length; j++) {
        if (/setup|install|usage|build|command|config|test|commit|license|contribut/i.test(secs[j].heading)) continue;
        items = listItems(secs[j].body).filter(function (x) { return !looksLikeCommand.test(x); });
      }
    }
    return items.slice(0, 4).map(function (it) {
      var m = it.match(/^(.{3,48}?)\s*(?:—|–| - |:)\s+(.*)$/);
      return m ? { title: cut(m[1], 48), detail: cut(m[2], 90) } : { title: cut(it, 60), detail: "" };
    });
  }

  function readmeStack(md) {
    var secs = sections(md), out = [];
    secs.forEach(function (s) {
      if (!/tech stack|stack|built with|technolog|technik/i.test(s.heading)) return;
      listItems(s.body).forEach(function (it) {
        var v = it.indexOf(":") > 0 ? it.slice(it.indexOf(":") + 1) : it;
        v.split(/,|\+|\/| and | und |\(|\)/).forEach(function (t) {
          t = t.trim().replace(/\.$/, "");
          if (t && t.length <= 22 && out.indexOf(t) < 0 && !/no build step/i.test(t)) out.push(t);
        });
      });
    });
    return out.slice(0, 8);
  }

  // Well-known technologies, matched in the description / README text (order of first mention is kept)
  var TECH = ["Spring Boot", "Spring", "Angular", "React", "Next.js", "Vue", "Svelte", "Node.js", "Express", "NestJS", "Django",
    "Flask", "FastAPI", "PostgreSQL", "MySQL", "MariaDB", "SQLite", "MongoDB", "Redis", "Docker Compose", "Docker", "Kubernetes",
    "Hibernate", "JPA", "GraphQL", "REST", "WebSocket", "Tailwind", "Bootstrap", "Playwright", "Selenium", "BeautifulSoup",
    "Pandas", "NumPy", "scikit-learn", "TensorFlow", "PyTorch", "OpenAI", "Claude", "LangChain", "Firebase", "Supabase", "AWS",
    "Azure", "Gradle", "Maven", "JUnit", "Jest", "Kafka", "RabbitMQ", "Electron", "Flutter", "Kotlin", "Swift", "TypeScript"];
  function techMentions(text) {
    var found = [];
    TECH.forEach(function (t) {
      var re = new RegExp("(^|[^A-Za-z])" + t.replace(/[.+]/g, "\\$&") + "(?![A-Za-z])", "i"), m = re.exec(text || "");
      if (m && !found.some(function (f) { return f.name.indexOf(t) === 0 || t.indexOf(f.name) === 0; })) found.push({ name: t, at: m.index });
    });
    return found.sort(function (a, b) { return a.at - b.at; }).map(function (f) { return f.name; });
  }

  // "…platform with real-time chat, Kanban boards, and an AI assistant — built with…" → 3 feature cards
  function descFeatures(text) {
    var m = String(text || "").match(/\b(?:with|featuring|including|mit)\s+([^—–.;(]+)/i);
    if (!m) return [];
    var parts = m[1].split(/,\s*|\s+(?:and|und|&)\s+/).map(function (p) {
      p = p.replace(/^((and|und|an?|the|eine?n?|ein)\s+)+/i, "").trim();
      return p.charAt(0).toUpperCase() + p.slice(1);
    }).filter(function (p) { return p.length >= 3 && p.length <= 40; });
    return parts.length >= 2 && parts.length <= 5 ? parts.slice(0, 4).map(function (p) { return { title: p, detail: "" }; }) : [];
  }

  function languagePercents(langs) {
    if (!langs) return [];
    var total = 0; Object.keys(langs).forEach(function (k) { total += langs[k]; });
    if (!total) return [];
    return Object.keys(langs).map(function (k) { return { name: k, pct: Math.round(langs[k] * 1000 / total) / 10 }; })
      .sort(function (a, b) { return b.pct - a.pct; }).slice(0, 5);
  }

  function prettyName(n) {
    n = n.replace(/--+/g, " – ").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
    return n === n.toLowerCase() ? n.replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }) : n;   // "teamflow" → "Teamflow"
  }

  /*
   * repo: {name,url,homepage,desc,lang,topics,stars,pushed}
   * readme: markdown string or null, languages: {Lang: bytes} or null
   * details: optional hand-written entry from projects.js
   */
  function build(repo, readme, languages, details) {
    var d = details || {};
    var summary = d.summary || splitLang(repo.desc) || readmeSummary(readme);
    if (summary) summary = mapText(summary, function (s) { return cut(plain(s), 260); });
    var tagline = d.tagline || (summary ? mapText(summary, function (s) {
      var first = s.split(/(?<=[.!?])\s/)[0].split(/\s[—–]\s/)[0].replace(/[.!]$/, "");
      return cut(first, 110);
    }) : null);

    var features;
    if (d.features) {
      features = mapText(d.features, function (list) {
        return (list || []).slice(0, 4).map(function (f) {
          var m = f.match(/^(.{3,48}?)\s*(?:—|–| - |:)\s+(.*)$/);
          return m ? { title: m[1], detail: cut(m[2], 90) } : { title: cut(f, 60), detail: "" };
        });
      });
    } else {
      features = readmeFeatures(readme);
      if (!features.length) features = descFeatures(typeof summary === "object" && summary ? summary.en : summary);
    }

    var stack = [];
    if (d.stack) {   // take items round-robin across groups: backend, frontend, data, backend, …
      var most = Math.max.apply(null, d.stack.map(function (g) { return g.items.length; }));
      for (var k = 0; k < most; k++) d.stack.forEach(function (g) { var i = g.items[k]; if (i && stack.indexOf(i) < 0) stack.push(i); });
    }
    else stack = readmeStack(readme);
    var langs = languagePercents(languages);
    if (stack.length < 3) {
      var text = (repo.desc || "") + "\n" + (readme || "");
      techMentions(text).concat((repo.topics || []).filter(function (t) { return t.length <= 20; }))
        .concat(langs.filter(function (l) { return l.pct >= 10; }).map(function (l) { return l.name; }))
        .forEach(function (s) { if (!stack.some(function (x) { return x.toLowerCase() === s.toLowerCase(); })) stack.push(s); });
    }
    if (!stack.length && repo.lang) stack = [repo.lang];

    return {
      name: repo.name,
      title: d.title || prettyName(repo.name),
      tagline: tagline,
      summary: summary,
      features: features,
      stack: stack.slice(0, 6),
      languages: langs.length ? langs : (repo.lang ? [{ name: repo.lang, pct: 100 }] : []),
      topics: (repo.topics || []).filter(function (t) { return t !== "portfolio-hide"; }).slice(0, 5),
      url: repo.url,
      homepage: repo.homepage || "",
      stars: repo.stars || 0,
      updated: repo.pushed
    };
  }

  return { build: build, readmeSummary: readmeSummary, readmeFeatures: readmeFeatures, readmeStack: readmeStack, splitLang: splitLang, prettyName: prettyName };
});
