/* Work page, shared pieces: icons, status / priority glyphs, avatars, labels,
   menus. One stroke weight (1.5) on a 16px grid, like Codex's own icons. */
const ICONS = {
  issues: <><circle cx="8" cy="8" r="5.75" /><circle cx="8" cy="8" r="1.25" fill="currentColor" stroke="none" /></>,
  mrs: <><circle cx="4" cy="3.75" r="1.75" /><circle cx="4" cy="12.25" r="1.75" /><circle cx="12" cy="12.25" r="1.75" /><path d="M4 5.5v5M12 10.5V7a2.5 2.5 0 0 0-2.5-2.5H8m1.75-1.75L8 4.5l1.75 1.75" /></>,
  pipelines: <><circle cx="3.25" cy="8" r="1.75" /><circle cx="12.75" cy="8" r="1.75" /><path d="M5 8h1.25M9.75 8H11M6.25 6.25h3.5v3.5h-3.5z" /></>,
  list: <path d="M2.75 4h10.5M2.75 8h10.5M2.75 12h10.5" />,
  server: <><rect x="2.75" y="2.75" width="10.5" height="4.5" rx="1.25" /><rect x="2.75" y="8.75" width="10.5" height="4.5" rx="1.25" /><path d="M5.25 5h.01M5.25 11h.01" /></>,
  more: <><circle cx="3.5" cy="8" r="1.1" fill="currentColor" stroke="none" /><circle cx="8" cy="8" r="1.1" fill="currentColor" stroke="none" /><circle cx="12.5" cy="8" r="1.1" fill="currentColor" stroke="none" /></>,
  board: <><rect x="2.25" y="2.75" width="4.5" height="10.5" rx="1.25" /><rect x="9.25" y="2.75" width="4.5" height="6.5" rx="1.25" /></>,
  timeline: <path d="M2.5 4h6M5.5 8h8M3.5 12h5" />,
  search: <><circle cx="7" cy="7" r="4.25" /><path d="m10.25 10.25 3 3" /></>,
  refresh: <path d="M13.25 8a5.25 5.25 0 1 1-1.6-3.77M13.25 2.75v2.5h-2.5" />,
  external: <path d="M9.25 2.75h4v4M13 3 7.75 8.25M11.25 9.5v2.25a1.5 1.5 0 0 1-1.5 1.5h-5.5a1.5 1.5 0 0 1-1.5-1.5v-5.5a1.5 1.5 0 0 1 1.5-1.5H6.5" />,
  close: <path d="m4 4 8 8M12 4l-8 8" />,
  chevron: <path d="m6 4 4 4-4 4" />,
  down: <path d="m4 6 4 4 4-4" />,
  check: <path d="m3.5 8.5 3 3 6-7" />,
  plus: <path d="M8 3.25v9.5M3.25 8h9.5" />,
  link: <path d="M6.75 9.25a2.75 2.75 0 0 0 3.9 0l2-2a2.75 2.75 0 0 0-3.9-3.9l-.75.75M9.25 6.75a2.75 2.75 0 0 0-3.9 0l-2 2a2.75 2.75 0 0 0 3.9 3.9l.75-.75" />,
  comment: <path d="M2.75 4.25a1.5 1.5 0 0 1 1.5-1.5h7.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H7.5l-3 2.5v-2.5h-.25a1.5 1.5 0 0 1-1.5-1.5z" />,
  calendar: <><rect x="2.5" y="3.25" width="11" height="10" rx="1.75" /><path d="M2.5 6.5h11M5.5 1.75v2.5M10.5 1.75v2.5" /></>,
  milestone: <path d="M3.5 13.5v-11M3.5 3.25h8l-2 2.75 2 2.75h-8" />,
  branch: <><circle cx="4.25" cy="3.75" r="1.5" /><circle cx="4.25" cy="12.25" r="1.5" /><circle cx="11.75" cy="5.75" r="1.5" /><path d="M4.25 5.25v5.5M11.75 7.25c0 2-3 2.25-5.5 2.5" /></>,
  filter: <path d="M2.5 4h11M4.75 8h6.5M6.75 12h2.5" />,
  sliders: <><path d="M2.5 5h4M9.5 5h4M2.5 11h2M7.5 11h6" /><circle cx="8" cy="5" r="1.5" /><circle cx="6" cy="11" r="1.5" /></>,
  user: <><circle cx="8" cy="5.5" r="2.5" /><path d="M3 13.25c.6-2.2 2.6-3.5 5-3.5s4.4 1.3 5 3.5" /></>,
  tag: <><path d="M2.75 7.4V3.75a1 1 0 0 1 1-1H7.4a1 1 0 0 1 .7.3l5 5a1 1 0 0 1 0 1.4L9.45 13.1a1 1 0 0 1-1.4 0l-5-5a1 1 0 0 1-.3-.7z" /><circle cx="5.5" cy="5.5" r=".9" fill="currentColor" stroke="none" /></>,
  expand: <path d="M9.5 2.75h3.75V6.5M6.5 13.25H2.75V9.5M13 3 9.25 6.75M3 13l3.75-3.75" />,
  collapse: <path d="M13.25 6.5H9.5V2.75M2.75 9.5H6.5v3.75M9.75 6.25 13.25 2.75M6.25 9.75l-3.5 3.5" />,
  tasks: <><rect x="2.5" y="2.5" width="11" height="11" rx="2.5" /><path d="m5.5 8.25 1.75 1.75 3.25-3.75" /></>,
  commit: <><circle cx="8" cy="8" r="2.5" /><path d="M1.75 8H5.5M10.5 8h3.75" /></>,
  file: <path d="M4.25 2.5h4.5l3 3v7a1 1 0 0 1-1 1h-6.5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM8.5 2.75V5.5h2.75" />,
  clock: <><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3.25l2 1.25" /></>,
  settings: <><circle cx="8" cy="8" r="2" /><path d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M3.6 12.4l1.05-1.05M11.35 4.65l1.05-1.05" /></>,
  edit: <path d="M9.9 3.6 12.4 6.1M2.75 13.25l.6-3 7.3-7.3a1.2 1.2 0 0 1 1.7 0l.7.7a1.2 1.2 0 0 1 0 1.7l-7.3 7.3z" />,
  trash: <path d="M3 4.5h10M6.25 4.5V3a.5.5 0 0 1 .5-.5h2.5a.5.5 0 0 1 .5.5v1.5M4.5 4.5l.5 8a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1l.5-8" />,
  lock: <><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" /><path d="M5.5 7V5.25a2.5 2.5 0 0 1 5 0V7" /></>,
  alert: <><circle cx="8" cy="8" r="5.75" /><path d="M8 5v3.5" /><circle cx="8" cy="10.9" r=".8" fill="currentColor" stroke="none" /></>,
  eye: <><path d="M1.75 8s2.25-4.25 6.25-4.25S14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8z" /><circle cx="8" cy="8" r="1.75" /></>,
  merge: <><circle cx="4.25" cy="3.75" r="1.5" /><circle cx="4.25" cy="12.25" r="1.5" /><circle cx="11.75" cy="8" r="1.5" /><path d="M4.25 5.25v5.5M4.25 5.25c0 2.75 3 2.75 6 2.75" /></>,
};
function Icon({ name, size = 16, className = "" }) {
  return <svg className={`wk-ico ${className}`} width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>;
}

