(function(){

;/* app/excalidraw-svg.js */
/* app/excalidraw-svg.js — a `.excalidraw` scene as a static SVG string (fork,
   Insights panel). Clean shapes, not Excalidraw's hand-drawn strokes: enough
   to read a diagram the agent drew without vendoring Excalidraw itself.
   Covers rectangle, diamond, ellipse, line, arrow (with heads), freedraw and
   text; every value reaching the markup is escaped or forced to a number.
   window.OMP_EXCALIDRAW = { toSvg(scene) → { svg, width, height } }, throws
   on a scene that is not Excalidraw JSON. */
(function () {
  const PAD = 24;
  const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // Colours: hex, rgb()/hsl() or a bare name; anything else falls back.
  const color = (c, d) => (typeof c === "string" && /^(#[0-9a-f]{3,8}|transparent|[a-z]+|(rgb|hsl)a?\([\d\s.,%]+\))$/i.test(c) ? c : d);
  const FONTS = { 1: "Virgil, 'Segoe Print', 'Comic Sans MS', cursive", 2: "Helvetica, Arial, sans-serif", 3: "'Cascadia Code', monospace" };

  function bounds(els) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const e of els) {
      const pts = Array.isArray(e.points) && e.points.length ? e.points : [[0, 0], [num(e.width), num(e.height)]];
      for (const [px, py] of pts) {
        const x = num(e.x) + num(px), y = num(e.y) + num(py);
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
    }
    return Number.isFinite(x0) ? { x0, y0, x1, y1 } : { x0: 0, y0: 0, x1: 0, y1: 0 };
  }

  function head(pts, atEnd, stroke, w) {
    const [a, b] = atEnd ? [pts[pts.length - 2], pts[pts.length - 1]] : [pts[1], pts[0]];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), len = 10 + 2 * w;
    const p = (s) => `${(b[0] - len * Math.cos(ang + s)).toFixed(1)},${(b[1] - len * Math.sin(ang + s)).toFixed(1)}`;
    return `<polyline points="${p(0.45)} ${b[0].toFixed(1)},${b[1].toFixed(1)} ${p(-0.45)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  function shape(e) {
    const x = num(e.x), y = num(e.y), w = num(e.width), h = num(e.height);
    const stroke = color(e.strokeColor, "#1e1e1e");
    const fill = e.fillStyle === "hachure" || e.fillStyle === "cross-hatch" || e.fillStyle === "solid" || e.fillStyle === "zigzag" ? color(e.backgroundColor, "transparent") : "transparent";
    const sw = Math.max(0.5, num(e.strokeWidth, 2));
    const dash = e.strokeStyle === "dashed" ? ` stroke-dasharray="${sw * 4} ${sw * 3}"` : e.strokeStyle === "dotted" ? ` stroke-dasharray="${sw} ${sw * 2.5}"` : "";
    const op = num(e.opacity, 100) / 100;
    const common = `stroke="${stroke}" stroke-width="${sw}"${dash}${op < 1 ? ` opacity="${op}"` : ""}`;
    const rot = num(e.angle) ? ` transform="rotate(${(num(e.angle) * 180 / Math.PI).toFixed(2)} ${(x + w / 2).toFixed(1)} ${(y + h / 2).toFixed(1)})"` : "";
    switch (e.type) {
      case "rectangle": case "frame": {
        const r = e.roundness ? Math.min(w, h) * 0.12 : 0;
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r.toFixed(1)}" fill="${fill}" ${common}${rot}/>`;
      }
      case "diamond":
        return `<polygon points="${x + w / 2},${y} ${x + w},${y + h / 2} ${x + w / 2},${y + h} ${x},${y + h / 2}" fill="${fill}" stroke-linejoin="round" ${common}${rot}/>`;
      case "ellipse":
        return `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${fill}" ${common}${rot}/>`;
      case "line": case "arrow": case "freedraw": {
        const pts = (Array.isArray(e.points) ? e.points : []).map(([px, py]) => [x + num(px), y + num(py)]);
        if (pts.length < 2) return "";
        const d = pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
        let out = `<polyline points="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${common}/>`;
        if (e.type === "arrow") {
          if (e.endArrowhead !== null) out += head(pts, true, stroke, sw);
          if (e.startArrowhead) out += head(pts, false, stroke, sw);
        }
        return out;
      }
      case "text": {
        const fs = num(e.fontSize, 20), lh = fs * num(e.lineHeight, 1.25);
        const lines = String(e.text ?? "").split("\n");
        const anchor = e.textAlign === "center" ? "middle" : e.textAlign === "right" ? "end" : "start";
        const tx = anchor === "middle" ? x + w / 2 : anchor === "end" ? x + w : x;
        const spans = lines.map((l, i) => `<tspan x="${tx.toFixed(1)}" y="${(y + i * lh + fs).toFixed(1)}">${esc(l) || " "}</tspan>`).join("");
        return `<text font-family="${esc(FONTS[e.fontFamily] ?? FONTS[1])}" font-size="${fs}" fill="${stroke}" text-anchor="${anchor}"${op < 1 ? ` opacity="${op}"` : ""}${rot}>${spans}</text>`;
      }
      default:
        return ""; // image, embeddable, …: not drawn
    }
  }

  function toSvg(scene) {
    if (!scene || typeof scene !== "object" || !Array.isArray(scene.elements)) throw new Error("not an Excalidraw scene (no elements array)");
    const els = scene.elements.filter((e) => e && !e.isDeleted);
    const b = bounds(els);
    const width = Math.ceil(b.x1 - b.x0 + 2 * PAD), height = Math.ceil(b.y1 - b.y0 + 2 * PAD);
    const bg = color(scene.appState?.viewBackgroundColor, "#ffffff");
    const body = els.map(shape).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${(b.x0 - PAD).toFixed(1)} ${(b.y0 - PAD).toFixed(1)} ${width} ${height}"><rect x="${(b.x0 - PAD).toFixed(1)}" y="${(b.y0 - PAD).toFixed(1)}" width="${width}" height="${height}" fill="${bg}"/>${body}</svg>`;
    return { svg, width, height };
  }

  window.OMP_EXCALIDRAW = { toSvg };
})();


;/* app/mermaid-blocks.js */
/* ═════════════════════════════════════════════════════════════════════
   app/mermaid-blocks.js — colored block look for Mermaid diagrams
   (window.OMP_MERMAID_BLOCKS), shared by Insights cards and ```mermaid
   blocks in chat (both draw through insights-diagrams.jsx's _IP_Diagram).
     config(read)           Mermaid initialize() options from the CSS tokens
     diagramType(src)       "flowchart", "sequence", … for the card's kind label
     kindOf(label)          "db", "auth", … from a node label, or null
     classFor(label)        the `ipk-*` class a node gets (kind, else a color)
     annotate(src, nodes)   src plus `class` lines that tag every node
     prepare(mermaid, src)  annotate() for flowcharts, src as is otherwise
     styleSheet()           CSS text: one theme color per kind
     graph(nodeIds, edgeIds) edges per node, pure
     decorate(svg)          sets each edge's length for the draw-in, returns
                            the graph for focus()
     focus(svg, g, id)      lights one node's edges (null clears)
   Shared look lives in layout/diagram.css. Colors are var(--…) tokens,
   so a theme switch restyles a drawn diagram without re-rendering it.
   ═════════════════════════════════════════════════════════════════════ */
(function () {
  /** `#rrggbb` (or `#rgb`) as [r, g, b], null for anything else. */
  function rgb(hex) {
    let h = String(hex ?? "").trim().replace(/^#/, "");
    if (h.length === 3) h = [...h].map(c => c + c).join("");
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  }

  /** `a` over `b` at weight `t` (0..1) as `#rrggbb`; `b` when either is not hex. */
  function mix(a, b, t) {
    const x = rgb(a), y = rgb(b);
    if (!x || !y) return b;
    return "#" + x.map((c, i) => Math.round(c * t + y[i] * (1 - t)).toString(16).padStart(2, "0")).join("");
  }

  /** Relative luminance of a hex color (0 dark … 1 light); 0 for anything
   *  else, which keeps Mermaid in dark mode. */
  function luminance(hex) {
    const v = rgb(hex);
    if (!v) return 0;
    const [r, g, b] = v.map(c => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /** Mermaid options. `read(name)` is a CSS custom property's value. */
  function config(read) {
    const bg = read("--bg-window") || "#111111";
    const tint = (name, t = 0.18) => mix(read(name), bg, t);
    const edge = (name, t = 0.6) => mix(read(name), bg, t);
    const pie = ["--cyan", "--lilac", "--accent", "--amber", "--rose", "--magenta", "--lime"].map(n => read(n) || read("--fg-3"));
    return {
      startOnLoad: false, securityLevel: "strict", theme: "base", look: "classic",
      // Layout is measured in this font and weight, so the CSS must not change their size.
      fontFamily: read("--font-sans") || "sans-serif", fontSize: 14,
      flowchart: { padding: 16, nodeSpacing: 48, rankSpacing: 56, wrappingWidth: 260, curve: "rounded" },
      themeVariables: {
        darkMode: luminance(bg) < 0.5, background: "transparent", fontSize: "14px",
        primaryColor: tint("--cyan"), primaryTextColor: read("--fg"), primaryBorderColor: edge("--cyan"),
        secondaryColor: tint("--lilac"), secondaryBorderColor: edge("--lilac"), secondaryTextColor: read("--fg"),
        tertiaryColor: tint("--accent"), tertiaryBorderColor: edge("--accent"), tertiaryTextColor: read("--fg"),
        lineColor: read("--fg-4"), textColor: read("--fg-2"), mainBkg: tint("--cyan"), nodeBorder: edge("--cyan"),
        clusterBkg: "transparent", clusterBorder: read("--line-bright"), edgeLabelBackground: bg, labelBackground: bg,
        noteBkgColor: tint("--amber"), noteTextColor: read("--fg"), noteBorderColor: edge("--amber"),
        actorBkg: tint("--cyan"), actorBorder: edge("--cyan"), actorTextColor: read("--fg"),
        signalColor: read("--fg-3"), signalTextColor: read("--fg-2"),
        ...Object.fromEntries(pie.map((c, i) => [`pie${i + 1}`, c])),
      },
    };
  }

  const TYPES = {
    flowchart: "flowchart", graph: "flowchart", sequencediagram: "sequence", classdiagram: "class",
    statediagram: "state", "statediagram-v2": "state", erdiagram: "er", gantt: "gantt", pie: "pie",
    journey: "journey", gitgraph: "git", mindmap: "mindmap", timeline: "timeline", quadrantchart: "quadrant",
    "xychart-beta": "xy chart", "sankey-beta": "sankey", "block-beta": "block", architecture: "architecture",
    "architecture-beta": "architecture", kanban: "kanban", packet: "packet", "packet-beta": "packet",
  };
  /** The diagram kind from the first keyword after front matter, `%%`
   *  comments and blank lines; "mermaid" when it is not one Mermaid names. */
  function diagramType(source) {
    const lines = String(source ?? "").split("\n");
    let i = 0;
    if (lines[0]?.trim() === "---") { i = 1; while (i < lines.length && lines[i].trim() !== "---") i++; i++; }
    for (; i < lines.length; i++) {
      const l = lines[i].trim();
      if (!l || l.startsWith("%%")) continue;
      return TYPES[l.split(/[\s;]/)[0].toLowerCase()] ?? "mermaid";
    }
    return "mermaid";
  }

  /* ── Node kinds ─────────────────────────────────────────────────────── */
  // Hue = the theme token that colors the block. Order matters: the first
  // pattern that matches wins, so "Redis Cache" is cache and "Auth Service"
  // is auth before "service" would make them servers. Patterns run on the
  // lowercased label with accents removed (Vietnamese labels work too).
  const KINDS = [
    ["user", "magenta", /^(the |an? |end )*(user|users|customer|customers|person|actor|admin|nguoi dung|khach hang)\b(?! (table|tables|record|records|data|store|list|service|api)\b)/],
    ["cache", "rose", /redis|cache|memcache|bo nho dem/],
    ["db", "lime", /database|\bdb\b|\btables?\b|sql|postgres|mongo|dynamo|cassandra|datastore|warehouse|storage|co so du lieu/],
    ["queue", "amber", /queue|kafka|rabbit|\bsqs\b|pub ?sub|broker|event bus|stream|hang doi|message/],
    ["auth", "rose", /auth|login|oauth|\bsso\b|jwt|token|permission|security|identity|xac thuc|dang nhap|phan quyen/],
    ["gateway", "amber", /gateway|proxy|load ?balancer|nginx|\bcdn\b|ingress|router/],
    ["mobile", "cyan", /mobile|\bios\b|android/],
    ["web", "cyan", /front ?end|\bui\b|\bweb|browser|client|\bspa\b|react|vue|giao dien|dashboard|website/],
    ["payment", "lime", /payment|stripe|billing|paypal|invoice|thanh toan/],
    ["mail", "cyan", /mail|smtp|\bsms\b|notification|push|thong bao/],
    ["external", "magenta", /external|third ?party|3rd|partner|webhook|ben thu|dich vu ngoai/],
    ["cloud", "cyan", /\baws\b|\bgcp\b|azure|cloud|\bs3\b|bucket|lambda/],
    ["monitor", "accent", /monitor|metric|\blogs?\b|logging|observab|grafana|prometheus|alert|telemetry|giam sat/],
    ["ai", "lilac", /\bai\b|llm|\bml\b|\bgpt|machine learning|\bmodel\b|agent/],
    ["file", "amber", /file|document|\bpdf\b|upload|report|tai lieu|bao cao/],
    ["job", "lilac", /cron|\bjobs?\b|schedul|worker|batch/],
    ["search", "cyan", /search|index|tim kiem/],
    ["logic", "lilac", /business|logic|domain|\bcore\b|nghiep vu|use ?case|controller|handler|process/],
    ["server", "accent", /backend|back-end|server|service|\bapi\b|microservice|rest\b|graphql|engine|may chu|dich vu/],
  ];
  // Blocks with no known kind take one of these, picked from the label text.
  const PALETTE = ["cyan", "lilac", "accent", "amber", "rose", "magenta"];

  const plain = label => String(label ?? "").replace(/<[^>]*>/g, " ").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d").toLowerCase();

  /** The kind of a node label ("db", "auth", …), null when none fits. */
  function kindOf(label) {
    const text = plain(label);
    return KINDS.find(([, , re]) => re.test(text))?.[0] ?? null;
  }

  /** The class a node gets: `ipk-<kind>`, or `ipk-c<n>` (color only) when no kind fits. */
  function classFor(label) {
    const kind = kindOf(label);
    if (kind) return `ipk-${kind}`;
    const text = plain(label);
    let h = 0;
    for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
    return `ipk-c${h % PALETTE.length}`;
  }

  /** `source` plus `class` lines that give every node its ipk class.
   *  `nodes` is [id, label] pairs; ids Mermaid would not read in a class list are skipped. */
  function annotate(source, nodes) {
    const byClass = new Map();
    for (const [id, label] of nodes) {
      if (!/^[\w-]+$/.test(id)) continue;
      const cls = classFor(label);
      if (!byClass.has(cls)) byClass.set(cls, []);
      byClass.get(cls).push(id);
    }
    if (!byClass.size) return source;
    return `${source}\n${[...byClass].map(([cls, ids]) => `class ${ids.join(",")} ${cls}`).join("\n")}\n`;
  }

  /** Source ready to render. A flowchart is parsed once to read its node
   *  labels, so the icons exist while Mermaid measures the nodes (the
   *  node boxes then fit label and icon). A parse error is left for
   *  render() to report. */
  async function prepare(mermaid, source) {
    if (diagramType(source) !== "flowchart") return source;
    try {
      const diagram = await mermaid.mermaidAPI.getDiagramFromText(source);
      return annotate(source, [...diagram.db.getVertices()].map(([id, v]) => [id, v.text]));
    } catch (_) {
      return source;
    }
  }

  /** CSS for the per-kind color and the colors of unknown kinds. */
  function styleSheet() {
    const node = cls => `svg[id^="ip-mmd-"] .node.${cls}`;
    const kinds = KINDS.map(([kind, hue]) => `${node(`ipk-${kind}`)} { --k: var(--${hue}); }`);
    const colors = PALETTE.map((hue, i) => `${node(`ipk-c${i}`)} { --k: var(--${hue}); }`);
    return [...kinds, ...colors].join("\n");
  }

  /** Graph of a drawn flowchart: `nodeIds` its node ids, `edgeIds`
   *  Mermaid's edge ids (`L_<from>_<to>_<n>`; ids may hold `_`, so each
   *  split is checked against the known nodes). Unparsable edges are left
   *  out. `edgesOf[node]` = indexes into `edges`. */
  function graph(nodeIds, edgeIds) {
    const known = new Set(nodeIds);
    const edges = [];
    edgeIds.forEach((raw, index) => {
      const m = /^L_(.+)_\d+$/.exec(raw ?? "");
      if (!m) return;
      const parts = m[1].split("_");
      for (let k = 1; k < parts.length; k++) {
        const from = parts.slice(0, k).join("_"), to = parts.slice(k).join("_");
        if (known.has(from) && known.has(to)) { edges.push({ from, to, index }); return; }
      }
    });
    const edgesOf = {};
    edges.forEach((e, i) => { (edgesOf[e.from] ??= []).push(i); if (e.to !== e.from) (edgesOf[e.to] ??= []).push(i); });
    return { edges, edgesOf };
  }

  // `<svg id>-flowchart-<node>-<n>` → `<node>`.
  const nodeIdOf = (svgId, el) => {
    const m = new RegExp(`^${svgId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-flowchart-(.+)-\\d+$`).exec(el.id);
    return m ? m[1] : null;
  };

  /** Prepare a freshly drawn `svg`: each edge gets its length as `--ip-len`
   *  (the draw-in), the svg `ip-drawing` for the first 900ms. Returns what
   *  focus() needs. */
  function decorate(svg) {
    const nodeEls = [...svg.querySelectorAll("g.node")];
    const nodeIds = nodeEls.map(el => nodeIdOf(svg.id, el));
    const edgeEls = [...svg.querySelectorAll("path[data-edge]")];
    const g = graph(nodeIds.filter(Boolean), edgeEls.map(el => el.dataset.id));
    nodeEls.forEach((el, i) => { if (nodeIds[i]) el.dataset.node = nodeIds[i]; });
    for (const el of edgeEls) {
      const len = el.getTotalLength?.();
      if (len) el.style.setProperty("--ip-len", `${Math.ceil(len)}`);
    }
    svg.classList.add("ip-drawing");
    setTimeout(() => svg.classList.remove("ip-drawing"), 900);
    return { ...g, edgeEls, nodeEls };
  }

  /** Light the edges of node `id` and the nodes at their other ends; null
   *  clears. A node without edges clears too. */
  function focus(svg, g, id) {
    const lit = id ? g.edgesOf[id] ?? [] : [];
    svg.classList.toggle("ip-focusing", lit.length > 0);
    const near = new Set([id]);
    g.edgeEls.forEach(el => el.classList.remove("ip-lit"));
    for (const i of lit) {
      const e = g.edges[i];
      g.edgeEls[e.index]?.classList.add("ip-lit");
      near.add(e.from); near.add(e.to);
    }
    for (const el of g.nodeEls) el.classList.toggle("ip-near", lit.length > 0 && near.has(el.dataset.node));
  }

  window.OMP_MERMAID_BLOCKS = { config, mix, luminance, diagramType, kindOf, classFor, annotate, prepare, styleSheet, graph, decorate, focus };
})();


;/* app/insights-filter.js */
(function () {
  function filterSources(items, labelOf, query) {
    const needle = query.trim().toLowerCase();
    const visible = needle ? items.filter(it => `${labelOf(it)} ${it.file}`.toLowerCase().includes(needle)) : items;
    return { visible, needle, showSearch: items.length > 3 };
  }

  function filterDocContent(doc, query) {
    const needle = query.trim().toLowerCase();
    const sections = (doc.sections ?? []).filter(s =>
      !needle || s.heading?.toLowerCase().includes(needle) || (s.points ?? []).some(p => p.toLowerCase().includes(needle))
    );
    const requirements = (doc.requirements ?? []).filter(r =>
      !needle || r.id?.toLowerCase().includes(needle) || r.text?.toLowerCase().includes(needle) || String(r.priority ?? "").toLowerCase().includes(needle)
    );
    return { sections, requirements, noMatch: Boolean(needle && !sections.length && !requirements.length) };
  }

  const api = { filterSources, filterDocContent };
  if (typeof window !== "undefined") window.OMP_INSIGHTS_FILTER = api;
  if (typeof module !== "undefined") module.exports = api;
})();


;/* design/insights-diagrams.jsx */
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t["return"] || t["return"](); } finally { if (u) throw o; } } }; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* ═════════════════════════════════════════════════════════════════════
   design/insights-diagrams.jsx — Insights diagram cards (fork): Mermaid
   blocks, SVG, PNG, Excalidraw and sandboxed HTML diagrams with
   per-card collapse, collapse/expand all, floating zoom and copy.
   ═════════════════════════════════════════════════════════════════════ */

