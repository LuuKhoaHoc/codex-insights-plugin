#!/usr/bin/env python3
"""CDP controller for Codex desktop: injects the Insights and Work panels and
answers their `invoke(cmd, args)` calls (the role Tauri plays in omp-desktop).

Codex's CSP blocks fetch/iframes to localhost, so the page talks to this
process through a CDP binding (`__cdxBind`) instead of HTTP.

Read-only by design: Work only allows GET (plus Linear's GraphQL queries),
Insights never deletes.
"""
import asyncio, base64, glob, json, os, re, shutil, subprocess, sys, tempfile, time, tomllib, urllib.error, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ws as websockets  # noqa: E402  (stdlib-only client next to this file)

PORT = int(os.environ.get("CODEX_CDP_PORT", "9230"))
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
# The installed plugins (launcher.py finds them in Codex's plugin cache); a checkout with both layers by default.
PLUGINS = [p for p in os.environ.get("CDX_PLUGINS", ROOT).split(os.pathsep) if p]
# The core layer (core.js, core.css): this runtime's own, else an installed panel plugin's (codex-fast has none).
DIST = next((os.path.join(p, "dist") for p in [ROOT, *PLUGINS] if os.path.isfile(os.path.join(p, "dist", "core.js"))),
            os.path.join(ROOT, "dist"))
FEATURES = {}                                # "work" | "insights" | "fast" -> the plugin folder that brings it
for _p in PLUGINS:
    for _f in ("work", "insights", "fast"):
        if os.path.isfile(os.path.join(_p, "dist", f"{_f}.js")):
            FEATURES.setdefault(_f, _p)
CODEX_HOME = os.path.expanduser(os.environ.get("CODEX_HOME", "~/.codex"))
STATE = CODEX_HOME + "/.codex-global-state.json"
CONFIG = CODEX_HOME + "/config.toml"
LIMIT = 2 * 1024 * 1024
OUT_LIMIT = 4 * 1024 * 1024
DIAGRAM_KINDS = {"mmd": "mermaid", "mermaid": "mermaid", "svg": "svg", "png": "png",
                 "html": "html", "htm": "html", "excalidraw": "excalidraw"}


# ── Insights (port of src-tauri/src/work.rs) ────────────────────────────────
def _read_json(p):
    try:
        if not os.path.isfile(p) or os.path.getsize(p) > LIMIT:
            return None
        text = open(p, encoding="utf-8").read()
    except OSError:
        return None
    try:
        return json.loads(text)
    except ValueError as e:
        return {"error": f"{p}: {e}"}


def _json_files(d, legacy, sub):
    out = []
    v = _read_json(os.path.join(d, legacy))
    if v is not None:
        out.append({"file": legacy, "data": v, "mtime": os.path.getmtime(os.path.join(d, legacy))})
    for p in sorted(glob.glob(os.path.join(d, sub, "*.json")))[:60]:
        v = _read_json(p)
        if v is not None:
            out.append({"file": f"{sub}/{os.path.basename(p)}", "data": v, "mtime": os.path.getmtime(p)})
    return out


def _diagrams(d):
    out = []
    try:
        names = sorted(os.listdir(d))
    except OSError:
        return out
    for n in names:
        kind = DIAGRAM_KINDS.get(n.rsplit(".", 1)[-1].lower()) if "." in n else None
        p = os.path.join(d, n)
        if not kind or not os.path.isfile(p):
            continue
        if len(out) >= 60:
            break
        if os.path.getsize(p) > LIMIT:
            out.append({"file": n, "kind": kind, "error": "larger than 2 MB"})
            continue
        try:
            if kind == "png":
                out.append({"file": n, "kind": kind, "data": base64.b64encode(open(p, "rb").read()).decode()})
            else:
                out.append({"file": n, "kind": kind, "source": open(p, encoding="utf-8").read()})
        except (OSError, UnicodeDecodeError) as e:
            out.append({"file": n, "kind": kind, "error": str(e)})
    for o in out:  # when it was written: the panel dates a topic and only redraws what changed
        o["mtime"] = os.path.getmtime(os.path.join(d, o["file"]))
    return out