// ── Status glyph ───────────────────────────────────────────────────────────
// The tracker's workflow drawn as a ring that fills as work advances. The
// colour is the tracker's own label colour when it has one.
const KIND_FILL = { backlog: 0, todo: 0, progress: 0.5, rework: 0.35, review: 0.75, blocked: 0, paused: 0, done: 1, cancelled: 1 };
function StatusIcon({ kind = "todo", color, size = 14, title }) {
  const style = color ? { color } : undefined;
  const r = 5.25, c = 2 * Math.PI * 2.1;
  let inner = null;
  if (kind === "done") inner = <><circle cx="7" cy="7" r="6" fill="currentColor" stroke="none" /><path d="m4.4 7.2 1.8 1.8 3.4-3.9" stroke="var(--wk-surface)" strokeWidth="1.6" fill="none" /></>;
  else if (kind === "cancelled") inner = <><circle cx="7" cy="7" r="6" fill="currentColor" stroke="none" /><path d="m4.9 4.9 4.2 4.2M9.1 4.9 4.9 9.1" stroke="var(--wk-surface)" strokeWidth="1.6" /></>;
  else if (kind === "blocked") inner = <><circle cx="7" cy="7" r={r} /><path d="M4.4 7h5.2" strokeWidth="1.8" /></>;
  else if (kind === "paused") inner = <><circle cx="7" cy="7" r={r} /><path d="M5.6 5v4M8.4 5v4" /></>;
  else if (kind === "backlog") inner = <circle cx="7" cy="7" r={r} strokeDasharray="1.9 2.2" />;
  else {
    const f = KIND_FILL[kind] ?? 0;
    inner = <><circle cx="7" cy="7" r={r} />{f > 0 && <circle cx="7" cy="7" r="2.1" stroke="currentColor" strokeWidth="4.2" strokeDasharray={`${c * f} ${c}`} transform="rotate(-90 7 7)" fill="none" strokeLinecap="butt" />}</>;
  }
  return <svg className={`wk-status wk-status-${kind}`} style={style} width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" role="img" aria-label={title ?? kind}>{title && <title>{title}</title>}{inner}</svg>;
}