var _window = window,
  _IPD_Icon = _window.Icon;
var _ipMermaid = null;
/** Loads the vendored Mermaid once, themed from the current CSS tokens. */
function _ipLoadMermaid() {
  if (!_ipMermaid) {
    _ipMermaid = new Promise(function (resolve, reject) {
      if (window.mermaid) return resolve(window.mermaid);
      var s = document.createElement("script");
      s.src = "mermaid.min.js";
      s.onload = function () {
        return resolve(window.mermaid);
      };
      s.onerror = function () {
        _ipMermaid = null;
        reject(new Error("Could not load mermaid.min.js"));
      };
      document.head.appendChild(s);
    }).then(function (m) {
      var css = {
        getPropertyValue: function getPropertyValue(name) {
          return window.__cdxCssValue(document.getElementById("cdx-root"), name);
        }
      };
      m.initialize(window.OMP_MERMAID_BLOCKS.config(function (name) {
        return css.getPropertyValue(name).trim();
      }));
      var kinds = document.createElement("style");
      kinds.textContent = window.OMP_MERMAID_BLOCKS.styleSheet();
      document.head.appendChild(kinds);
      return m;
    });
  }
  return _ipMermaid;
}
var _ipQueue = Promise.resolve();
var _ipSeq = 0;
var _ipSvgCache = new Map();
function _ipRender(source) {
  var key = "".concat(document.documentElement.className, "|").concat(matchMedia("(prefers-color-scheme: dark)").matches, "|").concat(source);
  var hit = _ipSvgCache.get(key);
  if (hit) return Promise.resolve(hit);
  return _ipRenderFresh(source).then(function (r) {
    if (_ipSvgCache.size > 120) _ipSvgCache.clear();
    _ipSvgCache.set(key, r);
    return r;
  });
}
function _ipRenderFresh(source) {
  var id = "ip-mmd-".concat(++_ipSeq);
  var run = _ipQueue.then(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var m, _t, _t2;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.n) {
        case 0:
          _context.n = 1;
          return _ipLoadMermaid();
        case 1:
          m = _context.v;
          _t = m;
          _t2 = id;
          _context.n = 2;
          return window.OMP_MERMAID_BLOCKS.prepare(m, source);
        case 2:
          return _context.a(2, _t.render.call(_t, _t2, _context.v, window.__cdxMeasureBox()));
      }
    }, _callee);
  })))["catch"](function (e) {
    var _document$getElementB;
    (_document$getElementB = document.getElementById("d".concat(id))) === null || _document$getElementB === void 0 || _document$getElementB.remove();
    throw e;
  });
  _ipQueue = run["catch"](function () {});
  return run;
}

/** The card title: `%% title: X` (Mermaid), `<title>` (SVG/HTML), else file stem. */
function _ipDiagramTitle(source, file) {
  var _exec;
  var m = (_exec = /^\s*%%\s*title\s*:\s*(.+)$/im.exec(source !== null && source !== void 0 ? source : "")) !== null && _exec !== void 0 ? _exec : /<title[^>]*>([^<]{1,200})<\/title>/i.exec(source !== null && source !== void 0 ? source : "");
  return m ? m[1].trim() : String(file).replace(/\.[a-z]+$/i, "");
}
var _IP_SKILLS = [{
  id: "mermaidjs-v11",
  label: "Mermaid",
  hint: "flow, sequence, state, ER, gantt",
  ext: "mmd",
  how: "Write the Mermaid source itself (no rendering), first line `%% title: <name>`."
}, {
  id: "diagram-design",
  label: "Diagram design",
  hint: "swimlane, journey, timeline, tables",
  ext: "svg",
  how: "Save the finished diagram as standalone SVG (or HTML if it needs CSS), with a <title>."
}, {
  id: "architecture-diagram",
  label: "Architecture",
  hint: "system / infra, dark SVG",
  ext: "html",
  how: "Save the standalone HTML file, with a <title>."
}, {
  id: "tech-graph",
  label: "Tech graph",
  hint: "publish-grade SVG + PNG",
  ext: "svg",
  how: "Save the SVG (a PNG beside it is fine), with a <title>."
}, {
  id: "excalidraw",
  label: "Excalidraw",
  hint: "whiteboard sketch",
  ext: "excalidraw",
  how: "Save the .excalidraw scene JSON."
}, {
  id: "preview",
  label: "Visual walkthrough",
  hint: "HTML walkthrough / slides",
  ext: "html",
  how: "Save the self-contained HTML page (no CDN scripts: it is shown without JavaScript), with a <title>."
}];
function _ipSkillText(s) {
  if (s.id === "mermaidjs-v11") return {
    label: s.label,
    hint: OMP_TR("flow, sequence, state, ER, gantt")
  };
  if (s.id === "diagram-design") return {
    label: OMP_TR("Diagram design"),
    hint: OMP_TR("swimlane, journey, timeline, tables")
  };
  if (s.id === "architecture-diagram") return {
    label: OMP_TR("Architecture"),
    hint: OMP_TR("system / infra, dark SVG")
  };
  if (s.id === "tech-graph") return {
    label: OMP_TR("Tech graph"),
    hint: OMP_TR("publish-grade SVG + PNG")
  };
  if (s.id === "excalidraw") return {
    label: s.label,
    hint: OMP_TR("whiteboard sketch")
  };
  if (s.id === "preview") return {
    label: OMP_TR("Visual walkthrough"),
    hint: OMP_TR("HTML walkthrough / slides")
  };
  return s;
}
function _ipSkillPrompt(skill) {
  return "Use the `".concat(skill.id, "` skill (load it; if it is not loaded, read its SKILL.md under ~/.agents/skills or ~/.hermes/skills) to draw: <what to draw, or attach the spec>.\n") + "Save the result into this project's docs/insights/diagrams/<kebab-name>.".concat(skill.ext, ", one diagram per file. ").concat(skill.how, " ") + "The Insights panel shows that folder.";
}
function _ipCopy(text) {
  var _navigator$clipboard;
  (_navigator$clipboard = navigator.clipboard) === null || _navigator$clipboard === void 0 || _navigator$clipboard.writeText(text)["catch"](function () {});
}
var _IP_ZOOMS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3];
function _ipUseDiagram(_ref2) {
  var kind = _ref2.kind,
    source = _ref2.source,
    data = _ref2.data,
    error = _ref2.error,
    _ref2$enabled = _ref2.enabled,
    enabled = _ref2$enabled === void 0 ? true : _ref2$enabled;
  var _React$useState = React.useState(function () {
      return error ? {
        err: error
      } : null;
    }),
    _React$useState2 = _slicedToArray(_React$useState, 2),
    out = _React$useState2[0],
    setOut = _React$useState2[1];
  var renderedKeyRef = React.useRef(null);
  var key = "".concat(kind, "\0").concat(error !== null && error !== void 0 ? error : "", "\0").concat(source !== null && source !== void 0 ? source : "", "\0").concat(data !== null && data !== void 0 ? data : "");
  React.useEffect(function () {
    if (error) {
      renderedKeyRef.current = key;
      setOut({
        err: error
      });
      return;
    }
    if (!enabled) return;
    if (renderedKeyRef.current === key) return;
    var live = true;
    try {
      if (kind === "mermaid") {
        setOut(null);
        _ipRender(source).then(function (r) {
          if (live) {
            renderedKeyRef.current = key;
            setOut({
              mermaid: r.svg
            });
          }
        }, function (e) {
          if (live) {
            var _e$message;
            renderedKeyRef.current = key;
            setOut({
              err: String((_e$message = e === null || e === void 0 ? void 0 : e.message) !== null && _e$message !== void 0 ? _e$message : e)
            });
          }
        });
      } else if (kind === "png") {
        renderedKeyRef.current = key;
        setOut({
          img: "data:image/png;base64,".concat(data)
        });
      } else if (kind === "svg") {
        renderedKeyRef.current = key;
        setOut({
          img: "data:image/svg+xml;charset=utf-8,".concat(encodeURIComponent(source))
        });
      } else if (kind === "excalidraw") {
        renderedKeyRef.current = key;
        setOut({
          img: "data:image/svg+xml;charset=utf-8,".concat(encodeURIComponent(window.OMP_EXCALIDRAW.toSvg(JSON.parse(source)).svg))
        });
      } else if (kind === "html") {
        renderedKeyRef.current = key;
        setOut({
          html: source
        });
      } else {
        renderedKeyRef.current = key;
        setOut({
          err: "unknown kind ".concat(kind)
        });
      }
    } catch (e) {
      var _e$message2;
      renderedKeyRef.current = key;
      setOut({
        err: String((_e$message2 = e === null || e === void 0 ? void 0 : e.message) !== null && _e$message2 !== void 0 ? _e$message2 : e)
      });
    }
    return function () {
      live = false;
    };
  }, [kind, source, data, error, enabled, key]);
  return out;
}
var _IP_Diagram = React.memo(function _IP_Diagram(_ref3) {
  var file = _ref3.file,
    _ref3$kind = _ref3.kind,
    kind = _ref3$kind === void 0 ? "mermaid" : _ref3$kind,
    source = _ref3.source,
    data = _ref3.data,
    error = _ref3.error,
    _onDelete = _ref3.onDelete,
    _ref3$isOpen = _ref3.isOpen,
    isOpen = _ref3$isOpen === void 0 ? true : _ref3$isOpen,
    onToggle = _ref3.onToggle;
  var Delete = window._IP_Delete;
  var _React$useState3 = React.useState(isOpen),
    _React$useState4 = _slicedToArray(_React$useState3, 2),
    localOpen = _React$useState4[0],
    setLocalOpen = _React$useState4[1];
  var _React$useState5 = React.useState(null),
    _React$useState6 = _slicedToArray(_React$useState5, 2),
    zoom = _React$useState6[0],
    setZoom = _React$useState6[1];
  var _React$useState7 = React.useState(false),
    _React$useState8 = _slicedToArray(_React$useState7, 2),
    max = _React$useState8[0],
    setMax = _React$useState8[1];
  var _React$useState9 = React.useState(false),
    _React$useState0 = _slicedToArray(_React$useState9, 2),
    showSrc = _React$useState0[0],
    setShowSrc = _React$useState0[1];
  var _React$useState1 = React.useState(""),
    _React$useState10 = _slicedToArray(_React$useState1, 2),
    copied = _React$useState10[0],
    setCopied = _React$useState10[1];
  var cardRef = React.useRef(null);
  var view = React.useRef(null);
  var drag = React.useRef(null);
  var graph = React.useRef(null);
  var open = max || (onToggle ? isOpen : localOpen);
  var out = _ipUseDiagram({
    kind: kind,
    source: source,
    data: data,
    error: error,
    enabled: open
  });
  var toggle = function toggle() {
    if (max) return;
    if (onToggle) onToggle(file);else setLocalOpen(function (v) {
      return !v;
    });
  };
  React.useEffect(function () {
    if (!copied) return;
    var id = setTimeout(function () {
      return setCopied("");
    }, 1400);
    return function () {
      return clearTimeout(id);
    };
  }, [copied]);
  React.useLayoutEffect(function () {
    var _view$current;
    if (!open || showSrc) {
      graph.current = null;
      return;
    }
    var svg = (out === null || out === void 0 ? void 0 : out.mermaid) && ((_view$current = view.current) === null || _view$current === void 0 ? void 0 : _view$current.querySelector(".ip-mmd svg"));
    graph.current = svg ? _objectSpread({
      svg: svg
    }, window.OMP_MERMAID_BLOCKS.decorate(svg)) : null;
  }, [open, out === null || out === void 0 ? void 0 : out.mermaid, showSrc]);
  var onOver = function onOver(e) {
    var _e$target$closest, _e$target, _node$dataset$node;
    var g = graph.current;
    if (!g || drag.current) return;
    var node = (_e$target$closest = (_e$target = e.target).closest) === null || _e$target$closest === void 0 ? void 0 : _e$target$closest.call(_e$target, "g.node");
    window.OMP_MERMAID_BLOCKS.focus(g.svg, g, (_node$dataset$node = node === null || node === void 0 ? void 0 : node.dataset.node) !== null && _node$dataset$node !== void 0 ? _node$dataset$node : null);
  };
  React.useLayoutEffect(function () {
    var _view$current2, _el$viewBox, _el$getBBox;
    if (!open || showSrc) return;
    var el = (_view$current2 = view.current) === null || _view$current2 === void 0 ? void 0 : _view$current2.querySelector("svg, img");
    if (!el) return;
    var natural = el.tagName === "IMG" ? el.naturalWidth : ((_el$viewBox = el.viewBox) === null || _el$viewBox === void 0 || (_el$viewBox = _el$viewBox.baseVal) === null || _el$viewBox === void 0 ? void 0 : _el$viewBox.width) || ((_el$getBBox = el.getBBox) === null || _el$getBBox === void 0 ? void 0 : _el$getBBox.call(el).width) || 0;
    el.style.maxWidth = zoom == null ? "100%" : "none";
    el.style.width = zoom == null || !natural ? "" : "".concat(Math.round(natural * zoom), "px");
    el.style.height = "auto";
  }, [open, zoom, out, showSrc]);
  window._wpUseDialog(cardRef, max, function () {
    return setMax(false);
  }, {
    inertRoot: true
  });
  var step = function step(dir) {
    return setZoom(function (z) {
      var cur = z !== null && z !== void 0 ? z : 1,
        i = _IP_ZOOMS.findIndex(function (v) {
          return v >= cur - 1e-6;
        });
      return _IP_ZOOMS[Math.max(0, Math.min(_IP_ZOOMS.length - 1, (i < 0 ? _IP_ZOOMS.length - 1 : i) + dir))];
    });
  };
  var onWheel = function onWheel(e) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      step(e.deltaY < 0 ? 1 : -1);
    }
  };
  var onDown = function onDown(e) {
    if (e.button !== 0 || !view.current) return;
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      l: view.current.scrollLeft,
      t: view.current.scrollTop
    };
  };
  var onMove = function onMove(e) {
    var d = drag.current;
    if (!d || !view.current) return;
    view.current.scrollLeft = d.l - (e.clientX - d.x);
    view.current.scrollTop = d.t - (e.clientY - d.y);
  };
  var title = React.useMemo(function () {
    return _ipDiagramTitle(source, file);
  }, [source, file]);
  var kindLabel = React.useMemo(function () {
    return kind === "mermaid" ? window.OMP_MERMAID_BLOCKS.diagramType(source) : kind;
  }, [kind, source]);
  var text = kind !== "png" && source != null;
  var zoomable = out && (out.mermaid || out.img);
  var canvas = showSrc && text ? /*#__PURE__*/React.createElement("pre", {
    className: "ip-src mono"
  }, source) : !out ? /*#__PURE__*/React.createElement("span", {
    className: "wp-loading"
  }, OMP_TR("rendering…")) : out.err ? text ? /*#__PURE__*/React.createElement("pre", {
    className: "ip-src mono"
  }, source) : null : out.html != null ? /*#__PURE__*/React.createElement("iframe", {
    className: "ip-frame",
    sandbox: "",
    title: title,
    srcDoc: out.html
  }) : /*#__PURE__*/React.createElement("div", {
    className: "ip-view-wrap"
  }, /*#__PURE__*/React.createElement("div", {
    ref: view,
    className: "ip-view".concat(zoom == null ? " fit" : "").concat(out.mermaid ? " ip-sheet" : ""),
    onWheel: onWheel,
    onPointerOver: onOver,
    onPointerLeave: function onPointerLeave(e) {
      drag.current = null;
      onOver(e);
    },
    onPointerDown: onDown,
    onPointerMove: onMove,
    onPointerUp: function onPointerUp() {
      drag.current = null;
    }
  }, out.mermaid ? /*#__PURE__*/React.createElement("div", {
    className: "ip-mmd",
    dangerouslySetInnerHTML: {
      __html: out.mermaid
    }
  }) : /*#__PURE__*/React.createElement("img", {
    src: out.img,
    alt: title,
    draggable: false
  })), zoomable && !showSrc && /*#__PURE__*/React.createElement("div", {
    className: "ip-zoom-float",
    role: "group",
    "aria-label": OMP_TR("Zoom")
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": OMP_TR("Zoom out"),
    onClick: function onClick() {
      return step(-1);
    }
  }, /*#__PURE__*/React.createElement(_IPD_Icon, {
    name: "minus",
    size: 11
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "mono ip-zoom-fit",
    title: OMP_TR("Toggle Fit / 100%"),
    onClick: function onClick() {
      return setZoom(function (z) {
        return z == null ? 1 : null;
      });
    }
  }, zoom == null ? OMP_TR("Fit") : "".concat(Math.round(zoom * 100), "%")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": OMP_TR("Zoom in"),
    onClick: function onClick() {
      return step(1);
    }
  }, /*#__PURE__*/React.createElement(_IPD_Icon, {
    name: "plus",
    size: 11
  }))));
  var card = /*#__PURE__*/React.createElement("figure", {
    ref: cardRef,
    tabIndex: max ? -1 : undefined,
    role: max ? "dialog" : undefined,
    "aria-modal": max ? "true" : undefined,
    "aria-label": max ? title : undefined,
    className: "ip-card ip-diagram".concat(max ? " max" : "").concat(!open ? " collapsed" : "")
  }, /*#__PURE__*/React.createElement("figcaption", {
    className: "ip-card-head"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "ip-diagram-toggle",
    "aria-expanded": open,
    disabled: max,
    title: open ? OMP_TR("Collapse {file}", {
      file: file
    }) : OMP_TR("Expand {file}", {
      file: file
    }),
    onClick: toggle
  }, /*#__PURE__*/React.createElement("span", {
    className: "ip-chev",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement(_IPD_Icon, {
    name: "chev",
    size: 12
  })), /*#__PURE__*/React.createElement("span", {
    className: "ip-diagram-name",
    title: file
  }, title), /*#__PURE__*/React.createElement("span", {
    className: "ip-kind"
  }, kindLabel)), /*#__PURE__*/React.createElement("div", {
    className: "ip-card-actions"
  }, open && text && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost small",
    "aria-pressed": showSrc,
    onClick: function onClick() {
      return setShowSrc(function (v) {
        return !v;
      });
    }
  }, showSrc ? OMP_TR("Diagram") : OMP_TR("Code")), open && text && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost small",
    title: OMP_TR("Copy source"),
    onClick: function onClick() {
      _ipCopy(source);
      setCopied("src");
    }
  }, copied === "src" ? OMP_TR("Copied") : OMP_TR("Copy")), open && (out === null || out === void 0 ? void 0 : out.mermaid) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost small",
    title: OMP_TR("Copy as SVG"),
    onClick: function onClick() {
      _ipCopy(out.mermaid);
      setCopied("svg");
    }
  }, copied === "svg" ? OMP_TR("SVG copied") : "SVG"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost small",
    "aria-pressed": max,
    title: max ? OMP_TR("Close fullscreen (Esc)") : OMP_TR("Fullscreen"),
    onClick: function onClick() {
      return setMax(function (v) {
        return !v;
      });
    }
  }, max ? OMP_TR("Close") : OMP_TR("Expand")), _onDelete && !max && Delete && /*#__PURE__*/React.createElement(Delete, {
    label: file,
    onDelete: function onDelete() {
      return _onDelete("diagrams/".concat(file));
    }
  }))), /*#__PURE__*/React.createElement("div", {
    className: "ip-diagram-collapse"
  }, open && /*#__PURE__*/React.createElement("div", {
    className: "ip-diagram-inner"
  }, (out === null || out === void 0 ? void 0 : out.err) && /*#__PURE__*/React.createElement("div", {
    className: "wp-note err"
  }, /*#__PURE__*/React.createElement(_IPD_Icon, {
    name: "warn",
    size: 12
  }), " ", file, ": ", out.err), canvas)));
  if (max && typeof document !== "undefined" && typeof ReactDOM !== "undefined") {
    return ReactDOM.createPortal(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "ip-max-scrim",
      onClick: function onClick() {
        return setMax(false);
      },
      "aria-hidden": "true"
    }), card), document.getElementById("cdx-root"));
  }
  return card;
});

