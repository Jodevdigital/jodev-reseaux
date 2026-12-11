# Refonte « studio » de jodevdigital.com (FR + EN)

Site statique HTML/CSS/JS + formulaire PHP existant (`send-contact.php`, inchangé), même stack que le site en ligne.

## Lancer en local
```
python3 refonte-studio/build.py        # génère out/prod (41 pages) et out/apercu (aperçu noindex)
cd refonte-studio/out/apercu && python3 -m http.server 8000
```
Les images des anciens projets sont servies depuis `/assets/site/img/` (déjà sur le serveur).

## Fichiers
- `content.py` : tous les textes de l'accueil, Projets, Tarifs, Contact (FR + EN). Les points à confirmer sont marqués « À COMPLÉTER » et sortent en commentaires HTML dans `realisations.html`.
- `build.py` : générateur. Les autres pages reprennent le contenu du site en ligne (`refonte/prod`) dans le nouveau design.
- `assets/studio/` : `studio.css`, `studio.js`, police Archivo (auto-hébergée, CSP « self » respectée), captures des projets.
- L'adresse email n'est écrite qu'une fois : elle est relue dans `refonte/prod/contact.html`.

## Contact
Le formulaire envoie vers `https://jodevdigital.com/send-contact.php` (champs anti-robot `form_ts` + `human` ajoutés par `studio.js`). Rien à configurer.

## Aperçu privé
Workflow `.github/workflows/apercu-studio.yml` : copie `out/apercu` dans `public/apercu-refonte-2/` (noindex + robots.txt). Le site en ligne n'est pas touché.

## Mise en ligne (uniquement après accord de JoDev)
Sauvegarder `public/` sur le serveur, puis copier `out/prod/*` dans `public/` (mêmes noms de pages, aucune URL ne change), puis supprimer `public/apercu-refonte-2/`.
Changer `V` dans `build.py` à chaque modification du CSS/JS (cache d'un mois).
