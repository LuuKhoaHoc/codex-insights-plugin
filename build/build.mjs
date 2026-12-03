#!/usr/bin/env node
// Builds dist/panels.js, dist/panels.css and dist/mermaid.js: the Insights panel
// and the Work data adapters from the omp-desktop frontend sources (MIT,
// https://github.com/apoc/omp-desktop), plus this plugin's own UI kit, Work page and Insights dossier (src/).
//
//   OMP_SRC=~/Work/omp-desktop/src node build/build.mjs
//
// Codex's CSP forbids eval, remote scripts and inline <script>, so the JSX is
// compiled ahead of time with omp-desktop's own vendored Babel and the result
// is delivered over CDP (Runtime.evaluate is not subject to the page CSP).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const src = resolve((process.env.OMP_SRC ?? "~/Work/omp-desktop/src").replace(/^~/, homedir()));
const out = join(root, "dist");
mkdirSync(out, { recursive: true });
const Babel = createRequire(import.meta.url)(join(src, "babel.min.js"));
const ROOT_ID = "cdx-root";
const ROOT_SEL = `#${ROOT_ID}`;

// "@/x" is a file of this plugin's build/ folder; anything else comes from omp-desktop's src/.
const read = (rel) => readFileSync(rel.startsWith("@/") ? join(here, rel.slice(2)) : join(src, rel), "utf8");
const patch = (text, from, to, rel) => {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`${rel}: expected 1 match of ${JSON.stringify(from)}, got ${n}`);
  return text.replace(from, to);
};
const jsx = (rel, code) =>
  Babel.transform(code, {
    filename: rel,
    presets: ["react", "env"],
    plugins: ["transform-class-properties", "transform-object-rest-spread", "transform-flow-strip-types"],
    sourceMaps: false,
  }).code;

// Three layers, so each plugin ships only what it needs and two installed plugins share one React:
//   core.js      React, i18n, icons, omp's Work data adapters and the shared UI kit (src/core)
//   work.js      the Work page (src/work)
//   insights.js  the Insights panel (src/insights), its diagrams and Mermaid glue
// Order matters inside a layer: later files read globals the earlier ones set on window.
const layers = {
  core: [
    "react.production.js",
    "react-dom.production.js",
    "app/i18n.js",
    "@/i18n-vi.js", // this plugin's Vietnamese (build/), see read()
    "app/drag-reorder.js",
    "design/ui/use-popover-dismiss.js",
    "design/ui/use-menu-pick.js",
    "design/ui/use-drag-reorder.js",
    "design/ui/use-modal-focus.js",
    "design/ui/use-list-nav.js",
    "design/ui/icon-paths.js",
    "design/ui/icons.jsx",
    "marked.min.js",
    // omp-desktop's tracker data adapters only. Its Work UI (which can edit) is left out;
    // the page in src/work/ is this plugin's own and only reads.
    "app/work-adapters.js",
    "app/work-views.js",
    "app/work-review.js",
  ],
  work: [],
  insights: [
    "app/excalidraw-svg.js",
    "app/mermaid-blocks.js",
    "app/insights-filter.js",
    "design/insights-diagrams.jsx",
    "design/insights-panel.jsx",
  ],
};
// Each layer's own code is compiled as one scope so its helpers stay off window.
const own = {
  core: ["core/10-core.js", "core/20-ui.jsx"],
  work: ["work/30-issues.jsx", "work/40-review.jsx", "work/50-page.jsx"],
  insights: ["insights/00-i18n-vi.js", "insights/10-model.js", "insights/15-prompts.js", "insights/20-panel.jsx", "insights/30-mr.jsx"],
};
// Which layers to build (FEATURES=work for the Work plugin alone); core is always built.
// Default: the features whose sources are in this checkout (a plugin repo carries one of them).
const features = (process.env.FEATURES ?? ["work", "insights"].filter((f) => existsSync(join(root, "src", f))).join(","))
  .split(",").map((f) => f.trim()).filter(Boolean);
