#!/usr/bin/env python3
"""Keeps the panels in Codex desktop: finds the enabled codex-work / codex-insights plugins in Codex's
plugin cache, waits for Codex's DevTools port and runs the newest controller among them. Started by
the codex-panels user service (install.sh); safe to run by hand too.

Enable/disable a plugin in Codex (or `codex plugin add/remove`) and the next Codex start follows it.
"""
import glob, json, os, subprocess, sys, time, tomllib, urllib.request

CODEX_HOME = os.path.expanduser(os.environ.get("CODEX_HOME", "~/.codex"))
PORT = int(os.environ.get("CODEX_CDP_PORT", "9230"))
NAMES = ("codex-work", "codex-insights")


def _version(root):
    try:
        v = json.load(open(os.path.join(root, ".codex-plugin", "plugin.json"))).get("version", "0")
    except (OSError, ValueError):
        v = "0"
    return tuple(int(x) if x.isdigit() else 0 for x in str(v).split("."))


def _runtime(root):
    try:
        return tuple(int(x) for x in open(os.path.join(root, "runtime", "VERSION")).read().strip().split("."))
    except (OSError, ValueError):
        return (0,)


def plugins():
    """Folders of the enabled plugins. CDX_PLUGIN_DIRS (a path list) overrides, for a checkout."""
    if os.environ.get("CDX_PLUGIN_DIRS"):
        return [p for p in os.environ["CDX_PLUGIN_DIRS"].split(os.pathsep) if os.path.isdir(p)]
    try:
        with open(os.path.join(CODEX_HOME, "config.toml"), "rb") as f:
            cfg = tomllib.load(f).get("plugins", {})
    except (OSError, tomllib.TOMLDecodeError):
        return []
    out = []
    for key, val in cfg.items():
        name, _, market = key.partition("@")
        if name not in NAMES or not market or not (val or {}).get("enabled", True):
            continue
        dirs = [d for d in glob.glob(os.path.join(CODEX_HOME, "plugins", "cache", market, name, "*"))
                if os.path.isfile(os.path.join(d, "runtime", "controller.py"))]
        if dirs:
            out.append(max(dirs, key=lambda d: (_version(d), os.path.getmtime(d))))
    return out


def codex_up():
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json/list", timeout=2) as r:
            return any(t.get("type") == "page" and str(t.get("url", "")).startswith("app://") for t in json.load(r))
    except (OSError, ValueError):
        return False


def main():
    said = None
    while True:
        found = plugins()
        if not found or not codex_up():
            state = "no plugin enabled" if not found else f"waiting for Codex on port {PORT}"
            if state != said:
                print(f"[launcher] {state}", flush=True)
                said = state
            time.sleep(3)
            continue
        runtime = max(found, key=_runtime)   # one controller serves every plugin: the newest runtime wins
        print(f"[launcher] {', '.join(os.path.basename(os.path.dirname(p)) for p in found)} via {runtime}", flush=True)
        said = None
        env = dict(os.environ, CDX_PLUGINS=os.pathsep.join(found), CODEX_CDP_PORT=str(PORT))
        subprocess.run([sys.executable, os.path.join(runtime, "runtime", "controller.py")], env=env)
        time.sleep(2)   # Codex closed or reloaded: wait for it to come back


if __name__ == "__main__":
    main()
