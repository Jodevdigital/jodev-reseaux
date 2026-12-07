"""Pose de Mara, trajets du pli et du combiné, calés sur le son."""

import math
from pathlib import Path
import re

from mathutils import Euler, Vector

from chronologie import ATTERRISSAGE, DECROCHE, DUREE_SONNERIE, LACHER, SONNERIES

ORIGINE_MARA = -1.59
ARRIVEE_MARA = -.15
Y_MARA = -.84
Z_RAIL = 1.255
PRISE = 17.04
FIN_LEVEE = 20.48
PLI_SOL = Vector((.13, -1.49, .010))


def repliques_sur_place(fiche):
    repliques = []
    for ligne in Path(fiche).read_text().splitlines():
        if re.match(r"^\| \d\d,\d\d \|", ligne):
            debut, fin, voix, _, mots = (s.strip() for s in ligne.strip("|").split("|"))
            if voix.endswith("sur place"):
                repliques.append((float(debut.replace(",", ".")), float(fin.replace(",", ".")), mots))
    return repliques


def avance(t, debut, fin):
    return min(1., max(0., (t - debut) / (fin - debut)))


def fondu(t, debut, fin):
    v = avance(t, debut, fin)
    return v*v*(3 - 2*v)


def segment(piece, depart, arrivee):
    direction = arrivee - depart
    piece.location = (depart + arrivee) / 2
    piece.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    piece.scale.z = direction.length + .027


def appui(t, cote):
    """Quatre foulées courtes. Le pied opposé reste posé pendant la levée."""
    x = ORIGINE_MARA + cote*.036
    for pas in range(8):
        if pas % 2 != (cote > 0):
            continue
        debut = 9.18 + pas*.56
        if t < debut:
            break
        v = avance(t, debut, debut+.48)
        x += ((ARRIVEE_MARA - ORIGINE_MARA)/4) * (v*v*(3 - 2*v))
        if v < 1:
            return Vector((x, Y_MARA + cote*.104, .065 + .095*math.sin(math.pi*v)**2))
    return Vector((x, Y_MARA + cote*.104, .065))


def pose_pli(t):
    if t < 18.0:
        sortie = avance(t, -.08, 1.56)
        return Vector((0, .738 - .758*sortie, Z_RAIL)), Euler((0, 0, 0))
    if t < LACHER:
        monte = fondu(t, 18.08, 18.76)
        revient = fondu(t, 18.58, FIN_LEVEE)
        baisse = fondu(t, 21.02, 22.35)
        centre = Vector((.315*revient, -.02 - .76*revient, Z_RAIL+.23*monte-.235*revient-.025*baisse))
        return centre, Euler((.46*revient + .08*baisse, 0, -.05*revient))
    v = avance(t, LACHER, ATTERRISSAGE)
    depart, angles = pose_pli(LACHER - .0001)
    centre = depart.lerp(PLI_SOL, v)
    centre.z = depart.z + (PLI_SOL.z - depart.z)*v*v
    return centre, Euler((angles.x*(1-v) + .28*math.sin(math.pi*v), .22*math.sin(math.pi*v), -.05 - .18*v))


def bouche_parlee(t, repliques):
    """Ouvertures de bouche aux temps préparatoires, avant les prises définitives."""
    for debut, fin, mots in repliques:
        if debut <= t < fin:
            pulsations = max(3, len(re.findall(r"[aeiouyàéèêîôù]+", mots.lower())))
            phase = (t-debut)/(fin-debut)*pulsations
            return .22 + .76*math.sin(math.pi*phase)**2
    return 0.


