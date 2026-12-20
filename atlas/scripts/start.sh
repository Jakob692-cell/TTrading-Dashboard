#!/usr/bin/env bash
# ATLAS — Global Intelligence System · start for macOS and Linux.
# Uses a suitable Node.js (>= 22.13) if one is installed; otherwise downloads the official portable
# runtime once into ./runtime/node (no installation, no admin rights) and starts the local server.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

ok_node() { "$1" -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)" >/dev/null 2>&1; }

NODE_BIN=""
if [ -x "$ROOT/runtime/node/bin/node" ] && ok_node "$ROOT/runtime/node/bin/node"; then
  NODE_BIN="$ROOT/runtime/node/bin/node"
elif [ -z "${ATLAS_FORCE_RUNTIME:-}" ] && command -v node >/dev/null 2>&1 && ok_node "$(command -v node)"; then
  NODE_BIN="$(command -v node)"
fi

if [ -z "$NODE_BIN" ]; then
  case "$(uname -s)" in Darwin) os=darwin ;; Linux) os=linux ;; *) echo "Nicht unterstütztes System: $(uname -s)"; exit 1 ;; esac
  case "$(uname -m)" in x86_64|amd64) arch=x64 ;; arm64|aarch64) arch=arm64 ;; *) echo "Nicht unterstützte Architektur: $(uname -m)"; exit 1 ;; esac
  base="https://nodejs.org/dist/latest-v22.x"
  echo
  echo "  ATLAS benötigt Node.js 22 oder neuer. Die offizielle portable Laufzeit wird jetzt einmalig"
  echo "  von nodejs.org in den Ordner runtime/ geladen (ca. 30–50 MB, keine Installation)."
  echo
  mkdir -p "$ROOT/runtime"
  sums="$(curl -fsSL "$base/SHASUMS256.txt")"
  line="$(printf '%s\n' "$sums" | grep -E "node-v[0-9.]+-${os}-${arch}\.tar\.gz\$" | head -n 1)"
  [ -n "$line" ] || { echo "Keine passende Node.js-Datei für ${os}-${arch} gefunden."; exit 1; }
  sha="${line%% *}"; file="${line##* }"
  echo "  Lade $file ..."
  curl -fSL --progress-bar "$base/$file" -o "$ROOT/runtime/$file"
  if command -v sha256sum >/dev/null 2>&1; then got="$(sha256sum "$ROOT/runtime/$file" | cut -d' ' -f1)"; else got="$(shasum -a 256 "$ROOT/runtime/$file" | cut -d' ' -f1)"; fi
  if [ "$got" != "$sha" ]; then rm -f "$ROOT/runtime/$file"; echo "Prüfsumme stimmt nicht überein – Download verworfen."; exit 1; fi
  echo "  Entpacke ..."
  rm -rf "$ROOT/runtime/node"
  tar -xzf "$ROOT/runtime/$file" -C "$ROOT/runtime"
  mv "$ROOT/runtime/${file%.tar.gz}" "$ROOT/runtime/node"
  rm -f "$ROOT/runtime/$file"
  NODE_BIN="$ROOT/runtime/node/bin/node"
  echo "  Node.js-Laufzeit bereit: $NODE_BIN"
fi

exec "$NODE_BIN" "$ROOT/server/index.mjs" --open "$@"
