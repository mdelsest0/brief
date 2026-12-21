/* The Brief: one script for the three pages (home, section, story).
   Everything shown comes from data/stories.json. All text is escaped before it is put on the page. */
(function () {
  "use strict";

  var SECTIONS = [
    { key: "papers", name: "Papers", about: "New primary research on circuits and systems for neural interfaces." },
    { key: "foundations", name: "Foundations", about: "Circuit techniques worth learning from the bottom up." },
    { key: "industry", name: "Industry", about: "Companies, products, trials and regulators." },
    { key: "projects", name: "Funded projects", about: "Newly funded work from NIH RePORTER, NSF and others." },
    { key: "funding", name: "Funding calls", about: "Open opportunities for students and early-career researchers." },
    { key: "events", name: "Conferences", about: "Upcoming meetings, workshops and calls for papers." },
    { key: "notes", name: "Reading notes", about: "Interactive visuals made while studying a textbook topic." }
  ];
  var SEC = {};
  SECTIONS.forEach(function (s) { SEC[s.key] = s; });

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var READ_KEY = "brief.read";

  /* ---------- helpers ---------- */
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) {
    return typeof u === "string" && /^https?:\/\//i.test(u) ? u : "";
  }
  function safeImg(u) {
    if (typeof u !== "string") return "";
    if (/^https:\/\//i.test(u)) return u;
    return /^img\/[\w.\-\/]+$/.test(u) && u.indexOf("..") === -1 ? u : "";
  }
  function safeDemo(u) {
    return typeof u === "string" && /^notes\/[\w\-]+\.html$/.test(u) ? u : "";
  }
  function fmtDate(iso, withYear) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return "";
    return MONTHS[+m[2] - 1] + " " + (+m[3]) + (withYear ? ", " + m[1] : "");
  }
  function host(u) {
    try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
  }
  function storyHref(s) { return "story.html?id=" + encodeURIComponent(s.id); }
  function sectionHref(k) { return "section.html?s=" + encodeURIComponent(k); }

  function readSet() {
    try { return JSON.parse(localStorage.getItem(READ_KEY) || "[]"); } catch (e) { return []; }
  }
  function markRead(id) {
    try {
      var r = readSet();
      if (r.indexOf(id) === -1) { r.push(id); localStorage.setItem(READ_KEY, JSON.stringify(r.slice(-600))); }
    } catch (e) { /* private mode: ignore */ }
  }
  var READ = readSet();
  function readCls(s) { return READ.indexOf(s.id) === -1 ? "" : " is-read"; }

  /* ---------- generated cover art ---------- */
  var SEC_COLOR = {
    papers: "#4f86c6", foundations: "#7a5fb5", industry: "#b0562b",
    projects: "#2f8f8f", funding: "#a67c3d", events: "#b5495b", notes: "#5c8a4e"
  };
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var P = "#f1ead6"; // paper-coloured strokes
  function f1(n) { return n.toFixed(1); }

  var MOTIF = {
    papers: function (r) { // spike trains
      var out = "";
      for (var k = 0; k < 5; k++) {
        var y = 70 + k * 65, x = 0, d = "M0 " + y;
        while (x < 600) {
          x += 8 + r() * 14;
          if (r() < 0.16) {
            var a = 18 + r() * 34;
            d += " L" + f1(x) + " " + y + " L" + f1(x + 3) + " " + f1(y - a) + " L" + f1(x + 7) + " " + f1(y + a * 0.45) + " L" + f1(x + 11) + " " + y;
            x += 11;
          } else {
            d += " L" + f1(x) + " " + f1(y + (r() - 0.5) * 5);
          }
        }
        out += '<path d="' + d + '" fill="none" stroke="' + P + '" stroke-width="' + (k === 2 ? 2.6 : 1.4) + '" opacity="' + (k === 2 ? 0.95 : 0.45) + '"/>';
      }
      return out;
    },
    foundations: function (r) { // schematic wires around an amplifier
      var out = "";
      for (var k = 0; k < 8; k++) {
        var x = 60 * (1 + Math.floor(r() * 9)), y = 50 * (1 + Math.floor(r() * 7)), d = "M" + x + " " + y;
        out += '<circle cx="' + x + '" cy="' + y + '" r="4" fill="' + P + '" opacity="0.8"/>';
        for (var i = 0; i < 4; i++) {
          if (i % 2 === 0) x = 60 * (1 + Math.floor(r() * 9)); else y = 50 * (1 + Math.floor(r() * 7));
          d += " L" + x + " " + y;
        }
        out += '<path d="' + d + '" fill="none" stroke="' + P + '" stroke-width="1.6" opacity="0.5"/>';
        out += '<circle cx="' + x + '" cy="' + y + '" r="4" fill="none" stroke="' + P + '" stroke-width="1.6" opacity="0.8"/>';
      }
      out += '<path d="M245 140 L245 260 L355 200 Z" fill="rgba(20,31,25,0.55)" stroke="' + P + '" stroke-width="2.6"/>';
      out += '<path d="M205 170 H245 M205 230 H245 M355 200 H400" stroke="' + P + '" stroke-width="2.6"/>';
      return out;
    },
    industry: function (r) { // chip die with pads and blocks
      var out = '<rect x="170" y="70" width="260" height="260" rx="6" fill="rgba(20,31,25,0.5)" stroke="' + P + '" stroke-width="2.4"/>';
      for (var i = 0; i < 9; i++) {
        var p = 88 + i * 28;
        out += '<path d="M' + (82 + p) + ' 70 V' + f1(20 + r() * 28) + " M" + (82 + p) + " 330 V" + f1(352 + r() * 28) +
          " M170 " + p + " H" + f1(110 + r() * 40) + " M430 " + p + " H" + f1(450 + r() * 40) + '" stroke="' + P + '" stroke-width="1.5" opacity="0.55"/>';
        out += '<rect x="' + (77 + p) + '" y="76" width="10" height="10" fill="' + P + '" opacity="0.8"/><rect x="' + (77 + p) + '" y="314" width="10" height="10" fill="' + P + '" opacity="0.8"/>';
        out += '<rect x="176" y="' + (p - 5) + '" width="10" height="10" fill="' + P + '" opacity="0.8"/><rect x="414" y="' + (p - 5) + '" width="10" height="10" fill="' + P + '" opacity="0.8"/>';
      }
      for (var b = 0; b < 6; b++) {
        var w = 40 + r() * 70, h = 30 + r() * 60;
        out += '<rect x="' + f1(198 + r() * (204 - w)) + '" y="' + f1(98 + r() * (204 - h)) + '" width="' + f1(w) + '" height="' + f1(h) +
          '" fill="' + P + '" opacity="' + f1(0.12 + r() * 0.25) + '" stroke="' + P + '" stroke-width="1"/>';
      }
      return out;
    },
    projects: function (r) { // network of nodes
      var pts = [], out = "", i, j;
      for (i = 0; i < 15; i++) pts.push([40 + r() * 520, 40 + r() * 320, 5 + r() * 12]);
      for (i = 0; i < pts.length; i++) {
        var near = pts.map(function (q, n) { return [n, Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])]; })
          .sort(function (a, b) { return a[1] - b[1]; }).slice(1, 3);
        for (j = 0; j < near.length; j++) {
          var q = pts[near[j][0]];
          out += '<path d="M' + f1(pts[i][0]) + " " + f1(pts[i][1]) + " L" + f1(q[0]) + " " + f1(q[1]) + '" stroke="' + P + '" stroke-width="1.4" opacity="0.45"/>';
        }
      }
      for (i = 0; i < pts.length; i++) {
        out += '<circle cx="' + f1(pts[i][0]) + '" cy="' + f1(pts[i][1]) + '" r="' + f1(pts[i][2]) + '" fill="' + (i % 4 === 0 ? P : "rgba(20,31,25,0.6)") + '" stroke="' + P + '" stroke-width="1.8"/>';
      }
      return out;
    },
    funding: function (r) { // rising bars
      var out = "", line = "";
      for (var i = 0; i < 10; i++) {
        var h = 40 + i * 22 + r() * 50, x = 62 + i * 49;
        out += '<rect x="' + x + '" y="' + f1(350 - h) + '" width="30" height="' + f1(h) + '" fill="' + P + '" opacity="' + f1(0.25 + i * 0.06) + '"/>';
        line += (i ? " L" : "M") + (x + 15) + " " + f1(330 - h);
      }
      return out + '<path d="' + line + '" fill="none" stroke="' + P + '" stroke-width="2.6"/><path d="M40 350 H560" stroke="' + P + '" stroke-width="1.6" opacity="0.6"/>';
    },
    notes: function (r) { // frequency-response curves
      var out = '<path d="M40 200 H560 M40 60 V340" stroke="' + P + '" stroke-width="1.4" opacity="0.5"/>';
      for (var k = 0; k < 4; k++) {
        var y0 = 90 + k * 22 + r() * 14, c1 = 150 + r() * 120, c2 = 330 + r() * 120, d = "";
        for (var x = 40; x <= 560; x += 10) {
          var y = y0 + (x > c1 ? (x - c1) * 0.45 : 0) + (x > c2 ? (x - c2) * 0.45 : 0);
          d += (x === 40 ? "M" : " L") + x + " " + f1(Math.min(y, 345));
        }
        out += '<path d="' + d + '" fill="none" stroke="' + P + '" stroke-width="' + (k === 1 ? 2.8 : 1.4) + '" opacity="' + (k === 1 ? 0.95 : 0.45) + '"/>';
      }
      return out;
    },
    events: function (r) { // calendar grid
      var out = "";
      for (var row = 0; row < 4; row++) {
        for (var c = 0; c < 7; c++) {
          var on = r() < 0.2;
          out += '<rect x="' + (104 + c * 58) + '" y="' + (84 + row * 62) + '" width="44" height="44" rx="5" fill="' + (on ? P : "rgba(20,31,25,0.35)") +
            '" opacity="' + (on ? 0.95 : 0.8) + '" stroke="' + P + '" stroke-width="1.3"/>';
        }
      }
      return out;
    }
  };

  function art(s) {
    var key = MOTIF[s.section] ? s.section : "papers";
    var seed = hash(String(s.id));
    var gid = "g" + seed.toString(36);
    return '<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + SEC_COLOR[key] + '"/><stop offset="1" stop-color="#141f19"/></linearGradient></defs>' +
      '<rect width="600" height="400" fill="url(#' + gid + ')"/>' + MOTIF[key](rng(seed)) + "</svg>";
  }

  function visual(s) {
    var img = s.image && safeImg(s.image.src);
    if (img) {
      return '<div class="visual"><img src="' + esc(img) + '" alt="' + esc(s.image.alt || "") + '" loading="lazy" data-fallback="' + esc(s.id) + '">' +
        (s.image.credit ? '<span class="credit">' + esc(s.image.credit) + "</span>" : "") + "</div>";
    }
    return '<div class="visual">' + art(s) + "</div>";
  }

  function kicker(s, withSection) {
    return '<p class="kicker">' +
      (withSection ? '<span class="kicker-sec"><span class="unread-dot"></span>' + esc(SEC[s.section].name) + "</span>" : '<span class="kicker-sec"><span class="unread-dot"></span></span>') +
      '<span class="kicker-date">' + esc(fmtDate(s.date)) + "</span></p>";
  }
  function sourceLine(s) {
    var src = s.source || {};
    return '<p class="source"><b>' + esc(src.name || host(src.url)) + "</b>" + (src.type ? " · " + esc(src.type) : "") + "</p>";
  }

  /* ---------- pages ---------- */
  function renderHome(app, data, stories) {
    if (!stories.length) { app.innerHTML = '<p class="notice">No stories yet.</p>'; return; }
    var lead = stories.filter(function (s) { return s.lead; })[0] || stories[0];
    var side = [], seen = {};
    seen[lead.section] = true;
    stories.forEach(function (s) {
      if (side.length < 3 && s !== lead && !seen[s.section]) { side.push(s); seen[s.section] = true; }
    });
    stories.forEach(function (s) { if (side.length < 3 && s !== lead && side.indexOf(s) === -1) side.push(s); });

    var h = '<p class="edition">Updated ' + esc(fmtDate(data.updated || stories[0].date, true)) + " · " + stories.length + " stories</p>";
    h += '<section class="top">';
    h += '<a class="card card-lead sec-' + esc(lead.section) + readCls(lead) + '" href="' + storyHref(lead) + '">' + visual(lead) +
      "<div>" + kicker(lead, true) + "<h2>" + esc(lead.title) + '</h2><p class="blurb">' + esc(lead.blurb) + "</p>" + sourceLine(lead) + "</div></a>";
    h += '<div class="top-side">';
    side.forEach(function (s) {
      h += '<a class="card card-med sec-' + esc(s.section) + readCls(s) + '" href="' + storyHref(s) + '">' + visual(s) +
        "<div>" + kicker(s, true) + "<h3>" + esc(s.title) + "</h3>" + sourceLine(s) + "</div></a>";
    });
    h += "</div></section>";

    SECTIONS.forEach(function (sec) {
      var all = stories.filter(function (s) { return s.section === sec.key; });
      // stories already shown in the top block are not repeated further down
      var list = all.filter(function (s) { return s !== lead && side.indexOf(s) === -1; });
      if (!list.length) return;
      var first = list[0], rest = list.slice(1, 5);
      h += '<section class="sec sec-' + sec.key + '" id="' + sec.key + '"><header class="sec-head"><h2><a href="' + sectionHref(sec.key) + '">' + esc(sec.name) +
        '</a></h2><a class="more" href="' + sectionHref(sec.key) + '">See all ' + all.length + " →</a></header>";
      h += '<div class="sec-body' + (rest.length ? "" : " solo") + '">';
      h += '<a class="card card-feature' + readCls(first) + '" href="' + storyHref(first) + '">' + visual(first) + kicker(first, false) +
        "<h3>" + esc(first.title) + '</h3><p class="blurb">' + esc(first.blurb) + "</p>" + sourceLine(first) + "</a>";
      if (rest.length) {
        h += '<ul class="sec-list">';
        rest.forEach(function (s) {
          h += '<li class="' + readCls(s).trim() + '"><a href="' + storyHref(s) + '">' + kicker(s, false) + '<span class="li-title">' + esc(s.title) + "</span>" + sourceLine(s) + "</a></li>";
        });
        h += "</ul>";
      }
      h += "</div></section>";
    });
    app.innerHTML = h;
  }

  function renderSection(app, data, stories) {
    var key = new URLSearchParams(location.search).get("s");
    var sec = SEC[key];
    if (!sec) { app.innerHTML = '<p class="notice">Section not found. <a href="index.html">Back to the front page</a>.</p>'; return; }
    document.title = sec.name + " · The Brief";
    var list = stories.filter(function (s) { return s.section === key; });
    var h = '<div class="sec-' + key + '"><header class="page-head"><p class="kicker"><span class="kicker-sec">' + list.length + " stories</span></p><h1>" +
      esc(sec.name) + "</h1><p>" + esc(sec.about) + '</p></header><ul class="rows">';
    list.forEach(function (s) {
      h += '<li><a class="card row' + readCls(s) + '" href="' + storyHref(s) + '">' + visual(s) + "<div>" + kicker(s, false) + "<h3>" + esc(s.title) +
        '</h3><p class="blurb">' + esc(s.blurb) + "</p>" + sourceLine(s) + "</div></a></li>";
    });
    h += "</ul></div>";
    if (!list.length) h += '<p class="notice">Nothing here yet.</p>';
    app.innerHTML = h;
  }

  function renderStory(app, data, stories) {
    var id = new URLSearchParams(location.search).get("id");
    var s = stories.filter(function (x) { return x.id === id; })[0];
    if (!s) { app.innerHTML = '<p class="notice">Story not found. <a href="index.html">Back to the front page</a>.</p>'; return; }
    document.title = s.title + " · The Brief";
    markRead(s.id);
    var src = s.source || {}, url = safeUrl(src.url);
    var paras = Array.isArray(s.summary) ? s.summary : [s.summary];

    var h = '<article class="story sec-' + esc(s.section) + '"><a class="back" href="index.html">← Front page</a>';
    h += '<p class="kicker"><a class="kicker-sec" href="' + sectionHref(s.section) + '">' + esc(SEC[s.section].name) + "</a></p>";
    var demo = safeDemo(s.demo);
    h += "<h1>" + esc(s.title) + '</h1><p class="standfirst">' + esc(s.blurb) + "</p>";
    if (demo) {
      h += '<div class="demo"><iframe id="demo-frame" src="' + esc(demo) + '" title="' + esc(s.title) + '"></iframe>' +
        '<a class="demo-open" href="' + esc(demo) + '">Open the visual on its own page →</a></div>';
    } else {
      h += visual(s);
    }
    h += '<dl class="facts">';
    if (s.people) h += "<div><dt>Who</dt><dd>" + esc(s.people) + "</dd></div>";
    h += "<div><dt>Source</dt><dd>" + esc(src.name || host(url)) + (src.type ? " · " + esc(src.type) : "") + "</dd></div>";
    if (src.published) h += "<div><dt>Published</dt><dd>" + esc(fmtDate(src.published, true)) + "</dd></div>";
    h += "<div><dt>Added</dt><dd>" + esc(fmtDate(s.date, true)) + "</dd></div></dl>";
    h += '<div class="prose">' + paras.filter(Boolean).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>";
    if (s.why) h += '<section class="callout"><h2>Why read it</h2><p>' + esc(s.why) + "</p></section>";
    if (s.caveats) h += '<section class="callout caveat"><h2>Caveats</h2><p>' + esc(s.caveats) + "</p></section>";
    if (url) {
      h += '<a class="btn-source" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Read the original at ' + esc(src.name || host(url)) +
        " →<small>" + esc(host(url)) + "</small></a>";
    }
    if (Array.isArray(s.tags) && s.tags.length) {
      h += '<ul class="tags">' + s.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    }
    var more = stories.filter(function (x) { return x.section === s.section && x !== s; }).slice(0, 4);
    if (more.length) {
      h += '<nav class="more-in"><header class="sec-head"><h2>More in ' + esc(SEC[s.section].name) + '</h2><a class="more" href="' + sectionHref(s.section) + '">See all →</a></header><ul class="sec-list">';
      more.forEach(function (x) {
        h += '<li class="' + readCls(x).trim() + '"><a href="' + storyHref(x) + '">' + kicker(x, false) + '<span class="li-title">' + esc(x.title) + "</span>" + sourceLine(x) + "</a></li>";
      });
      h += "</ul></nav>";
    }
    h += "</article>";
    app.innerHTML = h;
    var frame = document.getElementById("demo-frame");
    if (frame) {
      // the visual reports its own height so the frame fits without scrolling
      window.addEventListener("message", function (ev) {
        var hgt = ev.source === frame.contentWindow && ev.data && ev.data.briefHeight;
        if (typeof hgt === "number" && hgt > 100 && hgt < 6000) frame.style.height = Math.ceil(hgt) + "px";
      });
    }
  }

  /* ---------- boot ---------- */
  function buildNav(page) {
    var nav = document.getElementById("subnav");
    if (!nav) return;
    var cur = page === "section" ? new URLSearchParams(location.search).get("s") : (page === "home" ? "top" : "");
    var h = '<li><a href="index.html"' + (cur === "top" ? ' aria-current="page"' : "") + ">Front page</a></li>";
    SECTIONS.forEach(function (s) {
      h += '<li><a href="' + sectionHref(s.key) + '"' + (cur === s.key ? ' aria-current="page"' : "") + ">" + esc(s.name) + "</a></li>";
    });
    nav.innerHTML = h;
  }

  function boot() {
    var app = document.getElementById("app");
    var page = document.body.getAttribute("data-page");
    buildNav(page);
    fetch("data/stories.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        var stories = (data.stories || []).filter(function (s) { return s && s.id && s.title && SEC[s.section]; });
        // newest first; within one date keep file order (the routine adds new stories at the top)
        stories = stories.map(function (s, i) { return [s, i]; })
          .sort(function (a, b) { return a[0].date < b[0].date ? 1 : a[0].date > b[0].date ? -1 : a[1] - b[1]; })
          .map(function (p) { return p[0]; });
        ({ home: renderHome, section: renderSection, story: renderStory }[page] || renderHome)(app, data, stories);
        // if a picture fails to load, fall back to the generated cover
        Array.prototype.forEach.call(app.querySelectorAll("img[data-fallback]"), function (img) {
          img.addEventListener("error", function () {
            var s = stories.filter(function (x) { return x.id === img.getAttribute("data-fallback"); })[0];
            if (s && img.parentNode) img.parentNode.innerHTML = art(s);
          });
        });
      })
      .catch(function (e) {
        app.innerHTML = location.protocol === "file:"
          ? '<p class="notice">This page was opened as a file, and browsers do not let a file read the story list. Open the website address instead, or see README.md for a preview on this computer.</p>'
          : '<p class="notice">Could not load the stories (' + esc(e.message) + ").</p>";
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