/** "New diagram" menu: drafts a prompt for the picked skill into the composer. */
function _IP_NewDiagram(_ref4) {
  var onAsk = _ref4.onAsk;
  var _React$useState11 = React.useState(false),
    _React$useState12 = _slicedToArray(_React$useState11, 2),
    open = _React$useState12[0],
    setOpen = _React$useState12[1];
  var rootRef = React.useRef(null);
  var triggerRef = React.useRef(null);
  var menuRef = React.useRef(null);
  var close = React.useCallback(function () {
    var _triggerRef$current;
    var refocus = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : true;
    setOpen(false);
    if (refocus) (_triggerRef$current = triggerRef.current) === null || _triggerRef$current === void 0 || _triggerRef$current.focus();
  }, []);
  window.usePopoverDismiss(open, rootRef, function () {
    return close(false);
  }, close);
  React.useEffect(function () {
    if (!open) return undefined;
    var raf = requestAnimationFrame(function () {
      var _menuRef$current;
      return (_menuRef$current = menuRef.current) === null || _menuRef$current === void 0 || (_menuRef$current = _menuRef$current.querySelector('[role="menuitem"]')) === null || _menuRef$current === void 0 ? void 0 : _menuRef$current.focus();
    });
    return function () {
      return cancelAnimationFrame(raf);
    };
  }, [open]);
  return /*#__PURE__*/React.createElement("div", {
    className: "ip-new",
    ref: rootRef
  }, /*#__PURE__*/React.createElement("button", {
    ref: triggerRef,
    type: "button",
    className: "btn primary small",
    "aria-haspopup": "menu",
    "aria-expanded": open,
    onClick: function onClick() {
      return setOpen(function (v) {
        return !v;
      });
    }
  }, /*#__PURE__*/React.createElement(_IPD_Icon, {
    name: "plus",
    size: 12
  }), " ", OMP_TR("New diagram")), open && /*#__PURE__*/React.createElement("div", {
    ref: menuRef,
    className: "ip-new-menu",
    role: "menu",
    onKeyDown: function onKeyDown(e) {
      return window.menuKeyNav(e, menuRef.current, '[role="menuitem"]', function () {
        return close(true);
      });
    }
  }, _IP_SKILLS.map(function (s) {
    var meta = _ipSkillText(s);
    return /*#__PURE__*/React.createElement("button", {
      key: s.id,
      type: "button",
      role: "menuitem",
      onClick: function onClick() {
        close(false);
        onAsk(_ipSkillPrompt(s));
      }
    }, /*#__PURE__*/React.createElement("span", null, meta.label, " ", /*#__PURE__*/React.createElement("span", {
      className: "ip-kind"
    }, ".", s.ext)), /*#__PURE__*/React.createElement("span", {
      className: "ip-new-hint"
    }, meta.hint, " \xB7 ", /*#__PURE__*/React.createElement("span", {
      className: "mono"
    }, s.id)));
  })));
}
function _IP_Diagrams(_ref5) {
  var diagrams = _ref5.diagrams,
    onAsk = _ref5.onAsk,
    onDelete = _ref5.onDelete;
  var _React$useState13 = React.useState(""),
    _React$useState14 = _slicedToArray(_React$useState13, 2),
    q = _React$useState14[0],
    setQ = _React$useState14[1];
  var _React$useState15 = React.useState(function () {
      return new Set();
    }),
    _React$useState16 = _slicedToArray(_React$useState15, 2),
    expanded = _React$useState16[0],
    setExpanded = _React$useState16[1];
  var needle = q.trim().toLowerCase();
  var shown = React.useMemo(function () {
    return needle ? diagrams.filter(function (d) {
      return "".concat(_ipDiagramTitle(d.source, d.file), " ").concat(d.file, " ").concat(d.kind).toLowerCase().includes(needle);
    }) : diagrams;
  }, [diagrams, needle]);
  var allCollapsed = shown.length > 0 && shown.every(function (d) {
    return !expanded.has(d.file);
  });
  var toggleOne = React.useCallback(function (file) {
    return setExpanded(function (prev) {
      var next = new Set(prev);
      if (next.has(file)) next["delete"](file);else next.add(file);
      return next;
    });
  }, []);
  var toggleAll = function toggleAll() {
    return setExpanded(function (prev) {
      var next = new Set(prev);
      if (allCollapsed) {
        var _iterator = _createForOfIteratorHelper(shown),
          _step;
        try {
          for (_iterator.s(); !(_step = _iterator.n()).done;) {
            var d = _step.value;
            next.add(d.file);
          }
        } catch (err) {
          _iterator.e(err);
        } finally {
          _iterator.f();
        }
      } else {
        var _iterator2 = _createForOfIteratorHelper(shown),
          _step2;
        try {
          for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
            var _d = _step2.value;
            next["delete"](_d.file);
          }
        } catch (err) {
          _iterator2.e(err);
        } finally {
          _iterator2.f();
        }
      }
      return next;
    });
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "ip-diagrams"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ip-filter"
  }, diagrams.length > 1 && /*#__PURE__*/React.createElement("input", {
    type: "search",
    placeholder: OMP_TR("Filter {n} diagrams…", {
      n: diagrams.length
    }),
    value: q,
    onChange: function onChange(e) {
      return setQ(e.target.value);
    },
    "aria-label": OMP_TR("filter diagrams")
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1
    }
  }), shown.length > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost small ip-collapse-all".concat(allCollapsed ? " is-collapsed" : ""),
    onClick: toggleAll,
    title: allCollapsed ? OMP_TR("Expand all diagrams") : OMP_TR("Collapse all diagrams")
  }, /*#__PURE__*/React.createElement(_IPD_Icon, {
    name: "chev",
    size: 11
  }), /*#__PURE__*/React.createElement("span", null, allCollapsed ? OMP_TR("Expand all") : OMP_TR("Collapse all"))), onAsk && /*#__PURE__*/React.createElement(_IP_NewDiagram, {
    onAsk: onAsk
  })), shown.map(function (d) {
    return /*#__PURE__*/React.createElement(_IP_Diagram, {
      key: d.file,
      file: d.file,
      kind: d.kind,
      source: d.source,
      data: d.data,
      error: d.error,
      isOpen: expanded.has(d.file),
      onToggle: toggleOne,
      onDelete: onDelete
    });
  }), !diagrams.length && /*#__PURE__*/React.createElement("div", {
    className: "wp-empty-line pad"
  }, OMP_TR("No diagrams yet. Pick a skill under \"New diagram\"; files land in docs/insights/diagrams/.")), diagrams.length > 0 && !shown.length && /*#__PURE__*/React.createElement("div", {
    className: "wp-empty-line pad"
  }, OMP_TR("No diagram matches \"{q}\".", {
    q: q
  }), " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost small",
    onClick: function onClick() {
      return setQ("");
    }
  }, OMP_TR("Clear filters"))));
}
Object.assign(window, {
  _IP_Diagrams: _IP_Diagrams,
  _IP_Diagram: _IP_Diagram,
  _ipDiagramTitle: _ipDiagramTitle,
  _ipSkillPrompt: _ipSkillPrompt,
  _ipSkillText: _ipSkillText,
  _IP_NewDiagram: _IP_NewDiagram,
  _IP_SKILLS: _IP_SKILLS
});

;/* design/insights-panel.jsx */
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
/* ═════════════════════════════════════════════════════════════════════
   design/insights-panel.jsx — the Insights panel (fork): header tabs,
   actionable empty state, test cases and document analysis beside the
   chat. Diagram rendering lives in design/insights-diagrams.jsx.
   Data: `<project>/docs/insights/` read by Rust (`insights_read`).
   ═════════════════════════════════════════════════════════════════════ */

var _window = window,
  _IP_Icon = _window.Icon;
var _IP_POLL_MS = 4000;
var _IP_STATUS = ["untested", "pass", "fail", "blocked"];
var _IP_EMPTY_ARR = [];
// Appended to every prompt that writes test cases: cases must match the
// source they come from (spec wording or the code as implemented).
var _IP_CASE_RULES = "Ground every case in that source and nothing else, and set the file\'s \"source\" to what you read. From a spec: each case names the requirement id or section it checks in \"requirement\" and uses the spec\'s own field names, values and messages; add no behaviour the spec does not state. From code: read the implementation first and cover only behaviour it implements, with the real UI labels, routes, roles, validation messages and API fields found there, and set each case\'s \"source\" to path:line. Where spec and code disagree or the source is silent, keep the case with status \"blocked\" and a \"note\" naming the gap instead of guessing. Write titles and steps in the source\'s language.";
function _ipStatusLabel(s) {
  if (s === "all") return OMP_TR("all");
  if (s === "untested") return OMP_TR("untested");
  if (s === "pass") return OMP_TR("pass");
  if (s === "fail") return OMP_TR("fail");
  if (s === "blocked") return OMP_TR("blocked");
  return s;
}

// A two-step delete: the first click asks, the second within 4 s deletes.
function _IP_Delete(_ref) {
  var label = _ref.label,
    onDelete = _ref.onDelete;
  var _React$useState = React.useState(false),
    _React$useState2 = _slicedToArray(_React$useState, 2),
    ask = _React$useState2[0],
    setAsk = _React$useState2[1];
  React.useEffect(function () {
    if (!ask) return;
    var id = setTimeout(function () {
      return setAsk(false);
    }, 4000);
    return function () {
      return clearTimeout(id);
    };
  }, [ask]);
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost small".concat(ask ? " danger" : ""),
    title: OMP_TR("Delete {label}", {
      label: label
    }),
    onClick: function onClick() {
      return ask ? (setAsk(false), onDelete()) : setAsk(true);
    }
  }, ask ? OMP_TR("Delete?") : /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "trash",
    size: 12
  }));
}

