/* Insights panel: one dossier per topic (10-model.js), docked on the right of Codex.
   Read-only: it reads docs/insights and git history, never writes or deletes. */
const INS_POLL_MS = 4000;
const K_INS_TOPIC = "cdx.ins.topic";
const K_INS_FOCUS = "cdx.ins.focus";        // a request from Work ("open this topic on that tab")
const K_INS_TRACK = "cdx.ins.track";        // what was handed to the agent, per topic: { kind, ids, at }
const K_INS_ENV = "cdx.ins.env";            // + ":<project>": the test environments saved in this browser
const INS_TRACK_TTL = 12 * 3600e3;
/** What the panel knows about the project open in Codex (CdxInsights provides it). */
const InsCtx = React.createContext({ project: "", dir: "", head: null, envs: [] });

const insIso = sec => (sec ? new Date(sec * 1000).toISOString() : null);
const insDay = sec => (sec ? fmtDate(sec * 1000, true) : "");
const insFile = p => String(p).replace(/^.*\//, "");

/** Opens Insights on a topic and tab; Work's MR page calls it. */
function insOpen(slug, tab, item) {
  writeLs(K_INS_TOPIC, slug);
  sessionStorage.setItem(K_INS_FOCUS, JSON.stringify({ slug, tab, item }));
  if (document.getElementById("cdx-root")) window.dispatchEvent(new CustomEvent("cdx-ins-focus"));
  else window.__cdxTabs?.toggle("insights");
}

function InsDot({ status }) {
  const s = insStatus({ status });
  return <span className={`ins-dot ins-${s}`} title={tx(INS_ST[s])} aria-label={tx(INS_ST[s])} />;
}
function InsPrio({ p }) {
  if (!p) return null;
  return <span className={`ins-prio ins-prio-${insPrioRank(p)}`}>{p}</span>;
}
/** Status of a group of cases as one thin bar: passed, failed, blocked, not run. */
function InsBar({ n }) {
  if (!n.total) return <span className="ins-bar empty" title={tx("No test cases")} />;
  const seg = k => (n[k] ? <i className={`ins-${k}`} style={{ flexGrow: n[k] }} /> : null);
  const title = ["pass", "fail", "blocked", "untested"].filter(k => n[k]).map(k => `${n[k]} ${tx(INS_ST[k]).toLowerCase()}`).join(" · ");
  return <span className="ins-bar" title={title}>{seg("pass")}{seg("fail")}{seg("blocked")}{seg("untested")}</span>;
}
function InsCopy({ text, label, primary }) {
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return undefined; const t = setTimeout(() => setDone(false), 1400); return () => clearTimeout(t); }, [done]);
  return <button type="button" className={`wk-btn${primary ? " primary" : ""}`} onClick={() => { copyText(text); setDone(true); }}>
    <Icon name={done ? "check" : "tasks"} size={14} />{done ? tx("Copied") : label}
  </button>;
}
// ── Hand work to the agent in Codex's chat box ──────────────────────────────
/** Remembers what was handed over, so the panel can show how far the agent got (InsProgress). */
function insTrack(dir, slug, v) {
  const all = { ...(readLs(K_INS_TRACK, {}) ?? {}) };
  const key = `${dir}|${slug}`;
  if (v) all[key] = v; else delete all[key];
  for (const [k, t] of Object.entries(all)) if (!t?.at || Date.now() - t.at > INS_TRACK_TTL) delete all[k];
  writeLs(K_INS_TRACK, all);
  window.dispatchEvent(new Event("cdx-ins-track"));
}
function useInsTrack(dir, slug) {
  const [, bump] = useState(0);
  useEffect(() => { const f = () => bump(x => x + 1); window.addEventListener("cdx-ins-track", f); return () => window.removeEventListener("cdx-ins-track", f); }, []);
  const t = (readLs(K_INS_TRACK, {}) ?? {})[`${dir}|${slug}`];
  return t && Date.now() - t.at < INS_TRACK_TTL ? t : null;
}
/** Puts a prompt in Codex's chat box (copies it when no chat box is open) and records `track`. */
async function insHand(text, track) {
  const ok = await window.__cdxTabs?.addToChat?.(text);
  if (!ok) copyText(text);
  if (track) insTrack(track.dir, track.slug, { kind: track.kind, ids: track.ids, at: Date.now() });
  return ok ? "ok" : "copied";
}
/** A button that hands `text()` (built on click) to the agent. */
function InsAsk({ text, label, primary, icon, track, tip, ico = "comment" }) {
  const [st, setSt] = useState("");
  useEffect(() => { if (!st) return undefined; const t = setTimeout(() => setSt(""), 1800); return () => clearTimeout(t); }, [st]);
  const go = async e => { e.stopPropagation(); setSt(await insHand(text(), track)); };
  const title = st === "copied" ? tx("No chat box open: the prompt was copied") : tip ?? tx("Put a prompt in the chat box that has the agent run these cases and write the results back");
  if (icon) return <button type="button" className="wk-iconbtn ins-ask-mini" title={title} aria-label={label} onClick={go}><Icon name={st ? "check" : "comment"} size={13} /></button>;
  return <button type="button" className={`wk-btn${primary ? " primary" : ""}`} title={title} onClick={go}>
    <Icon name={st ? "check" : ico} size={14} />{st === "ok" ? tx("Added to chat") : st === "copied" ? tx("Copied") : label}
  </button>;
}
/** Secondary actions behind one button. items: [{ icon, label, hint, run }], run() → a short confirmation. */
function InsMore({ items }) {
  const [msg, setMsg] = useState("");
  useEffect(() => { if (!msg) return undefined; const t = setTimeout(() => setMsg(""), 1800); return () => clearTimeout(t); }, [msg]);
  const list = items.filter(Boolean);
  if (!list.length) return null;
  return <Popover align="end" className="ins-more" button={({ open, toggle }) =>
    <button type="button" className={`wk-btn${msg ? " ins-done" : ""}`} aria-expanded={open} aria-label={tx("More actions")} title={tx("More actions")} onClick={toggle}>
      <Icon name={msg ? "check" : "more"} size={14} />{msg && <span role="status">{msg}</span>}</button>}>
    {close => <div className="wk-menu-scroll">{list.map(it =>
      <MenuItem key={it.label} icon={<Icon name={it.icon} size={14} />} hint={it.hint} onClick={async () => { close(); setMsg(await it.run()); }}>{it.label}</MenuItem>)}</div>}
  </Popover>;
}
const insCopied = text => { copyText(text); return tx("Copied"); };
const insSent = st => tx(st === "ok" ? "Added to chat" : "Copied");