function PriorityIcon({ level = 4, size = 14 }) {
  const name = PRIORITIES[level].name;
  if (level === 0) return <svg className="wk-prio wk-prio-0" width={size} height={size} viewBox="0 0 14 14" role="img" aria-label={name}><title>{name}</title><rect x="1" y="1" width="12" height="12" rx="3" fill="currentColor" /><path d="M7 3.75v4" stroke="var(--wk-surface)" strokeWidth="1.7" strokeLinecap="round" /><circle cx="7" cy="10.1" r=".95" fill="var(--wk-surface)" /></svg>;
  if (level === 4) return <svg className="wk-prio wk-prio-4" width={size} height={size} viewBox="0 0 14 14" role="img" aria-label={name}><title>{name}</title><path d="M2.5 7h1.5M6.25 7h1.5M10 7h1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
  const on = 4 - level;   // high: 3 bars, medium: 2, low: 1
  return <svg className={`wk-prio wk-prio-${level}`} width={size} height={size} viewBox="0 0 14 14" role="img" aria-label={name}><title>{name}</title>
    {[0, 1, 2].map(i => <rect key={i} x={2 + i * 3.75} y={9 - i * 3} width="2.5" height={3 + i * 3} rx=".8" fill="currentColor" opacity={i < on ? 1 : 0.28} />)}
  </svg>;
}

// ── People ─────────────────────────────────────────────────────────────────
function Avatar({ person: p, size = 20 }) {
  const [broken, setBroken] = useState(false);
  if (!p) return null;
  const label = p.name || p.username;
  const style = { width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.42)) };
  if (p.avatar && !broken) return <img className="wk-avatar" style={style} src={p.avatar} alt="" title={label} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />;
  return <span className="wk-avatar wk-avatar-text" style={{ ...style, "--h": hue(p.username || label) }} title={label} aria-label={label}>{initials(label)}</span>;
}
function AvatarStack({ people, max = 3, size = 20 }) {
  if (!people?.length) return null;
  const shown = people.slice(0, max);
  return <span className="wk-avatars">{shown.map(p => <Avatar key={p.username} person={p} size={size} />)}{people.length > max && <span className="wk-avatar wk-avatar-more" style={{ width: size, height: size }}>+{people.length - max}</span>}</span>;
}

