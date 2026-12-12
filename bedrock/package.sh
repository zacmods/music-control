#!/usr/bin/env bash
# Packs the Bedrock add-on and the Only C418 pack into files Minecraft can import (open them, or double-click):
#   Zacs_Music_Control.mcaddon             behavior pack + resource pack
#   Zacs_Music_Control_-_Only_C418.mcpack  the stand-alone resource pack
# Usage: bedrock/package.sh [output folder]   (default: bedrock/dist)
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
out="${1:-$here/dist}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"

staging="$(mktemp -d)"
trap 'rm -rf "$staging"' EXIT

cp -R "$here/behavior_pack" "$staging/Music Control BP"
cp -R "$here/resource_pack" "$staging/Music Control RP"

rm -f "$out/Zacs_Music_Control.mcaddon" "$out/Zacs_Music_Control_-_Only_C418.mcpack"
(cd "$staging" && zip -qrX "$out/Zacs_Music_Control.mcaddon" "Music Control BP" "Music Control RP")
(cd "$here/only_c418" && zip -qrX "$out/Zacs_Music_Control_-_Only_C418.mcpack" .)

ls -l "$out"