// ── Test environments: where the agent runs the cases ───────────────────────
/** The environments of `project`: the team's (docs/insights/environments.json) and the ones saved here. */
function useInsEnv(project, fileEnvs) {
  const key = `${K_INS_ENV}:${project}`;
  const load = () => readLs(key, null) ?? { list: [], pick: "" };
  const [st, setSt] = useState(load);
  useEffect(() => { const f = () => setSt(load()); f(); window.addEventListener("cdx-ins-env", f); return () => window.removeEventListener("cdx-ins-env", f); }, [key]);
  const save = v => { writeLs(key, v); window.dispatchEvent(new Event("cdx-ins-env")); };
  const team = (fileEnvs ?? []).map(e => ({ ...e, team: true }));
  const all = [...team, ...st.list.filter(e => !team.some(t => t.name === e.name))];
  return {
    all, current: all.find(e => e.name === st.pick) ?? null,
    pick: name => save({ ...st, pick: name }),
    add: e => save({ list: [...st.list.filter(x => x.name !== e.name), e], pick: e.name }),
    remove: name => save({ list: st.list.filter(x => x.name !== name), pick: st.pick === name ? "" : st.pick }),
  };
}
function InsEnvPicker({ env }) {
  const [form, setForm] = useState(null);
  const cur = env.current;
  const field = (k, label, ph, extra) => <label className="ins-env-field"><span>{tx(label)}</span>
    <input value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} placeholder={ph} spellCheck={false} autoComplete="off" {...extra} /></label>;
  return <Popover className="ins-env" button={({ open, toggle }) =>
    <button type="button" className={`wk-chip${cur ? " on" : ""}`} aria-expanded={open} onClick={toggle} title={tx("Where the agent runs the cases")}>
      <Icon name="server" size={14} />{cur ? <><span className="wk-chip-key">{tx("Environment")}</span><span className="wk-chip-val">{cur.name}</span></> : tx("Environment")}
      <Icon name="down" size={12} className="wk-chip-caret" />
    </button>}>
    {close => <>
      <div className="wk-menu-title">{tx("Run the cases on")}</div>
      <div className="wk-menu-scroll">
        <MenuItem checked={!cur} onClick={() => { env.pick(""); close(); }}>{tx("Not specified")}</MenuItem>
        {env.all.map(e => <div key={e.name} className="ins-env-row">
          <MenuItem checked={cur?.name === e.name} hint={e.team ? tx("team") : null} onClick={() => { env.pick(e.name); close(); }}>
            <span className="ins-env-item"><span>{e.name}</span>{(e.url || e.account) && <span className="wk-muted">{[e.url, e.account].filter(Boolean).join(" · ")}</span>}</span>
          </MenuItem>
          {!e.team && <button type="button" className="wk-iconbtn" aria-label={tx("Remove {name}", { name: e.name })} title={tx("Remove {name}", { name: e.name })} onClick={() => env.remove(e.name)}><Icon name="trash" size={13} /></button>}
        </div>)}
      </div>
      {form ? <form className="ins-env-form" onSubmit={ev => {
        ev.preventDefault();
        if (!form.name.trim()) return;
        env.add({ name: form.name.trim(), url: form.url.trim(), account: form.account.trim() });
        setForm(null); close();
      }}>
        <div className="ins-env-form-title">{tx("Add an environment")}</div>
        {field("name", "Name", "Staging", { autoFocus: true, required: true })}
        {field("url", "Base URL", "https://")}
        {field("account", "Account: an email or a role", "qa@example.com")}
        <p className="wk-muted">{tx("Saved in this browser only. Never put a password here; the agent uses the credentials it already has.")}</p>
        <div className="ins-row"><button type="button" className="wk-btn" onClick={() => setForm(null)}>{tx("Cancel")}</button><button type="submit" className="wk-btn primary">{tx("Save")}</button></div>
      </form> : <div className="wk-menu-foot"><button type="button" className="wk-linkbtn" onClick={() => setForm({ name: "", url: "", account: "" })}><Icon name="plus" size={12} />{tx("Add an environment")}</button></div>}
    </>}
  </Popover>;
}

// ── Progress of what was handed over ────────────────────────────────────────
function InsProgress({ topic, dir }) {
  const t = useInsTrack(dir, topic.slug);
  if (!t) return null;
  const p = insProgress(topic, t);
  const done = p.total > 0 && p.done >= p.total;
  const n = t.kind === "run" ? { total: p.total, pass: p.pass, fail: p.fail, blocked: p.blocked, untested: p.total - p.done }
    : { total: p.total, pass: p.done, fail: 0, blocked: 0, untested: p.total - p.done };
  const label = {
    run: done ? tx("The agent ran all {n} cases", { n: p.total }) : tx("The agent is running the cases: {done} of {n}", { done: p.done, n: p.total }),
    write: done ? tx("All {n} requirements now have test cases", { n: p.total }) : tx("The agent is writing cases: {done} of {n} requirements covered", { done: p.done, n: p.total }),
    automate: done ? tx("All {n} cases now have an automated test", { n: p.total }) : tx("The agent is automating cases: {done} of {n}", { done: p.done, n: p.total }),
  }[t.kind];
  const counts = t.kind === "run" ? ["pass", "fail", "blocked"].filter(k => p[k]).map(k => `${p[k]} ${tx(INS_ST[k]).toLowerCase()}`).join(" · ") : "";
  const cases = topic.cases.filter(c => t.ids.includes(c.id));
  return <div className={`ins-progress${done ? " done" : ""}`} role="status">
    <Icon name={done ? "check" : "clock"} size={14} />
    <span className="ins-progress-text"><b>{label}</b>
      <span>{[counts, tx("handed over {time}", { time: agoLong(new Date(t.at).toISOString()) })].filter(Boolean).join(" · ")}</span></span>
    <InsBar n={n} />
    {done && t.kind === "run" && <InsCopy text={insReport(topic, cases)} label={tx("Copy QC report")} />}
    <button type="button" className="wk-iconbtn" aria-label={tx("Dismiss")} title={tx("Dismiss")} onClick={() => insTrack(dir, topic.slug, null)}><Icon name="close" size={12} /></button>
  </div>;
}