// The source picker above Test cases and Document: one chip per file, a
// delete button for the selected one, "Add document" at the end.
function _IP_Sources(_ref2) {
  var items = _ref2.items,
    sel = _ref2.sel,
    onSel = _ref2.onSel,
    all = _ref2.all,
    labelOf = _ref2.labelOf,
    onDelete = _ref2.onDelete,
    onAdd = _ref2.onAdd;
  var _React$useState3 = React.useState(""),
    _React$useState4 = _slicedToArray(_React$useState3, 2),
    q = _React$useState4[0],
    setQ = _React$useState4[1];
  var cur = items.find(function (it) {
    return it.file === sel;
  });
  var _window$OMP_INSIGHTS_ = window.OMP_INSIGHTS_FILTER.filterSources(items, labelOf, q),
    visible = _window$OMP_INSIGHTS_.visible,
    needle = _window$OMP_INSIGHTS_.needle,
    showSearch = _window$OMP_INSIGHTS_.showSearch;
  return /*#__PURE__*/React.createElement("div", {
    className: "ip-filter ip-sources"
  }, (showSearch || q) && /*#__PURE__*/React.createElement("div", {
    className: "ip-source-search-wrap"
  }, /*#__PURE__*/React.createElement("input", {
    type: "search",
    className: "ip-source-search",
    value: q,
    onChange: function onChange(e) {
      return setQ(e.target.value);
    },
    placeholder: OMP_TR("Filter files…"),
    "aria-label": OMP_TR("filter files")
  }), q && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost icon small",
    onClick: function onClick() {
      return setQ("");
    },
    title: OMP_TR("Clear filter")
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "close",
    size: 10
  }))), /*#__PURE__*/React.createElement("div", {
    className: "wp-seg small ip-source-seg"
  }, all && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: sel === null ? "on" : "",
    onClick: function onClick() {
      return onSel(null);
    }
  }, OMP_TR("All")), cur && !visible.includes(cur) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "on",
    title: cur.file,
    onClick: function onClick() {
      return onSel(cur.file);
    }
  }, labelOf(cur)), visible.map(function (it) {
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      key: it.file,
      className: sel === it.file ? "on" : "",
      title: it.file,
      onClick: function onClick() {
        return onSel(it.file);
      }
    }, labelOf(it));
  }), needle && !visible.length && /*#__PURE__*/React.createElement("span", {
    className: "ip-source-empty"
  }, OMP_TR("No match"))), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1
    }
  }), onAdd && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost small",
    onClick: onAdd
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "plus",
    size: 12
  }), " ", OMP_TR("Add document")));
}
var _ipSlug = function _ipSlug(file) {
  return String(file).replace(/^.*\//, "").replace(/\.json$/i, "");
};
function _IP_Cases(_ref3) {
  var sets = _ref3.sets,
    onDelete = _ref3.onDelete,
    onAdd = _ref3.onAdd;
  var _React$useState5 = React.useState(null),
    _React$useState6 = _slicedToArray(_React$useState5, 2),
    sel = _React$useState6[0],
    setSel = _React$useState6[1];
  var valid = sets.filter(function (s) {
    var _s$data;
    return Array.isArray((_s$data = s.data) === null || _s$data === void 0 ? void 0 : _s$data.cases);
  });
  var pick = valid.some(function (s) {
    return s.file === sel;
  }) ? sel : null;
  var cases = valid.filter(function (s) {
    return pick === null || s.file === pick;
  })
  // A case without its own `source` shows the file's.
  .flatMap(function (s) {
    return s.data.cases.map(function (c) {
      return _objectSpread(_objectSpread({
        source: s.data.source
      }, c), {}, {
        _key: "".concat(s.file, "#").concat(c.id)
      });
    });
  });
  var _React$useState7 = React.useState(""),
    _React$useState8 = _slicedToArray(_React$useState7, 2),
    q = _React$useState8[0],
    setQ = _React$useState8[1];
  var _React$useState9 = React.useState("all"),
    _React$useState0 = _slicedToArray(_React$useState9, 2),
    status = _React$useState0[0],
    setStatus = _React$useState0[1];
  var _React$useState1 = React.useState(null),
    _React$useState10 = _slicedToArray(_React$useState1, 2),
    openId = _React$useState10[0],
    setOpenId = _React$useState10[1];
  var counts = Object.fromEntries(_IP_STATUS.map(function (s) {
    return [s, cases.filter(function (c) {
      var _c$status;
      return ((_c$status = c.status) !== null && _c$status !== void 0 ? _c$status : "untested") === s;
    }).length];
  }));
  var needle = q.trim().toLowerCase();
  var shown = cases.filter(function (c) {
    var _c$status2, _c$requirement;
    return (status === "all" || ((_c$status2 = c.status) !== null && _c$status2 !== void 0 ? _c$status2 : "untested") === status) && (!needle || "".concat(c.id, " ").concat(c.title, " ").concat((_c$requirement = c.requirement) !== null && _c$requirement !== void 0 ? _c$requirement : "").toLowerCase().includes(needle));
  });
  var sources = (valid.length > 1 || onAdd) && /*#__PURE__*/React.createElement(_IP_Sources, {
    items: valid,
    sel: pick,
    onSel: setSel,
    all: valid.length > 1,
    labelOf: function labelOf(it) {
      return "".concat(_ipSlug(it.file), " \xB7 ").concat(it.data.cases.length);
    },
    onDelete: pick !== null || valid.length === 1 ? function (f) {
      onDelete(f);
      setSel(null);
    } : null,
    onAdd: onAdd
  });
  var broken = sets.filter(function (s) {
    var _s$data2;
    return !Array.isArray((_s$data2 = s.data) === null || _s$data2 === void 0 ? void 0 : _s$data2.cases);
  }).map(function (s) {
    var _s$data$error, _s$data3;
    return /*#__PURE__*/React.createElement("div", {
      key: s.file,
      className: "wp-note err ip-broken"
    }, (_s$data$error = (_s$data3 = s.data) === null || _s$data3 === void 0 ? void 0 : _s$data3.error) !== null && _s$data$error !== void 0 ? _s$data$error : OMP_TR("{file}: no \"cases\" list", {
      file: s.file
    }), " ");
  });
  if (!cases.length) return /*#__PURE__*/React.createElement("div", {
    className: "ip-cases"
  }, sources, broken, /*#__PURE__*/React.createElement("div", {
    className: "wp-empty-line pad"
  }, OMP_TR("No test cases yet.")));
  var pct = function pct(s) {
    return "".concat(counts[s] / cases.length * 100, "%");
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "ip-cases"
  }, sources, broken, /*#__PURE__*/React.createElement("div", {
    className: "ip-progress-wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ip-progress-meta"
  }, _IP_STATUS.filter(function (s) {
    return counts[s] > 0;
  }).map(function (s) {
    return /*#__PURE__*/React.createElement("span", {
      key: s,
      className: "ip-progress-stat"
    }, /*#__PURE__*/React.createElement("span", {
      className: "ip-st ".concat(s),
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("span", null, counts[s], " ", _ipStatusLabel(s)));
  })), /*#__PURE__*/React.createElement("div", {
    className: "ip-progress",
    "aria-label": OMP_TR("test status")
  }, _IP_STATUS.filter(function (s) {
    return counts[s];
  }).map(function (s) {
    return /*#__PURE__*/React.createElement("i", {
      key: s,
      className: s,
      style: {
        width: pct(s)
      },
      title: "".concat(_ipStatusLabel(s), ": ").concat(counts[s])
    });
  }))), /*#__PURE__*/React.createElement("div", {
    className: "ip-filter"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wp-seg small"
  }, ["all"].concat(_IP_STATUS).map(function (s) {
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      key: s,
      className: status === s ? "on" : "",
      onClick: function onClick() {
        return setStatus(s);
      }
    }, s !== "all" && /*#__PURE__*/React.createElement("span", {
      className: "ip-st ".concat(s),
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("span", null, _ipStatusLabel(s)), /*#__PURE__*/React.createElement("span", {
      className: "wp-count"
    }, s === "all" ? cases.length : counts[s]));
  })), /*#__PURE__*/React.createElement("input", {
    type: "search",
    value: q,
    placeholder: OMP_TR("Filter cases…"),
    onChange: function onChange(e) {
      return setQ(e.target.value);
    },
    "aria-label": OMP_TR("filter test cases")
  })), /*#__PURE__*/React.createElement("div", {
    className: "ip-case-list"
  }, shown.map(function (c) {
    var _c$status3, _c$steps;
    var st = (_c$status3 = c.status) !== null && _c$status3 !== void 0 ? _c$status3 : "untested",
      isOpen = openId === c._key;
    return /*#__PURE__*/React.createElement("div", {
      key: c._key,
      className: "ip-case".concat(isOpen ? " open" : "")
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "ip-case-head",
      "aria-expanded": isOpen,
      onClick: function onClick() {
        return setOpenId(isOpen ? null : c._key);
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "ip-st ".concat(st),
      title: _ipStatusLabel(st)
    }), /*#__PURE__*/React.createElement("span", {
      className: "mono ip-case-id"
    }, c.id), /*#__PURE__*/React.createElement("span", {
      className: "ip-case-title"
    }, c.title), c.priority && /*#__PURE__*/React.createElement("span", {
      className: "ip-pri p-".concat(String(c.priority).toLowerCase())
    }, c.priority), /*#__PURE__*/React.createElement(_IP_Icon, {
      name: "chev",
      size: 11
    })), isOpen && /*#__PURE__*/React.createElement("div", {
      className: "ip-case-body"
    }, /*#__PURE__*/React.createElement("div", {
      className: "ip-case-meta"
    }, c.requirement && /*#__PURE__*/React.createElement("span", null, OMP_TR("Requirement"), " ", /*#__PURE__*/React.createElement("b", {
      className: "mono"
    }, c.requirement)), c.type && /*#__PURE__*/React.createElement("span", null, OMP_TR("Type"), " ", /*#__PURE__*/React.createElement("b", null, c.type)), c.source && /*#__PURE__*/React.createElement("span", null, OMP_TR("Source"), " ", /*#__PURE__*/React.createElement("b", {
      className: "mono"
    }, c.source))), c.note && /*#__PURE__*/React.createElement("p", {
      className: "ip-pre"
    }, /*#__PURE__*/React.createElement("b", null, OMP_TR("Note")), " ", c.note), c.preconditions && /*#__PURE__*/React.createElement("p", {
      className: "ip-pre"
    }, /*#__PURE__*/React.createElement("b", null, OMP_TR("Preconditions")), " ", Array.isArray(c.preconditions) ? c.preconditions.join("; ") : c.preconditions), /*#__PURE__*/React.createElement("ol", {
      className: "ip-steps"
    }, ((_c$steps = c.steps) !== null && _c$steps !== void 0 ? _c$steps : []).map(function (s, i) {
      return /*#__PURE__*/React.createElement("li", {
        key: i
      }, /*#__PURE__*/React.createElement("span", null, typeof s === "string" ? s : s.action), _typeof(s) === "object" && s.expected && /*#__PURE__*/React.createElement("span", {
        className: "ip-exp"
      }, "\u2192 ", s.expected));
    })), c.expected && /*#__PURE__*/React.createElement("p", {
      className: "ip-pre"
    }, /*#__PURE__*/React.createElement("b", null, OMP_TR("Expected")), " ", c.expected)));
  }), shown.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "wp-empty-line pad"
  }, OMP_TR("No cases match the active filter."), " ", (q || status !== "all") && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost small",
    onClick: function onClick() {
      setQ("");
      setStatus("all");
    }
  }, OMP_TR("Clear filters")))));
}
function _IP_Docs(_ref4) {
  var _docs$find;
  var docs = _ref4.docs,
    _onDelete = _ref4.onDelete,
    onAdd = _ref4.onAdd;
  var _React$useState11 = React.useState(null),
    _React$useState12 = _slicedToArray(_React$useState11, 2),
    sel = _React$useState12[0],
    setSel = _React$useState12[1];
  var _React$useState13 = React.useState(""),
    _React$useState14 = _slicedToArray(_React$useState13, 2),
    q = _React$useState14[0],
    setQ = _React$useState14[1];
  var cur = (_docs$find = docs.find(function (d) {
    return d.file === sel;
  })) !== null && _docs$find !== void 0 ? _docs$find : docs[docs.length - 1];
  return /*#__PURE__*/React.createElement("div", {
    className: "ip-docs"
  }, /*#__PURE__*/React.createElement(_IP_Sources, {
    items: docs,
    sel: cur === null || cur === void 0 ? void 0 : cur.file,
    onSel: setSel,
    labelOf: function labelOf(d) {
      var _d$data;
      return ((_d$data = d.data) === null || _d$data === void 0 ? void 0 : _d$data.title) || _ipSlug(d.file);
    },
    onDelete: function onDelete(f) {
      _onDelete(f);
      setSel(null);
    },
    onAdd: onAdd
  }), cur ? /*#__PURE__*/React.createElement(_IP_Doc, {
    doc: cur.data,
    q: q,
    onSearch: setQ
  }) : /*#__PURE__*/React.createElement("div", {
    className: "wp-empty-line pad"
  }, OMP_TR("No document analysis yet.")));
}
function _IP_Doc(_ref5) {
  var doc = _ref5.doc,
    _ref5$q = _ref5.q,
    q = _ref5$q === void 0 ? "" : _ref5$q,
    onSearch = _ref5.onSearch;
  if (doc.error) return /*#__PURE__*/React.createElement("div", {
    className: "wp-note err"
  }, doc.error);
  var _window$OMP_INSIGHTS_2 = window.OMP_INSIGHTS_FILTER.filterDocContent(doc, q),
    sections = _window$OMP_INSIGHTS_2.sections,
    requirements = _window$OMP_INSIGHTS_2.requirements,
    noMatch = _window$OMP_INSIGHTS_2.noMatch;
  return /*#__PURE__*/React.createElement("div", {
    className: "ip-doc"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ip-doc-head-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ip-doc-title"
  }, doc.title), onSearch && /*#__PURE__*/React.createElement("div", {
    className: "ip-filter ip-doc-search-wrap"
  }, /*#__PURE__*/React.createElement("input", {
    type: "search",
    className: "ip-doc-search",
    value: q,
    onChange: function onChange(e) {
      return onSearch(e.target.value);
    },
    placeholder: OMP_TR("Filter sections or requirements…"),
    "aria-label": OMP_TR("filter document content")
  }), q && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost icon small",
    onClick: function onClick() {
      return onSearch("");
    },
    title: OMP_TR("Clear filter")
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "close",
    size: 10
  })))), doc.source && /*#__PURE__*/React.createElement("details", {
    className: "ip-doc-src"
  }, /*#__PURE__*/React.createElement("summary", null, OMP_TR("Sources")), /*#__PURE__*/React.createElement("ul", null, String(doc.source).split(/\s*[;|]\s*/).filter(Boolean).filter(function (s, i, all) {
    return all.indexOf(s) === i;
  }).map(function (s, i) {
    return /*#__PURE__*/React.createElement("li", {
      key: i,
      title: s
    }, s.replace(/^.*\//, ""));
  }))), doc.summary && /*#__PURE__*/React.createElement("p", {
    className: "ip-doc-summary"
  }, doc.summary), sections.map(function (s, i) {
    var _s$points;
    return /*#__PURE__*/React.createElement("section", {
      key: i,
      className: "ip-doc-sec"
    }, /*#__PURE__*/React.createElement("h4", null, s.heading), /*#__PURE__*/React.createElement("ul", null, ((_s$points = s.points) !== null && _s$points !== void 0 ? _s$points : []).map(function (p, j) {
      return /*#__PURE__*/React.createElement("li", {
        key: j
      }, p);
    })));
  }), requirements.length > 0 && /*#__PURE__*/React.createElement("section", {
    className: "ip-doc-sec"
  }, /*#__PURE__*/React.createElement("h4", null, OMP_TR("Requirements")), /*#__PURE__*/React.createElement("table", {
    className: "ip-req"
  }, /*#__PURE__*/React.createElement("tbody", null, requirements.map(function (r) {
    return /*#__PURE__*/React.createElement("tr", {
      key: r.id
    }, /*#__PURE__*/React.createElement("td", {
      className: "mono"
    }, r.id), /*#__PURE__*/React.createElement("td", null, r.text), /*#__PURE__*/React.createElement("td", null, r.priority && /*#__PURE__*/React.createElement("span", {
      className: "ip-pri p-".concat(String(r.priority).toLowerCase())
    }, r.priority)));
  })))), noMatch && /*#__PURE__*/React.createElement("div", {
    className: "wp-empty-line pad"
  }, OMP_TR("No content matches \"{q}\".", {
    q: q
  }), " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn ghost small",
    onClick: function onClick() {
      return onSearch("");
    }
  }, OMP_TR("Clear filter"))));
}
function _IP_Empty(_ref6) {
  var onAsk = _ref6.onAsk,
    prompt = _ref6.prompt;
  var _React$useState15 = React.useState(false),
    _React$useState16 = _slicedToArray(_React$useState15, 2),
    pickSkill = _React$useState16[0],
    setPickSkill = _React$useState16[1];
  var _window2 = window,
    _window2$_IP_SKILLS = _window2._IP_SKILLS,
    skills = _window2$_IP_SKILLS === void 0 ? [] : _window2$_IP_SKILLS,
    skillPrompt = _window2._ipSkillPrompt;
  var casesPrompt = "Read the document, feature or code I point to. Pick a short kebab-case slug (not one already used in docs/insights/testcases/) and write docs/insights/testcases/<slug>.json in the format of docs/insights.md in omp-desktop. " + _IP_CASE_RULES;
  var docPrompt = "Read the document I attach. Pick a short kebab-case slug (not one already used in docs/insights/docs/) and write docs/insights/docs/<slug>.json with summary, sections, and prioritized requirements in the format of docs/insights.md in omp-desktop.";
  return /*#__PURE__*/React.createElement("div", {
    className: "ip-empty-shell"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ip-empty-hero"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ip-empty-icon",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "test",
    size: 18
  })), /*#__PURE__*/React.createElement("div", {
    className: "ip-empty-copy"
  }, /*#__PURE__*/React.createElement("h3", null, OMP_TR("Project Insights")), /*#__PURE__*/React.createElement("p", null, OMP_TR("Ask the agent to analyze a spec, codebase, or flow. Outputs save into `docs/insights/` and appear live here.").split("`").map(function (p, i) {
    return i % 2 ? /*#__PURE__*/React.createElement("code", {
      key: i,
      className: "mono"
    }, p) : /*#__PURE__*/React.createElement(React.Fragment, {
      key: i
    }, p);
  })))), /*#__PURE__*/React.createElement("div", {
    className: "ip-action-list"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ip-action-item"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "ip-action-row",
    disabled: !onAsk,
    "aria-expanded": pickSkill,
    onClick: function onClick() {
      return setPickSkill(function (v) {
        return !v;
      });
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "ip-action-ico",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "layers",
    size: 14
  })), /*#__PURE__*/React.createElement("span", {
    className: "ip-action-meta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ip-action-name"
  }, OMP_TR("Architecture & Flow Diagrams")), /*#__PURE__*/React.createElement("span", {
    className: "ip-action-desc"
  }, OMP_TR("Generate Mermaid flowcharts, sequence, state, ER, SVG or Excalidraw sketches"))), /*#__PURE__*/React.createElement("span", {
    className: "ip-action-go",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: pickSkill ? "chev" : "chevR",
    size: 12
  }))), pickSkill && onAsk && /*#__PURE__*/React.createElement("div", {
    className: "ip-skill-drawer"
  }, skills.map(function (s) {
    var _window$_ipSkillText, _window$_ipSkillText2, _window3;
    var meta = (_window$_ipSkillText = (_window$_ipSkillText2 = (_window3 = window)._ipSkillText) === null || _window$_ipSkillText2 === void 0 ? void 0 : _window$_ipSkillText2.call(_window3, s)) !== null && _window$_ipSkillText !== void 0 ? _window$_ipSkillText : s;
    return /*#__PURE__*/React.createElement("button", {
      key: s.id,
      type: "button",
      className: "ip-skill-chip",
      onClick: function onClick() {
        return onAsk(skillPrompt(s));
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "ip-skill-chip-head"
    }, meta.label, " ", /*#__PURE__*/React.createElement("span", {
      className: "ip-kind"
    }, ".", s.ext)), /*#__PURE__*/React.createElement("span", {
      className: "ip-skill-chip-hint"
    }, meta.hint));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "ip-action-item"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "ip-action-row",
    disabled: !onAsk,
    onClick: function onClick() {
      return onAsk === null || onAsk === void 0 ? void 0 : onAsk(casesPrompt);
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "ip-action-ico",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "plan",
    size: 14
  })), /*#__PURE__*/React.createElement("span", {
    className: "ip-action-meta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ip-action-name"
  }, OMP_TR("Test Case Suite")), /*#__PURE__*/React.createElement("span", {
    className: "ip-action-desc"
  }, OMP_TR("Extract structured test scenarios, preconditions, steps & expected outcomes"))), /*#__PURE__*/React.createElement("span", {
    className: "ip-action-go",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "chevR",
    size: 12
  })))), /*#__PURE__*/React.createElement("div", {
    className: "ip-action-item"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "ip-action-row",
    disabled: !onAsk,
    onClick: function onClick() {
      return onAsk === null || onAsk === void 0 ? void 0 : onAsk(docPrompt);
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "ip-action-ico",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "file",
    size: 14
  })), /*#__PURE__*/React.createElement("span", {
    className: "ip-action-meta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ip-action-name"
  }, OMP_TR("Document Spec Breakdown")), /*#__PURE__*/React.createElement("span", {
    className: "ip-action-desc"
  }, OMP_TR("Summarize PRDs and extract prioritized requirement tables"))), /*#__PURE__*/React.createElement("span", {
    className: "ip-action-go",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "chevR",
    size: 12
  }))))), onAsk && /*#__PURE__*/React.createElement("div", {
    className: "ip-empty-foot"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn primary",
    onClick: function onClick() {
      return onAsk(prompt);
    }
  }, OMP_TR("Analyze attached document (all-in-one)"))));
}
function InsightsPanel(_ref7) {
  var _data$diagrams, _data$testcases, _data$docs;
  var projectPath = _ref7.projectPath,
    onAsk = _ref7.onAsk;
  var _React$useState17 = React.useState(null),
    _React$useState18 = _slicedToArray(_React$useState17, 2),
    data = _React$useState18[0],
    setData = _React$useState18[1];
  var _React$useState19 = React.useState(null),
    _React$useState20 = _slicedToArray(_React$useState19, 2),
    err = _React$useState20[0],
    setErr = _React$useState20[1];
  var _React$useState21 = React.useState("diagrams"),
    _React$useState22 = _slicedToArray(_React$useState21, 2),
    tab = _React$useState22[0],
    setTab = _React$useState22[1];
  React.useEffect(function () {
    var _window$__TAURI__;
    setData(null);
    setErr(null);
    if (!projectPath) return;
    var inv = (_window$__TAURI__ = window.__TAURI__) === null || _window$__TAURI__ === void 0 || (_window$__TAURI__ = _window$__TAURI__.core) === null || _window$__TAURI__ === void 0 ? void 0 : _window$__TAURI__.invoke;
    if (!inv) {
      setErr("Insights needs the desktop app.");
      return;
    }
    var live = true,
      last = "";
    var load = function load() {
      return inv("insights_read", {
        project: projectPath
      }).then(function (v) {
        var s = JSON.stringify(v);
        if (live && s !== last) {
          last = s;
          setData(v);
        }
        setErr(null);
      })["catch"](function (e) {
        return live && setErr(String(e));
      });
    };
    reload.current = load;
    load();
    var onVis = function onVis() {
      if (!document.hidden) load();
    };
    document.addEventListener("visibilitychange", onVis);
    var id = setInterval(function () {
      if (!document.hidden) load();
    }, _IP_POLL_MS);
    return function () {
      live = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
      reload.current = null;
    };
  }, [projectPath]);
  var reload = React.useRef(null);
  var remove = React.useCallback(function (file) {
    window.__TAURI__.core.invoke("insights_delete", {
      project: projectPath,
      file: file
    }).then(function () {
      var _reload$current;
      return (_reload$current = reload.current) === null || _reload$current === void 0 ? void 0 : _reload$current.call(reload);
    }, function (e) {
      return setErr(String(e));
    });
  }, [projectPath]);
  var diagrams = (_data$diagrams = data === null || data === void 0 ? void 0 : data.diagrams) !== null && _data$diagrams !== void 0 ? _data$diagrams : _IP_EMPTY_ARR;
  var sets = (_data$testcases = data === null || data === void 0 ? void 0 : data.testcases) !== null && _data$testcases !== void 0 ? _data$testcases : _IP_EMPTY_ARR;
  var docs = (_data$docs = data === null || data === void 0 ? void 0 : data.docs) !== null && _data$docs !== void 0 ? _data$docs : _IP_EMPTY_ARR;
  var nCases = sets.reduce(function (n, s) {
    var _s$data4;
    return n + (Array.isArray((_s$data4 = s.data) === null || _s$data4 === void 0 ? void 0 : _s$data4.cases) ? s.data.cases.length : 0);
  }, 0);
  var tabs = [{
    id: "diagrams",
    label: OMP_TR("Diagrams"),
    n: diagrams.length
  }, {
    id: "cases",
    label: OMP_TR("Test cases"),
    n: nCases
  }, {
    id: "doc",
    label: OMP_TR("Documents"),
    n: docs.length
  }];
  var prompt = "Read the document I attach. Pick a short kebab-case slug for it (not one already used in docs/insights/docs/). Draw its flows as Mermaid diagrams in docs/insights/diagrams/<slug>-*.mmd (one diagram per file: flowchart for business flows, sequenceDiagram for FE/BE/API calls, stateDiagram-v2 for statuses, erDiagram for data; first line `%% title: <name>`), and write docs/insights/docs/<slug>.json and docs/insights/testcases/<slug>.json in the formats the Insights panel expects (see docs/insights.md in omp-desktop). Do not touch other documents' files. Test cases: " + _IP_CASE_RULES;
  var add = onAsk ? function () {
    return onAsk(prompt);
  } : null;
  var Diagrams = window._IP_Diagrams;
  return /*#__PURE__*/React.createElement("div", {
    className: "wp-panel ip-panel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wp-head ip-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ip-brand"
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "test",
    size: 14
  }), /*#__PURE__*/React.createElement("span", null, OMP_TR("Insights"))), /*#__PURE__*/React.createElement("span", {
    className: "ip-head-sep",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("div", {
    className: "wp-seg small ip-tabs",
    role: "tablist",
    "aria-label": OMP_TR("Insights sections")
  }, tabs.map(function (t) {
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      key: t.id,
      role: "tab",
      "aria-selected": tab === t.id,
      className: tab === t.id ? "on" : "",
      onClick: function onClick() {
        return setTab(t.id);
      }
    }, /*#__PURE__*/React.createElement("span", null, t.label), t.n > 0 && /*#__PURE__*/React.createElement("span", {
      className: "wp-count"
    }, t.n));
  }))), err && /*#__PURE__*/React.createElement("div", {
    className: "wp-note err wp-banner"
  }, /*#__PURE__*/React.createElement(_IP_Icon, {
    name: "warn",
    size: 12
  }), " ", err === "Insights needs the desktop app." ? OMP_TR("Insights needs the desktop app.") : err), /*#__PURE__*/React.createElement("div", {
    className: "wp-scroll ip-scroll"
  }, !projectPath && /*#__PURE__*/React.createElement("div", {
    className: "wp-empty"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wp-empty-title"
  }, OMP_TR("Open a project")), /*#__PURE__*/React.createElement("p", null, OMP_TR("Insights read the project's docs/insights folder."))), projectPath && !data && !err && /*#__PURE__*/React.createElement("div", {
    className: "wp-empty-line pad",
    role: "status"
  }, OMP_TR("Loading insights…")), projectPath && data && !data.exists && /*#__PURE__*/React.createElement(_IP_Empty, {
    onAsk: onAsk,
    prompt: prompt
  }), (data === null || data === void 0 ? void 0 : data.exists) && /*#__PURE__*/React.createElement("div", {
    key: tab,
    className: "ip-tab-stage"
  }, tab === "diagrams" && Diagrams && /*#__PURE__*/React.createElement(Diagrams, {
    diagrams: diagrams,
    onAsk: onAsk,
    onDelete: null
  }), tab === "cases" && /*#__PURE__*/React.createElement(_IP_Cases, {
    sets: sets,
    onDelete: null,
    onAdd: add
  }), tab === "doc" && /*#__PURE__*/React.createElement(_IP_Docs, {
    docs: docs,
    onDelete: null,
    onAdd: add
  }))));
}
Object.assign(window, {
  InsightsPanel: InsightsPanel,
  _IP_Delete: _IP_Delete
});