def insights_read(a):
    project = a.get("project") or ""
    if not os.path.isabs(project) or not os.path.isdir(project):
        raise ValueError("project folder not found")
    d = os.path.join(project, "docs", "insights")
    legacy = os.path.join(project, ".omp", "insights")
    if not os.path.isdir(d) and os.path.isdir(legacy):
        d = legacy
    if not os.path.isdir(d):
        return {"exists": False, "dir": d}
    return {"exists": True, "dir": d, "diagrams": _diagrams(os.path.join(d, "diagrams")),
            "docs": _json_files(d, "doc-analysis.json", "docs"),
            "testcases": _json_files(d, "testcases.json", "testcases"),
            "envs": _envs(os.path.join(d, "environments.json")), "head": _head(project)}


def _envs(p):
    """Test environments a team keeps next to its insights: [{name, url, account, note}], never a password."""
    v = _read_json(p)
    v = v.get("environments") if isinstance(v, dict) else v
    keep = ("name", "url", "account", "note")
    return [{k: e[k] for k in keep if isinstance(e.get(k), str)} for e in (v or [])[:20]
            if isinstance(e, dict) and isinstance(e.get("name"), str)] if isinstance(v, list) else []


def _head(project):
    """The commit the project's checkout is at: a case run on another commit is shown as needing a rerun."""
    try:
        sha = _git(project, "rev-parse", "--short=8", "HEAD").strip()
        branch = _git(project, "rev-parse", "--abbrev-ref", "HEAD").strip()
        return {"sha": sha, "branch": branch} if sha else None
    except (OSError, RuntimeError, ValueError, subprocess.SubprocessError):
        return None


_IMG = {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "gif": "image/gif", "webp": "image/webp", "svg": "image/svg+xml"}
_TXT = {"log", "txt", "json", "md", "csv", "har", "xml", "html", "htm"}
IMG_LIMIT = 3 * 1024 * 1024
TXT_LIMIT = 64 * 1024


def insights_file(a):
    """A case's evidence, for a preview: an image anywhere; a text file only inside the project or a temp folder."""
    project = a.get("project") or ""
    if not os.path.isabs(project) or not os.path.isdir(project):
        raise ValueError("project folder not found")
    raw = os.path.expanduser(str(a.get("path") or ""))
    p = os.path.realpath(raw if os.path.isabs(raw) else os.path.join(project, raw))
    ext = os.path.basename(p).rsplit(".", 1)[-1].lower() if "." in os.path.basename(p) else ""
    if not os.path.isfile(p):
        raise FileNotFoundError(f"not found: {raw}")
    if ext in _IMG:
        if os.path.getsize(p) > IMG_LIMIT:
            raise ValueError("larger than 3 MB")
        return {"kind": "image", "data": f"data:{_IMG[ext]};base64," + base64.b64encode(open(p, "rb").read()).decode()}
    if ext in _TXT:
        roots = {os.path.realpath(r) for r in (project, tempfile.gettempdir(), "/tmp")}
        if not any(p.startswith(r + os.sep) for r in roots):
            raise PermissionError("text files are previewed only inside the project or a temp folder")
        with open(p, "rb") as f:
            b = f.read(TXT_LIMIT + 1)
        return {"kind": "text", "text": b[:TXT_LIMIT].decode("utf-8", "replace"), "truncated": len(b) > TXT_LIMIT}
    raise ValueError(f"no preview for .{ext or '?'} files")


def insights_delete(_a):
    raise PermissionError("Read-only: this plugin never deletes files")


def _git(cwd, *args):
    r = subprocess.run(["git", "-C", cwd, *args], capture_output=True, text=True, timeout=10)
    if r.returncode:
        raise RuntimeError((r.stderr.strip().splitlines() or ["git failed"])[-1][:200])
    return r.stdout


