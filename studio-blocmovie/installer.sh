#!/bin/bash
# Prépare l'environnement (gratuit) : Blender en Python + outils, puis copie les modules aux chemins attendus.
set -e
python3 -m pip install --quiet bpy pillow numpy
command -v ffmpeg >/dev/null || (sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg) || echo "Installe ffmpeg à la main"
D=$(cd "$(dirname "$0")" && pwd)
mkdir -p /tmp/vid3 /tmp/vid/tex
cp "$D"/scripts/*.py "$D"/scripts/ep0*/*.py /tmp/vid3/
cp "$D"/scripts/tex/*.png /tmp/vid/tex/
python3 -c "import bpy; print('Blender', bpy.app.version_string, 'OK')"
