#!/usr/bin/env bash
set -eu
episode=$(cd "$(dirname "$0")/../.." && pwd)
studio=$(cd "$episode/../.." && pwd)
sortie=${1:-"$episode/verif/resultats"}
mkdir -p "$sortie"
sortie=$(cd "$sortie" && pwd)
cp "$episode/verif/regles_ep01.json" "$sortie/regles_ep01.json"
if [ -f "$sortie/continuite_ep01.json" ]; then
    rm "$sortie/continuite_ep01.json"
fi
if [ "$#" -gt 0 ]; then
    shift
fi
echec=0
for plan in $(python3 -c 'import json,sys; print(*json.load(open(sys.argv[1])))' "$sortie/regles_ep01.json"); do
    if ! python3 "$studio/verif/verif_scene.py" "$episode/scripts/ep01/shots01.py" "$plan" \
        --regles "$sortie/regles_ep01.json" --sortie "$sortie" "$@" > "$sortie/$plan.log" 2>&1; then
        echec=1
    fi
    if [ -f "$sortie/$plan/rapport.md" ]; then
        sed -n '4p' "$sortie/$plan/rapport.md"
    else
        tail -n 16 "$sortie/$plan.log"
    fi
done
exit "$echec"
