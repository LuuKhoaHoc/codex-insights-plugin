/* Work page, core: transport, saved views, the issue model and small helpers.
   Read-only: every request here is a GET (or a Linear GraphQL query). The data
   adapters (window.OMP_WORK*) come from omp-desktop; the controller refuses
   anything that writes. */
const { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } = React;

const invoke = (cmd, args) => window.__cdxTabs.invoke(cmd, args || {});
/** The UI text in Codex's language (app/i18n.js). Call while rendering, never cache the result:
 *  the panel remounts when the language changes, but loaded data stays in the cache. */
const tx = (text, vars) => (window.OMP_TR ? window.OMP_TR(text, vars) : text);
/** The BCP 47 tag dates and numbers are formatted with. */
const intlLocale = () => (window.OMP_I18N?.locale === "vi" ? "vi-VN" : window.OMP_I18N?.locale || undefined);
const WRITE_ARGS = new Set(["-X", "--method", "-f", "-F", "--field", "--raw-field", "--input"]);
/** True when a request built by the adapters only reads. */
function readsOnly(req) {
  if (req.kind === "cli") return req.args?.[0] === "api" && !req.args.some(a => WRITE_ARGS.has(a));
  if (req.method === "GET") return true;
  // Linear speaks GraphQL over POST: queries pass, mutations do not.
  let query = "";
  try { query = String(JSON.parse(req.body ?? "{}").query ?? ""); } catch { /* not a GraphQL body: refused below */ }
  return req.method === "POST" && /^https:\/\/api\.linear\.app\//.test(req.url) && /^\s*(query\b|\{)/.test(query);
}
const run = req => {
  if (!readsOnly(req)) return Promise.reject(new Error(tx("Work is read-only here: change this in the tracker.")));
  return req.kind === "cli"
    ? invoke("work_cli", { tool: req.tool, args: req.args })
    : invoke("work_http", { url: req.url, method: req.method, auth: req.auth, tokenEnv: req.tokenEnv, body: req.body ?? null });
};
const getJson = async req => window.OMP_WORK.parseJson(await run(req));
const glReq = (v, path) => window.OMP_WORK.PLATFORMS.gitlab.req(v, "GET", path);
const enc = encodeURIComponent;

// ── Storage ────────────────────────────────────────────────────────────────
// Connections and views share omp-desktop's keys, so a view saved there shows here.
const K_CONNS = "omp.work.connections", K_VIEWS = "omp.work.views", K_ACTIVE = "omp.work.active", K_PREFS = "cdx.work.prefs";
const readLs = (k, d) => { try { return JSON.parse(localStorage.getItem(k) ?? "null") ?? d; } catch { return d; } };
const writeLs = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* quota: prefs are optional */ } };
function loadConfig() {
  const m = window.OMP_WORK_VIEWS.migrate(readLs(K_CONNS, []), readLs(K_VIEWS, null));
  return { conns: m.conns ?? [], views: m.views ?? [] };
}
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

