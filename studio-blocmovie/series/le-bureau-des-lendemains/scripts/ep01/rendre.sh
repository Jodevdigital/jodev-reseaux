#!/usr/bin/env bash
set -eu
ici=$(cd "$(dirname "$0")" && pwd)
episode=$(cd "$ici/../.." && pwd)
travail=${1:-"$(mktemp -d)"}
sortie=${2:-"$episode/ep01/le-pli-de-06h17.mp4"}
mkdir -p "$travail/images"
python3 "$ici/shots01.py" -- tous 360 2 "$travail/images" > "$travail/rendu.log" 2>&1
python3 "$ici/ambiance.py" "$travail/ambiance.wav"
XDG_CACHE_HOME="$travail/cache" python3 "$ici/compose01.py" "$travail/images" "$travail/ambiance.wav" "$sortie"