const patches = {
  "design/insights-diagrams.jsx": [
    // A drawn diagram is kept: reopening a card, switching topic or tab does not run Mermaid again.
    ["function _ipRender(source) {", `const _ipSvgCache = new Map();
function _ipRender(source) {
  const key = \`\${document.documentElement.className}|\${matchMedia("(prefers-color-scheme: dark)").matches}|\${source}\`;
  const hit = _ipSvgCache.get(key);
  if (hit) return Promise.resolve(hit);
  return _ipRenderFresh(source).then(r => { if (_ipSvgCache.size > 120) _ipSvgCache.clear(); _ipSvgCache.set(key, r); return r; });
}
function _ipRenderFresh(source) {`],
    // Mermaid's colour parser knows hex/rgb/hsl only; Codex's tokens are color-mix()/light-dark(). The prelude resolves them.
    ["const css = getComputedStyle(document.documentElement);", `const css = { getPropertyValue: name => window.__cdxCssValue(document.getElementById("${ROOT_ID}"), name) };`],
    ["      document.body,\n    );", `      document.getElementById("${ROOT_ID}"),\n    );`],
    // Mermaid sizes a node by measuring its label where it renders: that has to be inside the panel, under the diagram's CSS.
    ["return m.render(id, await window.OMP_MERMAID_BLOCKS.prepare(m, source));", "return m.render(id, await window.OMP_MERMAID_BLOCKS.prepare(m, source), window.__cdxMeasureBox());"],
  ],
  // Insights only reads here: no delete buttons (the controller refuses the command too).
  "design/insights-panel.jsx": [
    ["<Diagrams diagrams={diagrams} onAsk={onAsk} onDelete={remove} />", "<Diagrams diagrams={diagrams} onAsk={onAsk} onDelete={null} />"],
    ["<_IP_Cases sets={sets} onDelete={remove} onAdd={add} />", "<_IP_Cases sets={sets} onDelete={null} onAdd={add} />"],
    ["<_IP_Docs docs={docs} onDelete={remove} onAdd={add} />", "<_IP_Docs docs={docs} onDelete={null} onAdd={add} />"],
    ["{cur && onDelete && <_IP_Delete label={cur.file} onDelete={() => onDelete(cur.file)} />}", ""],
    ["{onDelete && <_IP_Delete label={s.file} onDelete={() => onDelete(s.file)} />}", ""],
    // A document's sources are a run of file paths: one per line, folded away until asked for.
    ['{doc.source && <div className="ip-doc-src mono">{doc.source}</div>}', '{doc.source && <details className="ip-doc-src"><summary>{OMP_TR("Sources")}</summary><ul>{String(doc.source).split(/\\s*[;|]\\s*/).filter(Boolean).filter((s, i, all) => all.indexOf(s) === i).map((s, i) => <li key={i} title={s}>{s.replace(/^.*\\//, "")}</li>)}</ul></details>}'],
  ],
};

const compiled = (rel) => {
  let code = read(rel);
  for (const [a, b] of patches[rel] ?? []) code = patch(code, a, b, rel);
  return `\n;/* ${rel} */\n${rel.endsWith(".jsx") ? jsx(rel, code) : code}\n`;
};
// Top-level names a scope declares, and names it uses without declaring (Babel's own scope analysis).
const scopeOf = (rel, code) => {
  let names = [], globals = [];
  Babel.transform(code, {
    filename: rel, presets: ["react"], plugins: ["transform-flow-strip-types", () => ({
      visitor: { Program: { exit(path) { names = Object.keys(path.scope.bindings); globals = Object.keys(path.scope.globals); } } },
    })],
  });
  return { names, globals };
};
const ownCode = (layer) => own[layer].map((f) => `/* ${f} */\n${readFileSync(join(root, "src", f), "utf8")}`).join("\n");
const kit = scopeOf("core.jsx", ownCode("core"));
// The kit is handed to the feature layers on window.__cdxKit; a feature that redeclares one of its names fails to compile.
const KNOWN = new Set(["window", "document", "navigator", "location", "console", "React", "ReactDOM", "Intl", "JSON", "Math", "Date",
  "Promise", "Map", "Set", "WeakMap", "Array", "Object", "String", "Number", "Boolean", "RegExp", "Error", "Symbol", "URL",
  "URLSearchParams", "Element", "HTMLElement", "HTMLInputElement", "Node", "Event", "CustomEvent", "KeyboardEvent", "MutationObserver",
  "ResizeObserver", "IntersectionObserver", "DOMParser", "getComputedStyle", "matchMedia", "requestAnimationFrame", "cancelAnimationFrame",
  "setTimeout", "clearTimeout", "setInterval", "clearInterval", "queueMicrotask", "localStorage", "sessionStorage", "performance",
  "encodeURIComponent", "decodeURIComponent", "encodeURI", "parseInt", "parseFloat", "isNaN", "isFinite", "Infinity", "NaN", "undefined",
  "atob", "btoa", "TextEncoder", "TextDecoder", "structuredClone", "addEventListener", "removeEventListener", "innerWidth", "innerHeight",
  "devicePixelRatio", "scrollTo", "getSelection", "Blob", "File", "FileReader", "AbortController", "fetch", "crypto", "globalThis", "self",
  "OMP_TR", "marked", "NodeFilter", "mermaid", "CSS", "SVGElement", "Image", "screen", "history", "Reflect", "Proxy", "BigInt", "Uint8Array", "arguments"]);