// ── Time ───────────────────────────────────────────────────────────────────
const DAY = 86400000;
const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
function ago(iso) {
  const t = Date.parse(iso ?? ""); if (!t) return "";
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return tx("now");
  if (s < 3600) return tx("{n}m", { n: Math.round(s / 60) });
  if (s < 86400) return tx("{n}h", { n: Math.round(s / 3600) });
  if (s < 86400 * 30) return tx("{n}d", { n: Math.round(s / 86400) });
  if (s < 86400 * 365) return tx("{n}mo", { n: Math.round(s / (86400 * 30)) });
  return tx("{n}y", { n: Math.round(s / (86400 * 365)) });
}
const agoLong = iso => { const a = ago(iso); return a === tx("now") ? tx("just now") : a ? tx("{time} ago", { time: a }) : ""; };
const fmtDate = (d, year) => new Date(d).toLocaleDateString(intlLocale(), { month: "short", day: "numeric", ...(year ? { year: "numeric" } : {}) });
const fmtFull = iso => (iso ? new Date(iso).toLocaleString(intlLocale(), { dateStyle: "medium", timeStyle: "short" }) : "");
/** A due date in words and how urgent it is: over | soon | later. */
function dueInfo(due, closed) {
  if (!due) return null;
  const d = startOfDay(/^\d{4}-\d\d-\d\d$/.test(due) ? `${due}T00:00:00` : due);
  const days = Math.round((d - startOfDay(new Date())) / DAY);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  const label = days === 0 ? tx("Today") : days === 1 ? tx("Tomorrow") : days === -1 ? tx("Yesterday") : fmtDate(d, !sameYear);
  return { date: d, days, label, tone: closed ? "later" : days < 0 ? "over" : days <= 3 ? "soon" : "later" };
}
function fmtDuration(sec) {
  if (sec == null) return "";
  const s = Math.round(sec);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`;
}

// ── Labels ─────────────────────────────────────────────────────────────────
const SMALL = new Set(["for", "of", "the", "and", "in", "on", "to", "a"]);
/** "READY FOR QC" → "Ready for QC": shouted labels read as words, acronyms stay. */
function pretty(s) {
  s = String(s ?? "");
  if (s !== s.toUpperCase() || s.length <= 3) return s;
  return s.split(/(\s+)/).map((w, i) => {
    if (!/\p{L}/u.test(w)) return w;
    const low = w.toLowerCase();
    if (i && SMALL.has(low)) return low;
    if (w.length <= 3) return i === 0 && SMALL.has(low) ? low[0].toUpperCase() + low.slice(1) : w;
    return low[0].toUpperCase() + low.slice(1);
  }).join("");
}
/** A scoped label in its two parts: "STATUS - IN REVIEW" / "status::in review". */
function splitLabel(name) {
  const m = /^(.+?)(?:\s*::\s*|\s+-\s+)(.+)$/.exec(String(name ?? ""));
  return m ? { scope: m[1].trim(), value: m[2].trim() } : { scope: "", value: String(name ?? "") };
}
const isScope = (name, re) => re.test(splitLabel(name).scope);
const RE_STATUS = /^(status|state|workflow)$/i, RE_PRIORITY = /^(priority|prio)$/i;

const KIND_ORDER = ["review", "progress", "rework", "blocked", "paused", "todo", "backlog", "done", "cancelled"];
/** What a status name means, so it gets the right glyph and place in the list. */
function statusKind(name) {
  const s = String(name ?? "").toLowerCase();
  if (/cancel|won.?t|duplicate|invalid|reject/.test(s)) return "cancelled";
  if (/block|stuck|fail/.test(s)) return "blocked";
  if (/hold|pause|wait/.test(s)) return "paused";
  if (/rework|reopen|changes/.test(s)) return "rework";
  if (/review|qc|qa|test|uat|verif|accept/.test(s)) return "review";
  if (/progress|doing|develop|active|wip|started/.test(s)) return "progress";
  if (/done|closed|complete|resolv|merged|releas|shipped/.test(s)) return "done";
  if (/backlog|intake|triage|icebox|analysis/.test(s)) return "backlog";
  return "todo";
}
const LINEAR_KIND = { backlog: "backlog", unstarted: "todo", started: "progress", completed: "done", canceled: "cancelled", triage: "backlog" };
const PRIORITIES = [
  // Getters: the name is read while rendering, so it follows the language.
  { level: 0, get name() { return tx("Urgent"); } }, { level: 1, get name() { return tx("High"); } }, { level: 2, get name() { return tx("Medium"); } },
  { level: 3, get name() { return tx("Low"); } }, { level: 4, get name() { return tx("No priority"); } },
];
function priorityOf(labels, raw) {
  if (typeof raw?.priority === "number") return raw.priority === 0 ? 4 : Math.min(3, raw.priority - 1);  // Linear: 1 urgent … 4 low
  const l = labels.find(x => isScope(x, RE_PRIORITY));
  if (!l) return 4;
  const v = splitLabel(l).value.toLowerCase();
  const p = /^p?(\d)$/.exec(v);
  if (p) return Math.min(3, Number(p[1]));
  return /urgent|critical|blocker/.test(v) ? 0 : /high/.test(v) ? 1 : /med|normal/.test(v) ? 2 : /low/.test(v) ? 3 : 4;
}

// ── People ─────────────────────────────────────────────────────────────────
const person = u => (u ? { username: u.username ?? u.login ?? u.name ?? "", name: u.name ?? u.displayName ?? u.username ?? u.login ?? "", avatar: u.avatar_url ?? u.avatarUrl ?? "" } : null);
function hue(str) { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
const initials = name => String(name || "?").trim().split(/[\s._-]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "?";

// ── Issue model ────────────────────────────────────────────────────────────
/** A Ticket from the adapters, read for display. `status` is the tracker's
 *  own (a status label, a Linear state) or Open / Closed. */
function readIssue(t, v) {
  const raw = t.raw ?? {};
  const closed = t.state === "closed";
  const statusLabel = t.labels.find(l => isScope(l, RE_STATUS));
  let statusName, kind, statusKey;
  if (v.platform === "linear") {
    statusName = t.stateName || "Open"; kind = LINEAR_KIND[raw.state?.type] ?? statusKind(statusName); statusKey = statusName;
  } else if (statusLabel) {
    statusName = pretty(splitLabel(statusLabel).value); kind = statusKind(statusName); statusKey = statusLabel;
    if (closed && kind !== "done" && kind !== "cancelled") { statusName = "Closed"; kind = "done"; statusKey = "Closed"; }
  } else if (!closed && t.column && t.column !== "Open") {
    statusName = window.OMP_WORK_VIEWS.columnMeta(t.column).label; kind = statusKind(statusName); statusKey = t.column;
  } else {
    statusName = closed ? "Closed" : "Open"; kind = closed ? "done" : "todo"; statusKey = statusName;
  }
  const people = (raw.assignees ?? (raw.assignee ? [raw.assignee] : [])).map(person).filter(Boolean);
  const ms = raw.milestone;
  const full = String(raw.references?.full ?? "");
  const repo = full ? full.split("#")[0].split("/").pop() : (v.platform === "github" ? String(v.project ?? "").split("/").pop() : "");
  const tasks = raw.task_completion_status?.count ? raw.task_completion_status : null;
  return {
    ...t, closed, status: { key: statusKey, name: statusName, kind, label: statusLabel ?? null },
    priority: priorityOf(t.labels, raw), people, author: person(raw.author ?? raw.user ?? raw.creator),
    due: raw.due_date ?? raw.dueDate ?? null, start: raw.start_date ?? null,
    milestone: ms ? { title: ms.title, due: ms.due_date ?? ms.due_on ?? null, url: ms.web_url ?? ms.html_url ?? null } : null,
    repo, number: raw.iid ?? raw.number ?? null, createdAt: raw.created_at ?? raw.createdAt ?? null,
    closedAt: raw.closed_at ?? raw.completedAt ?? null, comments: raw.user_notes_count ?? raw.comments ?? 0,
    tasks, mrCount: raw.merge_requests_count ?? 0, weight: raw.weight ?? null, confidential: !!raw.confidential,
    type: String(raw.issue_type ?? raw.type ?? "issue").toLowerCase(),
    tags: t.labels.filter(l => l !== statusLabel && !isScope(l, RE_PRIORITY)),
    timeSpent: raw.time_stats?.human_total_time_spent ?? null, timeEstimate: raw.time_stats?.human_time_estimate ?? null,
  };
}

// ── Grouping, sorting, filtering ───────────────────────────────────────────
const GROUPS = [["status", "Status"], ["priority", "Priority"], ["assignee", "Assignee"], ["project", "Project"], ["milestone", "Milestone"], ["none", "No grouping"]];
const SORTS = [["updated", "Last updated"], ["created", "Created"], ["priority", "Priority"], ["due", "Due date"], ["title", "Title"]];
const cmp = {
  updated: (a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)),
  created: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)),
  priority: (a, b) => a.priority - b.priority || String(b.updatedAt).localeCompare(String(a.updatedAt)),
  due: (a, b) => String(a.due ?? "9999").localeCompare(String(b.due ?? "9999")),
  title: (a, b) => a.title.localeCompare(b.title),
};
/** Scopes that every label shares on enough issues to group by ("Team", "Stage"). */
function labelScopes(items) {
  const n = new Map();
  for (const it of items) for (const s of new Set(it.tags.map(l => splitLabel(l).scope).filter(Boolean))) n.set(s, (n.get(s) ?? 0) + 1);
  return [...n.entries()].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).map(([s]) => s);
}
/** → [{ key, name, kind?, level?, person?, items }] in display order. */
function groupIssues(items, by, order) {
  const groups = new Map();
  const add = (key, meta, it) => { let g = groups.get(key); if (!g) groups.set(key, (g = { key, ...meta, items: [] })); g.items.push(it); };
  for (const it of items) {
    if (by === "status") add(it.status.key, { name: tx(it.status.name), kind: it.status.kind, label: it.status.label }, it);
    else if (by === "priority") add(String(it.priority), { name: PRIORITIES[it.priority].name, level: it.priority }, it);
    else if (by === "assignee") { if (it.people.length) for (const p of it.people) add(p.username, { name: p.name || p.username, person: p }, it); else add("", { name: tx("Unassigned") }, it); }
    else if (by === "project") add(it.repo || "", { name: it.repo || tx("No project") }, it);
    else if (by === "milestone") add(it.milestone?.title ?? "", { name: it.milestone?.title ?? tx("No milestone"), due: it.milestone?.due }, it);
    else if (by.startsWith("label:")) {
      const scope = by.slice(6), hit = it.tags.filter(l => splitLabel(l).scope === scope);
      if (hit.length) for (const l of hit) add(l, { name: pretty(splitLabel(l).value), label: l }, it); else add("", { name: tx("No {scope}", { scope: pretty(scope).toLowerCase() }) }, it);
    } else add("all", { name: tx("All issues") }, it);
  }
  const out = [...groups.values()];
  if (by === "status") {
    const pos = k => { const i = (order ?? []).indexOf(k); return i === -1 ? 999 : i; };
    out.sort((a, b) => (order?.length ? pos(a.key) - pos(b.key) : 0) || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.name.localeCompare(b.name));
  } else if (by === "priority") out.sort((a, b) => a.level - b.level);
  else if (by !== "none") out.sort((a, b) => (a.key === "") - (b.key === "") || b.items.length - a.items.length || a.name.localeCompare(b.name));
  return out;
}
function matchQuery(q, ...fields) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fields.filter(Boolean).join(" ").toLowerCase();
  return words.every(w => hay.includes(w));
}

// ── Markdown ───────────────────────────────────────────────────────────────
const MD_TAGS = new Set(["p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "blockquote", "pre", "code", "em", "strong", "del", "s",
  "a", "img", "table", "thead", "tbody", "tr", "th", "td", "input", "span", "div", "details", "summary", "sup", "sub", "kbd", "b", "i", "u", "mark"]);
const MD_DROP = new Set(["script", "style", "iframe", "object", "embed", "form", "link", "meta", "svg", "math", "template", "noscript", "video", "audio"]);
/** Where a tracker reference written in prose points: `#12`, `!7`, `sibling#12`, `group/project#12`.
 *  `base` is the web URL of the item the text belongs to. GitLab and GitHub only. */
function refUrl(ref, base) {
  const m = /^([\w.-]+(?:\/[\w.-]+)*)?([#!])(\d+)$/.exec(ref);
  let u; try { u = new URL(base); } catch { return null; }
  if (!m) return null;
  const [, path, sigil, n] = m;
  if (u.hostname === "github.com") {
    const own = u.pathname.split("/").slice(1, 3);
    const repo = !path ? own.join("/") : path.includes("/") ? path : `${own[0]}/${path}`;
    return sigil === "#" && repo.split("/").length === 2 ? `${u.origin}/${repo}/issues/${n}` : null;
  }
  const at = u.pathname.indexOf("/-/"); if (at < 0) return null;
  const own = u.pathname.slice(1, at);
  const project = !path ? own : path.includes("/") ? path : `${own.split("/").slice(0, -1).join("/")}/${path}`;
  return `${u.origin}/${project}/-/${sigil === "!" ? "merge_requests" : "issues"}/${n}`;
}
const REF_RE = /(^|[\s(\[,;:])((?:[\w.-]+(?:\/[\w.-]+)*)?[#!]\d+)(?=$|[\s)\].,;:!?])/g;
/** Turn references in plain text into links. Text inside links and code is left alone. */
function linkRefs(doc, base) {
  const tw = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentElement.closest("a, code, pre") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
  for (const node of nodes) {
    const text = node.nodeValue; let last = 0, out = null; REF_RE.lastIndex = 0;
    for (let m; (m = REF_RE.exec(text));) {
      const href = refUrl(m[2], base); if (!href) continue;
      const start = m.index + m[1].length;
      out ??= doc.createDocumentFragment();
      out.append(text.slice(last, start));
      const a = doc.createElement("a"); a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.className = "wk-ref"; a.textContent = m[2];
      out.append(a); last = start + m[2].length;
    }
    if (out) { out.append(text.slice(last)); node.replaceWith(out); }
  }
}

/** Markdown → safe HTML: an allow-list of tags and attributes, http(s) links only.
 *  `base`: the item's web URL, so tracker-relative links and uploads resolve. */
function renderMarkdown(src, base) {
  if (!src) return "";
  let html;
  try { html = window.marked.parse(String(src), { gfm: true, breaks: true, async: false }); } catch { return ""; }
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  const abs = href => { try { const u = new URL(href, base || "https://invalid.invalid/"); return /^https?:$/.test(u.protocol) && u.hostname !== "invalid.invalid" ? u.href : null; } catch { return null; } };
  const walk = node => {
    for (const el of [...node.children]) {
      const tag = el.tagName.toLowerCase();
      if (MD_DROP.has(tag)) { el.remove(); continue; }
      walk(el);
      if (!MD_TAGS.has(tag)) { el.replaceWith(...el.childNodes); continue; }
      const keep = {};
      if (tag === "a") { const h = abs(el.getAttribute("href") ?? ""); if (h) { keep.href = h; keep.target = "_blank"; keep.rel = "noopener noreferrer"; } }
      if (tag === "img") {
        // Uploads sit behind the tracker's sign-in, which this window does not have: link to them instead.
        const h = abs(el.getAttribute("src") ?? "");
        const a = doc.createElement("a");
        a.textContent = el.getAttribute("alt") || "image"; a.className = "wk-md-img";
        if (h) { a.href = h; a.target = "_blank"; a.rel = "noopener noreferrer"; }
        el.replaceWith(a); continue;
      }
      if (tag === "input") { if (el.getAttribute("type") !== "checkbox") { el.remove(); continue; } keep.type = "checkbox"; keep.disabled = ""; if (el.hasAttribute("checked")) keep.checked = ""; }
      if ((tag === "td" || tag === "th") && /^(left|right|center)$/.test(el.getAttribute("align") ?? "")) keep.align = el.getAttribute("align");
      if (tag === "code" && /^language-[\w-]+$/.test(el.className)) keep.class = el.className;
      if (tag === "details" && el.hasAttribute("open")) keep.open = "";
      for (const a of [...el.attributes]) el.removeAttribute(a.name);
      for (const [k, val] of Object.entries(keep)) el.setAttribute(k, val);
    }
  };
  walk(doc.body);
  if (base) linkRefs(doc, base);
  return doc.body.innerHTML;
}

// ── Links ──────────────────────────────────────────────────────────────────
/** Open a link: Codex's built-in browser by default, the system browser when asked. */
function openUrl(url, external) {
  if (!/^https?:\/\//.test(url ?? "")) return;
  // If the system browser cannot start, the link still opens (in Codex's) and the reason is logged.
  if (external) { invoke("open_url_external", { url }).catch(e => { console.warn("[work]", e.message); openUrl(url, false); }); return; }
  window.__cdxTabs.showBrowser?.();   // Work makes room for Codex's browser pane
  const a = document.createElement("a");
  a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.style.display = "none";
  document.body.appendChild(a); a.click(); a.remove();
}
const copyText = text => navigator.clipboard?.writeText(text).catch(() => {});

// ── Views ──────────────────────────────────────────────────────────────────
const viewKey = v => (v ? `view:${v.id}:${JSON.stringify([v.connId, v.platform, v.via, v.host, v.kind, v.project, v.scope, v.who, v.members, v.columns, v.team, v.branch])}` : "");
/** A merge request as the MR list and its detail page read it. */
function readMr(m) {
  const raw = m.raw ?? {};
  return {
    ...m, authorP: person(raw.author), reviewerPs: (raw.reviewers ?? []).map(person).filter(Boolean),
    repo: String(raw.references?.full ?? "").split("!")[0].split("/").pop(), number: raw.iid, comments: raw.user_notes_count ?? 0,
    createdAt: raw.created_at, milestone: raw.milestone?.title ?? null, tags: m.labels.filter(l => !isScope(l, RE_STATUS)),
    group: m.draft ? "Draft" : pretty(m.statusLabel || "open").replace(/^./, c => c.toUpperCase()),
  };
}
async function loadView(v) {
  if (v.kind === "issues") {
    const [list, names] = await Promise.all([window.OMP_WORK.client(v, run).list(), projectNames(v)]);
    return list.map(t => named(readIssue(t, v), t.raw, names));
  }
  const items = await window.OMP_WORK_REVIEW.client(v, run).list();
  if (v.kind !== "mrs") return items;
  const [names] = await Promise.all([projectNames(v), v.platform === "gitlab" ? attachPipelines(v, items) : null]);
  return items.map(m => named(readMr(m), m.raw, names));
}
/** GitLab paths drop Vietnamese diacritics ("hi-u-su-t"); a group view shows each project by its real name instead. */
const _projNames = new Map();
function projectNames(v) {
  if (v.platform !== "gitlab" || v.scope !== "group" || !v.project) return Promise.resolve(new Map());
  const k = `${v.connId}|${v.project}`;
  if (!_projNames.has(k)) {
    _projNames.set(k, getJson(glReq(v, `groups/${enc(v.project)}/projects?include_subgroups=true&simple=true&per_page=100`))
      .then(ps => new Map(ps.map(p => [p.id, String(p.name).trim()])))
      .catch(() => { _projNames.delete(k); return new Map(); }));
  }
  return _projNames.get(k);
}
const named = (it, raw, names) => { const n = names.get(raw?.project_id); return n ? { ...it, repo: n, repoPath: it.repo } : it; };
/** GitLab's MR list carries no pipeline: match each MR's head commit against its project's recent pipelines.
 *  One request per project, the six busiest only; a failure leaves the list without CI marks. */
async function attachPipelines(v, mrs) {
  const count = new Map(); for (const m of mrs) { const pid = m.raw.project_id; count.set(pid, (count.get(pid) ?? 0) + 1); }
  const pids = [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([pid]) => pid);
  await Promise.all(pids.map(async pid => {
    let pipes; try { pipes = await getJson(glReq(v, `projects/${pid}/pipelines?per_page=100&order_by=id&sort=desc`)); } catch { return; }
    const bySha = new Map(); for (const p of pipes) if (!bySha.has(p.sha)) bySha.set(p.sha, p);   // newest first
    for (const m of mrs) {
      const p = m.raw.project_id === pid && !m.pipeline ? bySha.get(m.sha) : null;
      if (p) { const x = window.OMP_WORK_REVIEW.parsePipe({ ...p, project_id: pid }); m.pipeline = { id: x.id, status: x.status, tone: x.tone, url: x.url }; }
    }
  }));
}
/** Where the view lives in the tracker's own UI. */
function trackerUrl(v) {
  if (v.platform === "gitlab" && v.project) {
    const page = v.kind === "issues" ? "issues" : v.kind === "mrs" ? "merge_requests" : "pipelines";
    return `https://${v.host || "gitlab.com"}/${v.scope === "group" ? "groups/" : ""}${v.project}/-/${page}`;
  }
  if (v.platform === "github" && v.project) return `https://github.com/${v.project}/issues`;
  if (v.platform === "linear") return "https://linear.app/";
  return null;
}
/** Label name → colour, as the tracker defines them. */
async function loadLabelColors(v) {
  const out = new Map();
  if (v.platform === "gitlab" && v.project) {
    for (const l of await getJson(glReq(v, `${v.scope === "group" ? "groups" : "projects"}/${enc(v.project)}/labels?per_page=100`))) out.set(l.name, l.color);
  } else if (v.platform === "github" && v.project) {
    for (const l of await getJson(window.OMP_WORK.PLATFORMS.github.req(v, "GET", `repos/${v.project}/labels?per_page=100`))) out.set(l.name, `#${l.color}`);
  }
  return out;
}

// ── Loading ────────────────────────────────────────────────────────────────
const _cache = new Map();   // key → { value, at }
const _subs = new Set();
const _put = (key, value) => { _cache.set(key, { value, at: Date.now() }); for (const f of _subs) f(); };
const _subscribe = f => { _subs.add(f); return () => _subs.delete(f); };
/** What is cached under `key` right now (re-renders when the cache changes). */
const useCached = key => React.useSyncExternalStore(_subscribe, () => _cache.get(key)?.value ?? null);
/** Load into the cache without a component, unless it is already there. */
async function prefetch(key, load) { if (key && !_cache.has(key)) { try { _put(key, await load()); } catch { /* shown when the view is opened */ } } }
/** Stale-while-revalidate: shows what was loaded last, then refreshes.
 *  `load` must be stable for a given key. `every`: refresh interval (ms). */
function useLoad(key, load, every) {
  const fresh = k => ({ key: k, value: _cache.get(k)?.value ?? null, at: _cache.get(k)?.at ?? 0, loading: !!k, error: null });
  const [held, setSt] = useState(() => fresh(key));
  // The render in which the key changes must not hand out the old key's value (a list of another kind).
  const st = held.key === key ? held : fresh(key);
  const seq = useRef(0);
  const fn = useRef(load); fn.current = load;
  const reload = useCallback(async () => {
    if (!key) return;
    const my = ++seq.current;
    setSt(s => ({ ...(s.key === key ? s : fresh(key)), loading: true }));
    try {
      const value = await fn.current();
      _put(key, value);
      if (my === seq.current) setSt({ key, value, at: Date.now(), loading: false, error: null });
    } catch (e) {
      if (my === seq.current) setSt(s => ({ ...(s.key === key ? s : fresh(key)), loading: false, error: String(e?.message ?? e) }));
    }
  }, [key]);
  useEffect(() => {
    seq.current++;
    setSt(fresh(key));
    if (!key) return undefined;
    reload();
    if (!every) return undefined;
    // Only while the page is on screen: a hidden Work page does not keep calling the tracker.
    const t = setInterval(() => { if (document.visibilityState === "visible" && document.getElementById("cdx-work")?.getClientRects().length) reload(); }, every);
    return () => clearInterval(t);
  }, [key, every, reload]);
  return { ...st, reload };
}