// ── Evidence: screenshots shown, logs opened in place, links in the browser ──
const INS_IMG = /\.(png|jpe?g|gif|webp|svg)$/i;
const INS_TXT = /\.(log|txt|json|md|csv|har|xml|html?)$/i;
function useInsFile(path, on) {
  const { project } = React.useContext(InsCtx);
  return useLoad(on && project ? `ins-file:${project}:${path}` : "", () => invoke("insights_file", { project, path }));
}
function InsShot({ path }) {
  const [big, setBig] = useState(false);
  const f = useInsFile(path, true);
  const name = insFile(path);
  return <figure className={`ins-shot${big ? " big" : ""}`}>
    <button type="button" aria-expanded={big} title={path} aria-label={tx(big ? "Shrink {file}" : "Enlarge {file}", { file: name })} onClick={() => setBig(b => !b)}>
      {f.value?.data ? <img src={f.value.data} alt={name} /> : <span className="ins-shot-none">{f.error ? tx("Cannot open") : tx("Loading…")}</span>}
    </button>
    <figcaption title={f.error ? String(f.error) : path}>{name}</figcaption>
  </figure>;
}
function InsTextFile({ path }) {
  const [open, setOpen] = useState(false);
  const f = useInsFile(path, open);
  return <div className="ins-textfile">
    <button type="button" className="wk-linkbtn" aria-expanded={open} title={path} onClick={() => setOpen(o => !o)}><Icon name="file" size={12} />{insFile(path)}</button>
    {open && (f.error ? <p className="wk-muted">{String(f.error)}</p> : f.value ? <pre>{f.value.text}{f.value.truncated ? "\n…" : ""}</pre> : null)}
  </div>;
}
function InsEvidence({ list }) {
  if (!list.length) return null;
  const shots = list.filter(e => !/^https?:\/\//.test(e) && INS_IMG.test(e));
  return <div className="ins-evidence"><em>{tx("Evidence")}</em>
    {shots.length > 0 && <div className="ins-shots">{shots.map(e => <InsShot key={e} path={e} />)}</div>}
    {list.filter(e => !shots.includes(e)).map(e => /^https?:\/\//.test(e) ? <ExtLink key={e} href={e}>{e}</ExtLink>
      : INS_TXT.test(e) ? <InsTextFile key={e} path={e} /> : <code key={e} title={e}>{e}</code>)}
  </div>;
}

/** `text` with every match of `q` marked. */
function InsMark({ text, q }) {
  if (!q) return text;
  const parts = String(text).split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p));
}
const insHas = (q, ...texts) => !q || texts.some(t => String(t ?? "").toLowerCase().includes(q));

// ── Header: what this is, where it came from, whether it still holds ─────────
function InsStale({ topic, projectPath }) {
  const [open, setOpen] = useState(false);
  const key = topic.keys.length && topic.updated ? `ins-stale:${projectPath}:${topic.keys.join(",")}:${topic.updated}` : "";
  const st = useLoad(key, () => invoke("insights_stale", { project: projectPath, since: topic.updated, keys: topic.keys }));
  const list = st.value?.commits ?? [];
  if (!key || st.error || !st.value) return null;
  if (!list.length) return <p className="ins-fresh"><Icon name="check" size={13} />{tx("No commits touched files named {keys} since it was written.", { keys: topic.keys.slice(0, 2).join(", ") })}</p>;
  const n = `${list.length}${st.value.more ? "+" : ""}`;
  return <div className="ins-stale" role="status">
    <button type="button" className="ins-stale-head" aria-expanded={open} onClick={() => setOpen(o => !o)}>
      <Icon name="alert" size={14} />
      <span><b>{tx("May be out of date")}</b> · {tx("{n} commits touched files named {keys} after {date}", { n, keys: topic.keys.slice(0, 2).join(", "), date: fmtDate(topic.updated * 1000) })}</span>
      <Icon name="chevron" size={12} className={`ins-caret${open ? " open" : ""}`} />
    </button>
    {open && <ul className="ins-commits">{list.map(c => <li key={c.sha}>
      {st.value.web ? <ExtLink href={`${st.value.web}/-/commit/${c.sha}`} className="wk-sha">{c.short}</ExtLink> : <code className="wk-sha">{c.short}</code>}
      <span className="wk-title" title={c.title}>{c.title}</span><span className="wk-muted">{c.author}</span><time className="wk-updated">{fmtDate(c.date)}</time>
    </li>)}</ul>}
  </div>;
}

