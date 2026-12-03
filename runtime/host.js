// Injected into the Codex desktop renderer by controller.py (CDP). Adds two
// destinations: Insights (a panel docked on the right) and Work (a full page,
// like Codex's own Scheduled / Customize pages). Both live in the rail's ••• (Explore)
// menu, like Codex's own Projects; pinning one there also puts it on the rail. Idempotent: a re-inject
// disposes the old copy first. Also registered for every new document (a reload of
// Codex's page), where it runs before <html> exists: it then waits for the DOM.
(() => { const boot = () => {
  if (window.__cdxTabs && window.__cdxTabs.dispose) window.__cdxTabs.dispose();
  const calls = new Map(); let seq = 0;
  window.__cdxReply = (id, ok, data) => { const c = calls.get(id); if (!c) return; calls.delete(id); ok ? c.res(data) : c.rej(new Error(data)); };
  const invoke = (cmd, args) => new Promise((res, rej) => { const id = ++seq; calls.set(id, { res, rej }); window.__cdxBind(JSON.stringify({ id, cmd, args })); });

  const ALL_KINDS = {
    insights: { label: 'Insights', icon: '<path d="M10 2v6L4 18a2 2 0 0 0 1.7 3h12.6A2 2 0 0 0 20 18l-6-10V2M8 2h8"/>' },
    work: { label: 'Work', icon: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.25 2.5 2.5 4.75-5.5"/>' },
  };
  // Only the installed plugins get a button (the controller sets __cdxKinds before this script).
  const KINDS = Object.fromEntries(Object.entries(ALL_KINDS).filter(([k]) => (window.__cdxKinds || Object.keys(ALL_KINDS)).includes(k)));
  // split: Work yields the right side to Codex's browser pane (after a link was opened from it).
  const state = { insights: false, work: false, split: false };
  const btnId = k => 'cdx-btn-' + k;
  const $ = id => document.getElementById(id);
  // Codex's language, once the bundle (and its dictionaries) is in; English before that.
  const tr = text => (window.OMP_TR ? window.OMP_TR(text) : text);
  const rail = () => document.querySelector('nav.group\\/sidebar-rail');
  // The row that holds Codex's sidebar and main area: padding it makes room for Insights.
  const shellRow = () => document.querySelector('aside.app-shell-left-panel')?.parentElement ?? null;
  const visible = el => { const r = el.getBoundingClientRect(); return r.width > 100 && r.height > 100; };
  // Pinned destinations get a rail button too; the rest only show in the ••• menu.
  const PIN_KEY = 'cdx.rail.pinned';
  const pins = () => { try { return JSON.parse(localStorage.getItem(PIN_KEY) || '{}') || {}; } catch { return {}; } };
  const pinned = k => pins()[k] === true;
  const setPinned = (k, on) => { localStorage.setItem(PIN_KEY, JSON.stringify({ ...pins(), [k]: on })); ensureButtons(); };
  const VI = () => (document.documentElement.lang || '').toLowerCase().startsWith('vi');
  const pinText = on => on ? (VI() ? 'Bỏ ghim khỏi thanh bên' : 'Unpin from sidebar') : (VI() ? 'Ghim vào thanh bên' : 'Pin to sidebar');
  // Codex's ••• popover: the dialog that holds its destination rows.
  const exploreMenu = () => [...document.querySelectorAll('[role="dialog"][data-slot="popover-content"]')].find(d => d.querySelector('[data-explore-row="destination"]:not([data-cdx])'));

  const css = document.createElement('style');
  css.id = 'cdx-host-css';
  css.textContent = `
    /* Codex draws a rail button's selected tile on ::before and fades it in. While Work is open it is the selected page. */
    #cdx-btn-insights.cdx-on, #cdx-btn-work.cdx-on { color: var(--color-token-text-primary) !important; }
    #cdx-btn-insights.cdx-on::before, #cdx-btn-work.cdx-on::before { opacity: 1 !important; }
    /* An unpinned row's pin shows on hover only, like Codex's own; the open destination keeps a light tile. */
    [data-cdx][data-explore-row] .cdx-pin-off { opacity: 0; pointer-events: none; }
    [data-cdx][data-explore-row]:hover .cdx-pin-off, [data-cdx][data-explore-row]:focus-within .cdx-pin-off { opacity: 1; pointer-events: auto; }
    [data-cdx][data-explore-row].cdx-on { background: color-mix(in srgb, var(--color-background-secondary-ghost-hover, rgba(255,255,255,0.08)) 50%, transparent); }
    html[data-cdx-work] nav.group\\/sidebar-rail button[aria-current="page"] { color: var(--color-token-text-tertiary) !important; }
    html[data-cdx-work] nav.group\\/sidebar-rail button[aria-current="page"]:not(:hover)::before { opacity: 0 !important; }
    /* 46: above the hairline ring Codex draws over its main panel (z-index 45), below its menus and dialogs. */
    #cdx-work { position: fixed; z-index: 46; overflow: hidden; }
    #cdx-work[hidden] { display: none; }
    #cdx-root { position: fixed; right: 0; bottom: 0; z-index: 45; display: flex; flex-direction: column; min-height: 0; overflow: hidden;
      border-inline-start: 1px solid var(--color-token-border-default); background: var(--color-token-main-surface-primary); color: var(--color-token-text-primary);
      animation: cdx-slide 200ms cubic-bezier(0.16, 1, 0.3, 1); }
    #cdx-mount { flex: 1; min-height: 0; display: flex; flex-direction: column; }
    #cdx-grip { position: absolute; inset-block: 0; left: -4px; width: 8px; cursor: col-resize; z-index: 2; }
    #cdx-grip::after { content: ""; position: absolute; inset-block: 0; left: 3px; width: 2px; background: var(--codex-theme-accent-color, #339cff); opacity: 0; transition: opacity 120ms; }
    #cdx-grip:hover::after, #cdx-grip.drag::after { opacity: 1; }
    #cdx-root[data-slot] #cdx-grip { display: none; }
    #cdx-close { all: unset; box-sizing: border-box; position: absolute; top: 8px; right: 10px; z-index: 3; width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; cursor: pointer; color: var(--color-token-text-tertiary); }
    #cdx-close:hover { background: var(--color-token-interactive-bg-secondary-hover); color: var(--color-token-text-primary); }
    #cdx-close:focus-visible { outline: 2px solid var(--color-token-focus-border); outline-offset: -2px; }
    .cdx-load-error { padding: 24px; font: 14px/1.5 var(--default-font-family, sans-serif); color: var(--color-token-text-secondary); }
    @keyframes cdx-slide { from { opacity: 0; transform: translateX(16px); } }
    @media (prefers-reduced-motion: reduce) { #cdx-root { animation: none; } }
  `;
  document.head.appendChild(css);

  // ── Rail buttons ──────────────────────────────────────────────────────────
  function ensureButtons() {
    ensureMenu();
    const nav = rail();
    if (!nav) return;
    const list = nav.querySelector('[class*="nav-list"]') || nav;
    let after = [...list.children].filter(c => c.tagName === 'BUTTON' && !c.id.startsWith('cdx-')).pop();
    if (!after) return;
    for (const [k, v] of Object.entries(KINDS)) {
      let btn = $(btnId(k));
      if (!pinned(k)) { btn?.remove(); continue; }
      if (!btn) {
        btn = after.cloneNode(true);
        btn.id = btnId(k); btn.setAttribute('aria-label', v.label); btn.title = v.label;
        for (const a of ['data-selected', 'aria-current', 'data-sidebar-destination', 'data-slate-sidebar-peek-area', 'aria-expanded', 'aria-controls', 'aria-haspopup', 'data-state']) btn.removeAttribute(a);
        for (const t of btn.querySelectorAll('[class*="tooltip"]')) t.remove();
        const svg = btn.querySelector('svg');
        if (svg) {
          for (const [a, val] of [['viewBox', '0 0 24 24'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.8'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) svg.setAttribute(a, val);
          svg.innerHTML = v.icon;   // a constant from KINDS above, never page or tracker data
        }
        btn.onclick = e => { e.preventDefault(); e.stopPropagation(); toggle(k); };
        after.parentElement.insertBefore(btn, after.nextSibling);
      }
      if (btn.classList.contains('cdx-on') !== state[k]) { btn.classList.toggle('cdx-on', state[k]); btn.setAttribute('aria-pressed', String(state[k])); }
      after = btn;
    }
  }

  // ── ••• menu rows, cloned from Codex's own (Projects) so they share its look ──
  const setIcon = (svg, inner, attrs) => { if (!svg) return; for (const [a, val] of attrs) svg.setAttribute(a, val); svg.innerHTML = inner; };
  const LINE = [['viewBox', '0 0 24 24'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.8'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']];
  function ensureMenu() {
    const menu = exploreMenu();
    if (!menu) return;
    const native = [...menu.querySelectorAll('[data-explore-row="destination"]:not([data-cdx])')];
    const tpl = native[0];
    let after = native[native.length - 1];
    if (!tpl || !after) return;
    for (const [k, v] of Object.entries(KINDS)) {
      let row = menu.querySelector(`[data-cdx="${k}"]`);
      if (!row) {
        row = tpl.cloneNode(true);
        row.dataset.cdx = k; row.classList.remove('bg-background-secondary-ghost-hover/50');
        const [go, pinBtn] = row.querySelectorAll('button');
        go.id = 'cdx-row-' + k; go.removeAttribute('aria-current'); row.setAttribute('aria-labelledby', go.id);
        const label = go.querySelector('.truncate'); if (label) label.textContent = v.label;
        for (const svg of go.querySelectorAll('[data-leading-icon-slot] svg')) setIcon(svg, v.icon, LINE);   // constants from KINDS
        while (row.children.length > 2) row.lastElementChild.remove();   // Codex's unread dot
        go.onclick = e => { e.preventDefault(); e.stopPropagation(); closeMenu(menu); toggle(k); };
        if (pinBtn) {
          pinBtn.removeAttribute('data-state');
          pinBtn.onclick = e => { e.preventDefault(); e.stopPropagation(); setPinned(k, !pinned(k)); };
        }
        // Codex moves focus to the row under the pointer: that is what paints its hover tile.
        row.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !row.contains(document.activeElement)) go.focus({ preventScroll: true }); });
        after.parentElement.insertBefore(row, after.nextSibling);
      }
      paintRow(row, k);
      after = row;
    }
  }
  // Pinned: Codex's filled pin (cloned); unpinned: the same pin drawn as an outline, shown on hover.
  function paintRow(row, k) {
    const on = pinned(k), pinBtn = row.querySelectorAll('button')[1];
    if (row.classList.contains('cdx-on') !== state[k]) row.classList.toggle('cdx-on', state[k]);
    if (!pinBtn || pinBtn.dataset.cdxPinned === String(on)) return;
    pinBtn.dataset.cdxPinned = String(on);
    pinBtn.parentElement.className = 'shrink-0' + (on ? '' : ' cdx-pin-off');
    pinBtn.setAttribute('aria-label', pinText(on)); pinBtn.title = pinText(on);
    const path = pinBtn.querySelector('path');
    if (path) { path.setAttribute('fill', on ? 'currentColor' : 'none'); on ? path.removeAttribute('stroke') : path.setAttribute('stroke', 'currentColor'); }
  }
  // Radix closes the popover on Escape.
  const closeMenu = menu => menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));

  async function assets(el) {
    try { await invoke('load_assets', {}); return true; }
    catch (e) { const p = document.createElement('p'); p.className = 'cdx-load-error'; p.textContent = 'Could not load the panels: ' + e.message; el.replaceChildren(p); return false; }
  }
  // Codex's chat box: the widest editor outside the panels (Insights can squeeze it to a sliver).
  const composer = () => [...document.querySelectorAll('[contenteditable="true"]')].filter(e => !e.closest('#cdx-work, #cdx-root') && e.isConnected && e.getClientRects().length)
    .sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0] ?? null;
  function insertIntoComposer(text) {
    const ed = composer();
    if (!ed) return false;
    ed.focus(); document.execCommand('insertText', false, text);
    return true;
  }
  // For the panels: Work covers the composer, so it closes first; Insights closes too when it leaves the
  // chat too narrow to read what was put in. Resolves false when no chat box is open.
  const addToChat = text => new Promise(res => {
    const wasWork = state.work;
    if (wasWork) closeWork();
    setTimeout(() => {
      const ok = insertIntoComposer(text);
      if (ok && state.insights && (composer()?.getBoundingClientRect().width ?? 0) < 280) closeInsights();
      res(ok);
    }, wasWork ? 60 : 0);
  });

  // ── Layout: both surfaces follow Codex's own geometry ─────────────────────
  const MIN_W = 380, DEFAULT_W = 560;
  const savedW = () => Math.min(Math.max(parseInt(localStorage.getItem('cdx.panel.width') || '', 10) || DEFAULT_W, MIN_W), Math.round(innerWidth * 0.6));
  let width = savedW(), frame = 0, padded = null, ticker = 0;
  function layout() {
    frame = 0;
    const nav = rail(), r = nav?.getBoundingClientRect();
    const shell = shellRow()?.getBoundingClientRect();
    const top = shell && shell.height ? Math.round(shell.top) : 36;   // where Codex's own main panel starts
    const root = $('cdx-root'), work = $('cdx-work');
    // Codex's own right pane (its browser) open: Insights takes that slot instead of squeezing the chat further.
    const pane = [...document.querySelectorAll('aside[data-app-shell-focus-area="right-panel"]')].find(visible);
    // +4: the pane's tab strip starts that far left of the pane itself.
    const slot = state.insights && pane ? Math.max(MIN_W, Math.round(innerWidth - pane.getBoundingClientRect().left) + 4) : 0;
    const insW = slot || width;
    if (root) { root.style.top = top + 'px'; root.style.width = insW + 'px'; root.toggleAttribute('data-slot', !!slot); }
    const row = state.insights && !slot ? shellRow() : null;
    if (padded && padded !== row) { padded.style.removeProperty('padding-right'); padded = null; }
    if (row && row.style.paddingRight !== width + 'px') row.style.paddingRight = width + 'px';
    if (row) padded = row;
    if (work && state.work) {
      // After a link was opened from Work, Codex's browser pane shows beside it.
      const side = state.split ? pane : null;
      const right = side ? Math.max(0, Math.round(innerWidth - side.getBoundingClientRect().left) + 1) : state.insights ? insW : 0;
      const box = [top, right, 0, r && r.width ? Math.round(r.right) : 0].map(n => n + 'px').join(' ');
      if (work.style.inset !== box) work.style.inset = box;
      if (work.hasAttribute('data-split') !== !!side) work.toggleAttribute('data-split', !!side);
    }
  }
  // A timer, not requestAnimationFrame: frames stop while the window is on another workspace.
  const relayout = () => { if (!frame) frame = setTimeout(layout, 16); };
  // Codex resizes its panes without touching the DOM tree, so look again while something is open.
  const watch = () => { clearInterval(ticker); if (state.work || state.insights) ticker = setInterval(relayout, 300); };

  // ── Insights: docked on the right ─────────────────────────────────────────
  let timer = 0;
  async function renderInsights() {
    const m = $('cdx-mount'); if (!m || !state.insights) return;
    const path = await invoke('project', {}).catch(() => null);
    if (!state.insights || !$('cdx-mount')) return;
    if (m.__cdxPath === path && m.__cdxRoot) return;   // same project: the panel polls its own files
    m.__cdxPath = path;
    window.__cdxPanels.mount('insights', m, { projectPath: path, onAsk: insertIntoComposer });
  }
  async function openInsights() {
    state.insights = true;
    const el = document.createElement('div'); el.id = 'cdx-root'; el.dataset.kind = 'insights';
    const m = document.createElement('div'); m.id = 'cdx-mount';
    const grip = document.createElement('div'); grip.id = 'cdx-grip'; grip.title = tr('Drag to resize, double-click to reset');
    grip.onpointerdown = e => {
      e.preventDefault(); grip.setPointerCapture(e.pointerId); grip.classList.add('drag');
      const move = ev => { width = Math.min(Math.max(innerWidth - ev.clientX, MIN_W), Math.round(innerWidth * 0.7)); layout(); };
      const up = () => { grip.classList.remove('drag'); grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); localStorage.setItem('cdx.panel.width', String(width)); };
      grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up);
    };
    grip.ondblclick = () => { width = DEFAULT_W; localStorage.setItem('cdx.panel.width', String(width)); layout(); };
    const close = document.createElement('button'); close.id = 'cdx-close'; close.type = 'button'; close.title = tr('Close Insights'); close.setAttribute('aria-label', close.title);
    const x = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [a, val] of [['viewBox', '0 0 16 16'], ['width', '16'], ['height', '16'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.5'], ['stroke-linecap', 'round']]) x.setAttribute(a, val);
    const xp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); xp.setAttribute('d', 'm4 4 8 8M12 4l-8 8'); x.appendChild(xp);
    close.appendChild(x); close.onclick = closeInsights;
    el.append(m, grip, close); document.body.appendChild(el);
    ensureButtons(); layout(); watch();
    if (!(await assets(m))) return;
    grip.title = tr('Drag to resize, double-click to reset'); close.title = tr('Close Insights'); close.setAttribute('aria-label', close.title);
    await invoke('load_mermaid', {}).catch(() => {});
    await renderInsights();
    clearInterval(timer); timer = setInterval(renderInsights, 3000);   // follows the project Codex is on
  }
  function closeInsights() {
    clearInterval(timer); state.insights = false;
    const m = $('cdx-mount'); if (m) window.__cdxPanels?.unmount(m);
    $('cdx-root')?.remove();
    ensureButtons(); layout(); watch();
  }

  // ── Work: a full page over Codex's sidebar and main area ──────────────────
  // First run: copy omp-desktop's saved connections and views so Work opens with the same views.
  async function seedWork() {
    if (localStorage.getItem('omp.work.connections')) return;
    const st = await invoke('omp_work_state', {}).catch(() => null);
    if (st) for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
  }
  async function openWork() {
    state.work = true; document.documentElement.dataset.cdxWork = '';
    let el = $('cdx-work');
    const fresh = !el;
    if (fresh) { el = document.createElement('div'); el.id = 'cdx-work'; document.body.appendChild(el); }
    el.hidden = false;
    ensureButtons(); layout(); watch();
    if (!fresh) return;                           // kept mounted: filters, scroll and the open item survive
    if (!(await assets(el))) return;
    await seedWork();
    if (!$('cdx-work')) return;
    window.__cdxPanels.mount('work', el, { onAddToChat: text => { closeWork(); setTimeout(() => insertIntoComposer(text), 0); } });
  }
  function closeWork() {
    state.work = false; delete document.documentElement.dataset.cdxWork;
    const el = $('cdx-work'); if (el) el.hidden = true;
    ensureButtons(); watch();
  }

  function toggle(kind) {
    if (kind === 'insights') return state.insights ? closeInsights() : openInsights();
    return state.work ? closeWork() : openWork();
  }
  // Picking one of Codex's own pages leaves Work.
  const onRail = e => {
    const b = e.target instanceof Element ? e.target.closest('button, a') : null;
    if (!state.work || !b || b.id.startsWith('cdx-')) return;
    const row = b.closest('[data-explore-row="destination"]');
    if (rail()?.contains(b) && !b.hasAttribute('aria-haspopup')) closeWork();
    else if (row && !row.dataset.cdx && b === row.querySelector('button')) closeWork();
  };
  document.addEventListener('click', onRail, true);
  addEventListener('resize', relayout);

  const dispose = () => {
    obs.disconnect(); clearTimeout(frame); clearInterval(timer); clearInterval(ticker);
    document.removeEventListener('click', onRail, true); removeEventListener('resize', relayout);
    for (const id of ['cdx-mount', 'cdx-work']) { const el = $(id); if (el) window.__cdxPanels?.unmount(el); }
    $('cdx-root')?.remove(); $('cdx-work')?.remove(); css.remove();
    if (padded) padded.style.removeProperty('padding-right');
    delete document.documentElement.dataset.cdxWork;
    for (const k of Object.keys(KINDS)) $(btnId(k))?.remove();
    for (const r of document.querySelectorAll('[data-cdx][data-explore-row]')) r.remove();
    delete window.__cdxTabs;
  };
  // Work calls these: a link is about to open in Codex's browser / the page wants its full width back.
  const showBrowser = () => { state.split = true; relayout(); };
  const fullPage = () => { state.split = false; layout(); };
  window.__cdxTabs = { invoke, dispose, toggle, showBrowser, fullPage, addToChat };
  const obs = new MutationObserver(ensureButtons); obs.observe(document.documentElement, { childList: true, subtree: true });
  ensureButtons();
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})();
