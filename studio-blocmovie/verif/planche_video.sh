#!/bin/bash
# Planche de contrôle d'une vidéo finie : 1 image toutes les 0,5 s avec le temps écrit dessus,
# rangées par 6, pour relire TOUTE la vidéo image par image avant de la montrer à JoDev.
# Usage : bash planche_video.sh episode.mp4 [dossier_sortie]
V="$1"; OUT="${2:-$(dirname "$V")/planches}"; mkdir -p "$OUT"
ffmpeg -loglevel error -y -i "$V" -vf "fps=2,scale=270:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=6x3" "$OUT/planche_%02d.png"
echo "Planches dans $OUT : $(ls "$OUT"/planche_*.png | wc -l) pages de 18 images (9 s chacune)."