function InsHead({ topic, projectPath, setTab }) {
  if (topic.other) {
    return <header className="ins-head">
      <h2 className="ins-title">{tx("Unsorted diagrams")}</h2>
      <p className="ins-meta">{tx("Diagrams whose file name starts with no topic. Name a file {pattern} to file it under that topic.", { pattern: "<topic>-….mmd" })}</p>
    </header>;
  }
  const gap = topic.updated - topic.created > 86400;
  return <header className="ins-head">
    <h2 className="ins-title">{topic.title}</h2>
    <p className="ins-meta">
      {topic.created > 0 && <span title={fmtFull(insIso(topic.created))}>{tx("Written {date}", { date: insDay(topic.created) })}</span>}
      {gap && <span title={fmtFull(insIso(topic.updated))}>{tx("updated {time}", { time: agoLong(insIso(topic.updated)) })}</span>}
      {topic.sources.length > 0 && <Popover className="ins-src-pop" button={({ open, toggle }) =>
        <button type="button" className="ins-meta-btn" aria-expanded={open} onClick={toggle}><Icon name="file" size={13} />{tx("{n} sources", { n: topic.sources.length })}</button>}>
        {() => <div className="ins-sources">
          <div className="wk-menu-title">{tx("Written from")}</div>
          {topic.sources.map(s => <div key={s} className="ins-source" title={s}><Icon name="file" size={13} /><span>{insFile(s)}</span></div>)}
        </div>}
      </Popover>}
      <span className="ins-slug" title={[topic.docFile, topic.caseFile].filter(Boolean).join(", ")}>{topic.slug}</span>
    </p>
    <div className="ins-stats">
      <button type="button" onClick={() => setTab("trace")}><b>{topic.reqs.length}</b>{tx("requirements")}<em>{tx("{n} have test cases", { n: topic.trace.filter(r => r.cases.length).length })}</em></button>
      <button type="button" onClick={() => setTab("cases")}><b>{topic.cases.length}</b>{tx("test cases")}<em className={topic.n.ran ? "" : "warn"}>{tx("{n} run", { n: topic.n.ran })}</em></button>
      <button type="button" onClick={() => setTab("diagrams")}><b>{topic.diagrams.length}</b>{tx("diagrams")}<em>{tx("{n} matched to requirements", { n: new Set(topic.trace.flatMap(r => r.diagrams)).size })}</em></button>
    </div>
    <InsStale topic={topic} projectPath={projectPath} />
    {topic.errors.map(e => <ErrorBanner key={e} message={e} />)}
  </header>;
}