;(function(){
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t["return"] || t["return"](); } finally { if (u) throw o; } } }; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
var _window$__cdxKit = window.__cdxKit,
  useState = _window$__cdxKit.useState,
  useEffect = _window$__cdxKit.useEffect,
  useLayoutEffect = _window$__cdxKit.useLayoutEffect,
  useMemo = _window$__cdxKit.useMemo,
  useRef = _window$__cdxKit.useRef,
  useCallback = _window$__cdxKit.useCallback,
  invoke = _window$__cdxKit.invoke,
  tx = _window$__cdxKit.tx,
  intlLocale = _window$__cdxKit.intlLocale,
  WRITE_ARGS = _window$__cdxKit.WRITE_ARGS,
  readsOnly = _window$__cdxKit.readsOnly,
  run = _window$__cdxKit.run,
  getJson = _window$__cdxKit.getJson,
  glReq = _window$__cdxKit.glReq,
  enc = _window$__cdxKit.enc,
  K_CONNS = _window$__cdxKit.K_CONNS,
  K_VIEWS = _window$__cdxKit.K_VIEWS,
  K_ACTIVE = _window$__cdxKit.K_ACTIVE,
  K_PREFS = _window$__cdxKit.K_PREFS,
  readLs = _window$__cdxKit.readLs,
  writeLs = _window$__cdxKit.writeLs,
  loadConfig = _window$__cdxKit.loadConfig,
  uid = _window$__cdxKit.uid,
  DAY = _window$__cdxKit.DAY,
  startOfDay = _window$__cdxKit.startOfDay,
  ago = _window$__cdxKit.ago,
  agoLong = _window$__cdxKit.agoLong,
  fmtDate = _window$__cdxKit.fmtDate,
  fmtFull = _window$__cdxKit.fmtFull,
  dueInfo = _window$__cdxKit.dueInfo,
  fmtDuration = _window$__cdxKit.fmtDuration,
  SMALL = _window$__cdxKit.SMALL,
  pretty = _window$__cdxKit.pretty,
  splitLabel = _window$__cdxKit.splitLabel,
  isScope = _window$__cdxKit.isScope,
  RE_STATUS = _window$__cdxKit.RE_STATUS,
  RE_PRIORITY = _window$__cdxKit.RE_PRIORITY,
  KIND_ORDER = _window$__cdxKit.KIND_ORDER,
  statusKind = _window$__cdxKit.statusKind,
  LINEAR_KIND = _window$__cdxKit.LINEAR_KIND,
  PRIORITIES = _window$__cdxKit.PRIORITIES,
  priorityOf = _window$__cdxKit.priorityOf,
  person = _window$__cdxKit.person,
  hue = _window$__cdxKit.hue,
  initials = _window$__cdxKit.initials,
  readIssue = _window$__cdxKit.readIssue,
  GROUPS = _window$__cdxKit.GROUPS,
  SORTS = _window$__cdxKit.SORTS,
  cmp = _window$__cdxKit.cmp,
  labelScopes = _window$__cdxKit.labelScopes,
  groupIssues = _window$__cdxKit.groupIssues,
  matchQuery = _window$__cdxKit.matchQuery,
  MD_TAGS = _window$__cdxKit.MD_TAGS,
  MD_DROP = _window$__cdxKit.MD_DROP,
  refUrl = _window$__cdxKit.refUrl,
  REF_RE = _window$__cdxKit.REF_RE,
  linkRefs = _window$__cdxKit.linkRefs,
  renderMarkdown = _window$__cdxKit.renderMarkdown,
  openUrl = _window$__cdxKit.openUrl,
  copyText = _window$__cdxKit.copyText,
  viewKey = _window$__cdxKit.viewKey,
  readMr = _window$__cdxKit.readMr,
  loadView = _window$__cdxKit.loadView,
  _projNames = _window$__cdxKit._projNames,
  projectNames = _window$__cdxKit.projectNames,
  named = _window$__cdxKit.named,
  attachPipelines = _window$__cdxKit.attachPipelines,
  trackerUrl = _window$__cdxKit.trackerUrl,
  loadLabelColors = _window$__cdxKit.loadLabelColors,
  _cache = _window$__cdxKit._cache,
  _subs = _window$__cdxKit._subs,
  _put = _window$__cdxKit._put,
  _subscribe = _window$__cdxKit._subscribe,
  useCached = _window$__cdxKit.useCached,
  prefetch = _window$__cdxKit.prefetch,
  useLoad = _window$__cdxKit.useLoad,
  ICONS = _window$__cdxKit.ICONS,
  Icon = _window$__cdxKit.Icon,
  KIND_FILL = _window$__cdxKit.KIND_FILL,
  StatusIcon = _window$__cdxKit.StatusIcon,
  PriorityIcon = _window$__cdxKit.PriorityIcon,
  Avatar = _window$__cdxKit.Avatar,
  AvatarStack = _window$__cdxKit.AvatarStack,
  TitleText = _window$__cdxKit.TitleText,
  LabelColors = _window$__cdxKit.LabelColors,
  Label = _window$__cdxKit.Label,
  Labels = _window$__cdxKit.Labels,
  IconButton = _window$__cdxKit.IconButton,
  Tabs = _window$__cdxKit.Tabs,
  Popover = _window$__cdxKit.Popover,
  MenuItem = _window$__cdxKit.MenuItem,
  FilterMenu = _window$__cdxKit.FilterMenu,
  Search = _window$__cdxKit.Search,
  Empty = _window$__cdxKit.Empty,
  ViewBoundary = _window$__cdxKit.ViewBoundary,
  ErrorBanner = _window$__cdxKit.ErrorBanner,
  Skeleton = _window$__cdxKit.Skeleton,
  Markdown = _window$__cdxKit.Markdown,
  ExtLink = _window$__cdxKit.ExtLink,
  DueChip = _window$__cdxKit.DueChip;
/* insights/10-model.js */
/* Insights model. An agent leaves three kinds of files in docs/insights (a document
   analysis, a test case set, diagrams); the panel shows them per topic instead of per
   kind. A topic is the file stem they share: docs/einvoice.json, testcases/einvoice.json
   and diagrams/einvoice-*.mmd make one dossier. Pure functions over insights_read's
   result; test/insights-model.mjs runs them on a fixture. */

var INS_OTHER = "~other"; // diagrams no topic claims
var INS_MIN_SCORE = 1.45; // requirement ↔ diagram: shared identifiers, a unique one counting 1
var INS_STALE_DAYS = 14; // a case set this old that never ran is folded away
var insBase = function insBase(f) {
  return String(f).replace(/^.*\//, "").replace(/\.[a-z0-9]+$/i, "");
};
var insSlugOf = function insSlugOf(f) {
  var b = insBase(f);
  return /^(doc-analysis|testcases)$/i.test(b) ? "" : b;
};
var insTitleOf = function insTitleOf(g) {
  return window._ipDiagramTitle ? window._ipDiagramTitle(g.source, g.file) : insBase(g.file);
};
function insCaseList(data) {
  var _ref, _data$cases;
  if (Array.isArray(data)) return data;
  var list = (_ref = (_data$cases = data === null || data === void 0 ? void 0 : data.cases) !== null && _data$cases !== void 0 ? _data$cases : data === null || data === void 0 ? void 0 : data.testcases) !== null && _ref !== void 0 ? _ref : data === null || data === void 0 ? void 0 : data.items;
  return Array.isArray(list) ? list : [];
}
/** The requirement ids a case covers: `requirement` may be one id, a list, or "REQ-1, REQ-2". */
function insReqIds(c) {
  var _ref2, _c$requirement;
  var r = (_ref2 = (_c$requirement = c === null || c === void 0 ? void 0 : c.requirement) !== null && _c$requirement !== void 0 ? _c$requirement : c === null || c === void 0 ? void 0 : c.requirements) !== null && _ref2 !== void 0 ? _ref2 : c === null || c === void 0 ? void 0 : c.req;
  return (Array.isArray(r) ? r : String(r !== null && r !== void 0 ? r : "").split(/[,;\s]+/)).map(function (s) {
    return String(s).trim();
  }).filter(Boolean);
}
function insSources(src) {
  return _toConsumableArray(new Set(String(src !== null && src !== void 0 ? src : "").split(/\s*[;|\n]\s*/).map(function (s) {
    return s.trim();
  }).filter(Boolean)));
}
var insStatus = function insStatus(c) {
  return ["pass", "fail", "blocked"].includes(c === null || c === void 0 ? void 0 : c.status) ? c.status : "untested";
};
function insCount(cases) {
  var n = {
    total: cases.length,
    untested: 0,
    pass: 0,
    fail: 0,
    blocked: 0
  };
  var _iterator = _createForOfIteratorHelper(cases),
    _step;
  try {
    for (_iterator.s(); !(_step = _iterator.n()).done;) {
      var c = _step.value;
      n[insStatus(c)]++;
    }
  } catch (err) {
    _iterator.e(err);
  } finally {
    _iterator.f();
  }
  n.ran = n.pass + n.fail;
  return n;
}

// States, error codes and routes (EINVOICE_PROVISIONING, /crm/orders/:id/confirm) are what a
// requirement and a diagram both name when they talk about the same thing.
var INS_TOKEN = /\b[A-Z][A-Z0-9]{3,}(?:_[A-Z0-9]+)*\b|\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b|\b[A-Z]{2,}-\d{3}(?:-\d+)?\b|\/[a-z][a-z0-9-]*(?:\/[:{]?[a-zA-Z0-9_-]+}?)+/g;
var INS_STOP = new Set(["HTTP", "HTTPS", "POST", "JSON", "TRUE", "FALSE", "NULL", "NONE", "TODO", "NOTE", "UUID"]);
function insTokens(text) {
  var out = new Set();
  var _iterator2 = _createForOfIteratorHelper(String(text !== null && text !== void 0 ? text : "").matchAll(INS_TOKEN)),
    _step2;
  try {
    for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
      var m = _step2.value;
      if (INS_STOP.has(m[0])) continue;
      out.add(m[0].startsWith("/") ? m[0].toLowerCase().replace(/\/(:[\w-]+|\{[\w-]+\})/g, "/:") : m[0]);
    }
  } catch (err) {
    _iterator2.e(err);
  } finally {
    _iterator2.f();
  }
  return out;
}
function insCaseText(c) {
  var _c$steps, _c$title, _c$preconditions, _c$expected;
  var steps = ((_c$steps = c.steps) !== null && _c$steps !== void 0 ? _c$steps : []).map(function (s) {
    var _s$action, _s$expected;
    return typeof s === "string" ? s : "".concat((_s$action = s.action) !== null && _s$action !== void 0 ? _s$action : "", " ").concat((_s$expected = s.expected) !== null && _s$expected !== void 0 ? _s$expected : "");
  }).join(" ");
  return "".concat((_c$title = c.title) !== null && _c$title !== void 0 ? _c$title : "", " ").concat((_c$preconditions = c.preconditions) !== null && _c$preconditions !== void 0 ? _c$preconditions : "", " ").concat(steps, " ").concat((_c$expected = c.expected) !== null && _c$expected !== void 0 ? _c$expected : "");
}

/** Requirement rows: the cases that cite each one and the diagrams that name the same identifiers. */
function insTrace(reqs, cases, diagrams) {
  var dTok = diagrams.map(function (g) {
    return insTokens(g.source);
  });
  var df = new Map();
  var _iterator3 = _createForOfIteratorHelper(dTok),
    _step3;
  try {
    for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
      var s = _step3.value;
      var _iterator6 = _createForOfIteratorHelper(s),
        _step6;
      try {
        for (_iterator6.s(); !(_step6 = _iterator6.n()).done;) {
          var _df$get2;
          var k = _step6.value;
          df.set(k, ((_df$get2 = df.get(k)) !== null && _df$get2 !== void 0 ? _df$get2 : 0) + 1);
        }
      } catch (err) {
        _iterator6.e(err);
      } finally {
        _iterator6.f();
      }
    }
    // Rarity of an identifier among the diagrams, scaled so one only a single diagram names weighs 1.
  } catch (err) {
    _iterator3.e(err);
  } finally {
    _iterator3.f();
  }
  var top = Math.log((diagrams.length + 1) / 1.5) || 1;
  var idf = function idf(k) {
    var _df$get;
    return Math.log((diagrams.length + 1) / (((_df$get = df.get(k)) !== null && _df$get !== void 0 ? _df$get : 0) + 0.5)) / top;
  };
  var byReq = new Map();
  var _iterator4 = _createForOfIteratorHelper(cases),
    _step4;
  try {
    for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
      var c = _step4.value;
      var _iterator7 = _createForOfIteratorHelper(insReqIds(c)),
        _step7;
      try {
        for (_iterator7.s(); !(_step7 = _iterator7.n()).done;) {
          var id = _step7.value;
          if (!byReq.has(id)) byReq.set(id, []);
          byReq.get(id).push(c);
        }
      } catch (err) {
        _iterator7.e(err);
      } finally {
        _iterator7.f();
      }
    }
  } catch (err) {
    _iterator4.e(err);
  } finally {
    _iterator4.f();
  }
  return reqs.map(function (r) {
    var _byReq$get;
    var mine = (_byReq$get = byReq.get(r.id)) !== null && _byReq$get !== void 0 ? _byReq$get : [];
    var tok = insTokens([r.text].concat(_toConsumableArray(mine.map(insCaseText))).join(" "));
    var hits = diagrams.map(function (g, i) {
      var s = 0;
      var _iterator5 = _createForOfIteratorHelper(tok),
        _step5;
      try {
        for (_iterator5.s(); !(_step5 = _iterator5.n()).done;) {
          var k = _step5.value;
          if (dTok[i].has(k)) s += idf(k);
        }
      } catch (err) {
        _iterator5.e(err);
      } finally {
        _iterator5.f();
      }
      return [g.file, s];
    }).filter(function (_ref3) {
      var _ref4 = _slicedToArray(_ref3, 2),
        s = _ref4[1];
      return s >= INS_MIN_SCORE;
    }).sort(function (a, b) {
      return b[1] - a[1];
    }).slice(0, 3).map(function (_ref5) {
      var _ref6 = _slicedToArray(_ref5, 1),
        f = _ref6[0];
      return f;
    });
    return {
      req: r,
      cases: mine,
      diagrams: hits,
      n: insCount(mine)
    };
  });
}

