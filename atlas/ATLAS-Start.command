#!/usr/bin/env bash
# ATLAS — Global Intelligence System · macOS-Start (Doppelklick im Finder)
exec "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/scripts/start.sh" "$@"