// ── Traceability: requirement → test cases → diagrams ────────────────────────
function InsTrace({ topic, focus, go }) {
  const ctx = React.useContext(InsCtx);
  const hand = useInsHand(topic, useInsEnv(ctx.project, ctx.envs));
  const bare = topic.trace.filter(r => !r.cases.length);
  const [q, setQ] = useState("");
  const [prio, setPrio] = useState([]);
  const [gaps, setGaps] = useState("");
  const [open, setOpen] = useState(() => new Set(focus ? [focus] : []));
  const [more, setMore] = useState(false);
  const titles = useMemo(() => new Map(topic.diagrams.map(g => [g.file, insTitleOf(g)])), [topic]);
  const needle = q.trim().toLowerCase();
  const rows = topic.trace.filter(r => (!prio.length || prio.includes(r.req.priority ?? "")) &&
    (gaps !== "cases" || !r.cases.length) && (gaps !== "diagrams" || !r.diagrams.length) && insHas(needle, r.req.id, r.req.text));
  const withDiagrams = topic.trace.filter(r => r.diagrams.length).length;
  const prios = [...new Set(topic.reqs.map(r => r.priority).filter(Boolean))].sort((a, b) => insPrioRank(a) - insPrioRank(b))
    .map(p => ({ value: p, label: p, count: topic.reqs.filter(r => r.priority === p).length }));
  const toggle = id => setOpen(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  useEffect(() => { if (focus) document.getElementById(`ins-req-${focus}`)?.scrollIntoView({ block: "center" }); }, [focus]);
  if (!topic.reqs.length) return <Empty icon="tasks" title="No requirements in this topic">{tx("The document analysis lists none, and no test case cites one.")}</Empty>;
  return <div className="ins-pane">
    {topic.summary && <div className={`ins-summary${more ? " open" : ""}`}><p>{topic.summary}</p>
      <button type="button" className="wk-linkbtn" onClick={() => setMore(m => !m)}>{tx(more ? "Show less" : "Show more")}</button></div>}
    <div className="ins-filters">
      <Search value={q} onChange={setQ} placeholder={tx("Search requirements…")} />
      {prios.length > 1 && <FilterMenu icon="filter" label="Priority" options={prios} selected={prio} onChange={setPrio} searchable={false} />}
      <button type="button" className={`wk-chip${gaps === "cases" ? " on" : ""}`} onClick={() => setGaps(g => (g === "cases" ? "" : "cases"))}>{tx("No test case")}</button>
      <button type="button" className={`wk-chip${gaps === "diagrams" ? " on" : ""}`} onClick={() => setGaps(g => (g === "diagrams" ? "" : "diagrams"))}>{tx("No diagram")}</button>
    </div>
    <div className="ins-actions">
      <span className="wk-muted ins-count">{tx("{n} of {total} have a related diagram", { n: withDiagrams, total: topic.reqs.length })}</span>
      <span className="ins-grow" />
      {bare.length > 0 && <InsAsk text={() => hand.write(bare)} track={hand.track("write", bare)} label={tx("Have the agent write cases for {n}", { n: bare.length })}
        tip={tx("Put a prompt in the chat box that has the agent write test cases for the requirements that have none")} />}
    </div>
    <ul className="ins-reqs">{rows.map(r => {
      const on = open.has(r.req.id);
      return <li key={r.req.id} id={`ins-req-${r.req.id}`} className={`ins-req${on ? " open" : ""}${focus === r.req.id ? " focus" : ""}`}>
        <button type="button" className="ins-req-head" aria-expanded={on} onClick={() => toggle(r.req.id)}>
          <span className="ins-req-top"><code className="ins-id">{r.req.id}</code><InsPrio p={r.req.priority} />
            <span className="ins-req-side"><InsBar n={r.n} /><span className="ins-num" title={tx("Test cases")}><Icon name="tasks" size={12} />{r.cases.length}</span>
              <span className={`ins-num ins-dg-num${r.diagrams.length ? "" : " none"}`} title={tx("Related diagrams")}><Icon name="timeline" size={12} />{r.diagrams.length}</span></span></span>
          <span className={`ins-req-text${r.req.orphan ? " wk-muted" : ""}`}><InsMark text={r.req.text || tx("Cited by test cases, not listed in the document.")} q={needle} /></span>
        </button>
        {on && <div className="ins-req-body">
          {r.cases.length > 0 && <div className="ins-links"><h4>{tx("Test cases")}</h4>{r.cases.map(c =>
            <button key={c.id} type="button" className="ins-link" onClick={() => go("cases", c.id)}><InsDot status={c.status} /><code>{c.id}</code><span>{c.title}</span><InsPrio p={c.priority} /></button>)}</div>}
          {r.diagrams.length > 0 && <div className="ins-links"><h4>{tx("Related diagrams")}<span className="wk-muted" title={tx("Matched by the states, codes and routes both name.")}> · {tx("auto-matched")}</span></h4>{r.diagrams.map(f =>
            <button key={f} type="button" className="ins-link" onClick={() => go("diagrams", f)}><Icon name="timeline" size={13} /><span>{titles.get(f)}</span></button>)}</div>}
          {!r.cases.length && !r.diagrams.length && <p className="wk-muted">{tx("Nothing covers this requirement yet.")}</p>}
          {!r.cases.length && <div className="ins-row"><InsAsk text={() => hand.write([r])} track={hand.track("write", [r])} label={tx("Have the agent write cases")}
            tip={tx("Put a prompt in the chat box that has the agent write test cases for this requirement")} /></div>}
        </div>}
      </li>;
    })}</ul>
    {!rows.length && <p className="wk-muted ins-none">{tx("Nothing matches these filters.")}</p>}
  </div>;
}

// ── Test cases, grouped by requirement ───────────────────────────────────────
const insShort = sha => String(sha ?? "").slice(0, 8);
const insWhen = t => (t ? agoLong(t) || String(t) : "");
function InsTrendTag({ c }) {
  const t = insTrend(c);
  if (!t) return null;
  return <span className={`ins-trend ins-trend-${t}`} title={tx(t === "flaky" ? "Passed and failed in turn over the last runs" : "Failed after passing before")}>{tx(t === "flaky" ? "Flaky" : "Regressed")}</span>;
}
function InsRun({ c }) {
  const { head } = React.useContext(InsCtx);
  const runs = insRuns(c);
  const last = runs.at(-1);
  if (!last) return null;
  const stale = insFreshness(c, head?.sha) === "stale";
  return <>
    <div className={`ins-run ins-run-${last.status}`}>
      <div className="ins-run-head">
        <InsDot status={last.status} /><b>{tx(INS_ST[last.status])}</b>
        {last.ran_at && <time title={fmtFull(last.ran_at)}>{insWhen(last.ran_at)}</time>}
        {last.commit && <code className={`ins-commit${stale ? " stale" : ""}`} title={tx("Commit under test")}>{insShort(last.commit)}</code>}
        {last.env && <span className="wk-muted">{last.env}</span>}
        {last.mr && <span className="wk-muted">{last.mr}</span>}
      </div>
      {stale && <p className="ins-run-stale"><Icon name="alert" size={12} />{tx("Run on {commit}; the checkout is now at {head}. Run it again before trusting this result.", { commit: insShort(last.commit), head: head.sha })}</p>}
      {last.run_note && <p className="ins-run-note">{last.run_note}</p>}
      <InsEvidence list={insEvidenceOf(last)} />
    {runs.length > 1 && <details className="ins-history">
      <summary>{tx("Earlier runs ({n})", { n: runs.length - 1 })}</summary>
      <ol>{runs.slice(0, -1).reverse().map((r, i) => <li key={i}>
        <InsDot status={r.status} /><span className={`ins-history-st ins-st-${r.status}`}>{tx(INS_ST[r.status])}</span><time title={r.ran_at ? fmtFull(r.ran_at) : ""}>{insWhen(r.ran_at)}</time>
        {r.commit && <code className="ins-commit">{insShort(r.commit)}</code>}
        <span className="ins-history-note" title={r.run_note ?? ""}>{r.run_note}</span>
      </li>)}</ol>
    </details>}
    </div>
  </>;
}

function InsCase({ c, open, onToggle, q, focus, hand }) {
  const st = insStatus(c);
  return <li id={`ins-case-${c.id}`} className={`ins-case${open ? " open" : ""}${focus ? " focus" : ""}`}>
    <button type="button" className="ins-case-head" aria-expanded={open} onClick={onToggle}>
      <InsDot status={c.status ?? st} /><code className="ins-id">{c.id}</code><span className="ins-case-title"><InsMark text={c.title} q={q} /></span>
      <InsTrendTag c={c} />{c.type && <span className="ins-type">{tx(c.type)}</span>}<InsPrio p={c.priority} />
    </button>
    {open && <div className="ins-case-body">
      {c.preconditions && <p><em>{tx("Preconditions")}</em>{c.preconditions}</p>}
      {(c.steps ?? []).length > 0 && <ol className="ins-steps">{c.steps.map((s, i) => <li key={i}>
        <span className={/^(GET|POST|PUT|PATCH|DELETE)\s+\//.test(typeof s === "string" ? s : s.action ?? "") ? "ins-api" : ""}>{typeof s === "string" ? s : s.action}</span>{s.expected && <span className="ins-expect">→ {s.expected}</span>}</li>)}</ol>}
      {c.expected && <p><em>{tx("Expected")}</em>{c.expected}</p>}
      {c.note && <p className="ins-note"><em>{tx("Note")}</em>{c.note}</p>}
      <InsRun c={c} />
      {c.automated && <p className="ins-auto"><em>{tx("Automated test")}</em><code title={c.automated_at ? fmtFull(c.automated_at) : ""}>{c.automated}</code></p>}
      {hand && <div className="ins-case-foot">
        {st === "pass" && !c.automated && <InsAsk text={() => hand.automate([c])} track={hand.track("automate", [c])} label={tx("Automate this test")} ico="tasks"
          tip={tx("Put a prompt in the chat box that has the agent turn this case into an automated test")} />}
        <InsAsk text={() => hand.run([c])} track={hand.track("run", [c])} ico={st === "untested" ? "comment" : "refresh"} label={tx(st === "untested" ? "Add to chat" : "Run again")} />
      </div>}
    </div>}
  </li>;
}

/** The prompts of a topic, bound to where its cases live and the picked environment. */
function useInsHand(topic, env, mr) {
  const { dir } = React.useContext(InsCtx);
  const o = { file: insCaseFile(topic, dir), dir, env: env.current, mr };
  return {
    run: list => insRunPrompt(topic, list, o),
    automate: list => insAutomatePrompt(topic, list, o),
    write: rows => insWritePrompt(topic, rows, o),
    track: (kind, list) => ({ dir, slug: topic.slug, kind, ids: list.map(x => x.req?.id ?? x.id) }),
  };
}

function InsCases({ topic, focus }) {
  const ctx = React.useContext(InsCtx);
  const env = useInsEnv(ctx.project, ctx.envs);
  const hand = useInsHand(topic, env);
  const unusedDays = insUnused(topic);
  const [show, setShow] = useState(!unusedDays || !!focus);
  const [q, setQ] = useState("");
  const [st, setSt] = useState([]), [prio, setPrio] = useState([]), [type, setType] = useState([]);
  const [flag, setFlag] = useState("");
  const [open, setOpen] = useState(() => new Set(focus ? [focus] : []));
  const needle = q.trim().toLowerCase();
  const staleOf = c => insFreshness(c, ctx.head?.sha) === "stale";
  const nStale = topic.cases.filter(staleOf).length, nTrend = topic.cases.filter(insTrend).length;
  const shown = topic.cases.filter(c => (!st.length || st.includes(insStatus(c))) && (!prio.length || prio.includes(c.priority)) &&
    (!type.length || type.includes(c.type)) && (flag !== "stale" || staleOf(c)) && (flag !== "trend" || insTrend(c)) &&
    insHas(needle, c.id, c.title, insReqIds(c).join(" ")));
  const reqText = useMemo(() => new Map(topic.reqs.map(r => [r.id, r.text])), [topic]);
  const groups = useMemo(() => {
    const m = new Map();
    for (const c of shown) { const id = insReqIds(c)[0] ?? ""; if (!m.has(id)) m.set(id, []); m.get(id).push(c); }
    return [...m];
  }, [shown]);
  const opts = (vals, label) => [...new Set(vals.filter(Boolean))].map(v => ({ value: v, label: label ? label(v) : v, count: vals.filter(x => x === v).length }));
  useEffect(() => { if (focus) setTimeout(() => document.getElementById(`ins-case-${focus}`)?.scrollIntoView({ block: "center" }), 0); }, [focus]);
  const toggle = id => setOpen(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const flagChip = (k, n, icon, label, tip) => (n > 0 || flag === k) && <button type="button" className={`wk-chip ins-flag${flag === k ? " on" : ""}`} aria-pressed={flag === k} title={tip}
    onClick={() => setFlag(f => (f === k ? "" : k))}><Icon name={icon} size={14} />{label}<span className="ins-flag-n">{n}</span></button>;
  const passing = shown.filter(c => insStatus(c) === "pass" && !c.automated);
  const report = { heading: undefined, commit: ctx.head?.sha, env: env.current?.name };
  if (!topic.cases.length) return <Empty icon="tasks" title="No test cases in this topic" />;
  if (!show) {
    return <div className="ins-pane"><div className="ins-unused">
      <Icon name="clock" size={22} />
      <h3>{tx("This test case set has never been run")}</h3>
      <p>{tx("{n} cases written {days} days ago, none marked passed or failed. It is folded so it does not read as current work.", { n: topic.cases.length, days: unusedDays })}</p>
      <div className="ins-row"><button type="button" className="wk-btn" onClick={() => setShow(true)}>{tx("Show anyway")}</button>
        <InsAsk primary text={() => hand.run(topic.cases)} track={hand.track("run", topic.cases)} label={tx("Have the agent run all {n}", { n: topic.cases.length })} />
        <InsCopy text={insChecklist(topic, topic.cases)} label={tx("Copy as checklist")} /></div>
    </div></div>;
  }
  return <div className="ins-pane">
    <div className="ins-filters">
      <Search value={q} onChange={setQ} placeholder={tx("Search test cases…")} />
      <FilterMenu icon="check" label="Status" options={opts(topic.cases.map(insStatus), v => tx(INS_ST[v]))} selected={st} onChange={setSt} searchable={false} />
      <FilterMenu icon="filter" label="Priority" options={opts(topic.cases.map(c => c.priority)).sort((a, b) => insPrioRank(a.value) - insPrioRank(b.value))} selected={prio} onChange={setPrio} searchable={false} />
      <FilterMenu icon="tag" label="Type" options={opts(topic.cases.map(c => c.type), v => tx(v))} selected={type} onChange={setType} searchable={false} />
      {flagChip("stale", nStale, "commit", tx("Older commit"), tx("Cases whose last run was on another commit than the checkout"))}
      {flagChip("trend", nTrend, "alert", tx("Unstable"), tx("Regressed or flaky"))}
    </div>
    <div className="ins-actions">
      <span className="wk-muted ins-count">{tx("{n} of {total} cases", { n: shown.length, total: topic.cases.length })}</span>
      <span className="ins-grow" />
      <InsEnvPicker env={env} />
      {shown.length > 0 && <InsAsk primary text={() => hand.run(shown)} track={hand.track("run", shown)} label={tx("Add {n} to chat", { n: shown.length })} />}
      <InsMore items={[
        { icon: "tasks", label: tx("Copy {n} as checklist", { n: shown.length }), run: () => insCopied(insChecklist(topic, shown)) },
        { icon: "file", label: tx("Copy QC report of {n}", { n: shown.length }), run: () => insCopied(insReport(topic, shown, report)) },
        passing.length > 0 && { icon: "commit", label: tx("Automate {n} passing cases", { n: passing.length }), run: async () => insSent(await insHand(hand.automate(passing), hand.track("automate", passing))) },
      ]} />
    </div>
    {groups.map(([id, list]) => <section key={id} className="ins-group">
      <h4 className="ins-group-head" title={reqText.get(id) ?? ""}><code className="ins-id">{id || tx("No requirement")}</code><span>{reqText.get(id) ?? ""}</span><span className="wk-group-count">{list.length}</span>
        <InsAsk icon text={() => hand.run(list)} track={hand.track("run", list)} label={tx("Add the {n} cases of {req} to chat", { n: list.length, req: id || tx("No requirement") })} /></h4>
      <ul className="ins-cases">{list.map(c => <InsCase key={c.id} c={c} q={needle} open={open.has(c.id)} focus={focus === c.id} onToggle={() => toggle(c.id)} hand={hand} />)}</ul>
    </section>)}
    {!shown.length && <p className="wk-muted ins-none">{tx("Nothing matches these filters.")}</p>}
  </div>;
}

// ── Diagrams: titles first, drawn only when opened ──────────────────────────
function InsDiagrams({ topic, focus, go }) {
  const Card = window._IP_Diagram;
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(() => new Set(focus ? [focus] : []));
  const needle = q.trim().toLowerCase();
  const reqsOf = useMemo(() => {
    const m = new Map();
    for (const r of topic.trace) for (const f of r.diagrams) { if (!m.has(f)) m.set(f, []); m.get(f).push(r.req.id); }
    return m;
  }, [topic]);
  const shown = topic.diagrams.filter(g => insHas(needle, insTitleOf(g), g.file));
  const allOpen = shown.length > 0 && shown.every(g => open.has(g.file));
  const toggle = useCallback(f => setOpen(s => { const n = new Set(s); n.has(f) ? n.delete(f) : n.add(f); return n; }), []);
  useEffect(() => { if (focus) setTimeout(() => document.getElementById(`ins-dg-${focus}`)?.scrollIntoView({ block: "start" }), 0); }, [focus]);
  if (!topic.diagrams.length) return <Empty icon="board" title="No diagrams in this topic" />;
  return <div className="ins-pane">
    <div className="ins-filters">
      {topic.diagrams.length > 1 && <Search value={q} onChange={setQ} placeholder={tx("Filter {n} diagrams…", { n: topic.diagrams.length })} />}
      <span className="ins-grow" />
      <button type="button" className="wk-btn" onClick={() => setOpen(allOpen ? new Set() : new Set(shown.map(g => g.file)))}>
        <Icon name={allOpen ? "collapse" : "expand"} size={14} />{tx(allOpen ? "Collapse all" : "Expand all")}</button>
    </div>
    {shown.map(g => <div key={g.file} id={`ins-dg-${g.file}`} className={`ins-dg${focus === g.file ? " focus" : ""}`}>
      {Card ? <Card file={g.file} kind={g.kind} source={g.source} data={g.data} error={g.error} isOpen={open.has(g.file)} onToggle={toggle} onDelete={null} />
        : <p className="wk-muted">{g.file}</p>}
      {(reqsOf.get(g.file) ?? []).length > 0 && <div className="ins-dg-reqs"><span className="wk-muted">{tx("Requirements")}</span>
        {reqsOf.get(g.file).map(id => <button key={id} type="button" className="ins-tag" onClick={() => go("trace", id)}>{id}</button>)}</div>}
    </div>)}
    {!shown.length && <p className="wk-muted ins-none">{tx("Nothing matches these filters.")}</p>}
  </div>;
}

// ── The source document, folded by section ───────────────────────────────────
function InsDoc({ topic }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(() => new Set());
  const needle = q.trim().toLowerCase();
  if (!topic.sections.length && !topic.summary) return <Empty icon="file" title="No document analysis in this topic" />;
  const toggle = i => setOpen(s => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; });
  const secs = topic.sections.map((s, i) => {
    const points = (s.points ?? []).map(String);
    const hits = needle ? points.filter(p => p.toLowerCase().includes(needle)) : points;
    return { s, i, points: needle && !String(s.heading).toLowerCase().includes(needle) ? hits : points, match: !needle || hits.length > 0 || String(s.heading).toLowerCase().includes(needle) };
  }).filter(x => x.match);
  return <div className="ins-pane">
    {topic.summary && <div className="ins-summary open"><p><InsMark text={topic.summary} q={needle} /></p></div>}
    {topic.sources.length > 0 && <details className="ins-doc-src"><summary>{tx("{n} sources", { n: topic.sources.length })}</summary>
      <ul>{topic.sources.map(s => <li key={s} title={s}><Icon name="file" size={13} />{insFile(s)}</li>)}</ul></details>}
    <div className="ins-filters">
      <Search value={q} onChange={setQ} placeholder={tx("Search the document…")} />
      <span className="ins-grow" />
      <button type="button" className="wk-btn" onClick={() => setOpen(open.size ? new Set() : new Set(topic.sections.map((_, i) => i)))}>
        <Icon name={open.size ? "collapse" : "expand"} size={14} />{tx(open.size ? "Collapse all" : "Expand all")}</button>
    </div>
    <ul className="ins-secs">{secs.map(({ s, i, points }) => {
      const on = !!needle || open.has(i);
      return <li key={i} className={`ins-sec${on ? " open" : ""}`}>
        <button type="button" className="ins-sec-head" aria-expanded={on} onClick={() => toggle(i)}>
          <Icon name="chevron" size={12} className={`ins-caret${on ? " open" : ""}`} /><span><InsMark text={s.heading} q={needle} /></span><span className="wk-group-count" title={needle ? tx("{n} of {total} points match", { n: points.length, total: (s.points ?? []).length }) : ""}>{needle ? `${points.length}/${(s.points ?? []).length}` : (s.points ?? []).length}</span>
        </button>
        {on && <ul className="ins-points">{points.map((p, j) => <li key={j}><InsMark text={p} q={needle} /></li>)}</ul>}
      </li>;
    })}</ul>
    {!secs.length && <p className="wk-muted ins-none">{tx("Nothing matches \"{q}\".", { q })}</p>}
  </div>;
}

// ── A topic ──────────────────────────────────────────────────────────────────
function InsDossier({ topic, projectPath, focus }) {
  const { dir } = React.useContext(InsCtx);
  const first = topic.other ? "diagrams" : topic.reqs.length ? "trace" : topic.cases.length ? "cases" : topic.diagrams.length ? "diagrams" : "doc";
  const [tab, setTab] = useState(focus?.tab ?? first);
  const [item, setItem] = useState(focus?.item ?? null);
  useEffect(() => { if (focus) { setTab(focus.tab ?? first); setItem(focus.item ?? null); } }, [focus]);
  const go = useCallback((t, it) => { setTab(t); setItem(it ?? null); }, []);
  const pick = t => { setTab(t); setItem(null); };
  const tabs = topic.other ? [["diagrams", "Diagrams", null, topic.diagrams.length]] : [
    ["trace", "Traceability", null, topic.reqs.length], ["cases", "Test cases", null, topic.cases.length],
    ["diagrams", "Diagrams", null, topic.diagrams.length], ["doc", "Document", null, topic.sections.length || null]];
  return <div className="ins-dossier">
    <InsHead topic={topic} projectPath={projectPath} setTab={pick} />
    <InsProgress topic={topic} dir={dir} />
    <div className="ins-tabs"><Tabs value={tab} onChange={pick} options={tabs} /></div>
    <div className="ins-scroll">
      {tab === "trace" && <InsTrace key={`t:${item}`} topic={topic} focus={item} go={go} />}
      {tab === "cases" && <InsCases key={`c:${item}`} topic={topic} focus={item} />}
      {tab === "diagrams" && <InsDiagrams key={`d:${item}`} topic={topic} focus={item} go={go} />}
      {tab === "doc" && <InsDoc topic={topic} />}
    </div>
  </div>;
}

function InsTopicPicker({ topics, topic, onPick }) {
  const label = t => (t.other ? tx("Unsorted diagrams") : t.title);
  const short = t => { if (t.other) return label(t); const h = String(t.title).split(/[:(–—|]/)[0].trim(); return h && h.length <= 32 ? h : t.slug; };
  return <Popover className="ins-picker" button={({ open, toggle }) =>
    <button type="button" className="ins-picker-btn" aria-expanded={open} onClick={toggle} title={tx("Switch topic")}>
      <span className="ins-picker-label">{short(topic)}</span>
      {topics.length > 1 && <span className="ins-picker-n">{tx("{n} topics", { n: topics.length })}</span>}<Icon name="down" size={12} />
    </button>}>
    {close => <div className="wk-menu-scroll">
      <div className="wk-menu-title">{tx("Topics in this project")}</div>
      {topics.map(t => <MenuItem key={t.slug} checked={t.slug === topic.slug} onClick={() => { onPick(t.slug); close(); }}>
        <span className="ins-pick-row"><span>{label(t)}</span><span className="wk-muted">{[t.reqs.length && tx("{n} requirements", { n: t.reqs.length }), t.cases.length && tx("{n} test cases", { n: t.cases.length }), t.diagrams.length && tx("{n} diagrams", { n: t.diagrams.length }), !t.other && fmtDate(t.updated * 1000)].filter(Boolean).join(" · ")}</span></span>
      </MenuItem>)}
    </div>}
  </Popover>;
}

function CdxInsights({ projectPath }) {
  const [res, setRes] = useState(null);
  const [err, setErr] = useState(null);
  const sig = useRef("");
  useEffect(() => {
    if (!projectPath) return undefined;
    let live = true;
    sig.current = "";
    // Polled, but drawn again only when a file was written: diagrams are not re-rendered every few seconds.
    const tick = async () => {
      try {
        const r = await invoke("insights_read", { project: projectPath });
        if (!live) return;
        const s = insSignature(r);
        if (s !== sig.current) { sig.current = s; setRes(r); }
        setErr(null);
      } catch (e) { if (live) setErr(String(e?.message ?? e)); }
    };
    tick();
    const t = setInterval(tick, INS_POLL_MS);
    return () => { live = false; clearInterval(t); };
  }, [projectPath]);
  const topics = useMemo(() => (res?.exists ? insTopics(res) : []), [res]);
  const [slug, setSlug] = useState(() => readLs(K_INS_TOPIC, null));
  const [focus, setFocus] = useState(null);
  useEffect(() => {
    const take = () => {
      try {
        const f = JSON.parse(sessionStorage.getItem(K_INS_FOCUS) ?? "null");
        if (f) { sessionStorage.removeItem(K_INS_FOCUS); setSlug(f.slug); setFocus({ ...f, at: Date.now() }); }
      } catch { /* a malformed request is dropped */ }
    };
    take();
    window.addEventListener("cdx-ins-focus", take);
    return () => window.removeEventListener("cdx-ins-focus", take);
  }, []);
  const pick = s => { setSlug(s); setFocus(null); writeLs(K_INS_TOPIC, s); };
  const topic = topics.find(t => t.slug === slug) ?? topics[0];

  let body;
  if (!projectPath) body = <Empty icon="file" title="No project open">{tx("Pick a project in Codex; Insights reads its docs/insights folder.")}</Empty>;
  else if (!res) body = err ? <ErrorBanner message={err} /> : <Skeleton rows={8} />;
  else if (!res.exists || !topic) body = <Empty icon="file" title="No insights in this project yet">{tx("Agents write them to {dir}.", { dir: res.dir })}</Empty>;
  else body = <InsDossier key={topic.slug} topic={topic} projectPath={projectPath} focus={focus?.slug === topic.slug ? focus : null} />;
  const ctx = useMemo(() => ({ project: projectPath, dir: res?.dir ?? "", head: res?.head ?? null, envs: res?.envs ?? [] }), [projectPath, res]);
  return <InsCtx.Provider value={ctx}><div id="cdx-ins" className="ins">
    <div className="ins-bar-top">
      <span className="ins-brand">{tx("Insights")}</span><span className="ins-sep">/</span>
      {topic && <InsTopicPicker topics={topics} topic={topic} onPick={pick} />}
    </div>
    {res && err && <ErrorBanner message={err} />}
    {body}
  </div></InsCtx.Provider>;
}

window.__cdxPanels.register("insights", CdxInsights);