def animer(t, mara, pli, telephone, repliques):
    corps, tete, membres, regard, (cavite, haut, bas) = mara
    feuille, cachet, paraphe = pli
    combine, voyant = telephone
    feuille.location, feuille.rotation_euler = pose_pli(t)
    for marque, premiere in ((cachet, 24), (paraphe, 36)):
        for morceau in marque.children:
            morceau.hide_render = t < premiere
    ring = max((t-debut for debut in SONNERIES if 0 <= t-debut < DUREE_SONNERIE), default=-1.)
    combine.location.x = .023*math.sin(2*math.pi*4.3*ring) if ring >= 0 else 0
    combine.rotation_euler.z = .092*math.sin(2*math.pi*4.3*ring) if ring >= 0 else 0
    voyant.default_value = (7.5 if ring % .34 < .17 else .10) if ring >= 0 else (1.1 if t >= DECROCHE else .035)

    chaussures = [appui(t, cote) for cote in (-1, 1)]
    x = sum(p.x for p in chaussures) / 2
    x += .10*fondu(t, 18.4, FIN_LEVEE) * (1-.65*fondu(t,LACHER,43.4))
    marche = 9.18 <= t < 13.6
    buste = math.radians(15 + 79*fondu(t, 3.14, 4.55) - 24*fondu(t, 13.14, 14.3)
                         - 11*fondu(t, LACHER, 43.26))
    corps.location = (x, Y_MARA, .023*max(p.z-.065 for p in chaussures)/.095)
    corps.rotation_euler.z = buste
    orientation_corps = corps.rotation_euler.to_matrix()
    inverse = orientation_corps.transposed()

    def vers_local(point):
        return inverse @ (point - corps.location)

    rotation_pli = feuille.rotation_euler.to_matrix()
    levee_des_mains = fondu(t, 15.20, 16.00)
    capture = fondu(t, 16.00, PRISE)
    retrait = fondu(t, LACHER, 42.83)
    for cote, sol, (chaussure, jambe, manche, avant_bras, main) in zip((-1, 1), chaussures, membres):
        chaussure.location = vers_local(sol)
        chaussure.rotation_euler.z = math.radians(69) - buste
        segment(jambe, Vector((cote*.098, 0, .65)), vers_local(sol + Vector((0, .024, .061))))
        epaule = Vector((cote*.249, 0, 1.085))
        balancement = .085*math.sin((t-9.2)*math.pi/.56+cote*1.57) if marche else 0.
        repos = Vector((cote*.279, -.012+balancement, .734))
        correction = 1 - fondu(t, 19.65, 20.60)
        passage_du_rail = fondu(t, 18.05, 18.52) - fondu(t, 18.94, 19.65)
        coin = Vector((cote*(.272 + .013*correction), -.174,
                       .020 + .016*correction + .018*passage_du_rail))
        prise = vers_local(feuille.location + rotation_pli @ coin)
        if t >= LACHER:
            depart, orientation = pose_pli(LACHER - .0001)
            prise = vers_local(depart + orientation.to_matrix() @ coin)
        reflexe = Vector((cote*.347, -.262, 1.15))
        if t < LACHER:
            avant_plateau = vers_local(Vector((cote*.285, -.57, 1.31)))
            main.location = repos.lerp(avant_plateau, levee_des_mains).lerp(prise, capture)
        else:
            main.location = prise.lerp(reflexe, retrait).lerp(
                repos, fondu(t, 43.45, 50.8)*.70)
        main.rotation_euler = (0, 0, -buste*min(capture, 1-retrait))
        coude = (main.location + epaule)/2 + Vector((cote*.055, .061, -.047))
        main_monde = corps.location + orientation_corps @ main.location
        coude_monde = corps.location + orientation_corps @ coude
        degagement = fondu(main_monde.y, -.66, -.53) if 15.2 <= t < 21 else 0.
        coude_degage = Vector((coude_monde.x, min(coude_monde.y, -.54),
                               max(coude_monde.z, 1.294)))
        coude = vers_local(coude_monde.lerp(coude_degage, degagement))
        segment(manche, epaule, coude)
        retrait_poignet = .049*levee_des_mains*correction + .029*passage_du_rail
        longueur_poignet = max(.01, (main.location - coude).length - retrait_poignet)
        poignet = coude + (main.location - coude).normalized()*longueur_poignet
        segment(avant_bras, coude, poignet)

    surprise = fondu(t, 3.1, 4.4)*.50 - fondu(t, 7, 9)*.40
    surprise += .80*fondu(t, 26.9, 28.1) - .55*fondu(t, 30, 34)
    peur = fondu(t, 39.16, 41.8)*.30 + .69*fondu(t, 42.12, 42.64)
    lecture = fondu(t, 19.7, 22.1) - .68*fondu(t, 26.8, 28.1) - .32*fondu(t, 41.8, 42.4)
    sursaut_tardif = fondu(t, 51.08, 51.73) - .56*fondu(t, 54, 57)
    tete.rotation_euler = (math.radians(1 + 18*lecture - 13*peur - 11*sursaut_tardif),
                           math.radians(3*math.sin(t*1.1) - 5*peur),
                           math.radians(-18*fondu(t, 3.1, 4.4) + 32*fondu(t, 13.5, 20)
                                        - 28*fondu(t, 26.9, 28.2) + 13*fondu(t, 32, 34)
                                        - 14*fondu(t, 42.1, 43.1)))
    tete.location.z = 1.222 + .031*sursaut_tardif + .028*surprise + .036*peur - .022*lecture
    for cote, oeil, pupille, sourcil, cil, pointe in regard:
        ouverture = 1 + .26*surprise + .32*peur
        oeil.scale.z = ouverture
        pupille.location.z = .196 - .009*lecture
        pupille.location.x = cote*.075 + .011*peur
        pupille.scale.z = 1 - .20*peur
        sourcil.location.z = .249 + .025*surprise + .021*peur
        sourcil.rotation_euler.y = cote*(-.11*surprise + .42*peur)
        cil.location.z = .195 + .024*ouverture
        pointe.location.z = cil.location.z + .006
    parole = bouche_parlee(t, repliques)
    ouverture = .010 + .052*parole + .024*surprise + .050*peur*(1-fondu(t,54,56))
    cavite.scale.z = ouverture/.028
    cavite.scale.x = 1 + .04*parole - .22*(surprise + peur)
    haut.location.z = .102 + ouverture*.43
    bas.location.z = .102 - ouverture*.43