def _remote(cwd):
    """(web URL, project path) of the repo's origin, e.g. ("https://host/group/repo", "group/repo")."""
    try:
        url = _git(cwd, "remote", "get-url", "origin").strip()
    except (OSError, RuntimeError, subprocess.SubprocessError):
        return None
    m = re.match(r"^(?:[a-z+]+://)?(?:[^@/]+@)?([^:/]+)(?::\d+(?=/))?[:/]+(.+?)(?:\.git)?/?$", url)
    return (f"https://{m.group(1)}/{m.group(2)}", m.group(2)) if m else None


_KEY = re.compile(r"^[\w][\w.-]{1,40}$")


def _words(s):
    """Same as the panel's insWords: "PartnerEinvoiceTenant.tsx" -> "-partner-einvoice-tenant-tsx-"."""
    return "-" + "-".join(w for w in re.split(r"[^a-z0-9]+", re.sub(r"([a-z0-9])([A-Z])", r"\1-\2", s).lower()) if w) + "-"


def insights_stale(a):
    """Commits since a topic was written that touch files named after it (read-only git log)."""
    project = a.get("project") or ""
    if not os.path.isabs(project) or not os.path.isdir(project):
        raise ValueError("project folder not found")
    keys = [k for k in (a.get("keys") or [])[:8] if isinstance(k, str) and _KEY.match(k)]
    if not keys:
        return {"commits": [], "more": False}
    specs = [s for k in keys for s in (f":(glob,icase)**/*{k}*", f":(glob,icase)**/*{k}*/**")]
    specs += [":(exclude).omp", ":(exclude)docs/insights"]
    out = _git(project, "log", f"--since=@{int(float(a.get('since') or 0))}", "-n", "200", "--name-only",
               "--format=\x1e%H%x09%h%x09%cs%x09%an%x09%s", "--", *specs)
    # The glob is a substring match ("einvoice" is in "CreateInvoice"); keep commits whose files name a key as whole words.
    want = [_words(k) for k in keys]
    rows = []
    for block in out.split("\x1e")[1:]:
        head, *files = [l for l in block.splitlines() if l.strip()]
        if any(w in _words(f) for f in files for w in want):
            rows.append(dict(zip(("sha", "short", "date", "author", "title"), head.split("\t", 4))))
    web = _remote(project)
    return {"commits": rows[:50], "more": len(rows) > 50, "web": web[0] if web else None}


def insights_for_repo(a):
    """The insights of the local checkout of a tracker project (Work's MR page asks with its path)."""
    want = str(a.get("repo") or "").strip("/").lower()
    try:
        st = json.load(open(STATE))
    except (OSError, ValueError):
        st = {}
    roots = [r for p in (st.get("local-projects") or {}).values() for r in (p or {}).get("rootPaths", []) if os.path.isdir(r)]
    for r in dict.fromkeys(roots):
        rem = _remote(r)
        if rem and rem[1].lower() == want:
            res = insights_read({"project": r})
            res["project"] = r
            return res
    return {"exists": False}


# ── Work (view only) ────────────────────────────────────────────────────────
_WRITE_FLAGS = {"-X", "--method", "-f", "-F", "--field", "--raw-field", "--input", "-d", "--data"}


def check_cli(tool, args):
    if tool not in ("glab", "gh"):
        raise ValueError(f'unsupported CLI "{tool}" (only glab and gh)')
    if not args or args[0] != "api":
        raise ValueError("only the `api` subcommand may run")
    for i, x in enumerate(args[1:], 1):
        flag = x.split("=", 1)[0]
        if flag in _WRITE_FLAGS and not (flag in ("-X", "--method") and args[i + 1:i + 2] == ["GET"]):
            raise PermissionError("Read-only: Work only reads (GET) in Codex")
    if "graphql" in args and any("mutation" in x.lower() for x in args):
        raise PermissionError("Read-only: GraphQL mutations are blocked")


