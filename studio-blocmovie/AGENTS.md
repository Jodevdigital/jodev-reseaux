# Studio BlocMovie : consignes pour Codex (série n° 2)

Tu travailles pour JoDev (JoDev Digital, Caudry). JoDev parle **uniquement français** : tout ce que tu écris pour lui
(messages, résumés, noms de fichiers lisibles, sous-titres) est en français.

## Ta mission
Créer une **nouvelle mini-série animée en blocs** (style « jeu de blocs », personnages cubiques), différente de
« Guide du survivant » (zombies), qui est faite en parallèle par Claude. Elle sera publiée sur la chaîne **BlocMovie**
(YouTube @blocmovie + TikTok @blocmovie), une chaîne pour des séries de tous les genres.

- Choisis un **autre genre** : mystère, aventure, comédie, science-fiction… Pas de zombies.
- Format : **vidéo verticale 9:16**, 60 à 100 secondes par épisode, voix off + gros sous-titres en français.
- Chaque épisode commence par du suspense dans la 1re seconde et se termine par une envie de voir la suite.
- Prévois 8 à 10 épisodes. Rien n'est publié tant que la série n'est pas finie (choix de JoDev).
- Budget **0 €** : uniquement des outils gratuits. Aucun abonnement, aucune API payante.
- **Interdit** : logo, nom, personnages, musique ou décor d'un vrai jeu, film ou marque. Tout est inventé et fabriqué par nous.

## Les outils (déjà dans ce dossier)
- `installer.sh` : à lancer en premier (installe Blender en Python `bpy`, copie les modules dans `/tmp/vid3` et les textures dans `/tmp/vid/tex`).
- `scripts/lib.py` : briques de base (box, mat, character(...), poses, lumières, rendu). `scripts/anim.py` : animation.
- `scripts/faces.py` : génère les textures de visage (`scripts/tex/*.png`). Crée de NOUVEAUX personnages avec de nouveaux visages et couleurs.
- `scripts/interior_set.py`, `street_set.py`, `ep02/set2.py`, `ep03/set3.py` : décors (maison, rue, grenier…). Réutilise-les ou crée les tiens.
- `scripts/ep03/` : **exemple complet** d'un épisode réussi (validé par JoDev) : `shots3.py` (un plan par `shot==`),
  `render3b.sh` (rendu), `compose3.py` (montage + sous-titres), `mix3.sh` (mixage son).
- `verif/verif_scene.py` : **contrôle automatique d'un plan** (voir plus bas). `verif/regles_ep03_v3.json` : exemple de règles.
- `verif/planche_video.sh` : planche de contrôle d'une vidéo finie (1 image toutes les 0,5 s).

Range ta série dans `series/<nom-de-la-serie>/` : `script.md`, `scripts/epNN/` (shots, set, compose), `verif/regles_epNN.json`,
et les vidéos dans `series/<nom>/epNN/` (ne mets dans git que les scripts, la 1080p si elle fait moins de 50 Mo, et les planches).

