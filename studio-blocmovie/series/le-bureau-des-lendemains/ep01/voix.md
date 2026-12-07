# Voix · Le pli de 06 h 17

Mara parle près du micro, sans dramatiser. Confier la narration, les répliques en gare et la voix du téléphone à la même interprète. Pour le téléphone, jouer un léger essoufflement et garder le filtrage pour le mixage. Lire « 18 h 17 » comme « dix-huit heures dix-sept » et la lettre « V » comme « vé ».

Les temps sont exprimés en secondes et centièmes depuis la première image du MP4, à 24 images par seconde. Les lignes qui se suivent sans pause peuvent être enregistrées d'une traite.

| Début | Fin | Voix | Intention | Réplique |
| --- | --- | --- | --- | --- |
| 00,00 | 04,00 | Mara, narration | Alarme retenue | Le guichet condamné s'est rallumé. |
| 04,25 | 06,70 | Mara, narration | Comme un détail impossible à oublier | Il était 18 h 17. |
| 07,80 | 10,20 | Mara, sur place | Incrédule | Ça fait neuf ans |
| 10,20 | 13,40 | Mara, sur place | Presque pour elle | que personne ne s'en sert. |
| 16,30 | 19,30 | Mara, narration | Suit le mouvement | Puis un pli est sorti |
| 19,30 | 22,90 | Mara, narration | Murmure | de la fente. |
| 24,70 | 28,70 | Mara, narration | Déchiffre à voix basse | Le cachet disait demain. |
| 29,00 | 32,30 | Mara, narration | Détache les chiffres | Six heures dix-sept. |
| 33,80 | 36,40 | Mara, sur place | Hésite | Mais demain… |
| 36,75 | 40,75 | Mara, sur place | Compte mentalement | c'est dans douze heures. |
| 42,75 | 45,45 | Mara, narration | Reconnaissance immédiate | Un V barré. |
| 45,75 | 50,50 | Mara, narration | L'inquiétude monte | Je signe tous mes plis comme ça. |
| 53,50 | 57,75 | Mara, narration | Saisie par la sonnerie | Le téléphone de service a sonné. |
| 61,20 | 62,90 | Mara, sur la ligne | Attend une réponse | Mara ? |
| 63,25 | 65,50 | Mara, sur la ligne | Retient son souffle | Cette fois, |
| 65,50 | 70,80 | Mara, sur la ligne | Urgence et fatigue | est-ce que tu as fermé le barrage ? |

## Intégration au montage

- Poser les prises sur trois pistes à partir de la première image. Utiliser une piste pour la narration, une pour Mara dans la gare et une pour Mara au téléphone.
- Enregistrer les prises à sec, idéalement en WAV mono à 48 kHz. Ajouter le filtrage du téléphone au mixage sur les trois dernières entrées, de 61,20 à 70,80 s.
- Garder le départ du pli à 16,30 s et la première sonnerie à 52,05 s comme repères. Laisser la première sonnerie seule jusqu'à l'entrée de la narration à 53,50 s. La première réplique téléphonique commence à 61,20 s après le déclic.
- Pour mixer séparément l'ambiance et les bruitages, régénérer la piste stéréo depuis le dossier de la série avec `python3 scripts/ep01/ambiance.py ambiance.wav`. Ce fichier commence à la première image et dure 72 secondes. Utiliser cette piste comme fond sonore du montage avec les voix.