/** Words that name the topic in branch names, MR titles and file paths. */
function insKeys(slug, doc) {
  var _doc$title, _doc$keywords;
  var keys = [];
  var add = function add(k) {
    k = String(k !== null && k !== void 0 ? k : "").trim().toLowerCase();
    if (k.length >= 3 && /^[\w][\w.-]*$/.test(k) && !keys.includes(k)) keys.push(k);
  };
  if (slug && slug !== INS_OTHER) {
    add(slug);
    add(slug.replace(/[-_]/g, ""));
  }
  // "E-Invoice: tổng hợp (…)" → e-invoice, einvoice
  var head = String((_doc$title = doc === null || doc === void 0 ? void 0 : doc.title) !== null && _doc$title !== void 0 ? _doc$title : "").split(/[:(–—|]/)[0].trim();
  if (head && head.length <= 30 && /^[\w\s.-]+$/.test(head)) {
    var h = head.replace(/\s+/g, "-");
    add(h);
    add(h.replace(/[-_.]/g, ""));
  }
  var _iterator8 = _createForOfIteratorHelper((_doc$keywords = doc === null || doc === void 0 ? void 0 : doc.keywords) !== null && _doc$keywords !== void 0 ? _doc$keywords : []),
    _step8;
  try {
    for (_iterator8.s(); !(_step8 = _iterator8.n()).done;) {
      var k = _step8.value;
      add(k);
    }
  } catch (err) {
    _iterator8.e(err);
  } finally {
    _iterator8.f();
  }
  return keys;
}
function insFinish(t) {
  var _doc$summary, _t$doc, _t$caseMtime;
  var doc = t.doc && !t.doc.error ? t.doc : null;
  var reqs = Array.isArray(doc === null || doc === void 0 ? void 0 : doc.requirements) ? doc.requirements.filter(function (r) {
    return r && r.id;
  }) : [];
  var known = new Set(reqs.map(function (r) {
    return r.id;
  }));
  // A case can cite a requirement the document does not list: it still gets a row.
  var _iterator9 = _createForOfIteratorHelper(t.cases),
    _step9;
  try {
    for (_iterator9.s(); !(_step9 = _iterator9.n()).done;) {
      var c = _step9.value;
      var _iterator0 = _createForOfIteratorHelper(insReqIds(c)),
        _step0;
      try {
        for (_iterator0.s(); !(_step0 = _iterator0.n()).done;) {
          var id = _step0.value;
          if (!known.has(id)) {
            known.add(id);
            reqs.push({
              id: id,
              text: "",
              orphan: true
            });
          }
        }
      } catch (err) {
        _iterator0.e(err);
      } finally {
        _iterator0.f();
      }
    }
  } catch (err) {
    _iterator9.e(err);
  } finally {
    _iterator9.f();
  }
  var mt = t.mtimes.filter(Boolean);
  var other = t.slug === INS_OTHER;
  return {
    slug: t.slug,
    other: other,
    docFile: t.docFile,
    caseFile: t.caseFile,
    title: other ? "" : (doc === null || doc === void 0 ? void 0 : doc.title) || (t.slug ? pretty(t.slug.replace(/[-_]+/g, " ")) : ""),
    summary: (_doc$summary = doc === null || doc === void 0 ? void 0 : doc.summary) !== null && _doc$summary !== void 0 ? _doc$summary : "",
    sources: insSources(doc === null || doc === void 0 ? void 0 : doc.source),
    sections: Array.isArray(doc === null || doc === void 0 ? void 0 : doc.sections) ? doc.sections : [],
    reqs: reqs,
    cases: t.cases,
    diagrams: t.diagrams,
    errors: [(_t$doc = t.doc) === null || _t$doc === void 0 ? void 0 : _t$doc.error, t.caseError].filter(Boolean),
    created: mt.length ? Math.min.apply(Math, _toConsumableArray(mt)) : 0,
    updated: mt.length ? Math.max.apply(Math, _toConsumableArray(mt)) : 0,
    caseTime: (_t$caseMtime = t.caseMtime) !== null && _t$caseMtime !== void 0 ? _t$caseMtime : 0,
    keys: insKeys(other ? "" : t.slug, doc),
    trace: insTrace(reqs, t.cases, t.diagrams),
    n: insCount(t.cases)
  };
}

/** insights_read → topics, newest first; diagrams no topic claims come last as one group. */
function insTopics(res) {
  var _res$docs, _res$testcases, _res$diagrams;
  var by = new Map();
  var get = function get(slug) {
    if (!by.has(slug)) by.set(slug, {
      slug: slug,
      doc: null,
      docFile: null,
      caseFile: null,
      cases: [],
      diagrams: [],
      mtimes: []
    });
    return by.get(slug);
  };
  var _iterator1 = _createForOfIteratorHelper((_res$docs = res === null || res === void 0 ? void 0 : res.docs) !== null && _res$docs !== void 0 ? _res$docs : []),
    _step1;
  try {
    for (_iterator1.s(); !(_step1 = _iterator1.n()).done;) {
      var d = _step1.value;
      var t = get(insSlugOf(d.file));
      t.doc = d.data;
      t.docFile = d.file;
      t.mtimes.push(d.mtime);
    }
  } catch (err) {
    _iterator1.e(err);
  } finally {
    _iterator1.f();
  }
  var _iterator10 = _createForOfIteratorHelper((_res$testcases = res === null || res === void 0 ? void 0 : res.testcases) !== null && _res$testcases !== void 0 ? _res$testcases : []),
    _step10;
  try {
    for (_iterator10.s(); !(_step10 = _iterator10.n()).done;) {
      var _s$data;
      var s = _step10.value;
      var _t = get(insSlugOf(s.file));
      _t.cases = insCaseList(s.data);
      _t.caseFile = s.file;
      _t.caseError = (_s$data = s.data) === null || _s$data === void 0 ? void 0 : _s$data.error;
      _t.caseMtime = s.mtime;
      _t.mtimes.push(s.mtime);
    }
  } catch (err) {
    _iterator10.e(err);
  } finally {
    _iterator10.f();
  }
  var slugs = _toConsumableArray(by.keys()).filter(Boolean).sort(function (a, b) {
    return b.length - a.length;
  });
  var _iterator11 = _createForOfIteratorHelper((_res$diagrams = res === null || res === void 0 ? void 0 : res.diagrams) !== null && _res$diagrams !== void 0 ? _res$diagrams : []),
    _step11;
  try {
    var _loop = function _loop() {
      var g = _step11.value;
      var b = insBase(g.file).toLowerCase();
      var s = slugs.find(function (x) {
        x = x.toLowerCase();
        return b === x || b.startsWith("".concat(x, "-")) || b.startsWith("".concat(x, "_"));
      });
      var t = get(s !== null && s !== void 0 ? s : INS_OTHER);
      t.diagrams.push(g);
      t.mtimes.push(g.mtime);
    };
    for (_iterator11.s(); !(_step11 = _iterator11.n()).done;) {
      _loop();
    }
  } catch (err) {
    _iterator11.e(err);
  } finally {
    _iterator11.f();
  }
  return _toConsumableArray(by.values()).filter(function (t) {
    return t.doc || t.cases.length || t.diagrams.length;
  }).map(insFinish).sort(function (a, b) {
    return a.other - b.other || b.updated - a.updated;
  });
}

/** Changes the panel has to redraw for: file names and write times, not the poll itself. */
function insSignature(res) {
  var _res$dir;
  if (!(res !== null && res !== void 0 && res.exists)) return "none:".concat((_res$dir = res === null || res === void 0 ? void 0 : res.dir) !== null && _res$dir !== void 0 ? _res$dir : "");
  var part = function part(list) {
    return (list !== null && list !== void 0 ? list : []).map(function (f) {
      var _f$mtime, _ref7, _f$source;
      return "".concat(f.file, "@").concat((_f$mtime = f.mtime) !== null && _f$mtime !== void 0 ? _f$mtime : ((_ref7 = (_f$source = f.source) !== null && _f$source !== void 0 ? _f$source : f.data) !== null && _ref7 !== void 0 ? _ref7 : "").length);
    }).join(",");
  };
  return "".concat(res.dir, "|").concat(part(res.docs), "|").concat(part(res.testcases), "|").concat(part(res.diagrams));
}

/** A case set old enough to judge that nobody has run: shown folded, with why. */
function insUnused(topic) {
  var now = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : Date.now();
  var age = topic.caseTime ? (now / 1000 - topic.caseTime) / 86400 : 0;
  return topic.cases.length > 0 && topic.n.ran === 0 && age >= INS_STALE_DAYS ? Math.floor(age) : 0;
}

/** Markdown checklist to paste into an MR or a QC hand-off. */
function insChecklist(topic, cases, heading) {
  var lines = cases.map(function (c) {
    var _c$id, _c$title2;
    var reqs = insReqIds(c).join(", ");
    return "- [ ] **".concat((_c$id = c.id) !== null && _c$id !== void 0 ? _c$id : "?", "** ").concat((_c$title2 = c.title) !== null && _c$title2 !== void 0 ? _c$title2 : "").concat(c.priority ? " \xB7 ".concat(c.priority) : "").concat(reqs ? " (".concat(reqs, ")") : "");
  });
  return "".concat(heading !== null && heading !== void 0 ? heading : "### ".concat(topic.title || topic.slug), "\n\n").concat(lines.join("\n"), "\n");
}

/** "PartnerEinvoiceTenant.tsx" → "-partner-einvoice-tenant-tsx-": a key matches whole words only, so
    "einvoice" finds PartnerEinvoiceDialog but not CreateInvoiceFields. */
var insWords = function insWords(s) {
  return "-".concat(String(s !== null && s !== void 0 ? s : "").replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join("-"), "-");
};
var insHit = function insHit(text, key) {
  return insWords(text).includes(insWords(key));
};

/** Which topics an MR touches, strongest first: requirement ids it cites, files it changes, words it uses. */
function insMatchMr(topics, mr, files) {
  var _mr$tags, _hay$match;
  var hay = [mr.title, mr.source, mr.body].concat(_toConsumableArray((_mr$tags = mr.tags) !== null && _mr$tags !== void 0 ? _mr$tags : [])).join("\n");
  var ids = new Set((_hay$match = hay.match(/\bREQ-[A-Z0-9]+(?:-[A-Z0-9]+)*\b/g)) !== null && _hay$match !== void 0 ? _hay$match : []);
  var out = [];
  var _iterator12 = _createForOfIteratorHelper(topics),
    _step12;
  try {
    var _loop2 = function _loop2() {
      var t = _step12.value;
      if (t.other) return 1; // continue
      var exact = t.cases.filter(function (c) {
        return insReqIds(c).some(function (id) {
          return ids.has(id);
        });
      });
      var words = t.keys.filter(function (k) {
        return insHit(hay, k);
      });
      var hit = (files !== null && files !== void 0 ? files : []).filter(function (f) {
        return t.keys.some(function (k) {
          return insHit(f, k);
        });
      });
      if (exact.length || words.length || hit.length) out.push({
        topic: t,
        exact: exact,
        words: words,
        files: hit,
        related: insRelated(t, mr, files),
        score: exact.length * 100 + hit.length * 10 + words.length
      });
    };
    for (_iterator12.s(); !(_step12 = _iterator12.n()).done;) {
      if (_loop2()) continue;
    }
  } catch (err) {
    _iterator12.e(err);
  } finally {
    _iterator12.f();
  }
  return out.sort(function (a, b) {
    return b.score - a.score;
  });
}

// Words too common in a front-end path or an MR title to say what it is about.
var INS_NOISE = new Set("apps src features feature components component hooks hook utils util lib libs types type test tests spec index tsx jsx mjs json css scss html fix feat chore refactor docs release patch dialog dialogs panel page view list item form field fields table section sections create update delete edit detail details shared common api erp admin from into with when that this have".split(" "));

/** The cases of a topic that share a specific word with the MR: its title and the names of the files it
    changes ("PartnerEinvoiceTenantPanel.tsx" → partner, tenant, …). A word that most cases use says
    nothing, so it is skipped. Best match first; [] when nothing specific is shared. */
function insRelated(topic, mr, files) {
  var keys = new Set(topic.keys.flatMap(function (k) {
    return insWords(k).split("-");
  }));
  var words = new Set([mr.title, mr.source].concat(_toConsumableArray((files !== null && files !== void 0 ? files : []).map(function (f) {
    return String(f).replace(/^.*\//, "");
  }))).flatMap(function (s) {
    return insWords(s).split("-");
  }).filter(function (w) {
    return w.length >= 4 && !INS_NOISE.has(w) && !keys.has(w);
  }));
  var text = topic.cases.map(function (c) {
    var _c$steps2;
    return insWords([c.title, c.preconditions, c.expected].concat(_toConsumableArray(((_c$steps2 = c.steps) !== null && _c$steps2 !== void 0 ? _c$steps2 : []).map(function (s) {
      var _s$expected2;
      return typeof s === "string" ? s : "".concat(s.action, " ").concat((_s$expected2 = s.expected) !== null && _s$expected2 !== void 0 ? _s$expected2 : "");
    }))).join(" "));
  });
  // A rarer shared word counts more: "tenant" (10 cases) says more than "partner" (18).
  var weight = new Map();
  var _iterator13 = _createForOfIteratorHelper(words),
    _step13;
  try {
    var _loop3 = function _loop3() {
      var w = _step13.value;
      var n = text.filter(function (t) {
        return t.includes("-".concat(w, "-"));
      }).length;
      if (n && n <= Math.max(3, topic.cases.length / 5)) weight.set(w, Math.log(topic.cases.length / n));
    };
    for (_iterator13.s(); !(_step13 = _iterator13.n()).done;) {
      _loop3();
    }
  } catch (err) {
    _iterator13.e(err);
  } finally {
    _iterator13.f();
  }
  return topic.cases.map(function (c, i) {
    return {
      c: c,
      n: _toConsumableArray(weight).reduce(function (s, _ref8) {
        var _ref9 = _slicedToArray(_ref8, 2),
          w = _ref9[0],
          k = _ref9[1];
        return s + (text[i].includes("-".concat(w, "-")) ? k : 0);
      }, 0)
    };
  }).filter(function (x) {
    return x.n;
  }).sort(function (a, b) {
    return b.n - a.n || insPrioRank(a.c.priority) - insPrioRank(b.c.priority);
  }).map(function (x) {
    return x.c;
  });
}
var INS_PRIORITY = ["Critical", "High", "Medium", "Low"];
var insPrioRank = function insPrioRank(p) {
  var i = INS_PRIORITY.indexOf(p);
  return i < 0 ? INS_PRIORITY.length : i;
};

/* insights/20-panel.jsx */
/* Insights panel: one dossier per topic (10-model.js), docked on the right of Codex.
   Read-only: it reads docs/insights and git history, never writes or deletes. */
var INS_POLL_MS = 4000;
var K_INS_TOPIC = "cdx.ins.topic";
var K_INS_FOCUS = "cdx.ins.focus"; // a request from Work ("open this topic on that tab")
var INS_ST = {
  pass: "Passed",
  fail: "Failed",
  blocked: "Blocked",
  untested: "Not run"
};
var insIso = function insIso(sec) {
  return sec ? new Date(sec * 1000).toISOString() : null;
};
var insDay = function insDay(sec) {
  return sec ? fmtDate(sec * 1000, true) : "";
};
var insFile = function insFile(p) {
  return String(p).replace(/^.*\//, "");
};

/** Opens Insights on a topic and tab; Work's MR page calls it. */
function insOpen(slug, tab, item) {
  var _window$__cdxTabs;
  writeLs(K_INS_TOPIC, slug);
  sessionStorage.setItem(K_INS_FOCUS, JSON.stringify({
    slug: slug,
    tab: tab,
    item: item
  }));
  if (document.getElementById("cdx-root")) window.dispatchEvent(new CustomEvent("cdx-ins-focus"));else (_window$__cdxTabs = window.__cdxTabs) === null || _window$__cdxTabs === void 0 || _window$__cdxTabs.toggle("insights");
}
function InsDot(_ref0) {
  var status = _ref0.status;
  var s = insStatus({
    status: status
  });
  return /*#__PURE__*/React.createElement("span", {
    className: "ins-dot ins-".concat(s),
    title: tx(INS_ST[s]),
    "aria-label": tx(INS_ST[s])
  });
}
function InsPrio(_ref1) {
  var p = _ref1.p;
  if (!p) return null;
  return /*#__PURE__*/React.createElement("span", {
    className: "ins-prio ins-prio-".concat(insPrioRank(p))
  }, p);
}
/** Status of a group of cases as one thin bar: passed, failed, blocked, not run. */
function InsBar(_ref10) {
  var n = _ref10.n;
  if (!n.total) return /*#__PURE__*/React.createElement("span", {
    className: "ins-bar empty",
    title: tx("No test cases")
  });
  var seg = function seg(k) {
    return n[k] ? /*#__PURE__*/React.createElement("i", {
      className: "ins-".concat(k),
      style: {
        flexGrow: n[k]
      }
    }) : null;
  };
  var title = ["pass", "fail", "blocked", "untested"].filter(function (k) {
    return n[k];
  }).map(function (k) {
    return "".concat(n[k], " ").concat(tx(INS_ST[k]).toLowerCase());
  }).join(" · ");
  return /*#__PURE__*/React.createElement("span", {
    className: "ins-bar",
    title: title
  }, seg("pass"), seg("fail"), seg("blocked"), seg("untested"));
}
function InsCopy(_ref11) {
  var text = _ref11.text,
    label = _ref11.label,
    primary = _ref11.primary;
  var _useState = useState(false),
    _useState2 = _slicedToArray(_useState, 2),
    done = _useState2[0],
    setDone = _useState2[1];
  useEffect(function () {
    if (!done) return undefined;
    var t = setTimeout(function () {
      return setDone(false);
    }, 1400);
    return function () {
      return clearTimeout(t);
    };
  }, [done]);
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wk-btn".concat(primary ? " primary" : ""),
    onClick: function onClick() {
      copyText(text);
      setDone(true);
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: done ? "check" : "tasks",
    size: 14
  }), done ? tx("Copied") : label);
}
/** `text` with every match of `q` marked. */
function InsMark(_ref12) {
  var text = _ref12.text,
    q = _ref12.q;
  if (!q) return text;
  var parts = String(text).split(new RegExp("(".concat(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), ")"), "ig"));
  return parts.map(function (p, i) {
    return i % 2 ? /*#__PURE__*/React.createElement("mark", {
      key: i
    }, p) : p;
  });
}
var insHas = function insHas(q) {
  for (var _len = arguments.length, texts = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
    texts[_key - 1] = arguments[_key];
  }
  return !q || texts.some(function (t) {
    return String(t !== null && t !== void 0 ? t : "").toLowerCase().includes(q);
  });
};

// ── Header: what this is, where it came from, whether it still holds ─────────
function InsStale(_ref13) {
  var _st$value$commits, _st$value;
  var topic = _ref13.topic,
    projectPath = _ref13.projectPath;
  var _useState3 = useState(false),
    _useState4 = _slicedToArray(_useState3, 2),
    open = _useState4[0],
    setOpen = _useState4[1];
  var key = topic.keys.length && topic.updated ? "ins-stale:".concat(projectPath, ":").concat(topic.keys.join(","), ":").concat(topic.updated) : "";
  var st = useLoad(key, function () {
    return invoke("insights_stale", {
      project: projectPath,
      since: topic.updated,
      keys: topic.keys
    });
  });
  var list = (_st$value$commits = (_st$value = st.value) === null || _st$value === void 0 ? void 0 : _st$value.commits) !== null && _st$value$commits !== void 0 ? _st$value$commits : [];
  if (!key || st.error || !st.value) return null;
  if (!list.length) return /*#__PURE__*/React.createElement("p", {
    className: "ins-fresh"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 13
  }), tx("No commits touched files named {keys} since it was written.", {
    keys: topic.keys.slice(0, 2).join(", ")
  }));
  var n = "".concat(list.length).concat(st.value.more ? "+" : "");
  return /*#__PURE__*/React.createElement("div", {
    className: "ins-stale",
    role: "status"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "ins-stale-head",
    "aria-expanded": open,
    onClick: function onClick() {
      return setOpen(function (o) {
        return !o;
      });
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "alert",
    size: 14
  }), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, tx("May be out of date")), " \xB7 ", tx("{n} commits touched files named {keys} after {date}", {
    n: n,
    keys: topic.keys.slice(0, 2).join(", "),
    date: fmtDate(topic.updated * 1000)
  })), /*#__PURE__*/React.createElement(Icon, {
    name: "chevron",
    size: 12,
    className: "ins-caret".concat(open ? " open" : "")
  })), open && /*#__PURE__*/React.createElement("ul", {
    className: "ins-commits"
  }, list.map(function (c) {
    return /*#__PURE__*/React.createElement("li", {
      key: c.sha
    }, st.value.web ? /*#__PURE__*/React.createElement(ExtLink, {
      href: "".concat(st.value.web, "/-/commit/").concat(c.sha),
      className: "wk-sha"
    }, c["short"]) : /*#__PURE__*/React.createElement("code", {
      className: "wk-sha"
    }, c["short"]), /*#__PURE__*/React.createElement("span", {
      className: "wk-title",
      title: c.title
    }, c.title), /*#__PURE__*/React.createElement("span", {
      className: "wk-muted"
    }, c.author), /*#__PURE__*/React.createElement("time", {
      className: "wk-updated"
    }, fmtDate(c.date)));
  })));
}
function InsHead(_ref14) {
  var topic = _ref14.topic,
    projectPath = _ref14.projectPath,
    setTab = _ref14.setTab;
  if (topic.other) {
    return /*#__PURE__*/React.createElement("header", {
      className: "ins-head"
    }, /*#__PURE__*/React.createElement("h2", {
      className: "ins-title"
    }, tx("Unsorted diagrams")), /*#__PURE__*/React.createElement("p", {
      className: "ins-meta"
    }, tx("Diagrams whose file name starts with no topic. Name a file {pattern} to file it under that topic.", {
      pattern: "<topic>-….mmd"
    })));
  }
  var gap = topic.updated - topic.created > 86400;
  return /*#__PURE__*/React.createElement("header", {
    className: "ins-head"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "ins-title"
  }, topic.title), /*#__PURE__*/React.createElement("p", {
    className: "ins-meta"
  }, topic.created > 0 && /*#__PURE__*/React.createElement("span", {
    title: fmtFull(insIso(topic.created))
  }, tx("Written {date}", {
    date: insDay(topic.created)
  })), gap && /*#__PURE__*/React.createElement("span", {
    title: fmtFull(insIso(topic.updated))
  }, tx("updated {time}", {
    time: agoLong(insIso(topic.updated))
  })), topic.sources.length > 0 && /*#__PURE__*/React.createElement(Popover, {
    className: "ins-src-pop",
    button: function button(_ref15) {
      var open = _ref15.open,
        toggle = _ref15.toggle;
      return /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "ins-meta-btn",
        "aria-expanded": open,
        onClick: toggle
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "file",
        size: 13
      }), tx("{n} sources", {
        n: topic.sources.length
      }));
    }
  }, function () {
    return /*#__PURE__*/React.createElement("div", {
      className: "ins-sources"
    }, /*#__PURE__*/React.createElement("div", {
      className: "wk-menu-title"
    }, tx("Written from")), topic.sources.map(function (s) {
      return /*#__PURE__*/React.createElement("div", {
        key: s,
        className: "ins-source",
        title: s
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "file",
        size: 13
      }), /*#__PURE__*/React.createElement("span", null, insFile(s)));
    }));
  }), /*#__PURE__*/React.createElement("span", {
    className: "ins-slug",
    title: [topic.docFile, topic.caseFile].filter(Boolean).join(", ")
  }, topic.slug)), /*#__PURE__*/React.createElement("div", {
    className: "ins-stats"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setTab("trace");
    }
  }, /*#__PURE__*/React.createElement("b", null, topic.reqs.length), tx("requirements"), /*#__PURE__*/React.createElement("em", null, tx("{n} have test cases", {
    n: topic.trace.filter(function (r) {
      return r.cases.length;
    }).length
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setTab("cases");
    }
  }, /*#__PURE__*/React.createElement("b", null, topic.cases.length), tx("test cases"), /*#__PURE__*/React.createElement("em", {
    className: topic.n.ran ? "" : "warn"
  }, tx("{n} run", {
    n: topic.n.ran
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setTab("diagrams");
    }
  }, /*#__PURE__*/React.createElement("b", null, topic.diagrams.length), tx("diagrams"), /*#__PURE__*/React.createElement("em", null, tx("{n} matched to requirements", {
    n: new Set(topic.trace.flatMap(function (r) {
      return r.diagrams;
    })).size
  })))), /*#__PURE__*/React.createElement(InsStale, {
    topic: topic,
    projectPath: projectPath
  }), topic.errors.map(function (e) {
    return /*#__PURE__*/React.createElement(ErrorBanner, {
      key: e,
      message: e
    });
  }));
}

