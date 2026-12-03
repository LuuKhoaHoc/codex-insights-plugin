/* Insights model. An agent leaves three kinds of files in docs/insights (a document
   analysis, a test case set, diagrams); the panel shows them per topic instead of per
   kind. A topic is the file stem they share: docs/einvoice.json, testcases/einvoice.json
   and diagrams/einvoice-*.mmd make one dossier. Pure functions over insights_read's
   result; test/insights-model.mjs runs them on a fixture. */

const INS_OTHER = "~other";                 // diagrams no topic claims
const INS_MIN_SCORE = 1.45;                 // requirement ↔ diagram: shared identifiers, a unique one counting 1
const INS_STALE_DAYS = 14;                  // a case set this old that never ran is folded away
const insBase = f => String(f).replace(/^.*\//, "").replace(/\.[a-z0-9]+$/i, "");
const insSlugOf = f => { const b = insBase(f); return /^(doc-analysis|testcases)$/i.test(b) ? "" : b; };
const insTitleOf = g => (window._ipDiagramTitle ? window._ipDiagramTitle(g.source, g.file) : insBase(g.file));

function insCaseList(data) {
  if (Array.isArray(data)) return data;
  const list = data?.cases ?? data?.testcases ?? data?.items;
  return Array.isArray(list) ? list : [];
}
/** The requirement ids a case covers: `requirement` may be one id, a list, or "REQ-1, REQ-2". */
function insReqIds(c) {
  const r = c?.requirement ?? c?.requirements ?? c?.req;
  return (Array.isArray(r) ? r : String(r ?? "").split(/[,;\s]+/)).map(s => String(s).trim()).filter(Boolean);
}
function insSources(src) {
  return [...new Set(String(src ?? "").split(/\s*[;|\n]\s*/).map(s => s.trim()).filter(Boolean))];
}
const INS_RAN = ["pass", "fail", "blocked"];
const INS_ST = { pass: "Passed", fail: "Failed", blocked: "Blocked", untested: "Not run" };
const insT = (s, v) => (typeof tx === "function" ? tx(s, v) : String(s).replace(/\{(\w+)\}/g, (_, k) => v?.[k] ?? ""));
const insStatus = c => (INS_RAN.includes(c?.status) ? c.status : (Array.isArray(c?.runs) && insLast(c)?.status) || "untested");
function insCount(cases) {
  const n = { total: cases.length, untested: 0, pass: 0, fail: 0, blocked: 0 };
  for (const c of cases) n[insStatus(c)]++;
  n.ran = n.pass + n.fail;
  return n;
}

// States, error codes and routes (EINVOICE_PROVISIONING, /crm/orders/:id/confirm) are what a
// requirement and a diagram both name when they talk about the same thing.
const INS_TOKEN = /\b[A-Z][A-Z0-9]{3,}(?:_[A-Z0-9]+)*\b|\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b|\b[A-Z]{2,}-\d{3}(?:-\d+)?\b|\/[a-z][a-z0-9-]*(?:\/[:{]?[a-zA-Z0-9_-]+}?)+/g;
const INS_STOP = new Set(["HTTP", "HTTPS", "POST", "JSON", "TRUE", "FALSE", "NULL", "NONE", "TODO", "NOTE", "UUID"]);
function insTokens(text) {
  const out = new Set();
  for (const m of String(text ?? "").matchAll(INS_TOKEN)) {
    if (INS_STOP.has(m[0])) continue;
    out.add(m[0].startsWith("/") ? m[0].toLowerCase().replace(/\/(:[\w-]+|\{[\w-]+\})/g, "/:") : m[0]);
  }
  return out;
}
function insCaseText(c) {
  const steps = (c.steps ?? []).map(s => (typeof s === "string" ? s : `${s.action ?? ""} ${s.expected ?? ""}`)).join(" ");
  return `${c.title ?? ""} ${c.preconditions ?? ""} ${steps} ${c.expected ?? ""}`;
}

/** Requirement rows: the cases that cite each one and the diagrams that name the same identifiers. */
function insTrace(reqs, cases, diagrams) {
  const dTok = diagrams.map(g => insTokens(g.source));
  const df = new Map();
  for (const s of dTok) for (const k of s) df.set(k, (df.get(k) ?? 0) + 1);
  // Rarity of an identifier among the diagrams, scaled so one only a single diagram names weighs 1.
  const top = Math.log((diagrams.length + 1) / 1.5) || 1;
  const idf = k => Math.log((diagrams.length + 1) / ((df.get(k) ?? 0) + 0.5)) / top;
  const byReq = new Map();
  for (const c of cases) for (const id of insReqIds(c)) { if (!byReq.has(id)) byReq.set(id, []); byReq.get(id).push(c); }
  return reqs.map(r => {
    const mine = byReq.get(r.id) ?? [];
    const tok = insTokens([r.text, ...mine.map(insCaseText)].join(" "));
    const hits = diagrams.map((g, i) => {
      let s = 0;
      for (const k of tok) if (dTok[i].has(k)) s += idf(k);
      return [g.file, s];
    }).filter(([, s]) => s >= INS_MIN_SCORE).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f]) => f);
    return { req: r, cases: mine, diagrams: hits, n: insCount(mine) };
  });
}

