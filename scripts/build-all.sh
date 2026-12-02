#!/usr/bin/env bash
# 同一源码、同一前端产物，分别构建 x86 / ARM64 的 FPK。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# An online-update build must contain the trusted public keys. Never silently
# produce packages that cannot check updates; private keys are never used here.
SEEKBOX_RELEASE_PUBLIC_KEYS_FILE="${SEEKBOX_RELEASE_PUBLIC_KEYS_FILE:-$ROOT/scripts/release/public-keys.json}"
if [ ! -r "$SEEKBOX_RELEASE_PUBLIC_KEYS_FILE" ]; then
  echo '缺少在线更新公钥配置，请设置 SEEKBOX_RELEASE_PUBLIC_KEYS_FILE 指向可信公钥 JSON。' >&2
  exit 1
fi
export SEEKBOX_RELEASE_PUBLIC_KEYS_FILE

npm --prefix "$ROOT/frontend" run build
rsync -a --delete "$ROOT/frontend/dist/" "$ROOT/app/web/"

# Light packages use the remote scan center and do not need Chromium. The
# JavaScript library is still required for login helpers on both architectures.
if [ ! -f "$ROOT/app/auth/node_modules/playwright-core/package.json" ] || [ "${SEEKBOX_INCLUDE_LOCAL_BROWSER:-0}" = 1 ]; then
  QR_PLATFORM=x86 QR_CHROMIUM_DIR="$ROOT/build/chromium-x86" "$ROOT/scripts/prepare-qr-runtime.sh"
fi
GOARCH=amd64 SEEKBOX_OUT="$ROOT/app/bin/seekbox" "$ROOT/scripts/build-seekbox.sh"
PLATFORM=x86 QR_CHROMIUM_DIR="$ROOT/build/chromium-x86" SEEKBOX_BIN="$ROOT/app/bin/seekbox" "$ROOT/pack.sh"

if [ "${SEEKBOX_INCLUDE_LOCAL_BROWSER:-0}" = 1 ]; then
  QR_PLATFORM=arm QR_CHROMIUM_DIR="$ROOT/build/chromium-arm" "$ROOT/scripts/prepare-qr-runtime.sh"
fi
GOARCH=arm64 SEEKBOX_OUT="$ROOT/build/seekbox-linux-arm64" "$ROOT/scripts/build-seekbox.sh"
PLATFORM=arm QR_CHROMIUM_DIR="$ROOT/build/chromium-arm" SEEKBOX_BIN="$ROOT/build/seekbox-linux-arm64" "$ROOT/pack.sh"

VERSION="$(awk -F= '/^version[[:space:]]*=/{gsub(/[[:space:]]/, "", $2); print $2}' "$ROOT/manifest")"
cd "$ROOT"
sha256sum "fn-seekbox-$VERSION-x86.fpk" "fn-seekbox-$VERSION-arm.fpk" > "build/fn-seekbox-$VERSION-SHA256SUMS.txt"
cat "build/fn-seekbox-$VERSION-SHA256SUMS.txt"