// ── Traceability: requirement → test cases → diagrams ────────────────────────
function InsTrace(_ref16) {
  var topic = _ref16.topic,
    focus = _ref16.focus,
    go = _ref16.go;
  var _useState5 = useState(""),
    _useState6 = _slicedToArray(_useState5, 2),
    q = _useState6[0],
    setQ = _useState6[1];
  var _useState7 = useState([]),
    _useState8 = _slicedToArray(_useState7, 2),
    prio = _useState8[0],
    setPrio = _useState8[1];
  var _useState9 = useState(""),
    _useState0 = _slicedToArray(_useState9, 2),
    gaps = _useState0[0],
    setGaps = _useState0[1];
  var _useState1 = useState(function () {
      return new Set(focus ? [focus] : []);
    }),
    _useState10 = _slicedToArray(_useState1, 2),
    open = _useState10[0],
    setOpen = _useState10[1];
  var _useState11 = useState(false),
    _useState12 = _slicedToArray(_useState11, 2),
    more = _useState12[0],
    setMore = _useState12[1];
  var titles = useMemo(function () {
    return new Map(topic.diagrams.map(function (g) {
      return [g.file, insTitleOf(g)];
    }));
  }, [topic]);
  var needle = q.trim().toLowerCase();
  var rows = topic.trace.filter(function (r) {
    var _r$req$priority;
    return (!prio.length || prio.includes((_r$req$priority = r.req.priority) !== null && _r$req$priority !== void 0 ? _r$req$priority : "")) && (gaps !== "cases" || !r.cases.length) && (gaps !== "diagrams" || !r.diagrams.length) && insHas(needle, r.req.id, r.req.text);
  });
  var withDiagrams = topic.trace.filter(function (r) {
    return r.diagrams.length;
  }).length;
  var prios = _toConsumableArray(new Set(topic.reqs.map(function (r) {
    return r.priority;
  }).filter(Boolean))).sort(function (a, b) {
    return insPrioRank(a) - insPrioRank(b);
  }).map(function (p) {
    return {
      value: p,
      label: p,
      count: topic.reqs.filter(function (r) {
        return r.priority === p;
      }).length
    };
  });
  var toggle = function toggle(id) {
    return setOpen(function (s) {
      var n = new Set(s);
      n.has(id) ? n["delete"](id) : n.add(id);
      return n;
    });
  };
  useEffect(function () {
    var _document$getElementB;
    if (focus) (_document$getElementB = document.getElementById("ins-req-".concat(focus))) === null || _document$getElementB === void 0 || _document$getElementB.scrollIntoView({
      block: "center"
    });
  }, [focus]);
  if (!topic.reqs.length) return /*#__PURE__*/React.createElement(Empty, {
    icon: "tasks",
    title: "No requirements in this topic"
  }, tx("The document analysis lists none, and no test case cites one."));
  return /*#__PURE__*/React.createElement("div", {
    className: "ins-pane"
  }, topic.summary && /*#__PURE__*/React.createElement("div", {
    className: "ins-summary".concat(more ? " open" : "")
  }, /*#__PURE__*/React.createElement("p", null, topic.summary), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wk-linkbtn",
    onClick: function onClick() {
      return setMore(function (m) {
        return !m;
      });
    }
  }, tx(more ? "Show less" : "Show more"))), /*#__PURE__*/React.createElement("div", {
    className: "ins-filters"
  }, /*#__PURE__*/React.createElement(Search, {
    value: q,
    onChange: setQ,
    placeholder: tx("Search requirements…")
  }), prios.length > 1 && /*#__PURE__*/React.createElement(FilterMenu, {
    icon: "filter",
    label: "Priority",
    options: prios,
    selected: prio,
    onChange: setPrio,
    searchable: false
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wk-chip".concat(gaps === "cases" ? " on" : ""),
    onClick: function onClick() {
      return setGaps(function (g) {
        return g === "cases" ? "" : "cases";
      });
    }
  }, tx("No test case")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wk-chip".concat(gaps === "diagrams" ? " on" : ""),
    onClick: function onClick() {
      return setGaps(function (g) {
        return g === "diagrams" ? "" : "diagrams";
      });
    }
  }, tx("No diagram")), /*#__PURE__*/React.createElement("span", {
    className: "ins-grow"
  }), /*#__PURE__*/React.createElement("span", {
    className: "wk-muted ins-count"
  }, tx("{n} of {total} have a related diagram", {
    n: withDiagrams,
    total: topic.reqs.length
  }))), /*#__PURE__*/React.createElement("ul", {
    className: "ins-reqs"
  }, rows.map(function (r) {
    var on = open.has(r.req.id);
    return /*#__PURE__*/React.createElement("li", {
      key: r.req.id,
      id: "ins-req-".concat(r.req.id),
      className: "ins-req".concat(on ? " open" : "").concat(focus === r.req.id ? " focus" : "")
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "ins-req-head",
      "aria-expanded": on,
      onClick: function onClick() {
        return toggle(r.req.id);
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "ins-req-top"
    }, /*#__PURE__*/React.createElement("code", {
      className: "ins-id"
    }, r.req.id), /*#__PURE__*/React.createElement(InsPrio, {
      p: r.req.priority
    }), /*#__PURE__*/React.createElement("span", {
      className: "ins-req-side"
    }, /*#__PURE__*/React.createElement(InsBar, {
      n: r.n
    }), /*#__PURE__*/React.createElement("span", {
      className: "ins-num",
      title: tx("Test cases")
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "tasks",
      size: 12
    }), r.cases.length), /*#__PURE__*/React.createElement("span", {
      className: "ins-num ins-dg-num".concat(r.diagrams.length ? "" : " none"),
      title: tx("Related diagrams")
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "timeline",
      size: 12
    }), r.diagrams.length))), /*#__PURE__*/React.createElement("span", {
      className: "ins-req-text".concat(r.req.orphan ? " wk-muted" : "")
    }, /*#__PURE__*/React.createElement(InsMark, {
      text: r.req.text || tx("Cited by test cases, not listed in the document."),
      q: needle
    }))), on && /*#__PURE__*/React.createElement("div", {
      className: "ins-req-body"
    }, r.cases.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "ins-links"
    }, /*#__PURE__*/React.createElement("h4", null, tx("Test cases")), r.cases.map(function (c) {
      return /*#__PURE__*/React.createElement("button", {
        key: c.id,
        type: "button",
        className: "ins-link",
        onClick: function onClick() {
          return go("cases", c.id);
        }
      }, /*#__PURE__*/React.createElement(InsDot, {
        status: c.status
      }), /*#__PURE__*/React.createElement("code", null, c.id), /*#__PURE__*/React.createElement("span", null, c.title), /*#__PURE__*/React.createElement(InsPrio, {
        p: c.priority
      }));
    })), r.diagrams.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "ins-links"
    }, /*#__PURE__*/React.createElement("h4", null, tx("Related diagrams"), /*#__PURE__*/React.createElement("span", {
      className: "wk-muted",
      title: tx("Matched by the states, codes and routes both name.")
    }, " \xB7 ", tx("auto-matched"))), r.diagrams.map(function (f) {
      return /*#__PURE__*/React.createElement("button", {
        key: f,
        type: "button",
        className: "ins-link",
        onClick: function onClick() {
          return go("diagrams", f);
        }
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "timeline",
        size: 13
      }), /*#__PURE__*/React.createElement("span", null, titles.get(f)));
    })), !r.cases.length && !r.diagrams.length && /*#__PURE__*/React.createElement("p", {
      className: "wk-muted"
    }, tx("Nothing covers this requirement yet."))));
  })), !rows.length && /*#__PURE__*/React.createElement("p", {
    className: "wk-muted ins-none"
  }, tx("Nothing matches these filters.")));
}

// ── Test cases, grouped by requirement ───────────────────────────────────────
function InsCase(_ref17) {
  var _c$steps3;
  var c = _ref17.c,
    open = _ref17.open,
    onToggle = _ref17.onToggle,
    q = _ref17.q,
    focus = _ref17.focus;
  return /*#__PURE__*/React.createElement("li", {
    id: "ins-case-".concat(c.id),
    className: "ins-case".concat(open ? " open" : "").concat(focus ? " focus" : "")
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "ins-case-head",
    "aria-expanded": open,
    onClick: onToggle
  }, /*#__PURE__*/React.createElement(InsDot, {
    status: c.status
  }), /*#__PURE__*/React.createElement("code", {
    className: "ins-id"
  }, c.id), /*#__PURE__*/React.createElement("span", {
    className: "ins-case-title"
  }, /*#__PURE__*/React.createElement(InsMark, {
    text: c.title,
    q: q
  })), c.type && /*#__PURE__*/React.createElement("span", {
    className: "ins-type"
  }, tx(c.type)), /*#__PURE__*/React.createElement(InsPrio, {
    p: c.priority
  })), open && /*#__PURE__*/React.createElement("div", {
    className: "ins-case-body"
  }, c.preconditions && /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("em", null, tx("Preconditions")), c.preconditions), ((_c$steps3 = c.steps) !== null && _c$steps3 !== void 0 ? _c$steps3 : []).length > 0 && /*#__PURE__*/React.createElement("ol", {
    className: "ins-steps"
  }, c.steps.map(function (s, i) {
    var _s$action2;
    return /*#__PURE__*/React.createElement("li", {
      key: i
    }, /*#__PURE__*/React.createElement("span", {
      className: /^(GET|POST|PUT|PATCH|DELETE)\s+\//.test(typeof s === "string" ? s : (_s$action2 = s.action) !== null && _s$action2 !== void 0 ? _s$action2 : "") ? "ins-api" : ""
    }, typeof s === "string" ? s : s.action), s.expected && /*#__PURE__*/React.createElement("span", {
      className: "ins-expect"
    }, "\u2192 ", s.expected));
  })), c.expected && /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("em", null, tx("Expected")), c.expected), c.note && /*#__PURE__*/React.createElement("p", {
    className: "ins-note"
  }, /*#__PURE__*/React.createElement("em", null, tx("Note")), c.note), /*#__PURE__*/React.createElement("p", {
    className: "wk-muted"
  }, tx("Status"), ": ", tx(INS_ST[insStatus(c)]), c.source ? " \xB7 ".concat(c.source) : "")));
}
function InsCases(_ref18) {
  var topic = _ref18.topic,
    focus = _ref18.focus;
  var unusedDays = insUnused(topic);
  var _useState13 = useState(!unusedDays || !!focus),
    _useState14 = _slicedToArray(_useState13, 2),
    show = _useState14[0],
    setShow = _useState14[1];
  var _useState15 = useState(""),
    _useState16 = _slicedToArray(_useState15, 2),
    q = _useState16[0],
    setQ = _useState16[1];
  var _useState17 = useState([]),
    _useState18 = _slicedToArray(_useState17, 2),
    st = _useState18[0],
    setSt = _useState18[1],
    _useState19 = useState([]),
    _useState20 = _slicedToArray(_useState19, 2),
    prio = _useState20[0],
    setPrio = _useState20[1],
    _useState21 = useState([]),
    _useState22 = _slicedToArray(_useState21, 2),
    type = _useState22[0],
    setType = _useState22[1];
  var _useState23 = useState(function () {
      return new Set(focus ? [focus] : []);
    }),
    _useState24 = _slicedToArray(_useState23, 2),
    open = _useState24[0],
    setOpen = _useState24[1];
  var needle = q.trim().toLowerCase();
  var shown = topic.cases.filter(function (c) {
    return (!st.length || st.includes(insStatus(c))) && (!prio.length || prio.includes(c.priority)) && (!type.length || type.includes(c.type)) && insHas(needle, c.id, c.title, insReqIds(c).join(" "));
  });
  var reqText = useMemo(function () {
    return new Map(topic.reqs.map(function (r) {
      return [r.id, r.text];
    }));
  }, [topic]);
  var groups = useMemo(function () {
    var m = new Map();
    var _iterator14 = _createForOfIteratorHelper(shown),
      _step14;
    try {
      for (_iterator14.s(); !(_step14 = _iterator14.n()).done;) {
        var _insReqIds$;
        var c = _step14.value;
        var id = (_insReqIds$ = insReqIds(c)[0]) !== null && _insReqIds$ !== void 0 ? _insReqIds$ : "";
        if (!m.has(id)) m.set(id, []);
        m.get(id).push(c);
      }
    } catch (err) {
      _iterator14.e(err);
    } finally {
      _iterator14.f();
    }
    return _toConsumableArray(m);
  }, [shown]);
  var opts = function opts(vals, label) {
    return _toConsumableArray(new Set(vals.filter(Boolean))).map(function (v) {
      return {
        value: v,
        label: label ? label(v) : v,
        count: vals.filter(function (x) {
          return x === v;
        }).length
      };
    });
  };
  useEffect(function () {
    if (focus) setTimeout(function () {
      var _document$getElementB2;
      return (_document$getElementB2 = document.getElementById("ins-case-".concat(focus))) === null || _document$getElementB2 === void 0 ? void 0 : _document$getElementB2.scrollIntoView({
        block: "center"
      });
    }, 0);
  }, [focus]);
  var toggle = function toggle(id) {
    return setOpen(function (s) {
      var n = new Set(s);
      n.has(id) ? n["delete"](id) : n.add(id);
      return n;
    });
  };
  if (!topic.cases.length) return /*#__PURE__*/React.createElement(Empty, {
    icon: "tasks",
    title: "No test cases in this topic"
  });
  if (!show) {
    return /*#__PURE__*/React.createElement("div", {
      className: "ins-pane"
    }, /*#__PURE__*/React.createElement("div", {
      className: "ins-unused"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "clock",
      size: 22
    }), /*#__PURE__*/React.createElement("h3", null, tx("This test case set has never been run")), /*#__PURE__*/React.createElement("p", null, tx("{n} cases written {days} days ago, none marked passed or failed. It is folded so it does not read as current work.", {
      n: topic.cases.length,
      days: unusedDays
    })), /*#__PURE__*/React.createElement("div", {
      className: "ins-row"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "wk-btn",
      onClick: function onClick() {
        return setShow(true);
      }
    }, tx("Show anyway")), /*#__PURE__*/React.createElement(InsCopy, {
      text: insChecklist(topic, topic.cases),
      label: tx("Copy as checklist")
    }))));
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "ins-pane"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ins-filters"
  }, /*#__PURE__*/React.createElement(Search, {
    value: q,
    onChange: setQ,
    placeholder: tx("Search test cases…")
  }), /*#__PURE__*/React.createElement(FilterMenu, {
    icon: "check",
    label: "Status",
    options: opts(topic.cases.map(insStatus), function (v) {
      return tx(INS_ST[v]);
    }),
    selected: st,
    onChange: setSt,
    searchable: false
  }), /*#__PURE__*/React.createElement(FilterMenu, {
    icon: "filter",
    label: "Priority",
    options: opts(topic.cases.map(function (c) {
      return c.priority;
    })).sort(function (a, b) {
      return insPrioRank(a.value) - insPrioRank(b.value);
    }),
    selected: prio,
    onChange: setPrio,
    searchable: false
  }), /*#__PURE__*/React.createElement(FilterMenu, {
    icon: "tag",
    label: "Type",
    options: opts(topic.cases.map(function (c) {
      return c.type;
    }), function (v) {
      return tx(v);
    }),
    selected: type,
    onChange: setType,
    searchable: false
  }), /*#__PURE__*/React.createElement("span", {
    className: "ins-grow"
  }), /*#__PURE__*/React.createElement(InsCopy, {
    text: insChecklist(topic, shown),
    label: tx("Copy {n} as checklist", {
      n: shown.length
    })
  })), groups.map(function (_ref19) {
    var _reqText$get, _reqText$get2;
    var _ref20 = _slicedToArray(_ref19, 2),
      id = _ref20[0],
      list = _ref20[1];
    return /*#__PURE__*/React.createElement("section", {
      key: id,
      className: "ins-group"
    }, /*#__PURE__*/React.createElement("h4", {
      className: "ins-group-head",
      title: (_reqText$get = reqText.get(id)) !== null && _reqText$get !== void 0 ? _reqText$get : ""
    }, /*#__PURE__*/React.createElement("code", {
      className: "ins-id"
    }, id || tx("No requirement")), /*#__PURE__*/React.createElement("span", null, (_reqText$get2 = reqText.get(id)) !== null && _reqText$get2 !== void 0 ? _reqText$get2 : ""), /*#__PURE__*/React.createElement("span", {
      className: "wk-group-count"
    }, list.length)), /*#__PURE__*/React.createElement("ul", {
      className: "ins-cases"
    }, list.map(function (c) {
      return /*#__PURE__*/React.createElement(InsCase, {
        key: c.id,
        c: c,
        q: needle,
        open: open.has(c.id),
        focus: focus === c.id,
        onToggle: function onToggle() {
          return toggle(c.id);
        }
      });
    })));
  }), !shown.length && /*#__PURE__*/React.createElement("p", {
    className: "wk-muted ins-none"
  }, tx("Nothing matches these filters.")));
}

// ── Diagrams: titles first, drawn only when opened ──────────────────────────
function InsDiagrams(_ref21) {
  var topic = _ref21.topic,
    focus = _ref21.focus,
    go = _ref21.go;
  var Card = window._IP_Diagram;
  var _useState25 = useState(""),
    _useState26 = _slicedToArray(_useState25, 2),
    q = _useState26[0],
    setQ = _useState26[1];
  var _useState27 = useState(function () {
      return new Set(focus ? [focus] : []);
    }),
    _useState28 = _slicedToArray(_useState27, 2),
    open = _useState28[0],
    setOpen = _useState28[1];
  var needle = q.trim().toLowerCase();
  var reqsOf = useMemo(function () {
    var m = new Map();
    var _iterator15 = _createForOfIteratorHelper(topic.trace),
      _step15;
    try {
      for (_iterator15.s(); !(_step15 = _iterator15.n()).done;) {
        var r = _step15.value;
        var _iterator16 = _createForOfIteratorHelper(r.diagrams),
          _step16;
        try {
          for (_iterator16.s(); !(_step16 = _iterator16.n()).done;) {
            var f = _step16.value;
            if (!m.has(f)) m.set(f, []);
            m.get(f).push(r.req.id);
          }
        } catch (err) {
          _iterator16.e(err);
        } finally {
          _iterator16.f();
        }
      }
    } catch (err) {
      _iterator15.e(err);
    } finally {
      _iterator15.f();
    }
    return m;
  }, [topic]);
  var shown = topic.diagrams.filter(function (g) {
    return insHas(needle, insTitleOf(g), g.file);
  });
  var allOpen = shown.length > 0 && shown.every(function (g) {
    return open.has(g.file);
  });
  var toggle = useCallback(function (f) {
    return setOpen(function (s) {
      var n = new Set(s);
      n.has(f) ? n["delete"](f) : n.add(f);
      return n;
    });
  }, []);
  useEffect(function () {
    if (focus) setTimeout(function () {
      var _document$getElementB3;
      return (_document$getElementB3 = document.getElementById("ins-dg-".concat(focus))) === null || _document$getElementB3 === void 0 ? void 0 : _document$getElementB3.scrollIntoView({
        block: "start"
      });
    }, 0);
  }, [focus]);
  if (!topic.diagrams.length) return /*#__PURE__*/React.createElement(Empty, {
    icon: "board",
    title: "No diagrams in this topic"
  });
  return /*#__PURE__*/React.createElement("div", {
    className: "ins-pane"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ins-filters"
  }, topic.diagrams.length > 1 && /*#__PURE__*/React.createElement(Search, {
    value: q,
    onChange: setQ,
    placeholder: tx("Filter {n} diagrams…", {
      n: topic.diagrams.length
    })
  }), /*#__PURE__*/React.createElement("span", {
    className: "ins-grow"
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wk-btn",
    onClick: function onClick() {
      return setOpen(allOpen ? new Set() : new Set(shown.map(function (g) {
        return g.file;
      })));
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: allOpen ? "collapse" : "expand",
    size: 14
  }), tx(allOpen ? "Collapse all" : "Expand all"))), shown.map(function (g) {
    var _reqsOf$get;
    return /*#__PURE__*/React.createElement("div", {
      key: g.file,
      id: "ins-dg-".concat(g.file),
      className: "ins-dg".concat(focus === g.file ? " focus" : "")
    }, Card ? /*#__PURE__*/React.createElement(Card, {
      file: g.file,
      kind: g.kind,
      source: g.source,
      data: g.data,
      error: g.error,
      isOpen: open.has(g.file),
      onToggle: toggle,
      onDelete: null
    }) : /*#__PURE__*/React.createElement("p", {
      className: "wk-muted"
    }, g.file), ((_reqsOf$get = reqsOf.get(g.file)) !== null && _reqsOf$get !== void 0 ? _reqsOf$get : []).length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "ins-dg-reqs"
    }, /*#__PURE__*/React.createElement("span", {
      className: "wk-muted"
    }, tx("Requirements")), reqsOf.get(g.file).map(function (id) {
      return /*#__PURE__*/React.createElement("button", {
        key: id,
        type: "button",
        className: "ins-tag",
        onClick: function onClick() {
          return go("trace", id);
        }
      }, id);
    })));
  }), !shown.length && /*#__PURE__*/React.createElement("p", {
    className: "wk-muted ins-none"
  }, tx("Nothing matches these filters.")));
}

