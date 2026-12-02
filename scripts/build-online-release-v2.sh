#!/usr/bin/env bash
# Build and sign an update for installations migrated to the new trust key.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if [ "$#" -lt 1 ] || [ "$#" -gt 2 ]; then
  echo "Usage: $0 VERSION [RELEASE_NOTES]" >&2
  exit 2
fi
export SEEKBOX_VERSION="$1"
export SEEKBOX_RELEASE_NOTES="${2:-YiMeng搜盘功能更新与问题修复。}"
export SEEKBOX_RELEASE_PRIVATE_KEY="${SEEKBOX_RELEASE_PRIVATE_KEY:-$HOME/.local/share/seekbox-release/keys/release-2026-v2.pem}"
export SEEKBOX_RELEASE_KEY_ID=seekbox-release-2026-v2
export SEEKBOX_RELEASE_CHANNEL=stable-v2
export GOTOOLCHAIN="${GOTOOLCHAIN:-go1.24.9}"
[ -r "$SEEKBOX_RELEASE_PRIVATE_KEY" ] || { echo 'Signing key is unavailable; do not generate a replacement for existing users.' >&2; exit 1; }
exec bash "$ROOT/scripts/build-online-release.sh"
