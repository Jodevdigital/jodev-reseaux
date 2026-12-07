#!/usr/bin/env bash
set -eu
ici=$(cd "$(dirname "$0")" && pwd)
episode=$(cd "$ici/../.." && pwd)
travail=${1:-"$(mktemp -d)"}
sortie=${2:-"$episode/ep01/le-pli-de-06h17.mp4"}
mkdir -p "$travail/images"
for plan in 01_reveil 02_mara 03_sortie 04_cachet 05_douze_heures 06_paraphe 07_sonnerie 08_barrage; do
    echo "$plan"
    if [ "$plan" = 02_mara ] || [ "$plan" = 03_sortie ]; then
        python3 "$ici/shots01.py" -- "$plan" 540 8 anim 12 4 "$travail/images" > "$travail/$plan.log" 2>&1
    else
        python3 "$ici/shots01.py" -- "$plan" 1080 16 "$travail/images" > "$travail/$plan.log" 2>&1
    fi
done
python3 "$ici/ambiance.py" "$travail/ambiance.wav"
python3 "$ici/compose01.py" "$travail/images" "$travail/ambiance.wav" "$sortie"
