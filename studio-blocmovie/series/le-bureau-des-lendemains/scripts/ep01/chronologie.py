"""Découpage, cadence des poses et repères communs à l'image et au son."""

FPS = 24
DUREE_PLAN = 3
SONNERIES = (42.12, 48.12)
DUREE_SONNERIE = 1.10
LACHER = 42.39
ATTERRISSAGE = 43.00
DECROCHE = 54.10

# Nom, poses par seconde, position de la caméra, cible, champ vertical.
PLANS = (
    ("01_sortie",       8, (1.2, -3.2, 2.45), (.01, .20, 1.30), 1.72),
    ("02_retourne",     8, (-.1, -3.9, 2.48), (-1.51, -.91, 1.18), 1.86),
    ("03_cadran",       0, (.2, -3.4, 2.78), (.0, .54, 1.62), 1.49),
    ("04_approche",     8, (.28, -5.8, 2.76), (-.70, -.42, .94), 3.73),
    ("05_pas",          8, (.9, -3.2, 1.65), (-.38, -.93, .44), 1.78),
    ("06_saisit",       8, (1.40, -2.95, 3.35), (.04, -.42, 1.19), 2.08),
    ("07_souleve",      8, (1.7, -3.80, 2.96), (.02, -.68, 1.19), 2.66),
    ("08_lit",          8, (2.8, -2.5, 2.42), (.01, -.73, 1.38), 1.37),
    ("09_cachet",       0, (.87, -1.42, 4.1), (.33, -.79, 1.25), 1.22),
    ("10_surprise",     8, (2.55, -2.10, 2.11), (-.08, -.81, 1.51), 1.05),
    ("11_heure",        0, (.96, -1.75, 4.1), (.32, -.78, 1.22), 1.14),
    ("12_douze_heures", 8, (2.8, -2.26, 2.30), (-.04, -.84, 1.47), 1.02),
    ("13_paraphe",      0, (.95, -1.62, 4.1), (.33, -.84, 1.21), 1.15),
    ("14_reconnait",    8, (2.48, -2.36, 2.28), (-.02, -.85, 1.48), 1.18),
    ("15_lache",       12, (2.05, -5.0, 3.22), (.27, -.68, .99), 3.33),
    ("16_au_sol",       0, (1.31, -3.2, 2.40), (.13, -1.34, .18), 1.53),
    ("17_vibre",       12, (1.6, -2.5, 3.02), (.72, .11, 1.27), .99),
    ("18_peur",         8, (2.7, -2.15, 2.31), (-.16, -.85, 1.50), .99),
    ("19_appel",        0, (1.5, -2.55, 2.63), (.72, .10, 1.29), 1.00),
    ("20_ecoute",       0, (2.6, -2.1, 2.34), (-.17, -.85, 1.46), 1.02),
    ("21_barrage",      0, (1.1, -5.3, 3.10), (.21, -.47, 1.01), 3.30),
)
DUREE = DUREE_PLAN * len(PLANS)


# Après la dernière pose utile, le montage tient la pose et poursuit son rapprochement.
DERNIERES_POSES = {
    "01_sortie": 1.70,
    "05_pas": 1.75,
    "06_saisit": 2.25,
    "07_souleve": 2.65,
    "15_lache": 1.84,
    "17_vibre": 1.28,
    "18_peur": 1.28,
}


def nombre_de_poses(nom, cadence):
    if not cadence:
        return 1
    return min(DUREE_PLAN*cadence, 1 + round(cadence*DERNIERES_POSES.get(nom, DUREE_PLAN)))
