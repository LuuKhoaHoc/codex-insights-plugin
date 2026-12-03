#!/usr/bin/env bash
# Sets up the runtime that draws this plugin's panel inside Codex desktop (Linux):
#   1. Codex starts with a DevTools port on 127.0.0.1 (~/.config/codex-flags.conf, read by the `chatgpt` launcher)
#   2. a user service (codex-panels) waits for Codex and injects the panels of every enabled plugin
# Run it once after `codex plugin add`; running it again is harmless. Undo with uninstall.sh.
set -euo pipefail

PORT="${CODEX_CDP_PORT:-9230}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
share="${XDG_DATA_HOME:-$HOME/.local/share}/codex-panels"
unit_dir="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"
flags="${XDG_CONFIG_HOME:-$HOME/.config}/codex-flags.conf"

# The system Python, not whatever virtualenv this shell has active: the service outlives it.
py="$(PATH=/usr/local/bin:/usr/bin:/bin command -v python3 || command -v python3 || true)"
[[ -n "$py" ]] || { echo "python3 is required" >&2; exit 1; }
"$py" -c 'import sys; sys.exit(sys.version_info < (3, 11))' || { echo "python3 >= 3.11 is required (tomllib)" >&2; exit 1; }

# 1. The launcher: one copy shared by every codex-panels plugin; it picks the newest runtime itself.
mkdir -p "$share"
install -m 0644 "$here/runtime/launcher.py" "$share/launcher.py"

# 2. Codex's DevTools port. It listens on 127.0.0.1 only, but any local process can then drive Codex.
mkdir -p "$(dirname "$flags")"
touch "$flags"
if ! grep -q -- '--remote-debugging-port=' "$flags"; then
  printf '# codex-panels (Insights / Work panels): DevTools port on 127.0.0.1\n--remote-debugging-port=%s\n' "$PORT" >> "$flags"
  echo "Added --remote-debugging-port=$PORT to $flags"
fi

# 3. The service.
mkdir -p "$unit_dir"
cat > "$unit_dir/codex-panels.service" <<EOF
[Unit]
Description=Insights and Work panels for Codex desktop (codex-panels)
After=graphical-session.target

[Service]
Environment=CODEX_CDP_PORT=$PORT
ExecStart=$py $share/launcher.py
Restart=always
RestartSec=3

[Install]
WantedBy=default.target
EOF
systemctl --user daemon-reload
systemctl --user enable --now codex-panels.service
systemctl --user restart codex-panels.service

echo "codex-panels is running. Restart Codex desktop once so it opens the DevTools port."