/** "[TASK][FE] Do the thing": the bracket tags recede so the words that differ lead. */
function TitleText({ text }) {
  const m = /^((?:\[[^\]]{1,48}\]\s*)+)(.+)$/.exec(text ?? "");
  return m ? <><span className="wk-title-pre">{m[1].trim()}</span> {m[2]}</> : (text ?? "");
}

// ── Labels ─────────────────────────────────────────────────────────────────
const LabelColors = React.createContext(new Map());
function Label({ name, onClick }) {
  const colors = React.useContext(LabelColors);
  const { scope, value } = splitLabel(name);
  const C = onClick ? "button" : "span";
  return <C className="wk-label" title={name} onClick={onClick} type={onClick ? "button" : undefined}>
    <i className="wk-label-dot" style={{ background: colors.get(name) ?? `hsl(${hue(scope || name)} 45% 55%)` }} />
    {scope && <span className="wk-label-scope">{pretty(scope)}</span>}<span className="wk-label-value">{pretty(value)}</span>
  </C>;
}
function Labels({ names, max = 3 }) {
  if (!names?.length) return null;
  return <span className="wk-labels">{names.slice(0, max).map(n => <Label key={n} name={n} />)}{names.length > max && <span className="wk-label wk-label-more" title={names.slice(max).join("\n")}>+{names.length - max}</span>}</span>;
}

