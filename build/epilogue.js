// The language follows Codex's (the controller calls OMP_I18N.set). A switch remounts the panel,
// so every string, date and memoised row is drawn again in the new language.
function __Localised({ C, props }) {
  const locale = window.OMP_I18N.useLocale();
  return React.createElement(C, Object.assign({ key: locale }, props));
}

// Public surface for the host script: mount a panel into a container.
// A rebuilt bundle replaces this object while panels are open. Their roots belong to the old
// React, so it unmounts them first; a root's owner is kept on its element for that reason.
window.__cdxPanels?.unmountAll?.();
const __roots = new Set();
// Feature layers (work.js, insights.js) register what they bring: a panel, or a slot another panel draws
// when present (Work's MR page shows Insights' test cases only when the Insights plugin is installed).
const __panels = new Map(), __slots = new Map();
window.__cdxPanels = {
  register(kind, C) { __panels.set(kind, C); },
  slot(name, C) { if (C === undefined) return __slots.get(name) ?? null; __slots.set(name, C); return C; },
  mount(kind, el, props) {
    if (el.__cdxRoot && !__roots.has(el.__cdxRoot)) el.__cdxRoot = null; // left by an older bundle
    if (!el.__cdxRoot) { el.replaceChildren(); el.__cdxRoot = ReactDOM.createRoot(el); __roots.add(el.__cdxRoot); }
    const C = __panels.get(kind);
    if (!C) throw new Error(`No ${kind} panel is installed`);
    el.__cdxRoot.render(React.createElement(__Localised, { C, props }));
  },
  unmount(el) { const r = el.__cdxRoot; if (r) { r.unmount(); __roots.delete(r); el.__cdxRoot = null; } },
  unmountAll() { for (const r of __roots) r.unmount(); __roots.clear(); for (const id of ["cdx-mount", "cdx-work"]) { const el = document.getElementById(id); if (el) el.__cdxRoot = null; } },
};