function layerJs(layer) {
  let js = layers[layer].map(compiled).join("");
  const code = ownCode(layer);
  const { globals } = scopeOf(`${layer}.jsx`, code);
  const shared = layer === "core" ? [] : kit.names;
  const unknown = globals.filter((g) => !KNOWN.has(g) && !shared.includes(g) && !/^(OMP_|_IP_|_ip|_wp|__cdx)/.test(g));
  if (unknown.length) throw new Error(`${layer}: undeclared names ${unknown.join(", ")}`);
  const head = layer === "core" ? "" : `const { ${kit.names.join(", ")} } = window.__cdxKit;\n`;
  const tail = layer === "core" ? `\nwindow.__cdxKit = { ${kit.names.join(", ")} };\n` : "";
  js += `\n;(function(){\n${jsx(`${layer}.jsx`, head + code + tail)}\n})();\n`;
  return js;
}
const prelude = readFileSync(join(here, "prelude.js"), "utf8");
const epilogue = readFileSync(join(here, "epilogue.js"), "utf8");
const sizes = {};
for (const layer of ["core", ...features]) {
  const body = layer === "core" ? `${prelude}\n${layerJs("core")}\n${epilogue}` : layerJs(layer);
  writeFileSync(join(out, `${layer}.js`), `(function(){\n${body}\n})();\n`);
  sizes[`${layer}.js`] = body.length;
}
if (features.includes("insights")) writeFileSync(join(out, "mermaid.js"), read("mermaid.min.js"));

// ── CSS: omp-desktop's tokens + the panels' sheets, scoped under #cdx-root so
// nothing leaks into Codex's own UI.
function splitTop(s, sep) {
  const parts = []; let depth = 0, cur = "";
  for (const ch of s) {
    if ("([".includes(ch)) depth++;
    if (")]".includes(ch)) depth--;
    if (ch === sep && depth === 0) { parts.push(cur); cur = ""; } else cur += ch;
  }
  parts.push(cur);
  return parts;
}
function scopeSelector(sel) {
  sel = sel.trim();
  if (!sel) return sel;
  if (/^(:root|html|body)\b/.test(sel)) return sel.replace(/^(:root|html|body)/, ROOT_SEL);
  if (/^#root\b/.test(sel)) return sel.replace(/^#root/, ROOT_SEL);
  if (sel === ".theme-aurora") return ROOT_SEL;
  return `${ROOT_SEL} ${sel}`;
}
function scope(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0;
  const block = () => {
    let res = "";
    while (i < css.length) {
      const open = css.indexOf("{", i), close = css.indexOf("}", i);
      if (open === -1 || (close !== -1 && close < open)) {
        const tail = css.slice(i, close === -1 ? css.length : close);
        if (tail.trim()) res += tail;       // trailing declarations
        i = close === -1 ? css.length : close;
        return res;
      }
      const head = css.slice(i, open).trim();
      i = open + 1;
      if (head.startsWith("@keyframes") || head.startsWith("@font-face") || head.startsWith("@-webkit-keyframes")) {
        let depth = 1, j = i;
        while (depth && j < css.length) { if (css[j] === "{") depth++; else if (css[j] === "}") depth--; j++; }
        res += `${head}{${css.slice(i, j - 1)}}\n`; i = j;
      } else if (head.startsWith("@")) {
        res += `${head}{${block()}}\n`; i++;
      } else {
        let depth = 1, j = i;
        while (depth && j < css.length) { if (css[j] === "{") depth++; else if (css[j] === "}") depth--; j++; }
        const body = css.slice(i, j - 1); i = j;
        if (body.includes("{")) throw new Error(`nested rule in ${head}`);
        const sels = splitTop(head, ",").map(scopeSelector).join(",");
        if (/^(html|body|#root)(\s*,\s*(html|body|#root))*$/.test(head) && /height\s*:\s*100%/.test(body) && !/background/.test(body)) continue;
        res += `${sels}{${body}}\n`;
      }
    }
    return res;
  };
  return block();
}
const cssFiles = ["design/styles.css"];
let cssOut = "";
// The panels use Codex's own fonts (codex-theme.css maps them), so omp-desktop's
// bundled font files are left out: it keeps the sheet small and the type consistent.
const dropFonts = (css) => css.replace(/@font-face\{[^}]*\}\n?/g, "");
for (const rel of cssFiles) cssOut += `/* ${rel} */\n${dropFonts(scope(read(rel)))}\n`;
cssOut += `/* codex-theme.css */\n${readFileSync(join(here, "codex-theme.css"), "utf8")}\n`;
// The kit's sheet styles the Work page and the Insights dossier (#cdx-ins) alike: both are built from its components.
cssOut += `/* core/ui.css */\n${readFileSync(join(root, "src/core/ui.css"), "utf8").replaceAll("#cdx-work", ":is(#cdx-work, #cdx-ins)")}\n`;
writeFileSync(join(out, "core.css"), cssOut);
sizes["core.css"] = cssOut.length;
if (features.includes("insights")) {
  let ins = "";
  for (const rel of ["design/layout/insights.css", "design/layout/diagram.css"]) ins += `/* ${rel} */\n${dropFonts(scope(read(rel)))}\n`;
  ins += `/* insights.css */\n${readFileSync(join(here, "insights.css"), "utf8")}\n`;
  ins += `/* insights/insights.css */\n${readFileSync(join(root, "src/insights/insights.css"), "utf8")}\n`;
  writeFileSync(join(out, "insights.css"), ins);
  sizes["insights.css"] = ins.length;
}
console.log("built", features, sizes);