// ── Controls ───────────────────────────────────────────────────────────────
// Shared controls translate the English labels they are given (tx passes tracker data through unchanged).
function IconButton({ icon, label, onClick, active, disabled, spin, act }) {
  label = tx(label);
  return <button type="button" data-act={act} className={`wk-iconbtn${active ? " on" : ""}`} aria-label={label} title={label} onClick={onClick} disabled={disabled} aria-pressed={active ?? undefined}><Icon name={icon} className={spin ? "wk-spin" : ""} /></button>;
}
function Tabs({ value, onChange, options }) {
  return <div className="wk-tabs" role="tablist">{options.map(([id, label, icon, count]) =>
    <button key={id} type="button" role="tab" aria-selected={value === id} className={value === id ? "on" : ""} onClick={() => onChange(id)}>
      {icon && <Icon name={icon} />}{tx(label)}{count != null && <span className="wk-tab-count">{count}</span>}
    </button>)}</div>;
}
/** A button that opens a menu below it. `children(close)` renders the menu body. */
function Popover({ button, children, align = "start", className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const down = e => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const key = e => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); ref.current?.querySelector("button")?.focus(); } };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key, true); };
  }, [open]);
  return <span className={`wk-pop ${className}`} ref={ref}>
    {button({ open, toggle: () => setOpen(o => !o) })}
    {open && <div className={`wk-menu wk-menu-${align}`} role="menu">{children(() => setOpen(false))}</div>}
  </span>;
}
function MenuItem({ icon, children, checked, onClick, hint, danger }) {
  return <button type="button" role="menuitemcheckbox" aria-checked={!!checked} className={`wk-menu-item${danger ? " danger" : ""}`} onClick={onClick}>
    {icon !== undefined && <span className="wk-menu-ico">{icon}</span>}
    <span className="wk-menu-label">{typeof children === "string" ? tx(children) : children}</span>
    {hint != null && <span className="wk-menu-hint">{hint}</span>}
    {checked && <Icon name="check" size={14} />}
  </button>;
}
/** A filter chip with a searchable multi-select menu. `options`: [{ value, label, count, icon }]. */
function FilterMenu({ icon, label, options, selected, onChange, searchable = true }) {
  const [q, setQ] = useState("");
  const shown = q ? options.filter(o => o.label.toLowerCase().includes(q.toLowerCase())) : options;
  const toggle = v => onChange(selected.includes(v) ? selected.filter(x => x !== v) : [...selected, v]);
  const names = selected.map(v => options.find(o => o.value === v)?.label ?? v);
  label = tx(label);
  return <Popover button={({ open, toggle: t }) =>
    <button type="button" className={`wk-chip${selected.length ? " on" : ""}`} aria-expanded={open} onClick={t}>
      <Icon name={icon} size={14} />{selected.length ? <><span className="wk-chip-key">{label}</span><span className="wk-chip-val">{names.length > 1 ? tx("{n} selected", { n: names.length }) : names[0]}</span></> : label}
      <Icon name="down" size={12} className="wk-chip-caret" />
    </button>}>
    {() => <>
      {searchable && options.length > 7 && <div className="wk-menu-search"><Icon name="search" size={14} /><input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder={tx("Filter {what}…", { what: label.toLowerCase() })} aria-label={tx("Filter {what}…", { what: label.toLowerCase() })} /></div>}
      <div className="wk-menu-scroll">
        {shown.map(o => <MenuItem key={o.value} icon={o.icon ?? null} checked={selected.includes(o.value)} hint={o.count} onClick={() => toggle(o.value)}>{o.label}</MenuItem>)}
        {!shown.length && <div className="wk-menu-empty">{tx("Nothing matches")}</div>}
      </div>
      {selected.length > 0 && <div className="wk-menu-foot"><button type="button" className="wk-linkbtn" onClick={() => onChange([])}>{tx("Clear")}</button></div>}
    </>}
  </Popover>;
}
function Search({ value, onChange, placeholder, inputRef }) {
  return <label className="wk-search"><Icon name="search" size={14} /><input ref={inputRef} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} spellCheck={false} />
    {value ? <button type="button" className="wk-search-clear" aria-label={tx("Clear search")} onClick={() => onChange("")}><Icon name="close" size={12} /></button> : <kbd>/</kbd>}</label>;
}
function Empty({ icon, title, children, action }) {
  return <div className="wk-empty"><Icon name={icon} size={28} /><h3>{tx(title)}</h3>{children && <p>{typeof children === "string" ? tx(children) : children}</p>}{action}</div>;
}
/** A view that fails to draw shows this instead of taking the whole page down. Keyed by view, so switching views recovers. */
class ViewBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return <Empty icon="alert" title="This view could not be shown" action={<button type="button" className="wk-btn" onClick={() => this.setState({ error: null })}>{tx("Try again")}</button>}>{String(this.state.error?.message ?? this.state.error)}</Empty>;
  }
}
function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return <div className="wk-error" role="alert"><Icon name="alert" /><span>{message}</span>{onRetry && <button type="button" className="wk-linkbtn" onClick={onRetry}>{tx("Try again")}</button>}</div>;
}
function Skeleton({ rows = 8 }) {
  return <div className="wk-skel" aria-hidden="true">{Array.from({ length: rows }, (_, i) => <div key={i} className="wk-skel-row"><i /><i style={{ width: `${34 + ((i * 37) % 40)}%` }} /><i /></div>)}</div>;
}
/** Markdown from the tracker, rendered. Shift/Ctrl+click on a link opens the system browser. */
function Markdown({ source, base }) {
  const html = useMemo(() => renderMarkdown(source, base), [source, base]);
  if (!html) return <p className="wk-muted">{tx("No description.")}</p>;
  // Safe to inject: renderMarkdown rebuilds the HTML from an allow-list of tags and
  // attributes (no handlers, no styles, http(s) links only), and Codex's CSP blocks inline script.
  return <div className="wk-md" dangerouslySetInnerHTML={{ __html: html }} />;
}
/** A link to the tracker. Plain click: Codex's browser. Shift/Ctrl/Cmd+click: system browser. */
function ExtLink({ href, children, className = "", title }) {
  return <a className={`wk-link ${className}`} href={href} target="_blank" rel="noopener noreferrer" title={title}>{children}</a>;
}
function DueChip({ due, closed }) {
  const d = dueInfo(due, closed);
  if (!d) return null;
  return <span className={`wk-due wk-due-${d.tone}`} title={tx("Due {date}", { date: fmtDate(d.date, true) }) + (d.tone === "over" ? ` · ${tx("{n}d overdue", { n: -d.days })}` : "")}><Icon name="calendar" size={13} />{d.label}</span>;
}