def work_cli(a):
    tool, args = a["tool"], list(a.get("args") or [])
    check_cli(tool, args)
    exe = shutil.which(tool)
    if not exe:
        raise RuntimeError(f"{tool} not found on PATH. Install it and sign in ({tool} auth login).")
    env = dict(os.environ, NO_COLOR="1", GLAB_NO_PROMPT="1", GH_PROMPT_DISABLED="1")
    try:
        r = subprocess.run([exe, *args], capture_output=True, env=env, timeout=30, stdin=subprocess.DEVNULL)
    except subprocess.TimeoutExpired:
        raise RuntimeError(f"{tool} request timed out")
    if len(r.stdout) > OUT_LIMIT:
        raise RuntimeError(f"{tool} output exceeded its size limit")
    out = r.stdout.decode("utf-8", "replace")
    if r.returncode != 0:
        msg = (r.stderr.decode("utf-8", "replace").strip() or out.strip())[:1024]
        raise RuntimeError(f"{tool} failed: {msg}")
    return out


def work_http(a):
    url, method, auth, env = a["url"], a.get("method", "GET"), a.get("auth", "bearer"), a.get("tokenEnv", "")
    if not url.startswith("https://"):
        raise ValueError("API URL must be https://")
    linear = url.startswith("https://api.linear.app/")
    body = a.get("body")
    if method != "GET" and not (linear and method == "POST" and "mutation" not in (body or "").lower()):
        raise PermissionError("Read-only: Work only reads (GET) in Codex")
    if auth not in ("bearer", "private-token", "plain"):
        raise ValueError(f"unknown auth style {auth}")
    if not re.fullmatch(r"[A-Z_][A-Z0-9_]*", env or ""):
        raise ValueError("token variable must look like MY_TOKEN")
    token = os.environ.get(env, "").strip()
    if not token:
        raise RuntimeError(f"{env} is not set in the controller's environment")
    headers = {"Accept": "application/json", "User-Agent": "codex-omp-panels"}
    headers.update({"bearer": {"Authorization": f"Bearer {token}"}, "private-token": {"PRIVATE-TOKEN": token}}
                   .get(auth, {"Authorization": token}))
    if body:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=body.encode() if body else None, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.read(OUT_LIMIT).decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"HTTP {e.code}: {e.read(600).decode('utf-8', 'replace')}")


# What a launched browser must share with the user's desktop session: where it draws,
# which desktop it is on, and where its profile lives (XDG_CONFIG_HOME picks Chrome's
# user-data-dir: a different one starts a second, empty profile).
_SESSION_KEYS = re.compile(r"^(DISPLAY|WAYLAND_DISPLAY|XDG_[A-Z_]+|DESKTOP_SESSION|HYPRLAND_INSTANCE_SIGNATURE|DBUS_SESSION_BUS_ADDRESS"
                           r"|GDK_BACKEND|QT_QPA_PLATFORM|OZONE_PLATFORM|ELECTRON_OZONE_PLATFORM_HINT|MOZ_ENABLE_WAYLAND)$")


def desktop_env():
    """The environment of the user's graphical session, for launching their browser.
    The controller can run somewhere else (a service, another display, a sandboxed
    XDG home), so the session's own variables come from the systemd user manager,
    which the desktop session exports them to. Only display/desktop/XDG keys are
    taken from it. CDX_WAYLAND_DISPLAY / CDX_DISPLAY still override."""
    env = dict(os.environ)
    try:
        out = subprocess.run(["systemctl", "--user", "show-environment"], capture_output=True, text=True, timeout=3).stdout
    except (OSError, subprocess.SubprocessError):
        out = ""
    session = dict(l.split("=", 1) for l in out.splitlines() if "=" in l)
    for k in [k for k in env if k.startswith("XDG_") and k.endswith("_HOME")]:
        env.pop(k)  # a sandbox's homes must not leak in; the session's are added back below
    env.update({k: v for k, v in session.items() if _SESSION_KEYS.match(k)})
    run = env.get("XDG_RUNTIME_DIR") or f"/run/user/{os.getuid()}"
    way = os.environ.get("CDX_WAYLAND_DISPLAY") or env.get("WAYLAND_DISPLAY")
    if not way or not os.path.exists(os.path.join(run, way)):
        socks = sorted(os.path.basename(p) for p in glob.glob(os.path.join(run, "wayland-*")) if not p.endswith(".lock"))
        way = socks[0] if socks else None
    if way:
        env["WAYLAND_DISPLAY"] = way
    x = os.environ.get("CDX_DISPLAY") or env.get("DISPLAY")
    if x and not os.path.exists("/tmp/.X11-unix/X" + x.lstrip(":").split(".")[0]):
        x = None  # a display that is not served here (e.g. a VNC one)
    if not x:
        xs = sorted(glob.glob("/tmp/.X11-unix/X[0-9]*"), key=lambda p: int(re.sub(r"\D", "", p.rsplit("X", 1)[1]) or 0))
        x = ":" + xs[0].rsplit("X", 1)[1] if xs else None
    if x:
        env["DISPLAY"] = x
    else:
        env.pop("DISPLAY", None)
    return env


