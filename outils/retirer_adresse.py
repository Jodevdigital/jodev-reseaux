#!/usr/bin/env python3
"""Retire l'adresse postale (rue) de toutes les pages HTML sauf les mentions légales.
Usage : retirer_adresse.py <dossier>  -> écrit la liste des fichiers modifiés dans modifies.txt"""
import sys, os, re, json
racine = sys.argv[1]
GARDER = {"mentions-legales.html", "en/legal-notice.html"}
RUE = "6 rue Camille Desmoulins"
modifies = []
for dp, _, fs in os.walk(racine):
    for f in fs:
        if not f.endswith(".html"):
            continue
        chemin = os.path.join(dp, f)
        rel = os.path.relpath(chemin, racine).replace(os.sep, "/")
        s = open(chemin, encoding="utf-8").read()
        if rel in GARDER or "Desmoulins" not in s:
            continue
        o = s
        # données structurées
        s = re.sub(r',\s*"streetAddress"\s*:\s*"6 rue Camille Desmoulins"', "", s)
        s = re.sub(r'"streetAddress"\s*:\s*"6 rue Camille Desmoulins"\s*,\s*', "", s)
        s = re.sub(r'"latitude"\s*:\s*50\.128332', '"latitude": 50.1256', s)
        s = re.sub(r'"longitude"\s*:\s*3\.410376', '"longitude": 3.412', s)
        # texte visible (confidentialité)
        en = rel.startswith("en/")
        s = s.replace(RUE + ", 59540 Caudry", "based in Caudry (59540)" if en else "basée à Caudry (59540)")
        if "Desmoulins" in s:
            print("RESTE DANS", rel); sys.exit(1)
        for b in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
            json.loads(b)
        if s != o:
            open(chemin, "w", encoding="utf-8").write(s)
            modifies.append(rel)
            print("modifié :", rel)
open("modifies.txt", "w").write("\n".join(modifies) + ("\n" if modifies else ""))
print(len(modifies), "fichier(s)")
