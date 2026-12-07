# Voix · Le pli de 06 h 17

L'équipe Claude enregistre les voix et fait le mixage. Confier la narration, les répliques en gare et la voix du téléphone à la même interprète. Mara parle près du micro, sans dramatiser. Pour le téléphone, jouer un léger essoufflement et garder le filtrage pour le mixage. Lire « 18 h 17 » comme « dix-huit heures dix-sept » et « V » comme « vé ».

Les temps sont exprimés en secondes et centièmes depuis la première image du MP4 à 24 images par seconde. Le mot en gras correspond à la mise en couleur dans les sous-titres.

| Début | Fin | Voix | Intention | Réplique |
| --- | --- | --- | --- | --- |
| 00,20 | 02,85 | Mara, narration | Surprise immédiate | Le guichet a craché un **pli**. |
| 03,60 | 05,70 | Mara, sur place | Surprise, à mi-voix | Qu'est-ce que **c'est** ? |
| 06,30 | 08,70 | Mara, narration | Détache les chiffres | Il était **18 h 17**. |
| 09,20 | 11,75 | Mara, narration | Prudente | Ça faisait **neuf ans**… |
| 12,20 | 14,65 | Mara, narration | Se rappelle la fermeture | que **personne** ne s'en servait. |
| 15,28 | 17,68 | Mara, narration | Hésite avant de saisir | J'ai **pris** le pli. |
| 18,35 | 20,75 | Mara, narration | Détail concret | Le papier était **tiède**. |
| 21,35 | 23,66 | Mara, sur place | Cherche à déchiffrer | Qu'est-ce qui est **écrit** ? |
| 24,25 | 26,74 | Mara, narration | Lisible, à voix basse | Le cachet disait **demain**. |
| 27,30 | 29,75 | Mara, sur place | Surprise, lit à voix haute | **Six heures** dix-sept. |
| 33,25 | 35,68 | Mara, sur place | Compte, puis comprend | Dans **douze** heures. |
| 36,18 | 38,66 | Mara, narration | Reconnaissance immédiate | Un **V barré**. |
| 39,20 | 41,74 | Mara, sur place | L'inquiétude monte | C'est ma **signature**. |
| 45,35 | 47,72 | Mara, narration | Encore sous le choc | J'ai **lâché** le pli. |
| 48,38 | 50,85 | Mara, narration | Saisie par la deuxième sonnerie | Le téléphone **sonnait** toujours. |
| 54,30 | 56,80 | Mara, sur la ligne | Attend une réponse | **Mara** ? Cette fois… |
| 57,15 | 59,75 | Mara, sur la ligne | Retient son souffle | est-ce que tu as **fermé** |
| 60,05 | 62,45 | Mara, sur la ligne | Urgence et fatigue | le **barrage** ? |

## Intégration au montage

- Poser les prises sur trois pistes à partir de la première image. Utiliser une piste pour la narration, une pour Mara dans la gare et une pour Mara au téléphone.
- Enregistrer les prises à sec, idéalement en WAV mono à 48 kHz. Ajouter le filtrage du téléphone au mixage sur les trois dernières entrées. L'équipe Claude pourra ajuster les syllabes aux ouvertures de bouche, préparées à partir des répliques minutées.
- La première sonnerie part à 42,12 s. Mara lâche le pli à 42,39 s et le pli atteint le sol à 43,00 s. La deuxième sonnerie part à 48,12 s. Le déclic de ligne à 54,10 s précède la première réplique au téléphone à 54,30 s.
- Pour mixer séparément l'ambiance et les bruitages, régénérer la piste stéréo depuis le dossier de la série avec `python3 scripts/ep01/ambiance.py ambiance.wav`. Ce fichier commence à la première image et dure 63 secondes.