def open_url_external(a):
    url = a.get("url", "")
    if not re.match(r"https?://", url):
        raise ValueError("only http(s) links open")
    # A browser that cannot reach a display still exits 0 through xdg-open: read what it says.
    with open(os.path.join(os.environ.get("TMPDIR", "/tmp"), "cdx-open.log"), "w+b") as err:
        p = subprocess.Popen(["xdg-open", url], env=desktop_env(), stdout=subprocess.DEVNULL, stderr=err, start_new_session=True)
        try:
            p.wait(timeout=1.5)
        except subprocess.TimeoutExpired:
            return None  # still running: the browser is up
        err.seek(0)
        said = err.read().decode("utf-8", "replace")
    if p.returncode or re.search(r"Missing X server|failed to initialize|cannot open display|no method available", said, re.I):
        line = next((l for l in said.splitlines() if l.strip()), "") or f"xdg-open exited {p.returncode}"
        raise RuntimeError("The system browser did not open: " + re.sub(r"^\[[^\]]*\]\s*", "", line)[:200])
    return None


def omp_work_state(_a):
    """Connections and views saved by omp-desktop (names of env vars only, no
    secrets), so Work opens with the same views. None when not installed."""
    import sqlite3
    f = os.environ.get("OMP_DESKTOP_STORE") or os.path.expanduser(
        "~/.local/share/dev.ohMyPi.desktop/localstorage/tauri_localhost_0.localstorage")
    if not os.path.isfile(f):
        return None
    c = sqlite3.connect(f"file:{f}?mode=ro", uri=True)
    out = {}
    for k, v in c.execute("select key, value from ItemTable where key like 'omp.work.%'"):
        out[k] = v.decode("utf-16le") if isinstance(v, bytes) else v
    return out or None


# ── Current Codex project ───────────────────────────────────────────────────
def project(_a):
    try:
        st = json.load(open(STATE))
    except (OSError, ValueError):
        return None
    projects = st.get("local-projects") or {}
    keys = [k for k in st if k.startswith("electron-owner-value:selected-project:")]
    keys.sort(key=lambda k: k.endswith(":signed-out"))
    for k in keys:
        pid = (st[k] or {}).get("projectId")
        roots = [r for r in (projects.get(pid) or {}).get("rootPaths", []) if os.path.isdir(r)]
        if roots:
            for r in roots:
                if os.path.isdir(os.path.join(r, "docs", "insights")) or os.path.isdir(os.path.join(r, ".omp", "insights")):
                    return r
            return roots[0]
    return None


# Commands a feature brings: refused when its plugin is not installed.
NEEDS = {"insights_read": "insights", "insights_stale": "insights", "insights_for_repo": "insights", "insights_file": "insights",
         "work_cli": "work", "work_http": "work", "omp_work_state": "work", "fast_get": "fast", "fast_set": "fast"}

