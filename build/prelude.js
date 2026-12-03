// Runs before omp-desktop's code inside the bundle: stand-ins for what the
// Tauri shell and the omp-desktop page provide. The host is looked up on every
// call because the controller can re-inject host.js (a new instance) at any time.
const __invoke = (cmd, args) => window.__cdxTabs.invoke(cmd, args || {});
window.__TAURI__ = { core: { invoke: __invoke } };
// A normal click hands the link to Codex (<a target=_blank> follows the user's
// "open links in" preference, built-in browser by default); Shift/Ctrl/Cmd+click
// always uses the system browser.
const __openLink = (url) => {
  const e = window.event;
  if (e && (e.shiftKey || e.ctrlKey || e.metaKey)) return __invoke("open_url_external", { url });
  const a = document.createElement("a");
  a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.style.display = "none";
  document.body.appendChild(a); a.click(); a.remove();
  return Promise.resolve();
};
window.OMP_BRIDGE = { openExternalUrl: __openLink };

// The maximised diagram uses a dialog hook that lives in omp-desktop's Work UI, which is
// not shipped here: Esc closes, focus moves in and comes back.
window._wpUseDialog = (panelRef, open, onClose) => {
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;
  React.useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    panelRef.current?.focus?.();
    const onKey = (e) => {
      if (e.key !== "Escape" || e.isComposing || e.defaultPrevented) return;
      e.preventDefault(); e.stopPropagation(); closeRef.current();
    };
    document.addEventListener("keydown", onKey, true);
    return () => { document.removeEventListener("keydown", onKey, true); if (prev?.isConnected) prev.focus({ preventScroll: true }); };
  }, [open, panelRef]);
};

// Mermaid's colour parser only knows hex, rgb and hsl, and Codex's tokens are color-mix()/light-dark().
// The browser computes the colour; one canvas pixel reads it back as plain rgb.
const __px = document.createElement("canvas"); __px.width = __px.height = 1;
const __ctx = __px.getContext("2d", { willReadFrequently: true });
window.__cdxCssValue = (el, name) => {
  const raw = getComputedStyle(el).getPropertyValue(name).trim();
  if (!/color-mix\(|color\(|light-dark\(|okl(ab|ch)\(|lab\(|lch\(/.test(raw)) return raw;
  const probe = document.createElement("span");
  probe.style.color = raw; el.appendChild(probe);
  const computed = getComputedStyle(probe).color; probe.remove();
  __ctx.clearRect(0, 0, 1, 1); __ctx.fillStyle = computed; __ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = __ctx.getImageData(0, 0, 1, 1).data;
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
};

// Where Mermaid measures and draws before the result is placed: hidden, inside the panel, styled like a diagram.
window.__cdxMeasureBox = () => {
  const root = document.getElementById("cdx-root");
  if (!root) return undefined;
  let box = root.querySelector(":scope > .ip-measure");
  if (!box) { box = document.createElement("div"); box.className = "ip-mmd ip-measure"; box.setAttribute("aria-hidden", "true"); root.appendChild(box); }
  return box;
};
