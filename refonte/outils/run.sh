#!/bin/sh
# Reconstruit tout le site : aperçu (apercu-refonte/) puis version en ligne (prod/)
set -e
cd "$(dirname "$0")"
cp index-fr-source.html ../apercu-refonte/index.html   # accueil FR source, jamais retouché par pro.py
python3 en_pages.py > /tmp/en_pages.log
python3 build_rest.py > /dev/null
python3 pro.py
python3 build_prod.py | tail -1
python3 offres.py ../prod   # toutes les offres + pied de page à colonnes (06/12), après build_prod