# ── Fast: a per-client switch a local proxy reads (router-mux adds service_tier=priority) ──
FAST_STATE = os.path.expanduser(os.environ.get("CDX_FAST_STATE", "~/.local/state/router-mux/fast.json"))
FAST_KEY = os.environ.get("CDX_FAST_ORIGINATOR", "codex_desktop")   # the `originator` header Codex desktop sends


def _fast_state():
    try:
        d = _read_json(FAST_STATE)
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def fast_get(_a):
    return {"on": bool(_fast_state().get(FAST_KEY, False))}


def fast_set(a):
    d = _fast_state()
    d[FAST_KEY] = bool(a.get("on"))
    os.makedirs(os.path.dirname(FAST_STATE), exist_ok=True)
    tmp = FAST_STATE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(d, f)
    os.replace(tmp, FAST_STATE)
    return fast_get(a)


HANDLERS = {
    "ping": lambda a: {"t": time.time(), "pid": os.getpid(), "features": sorted(FEATURES)},
    "project": project,
    "omp_work_state": omp_work_state,
    "insights_read": insights_read,
    "insights_delete": insights_delete,
    "insights_stale": insights_stale,
    "insights_for_repo": insights_for_repo,
    "insights_file": insights_file,
    "work_cli": work_cli,
    "work_http": work_http,
    "open_url_external": open_url_external,
    "fast_get": fast_get,
    "fast_set": fast_set,
}


# ── Language: follows Codex's own setting ───────────────────────────────────
def codex_locale(_a=None):
    """Codex keeps its language in config.toml ([desktop] localeOverride, e.g. "vi-VN").
    No override means "follow the system", which is the OS locale (LANG)."""
    try:
        with open(CONFIG, "rb") as f:
            want = str(tomllib.load(f).get("desktop", {}).get("localeOverride") or "").strip()
    except (OSError, tomllib.TOMLDecodeError):
        want = ""
    if want.lower() in ("", "auto", "system"):
        want = (os.environ.get("LC_ALL") or os.environ.get("LC_MESSAGES") or os.environ.get("LANG") or "en").split(".")[0]
    return want.replace("_", "-") or "en"


async def push_locale(c):
    await c.run_js(f"window.OMP_I18N ? window.OMP_I18N.set({json.dumps(codex_locale())}) : null")


async def watch_locale(c):
    """Codex rewrites config.toml when its language changes: re-read on every change."""
    seen = None
    while True:
        try:
            m = os.stat(CONFIG).st_mtime_ns
        except OSError:
            m = None
        if m != seen:
            if seen is not None:
                try:
                    await push_locale(c)
                    print(f"[locale] {codex_locale()}", flush=True)
                except Exception as e:
                    print(f"[locale] push failed: {e}", flush=True)
            seen = m
        await asyncio.sleep(1)


# ── CDP plumbing ────────────────────────────────────────────────────────────
class Cdp:
    def __init__(self, ws):
        self.ws, self.n, self.pending = ws, 0, {}

    async def call(self, method, **params):
        self.n += 1
        fut = asyncio.get_running_loop().create_future()
        self.pending[self.n] = fut
        await self.ws.send(json.dumps({"id": self.n, "method": method, "params": params}))
        return await fut

    async def run_js(self, expr):
        # Runs JavaScript in the Codex renderer via CDP Runtime.evaluate. Input is
        # only this repo's own built bundles and fixed snippets, never page or
        # network data (replies are embedded through json.dumps).
        r = await self.call("Runtime.evaluate", expression=expr, returnByValue=True, awaitPromise=True)
        if "exceptionDetails" in r:
            raise RuntimeError(r["exceptionDetails"].get("exception", {}).get("description", "script failed")[:500])
        return r.get("result", {}).get("value")


def _layers():
    """(id, js path, css path or None): the shared core first, then each installed feature."""
    out = [("core", os.path.join(DIST, "core.js"), os.path.join(DIST, "core.css"))]
    for f, root in sorted(FEATURES.items()):
        if f == "fast":                          # no bundle: its script rides with host.js
            continue
        css = os.path.join(root, "dist", f"{f}.css")
        out.append((f, os.path.join(root, "dist", f"{f}.js"), css if os.path.isfile(css) else None))
    return out