/** Words that name the topic in branch names, MR titles and file paths. */
function insKeys(slug, doc) {
  const keys = [];
  const add = k => { k = String(k ?? "").trim().toLowerCase(); if (k.length >= 3 && /^[\w][\w.-]*$/.test(k) && !keys.includes(k)) keys.push(k); };
  if (slug && slug !== INS_OTHER) { add(slug); add(slug.replace(/[-_]/g, "")); }
  // "E-Invoice: tổng hợp (…)" → e-invoice, einvoice
  const head = String(doc?.title ?? "").split(/[:(–—|]/)[0].trim();
  if (head && head.length <= 30 && /^[\w\s.-]+$/.test(head)) { const h = head.replace(/\s+/g, "-"); add(h); add(h.replace(/[-_.]/g, "")); }
  for (const k of doc?.keywords ?? []) add(k);
  return keys;
}

function insFinish(t) {
  const doc = t.doc && !t.doc.error ? t.doc : null;
  const reqs = Array.isArray(doc?.requirements) ? doc.requirements.filter(r => r && r.id) : [];
  const known = new Set(reqs.map(r => r.id));
  // A case can cite a requirement the document does not list: it still gets a row.
  for (const c of t.cases) for (const id of insReqIds(c)) if (!known.has(id)) { known.add(id); reqs.push({ id, text: "", orphan: true }); }
  const mt = t.mtimes.filter(Boolean);
  const other = t.slug === INS_OTHER;
  return {
    slug: t.slug, other, docFile: t.docFile, caseFile: t.caseFile,
    title: other ? "" : (doc?.title || (t.slug ? pretty(t.slug.replace(/[-_]+/g, " ")) : "")),
    summary: doc?.summary ?? "", sources: insSources(doc?.source), sections: Array.isArray(doc?.sections) ? doc.sections : [],
    reqs, cases: t.cases, diagrams: t.diagrams, errors: [t.doc?.error, t.caseError].filter(Boolean),
    created: mt.length ? Math.min(...mt) : 0, updated: mt.length ? Math.max(...mt) : 0,
    caseTime: t.caseMtime ?? 0, keys: insKeys(other ? "" : t.slug, doc),
    trace: insTrace(reqs, t.cases, t.diagrams), n: insCount(t.cases),
  };
}

/** insights_read → topics, newest first; diagrams no topic claims come last as one group. */
function insTopics(res) {
  const by = new Map();
  const get = slug => {
    if (!by.has(slug)) by.set(slug, { slug, doc: null, docFile: null, caseFile: null, cases: [], diagrams: [], mtimes: [] });
    return by.get(slug);
  };
  for (const d of res?.docs ?? []) { const t = get(insSlugOf(d.file)); t.doc = d.data; t.docFile = d.file; t.mtimes.push(d.mtime); }
  for (const s of res?.testcases ?? []) {
    const t = get(insSlugOf(s.file));
    t.cases = insCaseList(s.data); t.caseFile = s.file; t.caseError = s.data?.error; t.caseMtime = s.mtime; t.mtimes.push(s.mtime);
  }
  const slugs = [...by.keys()].filter(Boolean).sort((a, b) => b.length - a.length);
  for (const g of res?.diagrams ?? []) {
    const b = insBase(g.file).toLowerCase();
    const s = slugs.find(x => { x = x.toLowerCase(); return b === x || b.startsWith(`${x}-`) || b.startsWith(`${x}_`); });
    const t = get(s ?? INS_OTHER);
    t.diagrams.push(g); t.mtimes.push(g.mtime);
  }
  return [...by.values()].filter(t => t.doc || t.cases.length || t.diagrams.length).map(insFinish)
    .sort((a, b) => (a.other - b.other) || (b.updated - a.updated));
}

/** Changes the panel has to redraw for: file names and write times, not the poll itself. */
function insSignature(res) {
  if (!res?.exists) return `none:${res?.dir ?? ""}`;
  const part = list => (list ?? []).map(f => `${f.file}@${f.mtime ?? (f.source ?? f.data ?? "").length}`).join(",");
  return `${res.dir}|${part(res.docs)}|${part(res.testcases)}|${part(res.diagrams)}|${res.head?.sha ?? ""}|${JSON.stringify(res.envs ?? [])}`;
}

/** A case set old enough to judge that nobody has run: shown folded, with why. */
function insUnused(topic, now = Date.now()) {
  const age = topic.caseTime ? (now / 1000 - topic.caseTime) / 86400 : 0;
  return topic.cases.length > 0 && topic.n.ran === 0 && age >= INS_STALE_DAYS ? Math.floor(age) : 0;
}

/** Markdown checklist to paste into an MR or a QC hand-off. */
function insChecklist(topic, cases, heading) {
  const lines = cases.map(c => {
    const reqs = insReqIds(c).join(", ");
    return `- [ ] **${c.id ?? "?"}** ${c.title ?? ""}${c.priority ? ` · ${c.priority}` : ""}${reqs ? ` (${reqs})` : ""}`;
  });
  return `${heading ?? `### ${topic.title || topic.slug}`}\n\n${lines.join("\n")}\n`;
}

/** "PartnerEinvoiceTenant.tsx" → "-partner-einvoice-tenant-tsx-": a key matches whole words only, so
    "einvoice" finds PartnerEinvoiceDialog but not CreateInvoiceFields. */
const insWords = s => `-${String(s ?? "").replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join("-")}-`;
const insHit = (text, key) => insWords(text).includes(insWords(key));

/** Which topics an MR touches, strongest first: requirement ids it cites, files it changes, words it uses. */
function insMatchMr(topics, mr, files) {
  const hay = [mr.title, mr.source, mr.body, ...(mr.tags ?? [])].join("\n");
  const ids = new Set(hay.match(/\bREQ-[A-Z0-9]+(?:-[A-Z0-9]+)*\b/g) ?? []);
  const out = [];
  for (const t of topics) {
    if (t.other) continue;
    const exact = t.cases.filter(c => insReqIds(c).some(id => ids.has(id)));
    const words = t.keys.filter(k => insHit(hay, k));
    const hit = (files ?? []).filter(f => t.keys.some(k => insHit(f, k)));
    if (exact.length || words.length || hit.length) out.push({ topic: t, exact, words, files: hit, related: insRelated(t, mr, files), score: exact.length * 100 + hit.length * 10 + words.length });
  }
  return out.sort((a, b) => b.score - a.score);
}

// Words too common in a front-end path or an MR title to say what it is about.
const INS_NOISE = new Set("apps src features feature components component hooks hook utils util lib libs types type test tests spec index tsx jsx mjs json css scss html fix feat chore refactor docs release patch dialog dialogs panel page view list item form field fields table section sections create update delete edit detail details shared common api erp admin from into with when that this have".split(" "));

/** The cases of a topic that share a specific word with the MR: its title and the names of the files it
    changes ("PartnerEinvoiceTenantPanel.tsx" → partner, tenant, …). A word that most cases use says
    nothing, so it is skipped. Best match first; [] when nothing specific is shared. */
function insRelated(topic, mr, files) {
  const keys = new Set(topic.keys.flatMap(k => insWords(k).split("-")));
  const words = new Set([mr.title, mr.source, ...(files ?? []).map(f => String(f).replace(/^.*\//, ""))]
    .flatMap(s => insWords(s).split("-")).filter(w => w.length >= 4 && !INS_NOISE.has(w) && !keys.has(w)));
  const text = topic.cases.map(c => insWords([c.title, c.preconditions, c.expected, ...(c.steps ?? []).map(s => (typeof s === "string" ? s : `${s.action} ${s.expected ?? ""}`))].join(" ")));
  // A rarer shared word counts more: "tenant" (10 cases) says more than "partner" (18).
  const weight = new Map();
  for (const w of words) { const n = text.filter(t => t.includes(`-${w}-`)).length; if (n && n <= Math.max(3, topic.cases.length / 5)) weight.set(w, Math.log(topic.cases.length / n)); }
  return topic.cases.map((c, i) => ({ c, n: [...weight].reduce((s, [w, k]) => s + (text[i].includes(`-${w}-`) ? k : 0), 0) }))
    .filter(x => x.n).sort((a, b) => b.n - a.n || insPrioRank(a.c.priority) - insPrioRank(b.c.priority)).map(x => x.c);
}

const INS_PRIORITY = ["Critical", "High", "Medium", "Low"];
const insPrioRank = p => { const i = INS_PRIORITY.indexOf(p); return i < 0 ? INS_PRIORITY.length : i; };

// ── Runs: what an agent wrote back after running a case ──────────────────────
const insTime = t => { const n = Date.parse(t ?? ""); return Number.isFinite(n) ? n : 0; };
/** Every recorded run of a case, oldest first. `runs` is the history; a case written before it existed
    carries its one run in its own fields (status, ran_at, run_note, evidence, commit). */
function insRuns(c) {
  const list = Array.isArray(c?.runs) ? c.runs.filter(r => r && INS_RAN.includes(r.status)) : [];
  if (list.length) return list.slice().sort((a, b) => insTime(a.ran_at) - insTime(b.ran_at));
  return INS_RAN.includes(c?.status) && (c.ran_at || c.run_note)
    ? [{ status: c.status, ran_at: c.ran_at, run_note: c.run_note, evidence: c.evidence, commit: c.commit, branch: c.branch, mr: c.mr, env: c.env }] : [];
}
function insLast(c) { return insRuns(c).at(-1) ?? null; }
const insEvidenceOf = r => (Array.isArray(r?.evidence) ? r.evidence : r?.evidence ? [r.evidence] : []).map(String).filter(Boolean);

/** "regressed": the last run failed after a pass; "flaky": pass and fail keep trading places. */
function insTrend(c) {
  const s = insRuns(c).map(r => r.status).filter(x => x !== "blocked").slice(-6);
  let flips = 0;
  for (let i = 1; i < s.length; i++) if (s[i] !== s[i - 1]) flips++;
  if (flips >= 2) return "flaky";
  return flips === 1 && s.at(-1) === "fail" ? "regressed" : null;
}

/** Two SHAs name one commit when the shorter (7+ characters) starts the longer. */
function insSameCommit(a, b) {
  a = String(a ?? "").toLowerCase(); b = String(b ?? "").toLowerCase();
  const n = Math.min(a.length, b.length);
  return n >= 7 && a.slice(0, n) === b.slice(0, n);
}
/** The last run against the code at `sha`: "fresh" (that commit), "stale" (another), "unknown" (no commit recorded), "never". */
function insFreshness(c, sha) {
  const r = insLast(c);
  if (!r) return "never";
  if (!r.commit || !sha) return "unknown";
  return insSameCommit(r.commit, sha) ? "fresh" : "stale";
}

/** How far the agent got with what the panel handed it at `track.at` (ms): cases run since, requirements
    that now have cases, or cases that now name an automated test. */
function insProgress(topic, track) {
  const ids = new Set(track.ids ?? []);
  if (track.kind === "write") return { total: ids.size, done: topic.trace.filter(r => ids.has(r.req.id) && r.cases.length).length };
  const cases = topic.cases.filter(c => ids.has(c.id));
  if (track.kind === "automate") return { total: ids.size, done: cases.filter(c => c.automated).length };
  const ran = insCount(cases.filter(c => insTime(insLast(c)?.ran_at) >= track.at - 5000));
  return { total: ids.size, done: ran.total, pass: ran.pass, fail: ran.fail, blocked: ran.blocked };
}

/** Markdown QC report of `cases` as they stand: the counts, then each case with its last run. */
function insReport(topic, cases, o = {}) {
  const n = insCount(cases);
  const cell = s => String(s ?? "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ").trim();
  const when = t => String(t ?? "").slice(0, 16).replace("T", " ");
  const rows = cases.map(c => {
    const r = insLast(c);
    const ran = r ? [when(r.ran_at), r.commit && `\`${String(r.commit).slice(0, 8)}\``, r.env].filter(Boolean).join(" · ") : "";
    return `| ${cell(c.id)} ${cell(c.title)} | ${insT(INS_ST[insStatus(c)])} | ${cell(ran)} | ${cell(r?.run_note)} | ${insEvidenceOf(r).map(cell).join("<br>")} |`;
  });
  const counts = ["pass", "fail", "blocked", "untested"].map(k => `${insT(INS_ST[k])}: ${n[k]}`).join(" · ");
  return [
    o.heading ?? `### ${insT("QC report")}: ${topic.title || topic.slug}`, "",
    `${counts} · ${insT("Total")}: ${n.total}`,
    [o.commit && `${insT("Commit")}: \`${o.commit}\``, o.env && `${insT("Environment")}: ${o.env}`].filter(Boolean).join(" · "), "",
    `| ${insT("Case")} | ${insT("Result")} | ${insT("Run")} | ${insT("Note")} | ${insT("Evidence")} |`, "|---|---|---|---|---|", ...rows, "",
  ].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
}