## La méthode, dans l'ordre (aucune étape sautée)
1. **Bible de la série** (`series/<nom>/script.md`) : pitch, personnages, lieux, résumé des épisodes.
2. **Script de l'épisode + découpage** : pour chaque plan, une ligne « qui / où (pièce + coordonnées) / fait quoi / touche quoi / quelle phrase on entend ».
3. **Un seul repère** pour chaque lieu : ce qui se passe au-dessus doit se voir au bon endroit en dessous, d'un plan à l'autre.
4. **Règles écrites AVANT l'animation**, à partir du texte, dans `verif/regles_epNN.json` : une règle par action du script
   (contacts mains/pieds, objet dans un contenant, position dans la pièce, objet qui doit rester invisible avant sa révélation,
   passage par une ouverture, même position d'un décor dans tous les plans).
5. **Fabrication** : décors, objets **creux** (malle, carton = parois + fond, jamais un cube plein), personnages, animation.
6. **Contrôle automatique** de CHAQUE plan, à plusieurs images pour les plans animés :
   `python3 verif/verif_scene.py series/<nom>/scripts/epNN/shotsNN.py <plan> --regles series/<nom>/verif/regles_epNN.json [--anim N FPS --images 0,12,24]`
   → **0 défaut obligatoire**.
7. **Contrôle à l'œil** sous un 2e angle (vue de face / de côté) de chaque plan : un défaut caché par la caméra se voit quand même.
8. **Rendu + montage**, puis `bash verif/planche_video.sh episode.mp4` : relis TOUTES les planches en suivant le texte phrase par phrase.
   **Ce qu'on entend doit se voir au même moment.**
9. **Auto-note** avec la grille ci-dessous : **9/10 minimum**, sinon corrige avant de livrer.

## Les règles de `verif_scene.py`
`sujets`, `visibilite` {sujet: mini}, `invisible` {objet: maxi}, `contacts` [{partie, touche, tol}], `position` [{objet, xy, tol}],
`loin_de` [{objet, de, min}], `dans` [{objet, contenant}], `par_ouverture` [{objet, ouverture:[cx,cy,demi_x,demi_y,z], marge}],
`continuite` [{objet, fichier, tol}], `en_l_air` [personnages], `traverse_permis` [[motifA, motifB]].
**Ne JAMAIS autoriser** un objet à traverser un plafond, un mur ou un sol : l'outil le refuse (« RÈGLE DANGEREUSE »).
Une permission ne sert qu'aux pièces d'un même objet (barreau dans un montant, par exemple).

## Grille de contrôle d'un plan
1. Chaque objet est posé ou fixé sur quelque chose. 2. Aucun pied en l'air (sauf saut ou chute voulus).
3. Les mains touchent ce qu'elles tiennent. 4. Le geste est le bon (on monte une échelle face à elle, etc.).
5. Rien ne traverse rien. 6. Le sujet de la phrase est vu (≥ 35 %, visage visible quand il parle).
7. Contenant crédible : creux, ouvert, contenu visible. 8. Bonne pièce, même repère que les plans voisins.
9. Même objet = même place, même état d'un plan à l'autre. 10. Ce qu'on entend se voit au même moment.

## Grille de note de l'épisode (sur 10, minimum 9)
Histoire et suspense (2) · scènes physiquement justes, 0 défaut (3) · continuité (2) · son (1) · image propre et sous-titres sans faute (1) · prêt à publier : titre, description, hashtags (1).

## Les leçons déjà apprises (JoDev les a refusées une fois, ne les refais pas)
- Échelle mal posée, qui rentre dans le plâtre au lieu de passer par la trappe → une ouverture doit être un VRAI trou dans la géométrie.
- Objet de l'histoire visible avant sa révélation (radio vue trop tôt) → règle `invisible` dans tous les plans d'avant.
- Personnage qui parle avec le visage caché par son propre bras → `visibilite` du personnage qui parle ≥ 0,4.
- Le texte dit « Noé tenait l'échelle et la lampe » mais c'est un autre personnage qui a la lampe → l'image doit montrer exactement la phrase.
- Chien et radio cachés dans des cubes pleins → contenants creux.
- Le même accident doit se voir pareil d'en haut et d'en bas (une jambe dans le plancher = un pied qui dépasse du plafond).

## Les voix
JoDev refuse les voix robotiques. Les voix sont faites avec Google AI Studio (Gemini TTS) par l'équipe Claude.
**Toi**, écris pour chaque épisode `series/<nom>/epNN/voix.md` : chaque réplique, qui la dit, le ton, et à quelle seconde elle tombe.
Tu peux monter une version provisoire avec des sous-titres seuls. Claude ajoute les voix, mixe, et vérifie l'épisode
avec les mêmes outils avant de le montrer à JoDev.

## Livraison
- Travaille sur une branche, puis ouvre une pull request « Série 2 : épisode N » avec : le résumé, la note /10,
  la liste des contrôles faits (rapports `verif`), et les planches de la vidéo.
- Ne publie RIEN sur YouTube ou TikTok. Ne touche pas aux autres dossiers du dépôt (site, maquettes).