async def load_assets(c):
    # Reloads after a rebuild or an update: the bundles' mtimes are the version.
    layers = _layers()
    version = "|".join(str(os.path.getmtime(js)) for _, js, _ in layers)
    if await c.run_js(f"window.__cdxPanelsVersion==={json.dumps(version)}"):
        return None
    for name, js, css in layers:
        if css:
            text = json.dumps(open(css, encoding="utf-8").read())
            sid = json.dumps(f"cdx-{name}-css")
            await c.run_js(f"(()=>{{let s=document.getElementById({sid});if(!s){{s=document.createElement('style');s.id={sid};document.head.appendChild(s)}}s.textContent={text};return 1}})()")
        await c.run_js(open(js, encoding="utf-8").read())
    await c.run_js(f"window.__cdxPanelsVersion={json.dumps(version)}")
    await push_locale(c)
    return None


async def load_mermaid(c):
    if "insights" in FEATURES and not await c.run_js("!!window.mermaid"):
        await c.run_js(open(os.path.join(FEATURES["insights"], "dist", "mermaid.js"), encoding="utf-8").read())
    return None


async def handle(c, req):
    cmd, args = req["cmd"], req.get("args") or {}
    t0 = time.time()
    try:
        if cmd == "load_assets":
            out = await load_assets(c)
        elif cmd == "load_mermaid":
            out = await load_mermaid(c)
        elif NEEDS.get(cmd, "") and NEEDS[cmd] not in FEATURES:
            raise PermissionError(f"The {NEEDS[cmd]} plugin is not installed")
        else:
            out = await asyncio.get_running_loop().run_in_executor(None, HANDLERS[cmd], args)
        ok = True
    except Exception as e:  # reported to the page, which shows it in a banner
        out, ok = str(e) or e.__class__.__name__, False
    brief = " ".join(args.get("args", [])[:3]) if cmd == "work_cli" else ""
    print(f"[{cmd}] {'ok' if ok else 'ERR ' + str(out)[:120]} {time.time() - t0:.1f}s {brief[:100]}", flush=True)
    try:
        await c.run_js(f"window.__cdxReply({req['id']},{json.dumps(ok)},{json.dumps(out)})")
    except Exception as e:
        print(f"[{cmd}] reply failed: {e}", flush=True)


async def _reader(c):
    async for raw in c.ws:
        m = json.loads(raw)
        if "id" in m and m["id"] in c.pending:
            err = m.get("error")
            c.pending.pop(m["id"]).set_result(
                {"exceptionDetails": {"exception": {"description": err.get("message", "")}}} if err else m.get("result", {}))
        elif m.get("method") == "Runtime.bindingCalled" and m["params"]["name"] == "__cdxBind":
            asyncio.ensure_future(handle(c, json.loads(m["params"]["payload"])))


async def run():
    tabs = [t for t in json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json/list"))
            if t["type"] == "page" and t["url"].startswith("app://")]
    ws = await websockets.connect(tabs[0]["webSocketDebuggerUrl"], max_size=2**27)
    c = Cdp(ws)
    reader = asyncio.ensure_future(_reader(c))
    # The rail shows a button per installed feature.
    host = f"window.__cdxKinds={json.dumps(sorted(FEATURES))};\n" + open(os.path.join(HERE, "host.js"), encoding="utf-8").read()
    if "fast" in FEATURES:                       # the composer's Fast button, on every page load
        host += "\n" + open(os.path.join(FEATURES["fast"], "dist", "fast.js"), encoding="utf-8").read()
    await c.call("Runtime.enable")
    await c.call("Page.enable")
    await c.call("Runtime.addBinding", name="__cdxBind")
    await c.call("Page.addScriptToEvaluateOnNewDocument", source=host)
    await c.run_js(host)
    print("injected", sorted(FEATURES), flush=True)
    asyncio.ensure_future(watch_locale(c))
    await reader


if __name__ == "__main__":
    asyncio.run(run())
