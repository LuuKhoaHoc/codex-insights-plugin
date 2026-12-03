#!/usr/bin/env bash
# Removes what install.sh set up. Pass --keep-port to leave Codex's DevTools flag in place
# (another codex-panels plugin still needs it). The plugin itself goes with `codex plugin remove`.
set -euo pipefail

share="${XDG_DATA_HOME:-$HOME/.local/share}/codex-panels"
unit="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user/codex-panels.service"
flags="${XDG_CONFIG_HOME:-$HOME/.config}/codex-flags.conf"

systemctl --user disable --now codex-panels.service 2>/dev/null || true
rm -f "$unit" "$share/launcher.py"
rmdir "$share" 2>/dev/null || true
systemctl --user daemon-reload

if [[ "${1:-}" != "--keep-port" && -f "$flags" ]]; then
  sed -i -e '/^# codex-panels (Insights \/ Work panels)/d' -e '/^--remote-debugging-port=/d' "$flags"
  echo "Removed the DevTools port from $flags"
fi
echo "codex-panels removed. Restart Codex desktop to close the port."
