# Le pli de 06 h 17 · Épisode 1

Mara reçoit un pli du lendemain dans une gare endormie. Son propre paraphe se dessine sur le papier. Quand le téléphone sonne, sa voix lui demande si elle a fermé le barrage.

- [Bible de la série](../script.md)
- [Découpage des huit plans](decoupage.md)
- [Répliques minutées pour l'enregistrement](voix.md)
- [Titre, description et hashtags](publication.md)
- [Règles et rapports de vérification](../verif/)

Le montage de travail est en 1080 × 1920, à 24 images par seconde, pour une durée de 63 secondes. Les sous-titres sont incrustés. Le mixage provisoire contient les bruitages et l'ambiance de la gare. Les [consignes de prise de voix et d'intégration](voix.md) accompagnent le montage. L'équipe Claude assurera l'enregistrement et le mixage final.

## Relancer depuis le dossier studio-blocmovie

Activer un environnement Python compatible avec `bpy`, puis exécuter les commandes ci-dessous. Le rendu de référence utilise Python 3.13 et Blender 5.3. FFmpeg crée le MP4 et les planches. La police DejaVu Sans est utilisée pour les sous-titres.

```bash
./installer.sh
bash series/le-bureau-des-lendemains/scripts/ep01/verifier.sh
bash series/le-bureau-des-lendemains/scripts/ep01/rendre.sh
bash verif/planche_video.sh series/le-bureau-des-lendemains/ep01/le-pli-de-06h17.mp4
```