// ── The source document, folded by section ───────────────────────────────────
function InsDoc(_ref22) {
  var topic = _ref22.topic;
  var _useState29 = useState(""),
    _useState30 = _slicedToArray(_useState29, 2),
    q = _useState30[0],
    setQ = _useState30[1];
  var _useState31 = useState(function () {
      return new Set();
    }),
    _useState32 = _slicedToArray(_useState31, 2),
    open = _useState32[0],
    setOpen = _useState32[1];
  var needle = q.trim().toLowerCase();
  if (!topic.sections.length && !topic.summary) return /*#__PURE__*/React.createElement(Empty, {
    icon: "file",
    title: "No document analysis in this topic"
  });
  var toggle = function toggle(i) {
    return setOpen(function (s) {
      var n = new Set(s);
      n.has(i) ? n["delete"](i) : n.add(i);
      return n;
    });
  };
  var secs = topic.sections.map(function (s, i) {
    var _s$points;
    var points = ((_s$points = s.points) !== null && _s$points !== void 0 ? _s$points : []).map(String);
    var hits = needle ? points.filter(function (p) {
      return p.toLowerCase().includes(needle);
    }) : points;
    return {
      s: s,
      i: i,
      points: needle && !String(s.heading).toLowerCase().includes(needle) ? hits : points,
      match: !needle || hits.length > 0 || String(s.heading).toLowerCase().includes(needle)
    };
  }).filter(function (x) {
    return x.match;
  });
  return /*#__PURE__*/React.createElement("div", {
    className: "ins-pane"
  }, topic.summary && /*#__PURE__*/React.createElement("div", {
    className: "ins-summary open"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement(InsMark, {
    text: topic.summary,
    q: needle
  }))), topic.sources.length > 0 && /*#__PURE__*/React.createElement("details", {
    className: "ins-doc-src"
  }, /*#__PURE__*/React.createElement("summary", null, tx("{n} sources", {
    n: topic.sources.length
  })), /*#__PURE__*/React.createElement("ul", null, topic.sources.map(function (s) {
    return /*#__PURE__*/React.createElement("li", {
      key: s,
      title: s
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "file",
      size: 13
    }), insFile(s));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "ins-filters"
  }, /*#__PURE__*/React.createElement(Search, {
    value: q,
    onChange: setQ,
    placeholder: tx("Search the document…")
  }), /*#__PURE__*/React.createElement("span", {
    className: "ins-grow"
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wk-btn",
    onClick: function onClick() {
      return setOpen(open.size ? new Set() : new Set(topic.sections.map(function (_, i) {
        return i;
      })));
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: open.size ? "collapse" : "expand",
    size: 14
  }), tx(open.size ? "Collapse all" : "Expand all"))), /*#__PURE__*/React.createElement("ul", {
    className: "ins-secs"
  }, secs.map(function (_ref23) {
    var _s$points2, _s$points3, _s$points4;
    var s = _ref23.s,
      i = _ref23.i,
      points = _ref23.points;
    var on = !!needle || open.has(i);
    return /*#__PURE__*/React.createElement("li", {
      key: i,
      className: "ins-sec".concat(on ? " open" : "")
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "ins-sec-head",
      "aria-expanded": on,
      onClick: function onClick() {
        return toggle(i);
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "chevron",
      size: 12,
      className: "ins-caret".concat(on ? " open" : "")
    }), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(InsMark, {
      text: s.heading,
      q: needle
    })), /*#__PURE__*/React.createElement("span", {
      className: "wk-group-count",
      title: needle ? tx("{n} of {total} points match", {
        n: points.length,
        total: ((_s$points2 = s.points) !== null && _s$points2 !== void 0 ? _s$points2 : []).length
      }) : ""
    }, needle ? "".concat(points.length, "/").concat(((_s$points3 = s.points) !== null && _s$points3 !== void 0 ? _s$points3 : []).length) : ((_s$points4 = s.points) !== null && _s$points4 !== void 0 ? _s$points4 : []).length)), on && /*#__PURE__*/React.createElement("ul", {
      className: "ins-points"
    }, points.map(function (p, j) {
      return /*#__PURE__*/React.createElement("li", {
        key: j
      }, /*#__PURE__*/React.createElement(InsMark, {
        text: p,
        q: needle
      }));
    })));
  })), !secs.length && /*#__PURE__*/React.createElement("p", {
    className: "wk-muted ins-none"
  }, tx("Nothing matches \"{q}\".", {
    q: q
  })));
}

// ── A topic ──────────────────────────────────────────────────────────────────
function InsDossier(_ref24) {
  var _focus$tab, _focus$item;
  var topic = _ref24.topic,
    projectPath = _ref24.projectPath,
    focus = _ref24.focus;
  var first = topic.other ? "diagrams" : topic.reqs.length ? "trace" : topic.cases.length ? "cases" : topic.diagrams.length ? "diagrams" : "doc";
  var _useState33 = useState((_focus$tab = focus === null || focus === void 0 ? void 0 : focus.tab) !== null && _focus$tab !== void 0 ? _focus$tab : first),
    _useState34 = _slicedToArray(_useState33, 2),
    tab = _useState34[0],
    setTab = _useState34[1];
  var _useState35 = useState((_focus$item = focus === null || focus === void 0 ? void 0 : focus.item) !== null && _focus$item !== void 0 ? _focus$item : null),
    _useState36 = _slicedToArray(_useState35, 2),
    item = _useState36[0],
    setItem = _useState36[1];
  useEffect(function () {
    if (focus) {
      var _focus$tab2, _focus$item2;
      setTab((_focus$tab2 = focus.tab) !== null && _focus$tab2 !== void 0 ? _focus$tab2 : first);
      setItem((_focus$item2 = focus.item) !== null && _focus$item2 !== void 0 ? _focus$item2 : null);
    }
  }, [focus]);
  var go = useCallback(function (t, it) {
    setTab(t);
    setItem(it !== null && it !== void 0 ? it : null);
  }, []);
  var pick = function pick(t) {
    setTab(t);
    setItem(null);
  };
  var tabs = topic.other ? [["diagrams", "Diagrams", null, topic.diagrams.length]] : [["trace", "Traceability", null, topic.reqs.length], ["cases", "Test cases", null, topic.cases.length], ["diagrams", "Diagrams", null, topic.diagrams.length], ["doc", "Document", null, topic.sections.length || null]];
  return /*#__PURE__*/React.createElement("div", {
    className: "ins-dossier"
  }, /*#__PURE__*/React.createElement(InsHead, {
    topic: topic,
    projectPath: projectPath,
    setTab: pick
  }), /*#__PURE__*/React.createElement("div", {
    className: "ins-tabs"
  }, /*#__PURE__*/React.createElement(Tabs, {
    value: tab,
    onChange: pick,
    options: tabs
  })), /*#__PURE__*/React.createElement("div", {
    className: "ins-scroll"
  }, tab === "trace" && /*#__PURE__*/React.createElement(InsTrace, {
    key: "t:".concat(item),
    topic: topic,
    focus: item,
    go: go
  }), tab === "cases" && /*#__PURE__*/React.createElement(InsCases, {
    key: "c:".concat(item),
    topic: topic,
    focus: item
  }), tab === "diagrams" && /*#__PURE__*/React.createElement(InsDiagrams, {
    key: "d:".concat(item),
    topic: topic,
    focus: item,
    go: go
  }), tab === "doc" && /*#__PURE__*/React.createElement(InsDoc, {
    topic: topic
  })));
}
function InsTopicPicker(_ref25) {
  var topics = _ref25.topics,
    topic = _ref25.topic,
    onPick = _ref25.onPick;
  var label = function label(t) {
    return t.other ? tx("Unsorted diagrams") : t.title;
  };
  var _short = function _short(t) {
    if (t.other) return label(t);
    var h = String(t.title).split(/[:(–—|]/)[0].trim();
    return h && h.length <= 32 ? h : t.slug;
  };
  return /*#__PURE__*/React.createElement(Popover, {
    className: "ins-picker",
    button: function button(_ref26) {
      var open = _ref26.open,
        toggle = _ref26.toggle;
      return /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "ins-picker-btn",
        "aria-expanded": open,
        onClick: toggle,
        title: tx("Switch topic")
      }, /*#__PURE__*/React.createElement("span", {
        className: "ins-picker-label"
      }, _short(topic)), topics.length > 1 && /*#__PURE__*/React.createElement("span", {
        className: "ins-picker-n"
      }, tx("{n} topics", {
        n: topics.length
      })), /*#__PURE__*/React.createElement(Icon, {
        name: "down",
        size: 12
      }));
    }
  }, function (close) {
    return /*#__PURE__*/React.createElement("div", {
      className: "wk-menu-scroll"
    }, /*#__PURE__*/React.createElement("div", {
      className: "wk-menu-title"
    }, tx("Topics in this project")), topics.map(function (t) {
      return /*#__PURE__*/React.createElement(MenuItem, {
        key: t.slug,
        checked: t.slug === topic.slug,
        onClick: function onClick() {
          onPick(t.slug);
          close();
        }
      }, /*#__PURE__*/React.createElement("span", {
        className: "ins-pick-row"
      }, /*#__PURE__*/React.createElement("span", null, label(t)), /*#__PURE__*/React.createElement("span", {
        className: "wk-muted"
      }, [t.reqs.length && tx("{n} requirements", {
        n: t.reqs.length
      }), t.cases.length && tx("{n} test cases", {
        n: t.cases.length
      }), t.diagrams.length && tx("{n} diagrams", {
        n: t.diagrams.length
      }), !t.other && fmtDate(t.updated * 1000)].filter(Boolean).join(" · "))));
    }));
  });
}
function CdxInsights(_ref27) {
  var _topics$find;
  var projectPath = _ref27.projectPath;
  var _useState37 = useState(null),
    _useState38 = _slicedToArray(_useState37, 2),
    res = _useState38[0],
    setRes = _useState38[1];
  var _useState39 = useState(null),
    _useState40 = _slicedToArray(_useState39, 2),
    err = _useState40[0],
    setErr = _useState40[1];
  var sig = useRef("");
  useEffect(function () {
    if (!projectPath) return undefined;
    var live = true;
    sig.current = "";
    // Polled, but drawn again only when a file was written: diagrams are not re-rendered every few seconds.
    var tick = /*#__PURE__*/function () {
      var _ref28 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
        var r, s, _e$message, _t2;
        return _regenerator().w(function (_context) {
          while (1) switch (_context.p = _context.n) {
            case 0:
              _context.p = 0;
              _context.n = 1;
              return invoke("insights_read", {
                project: projectPath
              });
            case 1:
              r = _context.v;
              if (live) {
                _context.n = 2;
                break;
              }
              return _context.a(2);
            case 2:
              s = insSignature(r);
              if (s !== sig.current) {
                sig.current = s;
                setRes(r);
              }
              setErr(null);
              _context.n = 4;
              break;
            case 3:
              _context.p = 3;
              _t2 = _context.v;
              if (live) setErr(String((_e$message = _t2 === null || _t2 === void 0 ? void 0 : _t2.message) !== null && _e$message !== void 0 ? _e$message : _t2));
            case 4:
              return _context.a(2);
          }
        }, _callee, null, [[0, 3]]);
      }));
      return function tick() {
        return _ref28.apply(this, arguments);
      };
    }();
    tick();
    var t = setInterval(tick, INS_POLL_MS);
    return function () {
      live = false;
      clearInterval(t);
    };
  }, [projectPath]);
  var topics = useMemo(function () {
    return res !== null && res !== void 0 && res.exists ? insTopics(res) : [];
  }, [res]);
  var _useState41 = useState(function () {
      return readLs(K_INS_TOPIC, null);
    }),
    _useState42 = _slicedToArray(_useState41, 2),
    slug = _useState42[0],
    setSlug = _useState42[1];
  var _useState43 = useState(null),
    _useState44 = _slicedToArray(_useState43, 2),
    focus = _useState44[0],
    setFocus = _useState44[1];
  useEffect(function () {
    var take = function take() {
      try {
        var _sessionStorage$getIt;
        var f = JSON.parse((_sessionStorage$getIt = sessionStorage.getItem(K_INS_FOCUS)) !== null && _sessionStorage$getIt !== void 0 ? _sessionStorage$getIt : "null");
        if (f) {
          sessionStorage.removeItem(K_INS_FOCUS);
          setSlug(f.slug);
          setFocus(_objectSpread(_objectSpread({}, f), {}, {
            at: Date.now()
          }));
        }
      } catch (_unused) {/* a malformed request is dropped */}
    };
    take();
    window.addEventListener("cdx-ins-focus", take);
    return function () {
      return window.removeEventListener("cdx-ins-focus", take);
    };
  }, []);
  var pick = function pick(s) {
    setSlug(s);
    setFocus(null);
    writeLs(K_INS_TOPIC, s);
  };
  var topic = (_topics$find = topics.find(function (t) {
    return t.slug === slug;
  })) !== null && _topics$find !== void 0 ? _topics$find : topics[0];
  var body;
  if (!projectPath) body = /*#__PURE__*/React.createElement(Empty, {
    icon: "file",
    title: "No project open"
  }, tx("Pick a project in Codex; Insights reads its docs/insights folder."));else if (!res) body = err ? /*#__PURE__*/React.createElement(ErrorBanner, {
    message: err
  }) : /*#__PURE__*/React.createElement(Skeleton, {
    rows: 8
  });else if (!res.exists || !topic) body = /*#__PURE__*/React.createElement(Empty, {
    icon: "file",
    title: "No insights in this project yet"
  }, tx("Agents write them to {dir}.", {
    dir: res.dir
  }));else body = /*#__PURE__*/React.createElement(InsDossier, {
    key: topic.slug,
    topic: topic,
    projectPath: projectPath,
    focus: (focus === null || focus === void 0 ? void 0 : focus.slug) === topic.slug ? focus : null
  });
  return /*#__PURE__*/React.createElement("div", {
    id: "cdx-ins",
    className: "ins"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ins-bar-top"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ins-brand"
  }, tx("Insights")), /*#__PURE__*/React.createElement("span", {
    className: "ins-sep"
  }, "/"), topic && /*#__PURE__*/React.createElement(InsTopicPicker, {
    topics: topics,
    topic: topic,
    onPick: pick
  })), res && err && /*#__PURE__*/React.createElement(ErrorBanner, {
    message: err
  }), body);
}
window.__cdxPanels.register("insights", CdxInsights);

/* insights/30-mr.jsx */
/* Work's MR page: the test cases of the Insights topic this MR touches, as a QC checklist.
   The topic comes from the local checkout of the MR's project (insights_for_repo). */
window.__cdxPanels.slot("mr-extra", InsMrCases);
function InsMrCases(_ref29) {
  var _m$raw$references$ful, _m$raw;
  var m = _ref29.m,
    view = _ref29.view,
    path = _ref29.path,
    stamp = _ref29.stamp;
  var _useState45 = useState(false),
    _useState46 = _slicedToArray(_useState45, 2),
    all = _useState46[0],
    setAll = _useState46[1];
  var repo = String((_m$raw$references$ful = (_m$raw = m.raw) === null || _m$raw === void 0 || (_m$raw = _m$raw.references) === null || _m$raw === void 0 ? void 0 : _m$raw.full) !== null && _m$raw$references$ful !== void 0 ? _m$raw$references$ful : "").split("!")[0];
  var ins = useLoad(repo ? "ins-repo:".concat(repo) : "", function () {
    return invoke("insights_for_repo", {
      repo: repo
    });
  });
  var topics = useMemo(function () {
    var _ins$value;
    return (_ins$value = ins.value) !== null && _ins$value !== void 0 && _ins$value.exists ? insTopics(ins.value) : [];
  }, [ins.value]);
  // The same request as the Changes tab, so opening it afterwards costs nothing.
  var diffs = useLoad(topics.some(function (t) {
    return !t.other && t.cases.length;
  }) ? "mr-diffs:".concat(stamp) : "", function () {
    return getJson(glReq(view, "".concat(path, "/diffs?per_page=100")));
  });
  var files = useMemo(function () {
    var _diffs$value;
    return ((_diffs$value = diffs.value) !== null && _diffs$value !== void 0 ? _diffs$value : []).map(function (f) {
      return f.new_path || f.old_path;
    });
  }, [diffs.value]);
  var hits = useMemo(function () {
    return insMatchMr(topics, m, files).filter(function (h) {
      return h.topic.cases.length;
    });
  }, [topics, m, files]);
  if (!hits.length) return null;
  var h = hits[0],
    t = h.topic;
  // Cases the MR cites, else cases sharing a specific word with it, else the topic's Critical and High cases.
  var how = h.exact.length ? "exact" : h.related.length ? "related" : "priority";
  var picked = how === "exact" ? h.exact.slice().sort(function (a, b) {
    return insPrioRank(a.priority) - insPrioRank(b.priority);
  }) : how === "related" ? h.related : t.cases.filter(function (c) {
    return insPrioRank(c.priority) <= 1;
  });
  var why = [h.exact.length && tx("cites {ids}", {
    ids: _toConsumableArray(new Set(h.exact.flatMap(insReqIds))).slice(0, 3).join(", ")
  }), h.files.length && tx("changes {n} files named {key}", {
    n: h.files.length,
    key: t.keys[0]
  }), h.words.length && tx("mentions \"{word}\"", {
    word: h.words[0]
  })].filter(Boolean).join(" · ");
  var heading = "### ".concat(tx("QC checklist"), ": ").concat(t.title, " (").concat(m.key, ")");
  return /*#__PURE__*/React.createElement("section", {
    className: "wk-section ins-mr"
  }, /*#__PURE__*/React.createElement("h3", null, tx("Test cases from Insights"), /*#__PURE__*/React.createElement("span", {
    className: "wk-group-count"
  }, picked.length)), /*#__PURE__*/React.createElement("div", {
    className: "ins-mr-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ins-mr-head"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "tasks",
    size: 14
  }), /*#__PURE__*/React.createElement("b", null, t.title)), /*#__PURE__*/React.createElement("p", {
    className: "wk-muted"
  }, why, ". ", how === "exact" ? tx("{n} cases cover the requirements this MR cites.", {
    n: picked.length
  }) : how === "related" ? tx("{n} cases share words with this MR's title and files, of {total}.", {
    n: picked.length,
    total: t.cases.length
  }) : tx("{n} Critical and High cases of this topic, of {total}.", {
    n: picked.length,
    total: t.cases.length
  })), /*#__PURE__*/React.createElement("ul", {
    className: "ins-mr-list"
  }, (all ? picked : picked.slice(0, 6)).map(function (c) {
    return /*#__PURE__*/React.createElement("li", {
      key: c.id
    }, /*#__PURE__*/React.createElement(InsDot, {
      status: c.status
    }), /*#__PURE__*/React.createElement("code", {
      className: "ins-id"
    }, c.id), /*#__PURE__*/React.createElement("span", {
      className: "ins-mr-title",
      title: c.title
    }, c.title), /*#__PURE__*/React.createElement(InsPrio, {
      p: c.priority
    }));
  })), picked.length > 6 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wk-linkbtn ins-mr-more",
    onClick: function onClick() {
      return setAll(function (x) {
        return !x;
      });
    }
  }, all ? tx("Show less") : tx("and {n} more", {
    n: picked.length - 6
  })), /*#__PURE__*/React.createElement("div", {
    className: "ins-row"
  }, /*#__PURE__*/React.createElement(InsCopy, {
    primary: true,
    text: insChecklist(t, picked, heading),
    label: tx("Copy QC checklist")
  }), how !== "exact" && picked.length < t.cases.length && /*#__PURE__*/React.createElement(InsCopy, {
    text: insChecklist(t, t.cases, heading),
    label: tx("Copy all {n}", {
      n: t.cases.length
    })
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wk-btn",
    onClick: function onClick() {
      var _h$exact$;
      return insOpen(t.slug, "cases", (_h$exact$ = h.exact[0]) === null || _h$exact$ === void 0 ? void 0 : _h$exact$.id);
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "external",
    size: 14
  }), tx("Open in Insights"))), hits.length > 1 && /*#__PURE__*/React.createElement("p", {
    className: "wk-muted"
  }, tx("Also touches: {topics}", {
    topics: hits.slice(1).map(function (x) {
      return x.topic.title;
    }).join(", ")
  }))));
}
})();

})();
