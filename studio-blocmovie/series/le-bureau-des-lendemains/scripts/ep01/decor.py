"""Gare basse de Bréval. Toutes les cotes sont en mètres."""
import math
from pathlib import Path

import bpy
from mathutils import Vector

from lib import area_light, box, mat


def racine(nom, position=(0, 0, 0), parent=None):
    objet = bpy.data.objects.new(nom, None)
    bpy.context.collection.objects.link(objet)
    objet.parent = parent
    objet.location = position
    return objet


def texte(nom, contenu, position, taille, couleur, parent=None, a_plat=False):
    courbe = bpy.data.curves.new(nom, "FONT")
    courbe.body = contenu
    courbe.align_x = "CENTER"
    courbe.align_y = "CENTER"
    courbe.size = taille
    police = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
    if police.exists():
        courbe.font = bpy.data.fonts.load(str(police), check_existing=True)
    objet = bpy.data.objects.new(nom, courbe)
    bpy.context.collection.objects.link(objet)
    objet.parent = parent
    objet.location = position
    objet.rotation_euler.x = 0 if a_plat else math.pi / 2
    objet.data.materials.append(couleur)
    bpy.context.view_layer.objects.active = objet
    for selection in bpy.context.selected_objects:
        selection.select_set(False)
    objet.select_set(True)
    bpy.ops.object.convert(target="MESH")
    return bpy.context.object


def cube_mobile(nom, dimensions, position, matiere, chanfrein, parent, rotation=(0, 0, 0)):
    # box applique ses transformations au maillage. Garder ici l'origine au centre.
    objet = box(nom, dimensions, (0, 0, 0), matiere, chanfrein, parent)
    objet.location = position
    objet.rotation_euler = rotation
    return objet


def paysage():
    nuit = mat("Nuit du canal", (.008, .041, .055), emit=(.012, .075, .11), strength=.35)
    petrole = mat("Faïence pétrole", (.035, .19, .21))
    fonce = mat("Poutres", (.018, .072, .077))
    carrelage = mat("Grès bleu", (.072, .16, .17), .32)
    ivoire = mat("Terre claire", (.53, .42, .27), .51)
    cuivre = mat("Cuivre", (.39, .13, .046), .42, metal=.28)
    carre = mat("Reflet humide", (.045, .17, .22), .32, emit=(.06, .25, .38), strength=.45)
    lueur = mat("Lampes de quai", (.76, .35, .08), emit=(1, .34, .06), strength=3)
    box("sol", (30, 30, .22), (0, 0, -.11), carrelage, 0)
    for x in range(-4, 5):
        for y in range(-4, 4):
            box(f"joint_{x}_{y}", (.96, .96, .02), (x, y, -.011), petrole, .006)
    box("mur_soubassement", (10, .25, .78), (0, 3.25, .39), petrole)
    box("mur_linteau", (10, .25, 1.5), (0, 3.25, 3.86), fonce)
    box("nuit_derriere_vitres", (14, .2, 5), (0, 5.2, 2.5), nuit)
    for x in (-4.2, -2.35, -.55, 1.25, 3.05, 4.85):
        box("pilier", (.24, .38, 2.4), (x, 3.18, 1.94), fonce)
    for z in (.8, 2.39, 3.04):
        box("traverse_fenetre", (10, .31, .12), (0, 3.17, z), fonce)
    for i in range(32):
        x = (i * .393) % 10 - 5
        z = .98 + (i * .276) % 1.90
        box("filet_de_pluie", (.014, .012, .16 + .045 * (i % 5)),
            (x, 4.15, z), carre, 0, rot=(0, -.19, 0))
    for x in (-3.46, 1.86, 3.52):
        box("poteau_exterieur", (.11, .13, 1.55), (x, 4.65, .775), fonce)
        box("lanterne_exterieure", (.19, .16, .2), (x, 4.64, 1.51), lueur)
    box("plaque_gare", (2.05, .09, .40), (-1.93, 2.98, 2.83), fonce, .026)
    texte("nom_gare", "GARE BASSE", (-1.93, 2.925, 2.83), .25, ivoire)
    box("plateau", (2.28, 1.68, .14), (0, .40, 1.13), ivoire)
    box("comptoir", (1.96, 1.49, 1.06), (0, .42, .53), petrole)
    for z in (.31, .93):
        box("filet_cuivre", (2.09, .025, .027), (0, -.33, z), cuivre, .006)
    for x in (-.90, -.45, 0, .45, .90):
        box("rainure_comptoir", (.018, .027, .49), (x, -.33, .61), fonce, .004)
    box("rail", (.73, 1.14, .045), (0, .36, 1.2225), fonce, .012)
    for x in (-.346, .346):
        box("bord_rail", (.025, 1.14, .026), (x, .36, 1.255), cuivre, .004)
    return fonce, ivoire, cuivre, lueur


def guichet(fonce, ivoire, cuivre, allume):
    caisse = racine("guichet")
    for x in (-.69, .69):
        box("guichet_pied", (.23, .72, .77), (x, .943, 1.585), cuivre, .035, caisse)
    box("guichet_coiffe", (1.62, .76, .4), (0, .94, 1.89), fonce, .065, caisse)
    box("guichet_dos", (1.38, .11, .48), (0, 1.325, 1.48), fonce, .018, caisse)
    box("guichet_cadre", (1.38, .08, .43), (0, .55, 1.55), cuivre, .04, caisse)
    box("guichet_front", (1.22, .075, .31), (0, .50, 1.61), fonce, .034, caisse)
    box("fente_noire", (.73, .021, .049), (0, .48, 1.314), mat("Intérieur de fente", (.003, .005, .006)), .002, caisse)
    cadran = racine("cadran")
    diode = mat("Chiffres cadran", (.72, .32, .06), emit=(1, .36, .06), strength=3 if allume else .05)
    texte("cadran_chiffres", "18:17", (0, .457, 1.646), .264, diode, cadran)
    texte("guichet_numero", "COURRIER DE NUIT", (0, .548, 1.912), .098, ivoire)
    for x in (-.49, .49):
        box("temoin_guichet", (.08, .045, .053), (x, .455, 1.625), diode, .008, caisse)
    return cadran


def pli():
    papier = mat("Papier du lendemain", (.84, .71, .46), .81)
    encre = mat("Encre du cachet", (.042, .054, .15), .92)
    corail = mat("Paraphe de Mara", (.42, .02, .014), .81)
    rac = racine("pli")
    box("pli_papier", (.52, .46, .020), (0, 0, 0), papier, .004, rac)
    cachet = racine("cachet", parent=rac)
    texte("cachet_jour", "DEMAIN", (0, .090, .011), .086, encre, cachet, a_plat=True)
    texte("cachet_heure", "06:17", (0, .002, .011), .099, encre, cachet, a_plat=True)
    for x in (-.202, .202):
        box("cachet_cote", (.006, .180, .001), (x, .049, .011), encre, 0, cachet)
    for y in (-.040, .138):
        box("cachet_bord", (.41, .006, .001), (0, y, .011), encre, 0, cachet)
    paraphe = racine("paraphe", parent=rac)
    for i, (x, y, largeur, angle) in enumerate((
        (.020, -.135, .091, -1.08), (.070, -.126, .115, 1.12), (.048, -.122, .130, .16)
    )):
        box(f"paraphe_trait_{i}", (largeur, .011, .001), (x, y, .011), corail, 0, paraphe, (0, 0, angle))
    return rac, cachet, paraphe


def telephone(fonce, cuivre):
    rac = racine("telephone", (.72, .11, 0))
    rouge = mat("Bakelite rouge", (.29, .039, .026), .32)
    temoin = mat("Voyant téléphone", (.56, .055, .028), emit=(1, .12, .04), strength=.04)
    box("telephone_socle", (.50, .40, .15), (0, 0, 1.275), rouge, .049, rac)
    mobile = racine("telephone_mobile", (0, .033, 1.345), rac)
    box("telephone_combine", (.46, .10, .09), (0, 0, .045), fonce, .023, mobile)
    for x in (-.165, .165):
        box("telephone_ecouteur", (.115, .145, .10), (x, 0, .046), fonce, .023, mobile)
    for x in (-.085, -.05, -.015, .02):
        box("telephone_grille", (.014, .06, .003), (x, -.095, 1.351), cuivre, .001, rac)
    box("telephone_voyant", (.085, .047, .017), (.143, -.097, 1.355), temoin, .004, rac)
    return mobile, temoin.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]


def mara(cuivre):
    peau = mat("Peau de Mara", (.59, .295, .172))
    veste = mat("Veste de Mara", (.63, .16, .055))
    pantalon = mat("Pantalon de Mara", (.061, .115, .14))
    cheveux = mat("Cheveux auburn de Mara", (.085, .027, .020))
    meche = mat("Mèches cuivrées", (.16, .050, .026))
    chaussures = mat("Chaussures de Mara", (.61, .47, .28))
    accent = mat("Épinglette de Mara", (.074, .50, .48), .35)
    blanc = mat("Blanc des yeux", (.81, .73, .56))
    iris = mat("Iris de Mara", (.036, .13, .12))
    bouche = mat("Intérieur de bouche", (.105, .017, .024))
    levres = mat("Lèvres de Mara", (.36, .083, .073))
    rac = racine("mara")
    membres = []
    for cote in (-1, 1):
        morceaux = (
            box("mara_shoe", (.157, .255, .13), (0, 0, 0), chaussures, .020, rac),
            box("mara_jambe", (.145, .151, 1), (0, 0, 0), pantalon, .018, rac),
            box("mara_manche", (.121, .140, 1), (0, 0, 0), veste, .020, rac),
            box("mara_avant_bras", (.105, .114, 1), (0, 0, 0), veste, .016, rac),
            box("mara_main", (.102, .093, .093), (0, 0, 0), peau, .018, rac),
        )
        membres.append(morceaux)
    box("mara_veste", (.393, .28, .53), (0, 0, .925), veste, .038, rac)
    box("mara_fermeture", (.014, .012, .37), (0, -.144, .946), cuivre, .003, rac)
    box("mara_epinglette", (.096, .022, .066), (-.102, -.145, 1.048), accent, .007, rac)
    box("mara_col", (.26, .21, .075), (0, 0, 1.203), pantalon, .014, rac)
    tete = racine("mara_tete", (0, 0, 1.222), rac)
    box("mara_tete_peau", (.337, .293, .342), (0, 0, .171), peau, .035, tete)
    box("mara_cheveux", (.376, .335, .108), (-.01, .01, .331), cheveux, .023, tete)
    box("mara_meche", (.183, .058, .092), (-.089, -.149, .304), meche, .011, tete, (0,.29,0))
    box("mara_masse", (.089, .170, .169), (-.159, -.006, .268), cheveux, .014, tete)
    box("mara_nuque", (.331, .084, .230), (0, .139, .190), cheveux, .020, tete)
    box("mara_boucle", (.040, .045, .045), (.167, -.050, .133), cuivre, .008, tete)
    visage = racine("mara_visage", parent=tete)
    regard = []
    for signe in (-1, 1):
        x = signe * .075
        oeil = cube_mobile("mara_visage_oeil", (.057, .013, .048), (x, -.148, .195), blanc, .005, visage)
        pupille = cube_mobile("mara_visage_pupille", (.023, .008, .035), (x, -.157, .195), iris, .003, visage)
        sourcil = cube_mobile("mara_visage_sourcil", (.065, .012, .014), (x, -.150, .250), cheveux, .003, visage)
        cil = cube_mobile("mara_visage_cil", (.069, .011, .010), (x + signe*.004, -.157, .220), cheveux, .002, visage)
        pointe = cube_mobile("mara_visage_pointe", (.023, .011, .009), (x + signe*.032, -.158, .223),
                     cheveux, .002, visage, (0, -signe*.43, 0))
        regard.append((signe, oeil, pupille, sourcil, cil, pointe))
    box("mara_visage_nez", (.032, .027, .034), (.012, -.152, .150), peau, .007, visage)
    cavite = cube_mobile("mara_visage_bouche", (.058, .012, .028), (.009, -.154, .102), bouche, .006, visage)
    haut = cube_mobile("mara_visage_levre_haute", (.074, .010, .013), (.009, -.159, .111), levres, .004, visage)
    bas = cube_mobile("mara_visage_levre_basse", (.062, .010, .014), (.009, -.159, .093), levres, .004, visage)
    return rac, tete, membres, regard, (cavite, haut, bas)


def eclairage(scene):
    scene.world = bpy.data.worlds.new("Nuit humide")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (.16, .31, .46, 1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = .29
    for origine, cible, taille, watts, couleur in (
        ((-2.40, -2.8, 4.52), (0, .3, 1), 3.2, 540, (1, .68, .41)),
        ((2.5, 2.1, 3.37), (0, -.20, 1.05), 2.6, 650, (.27, .73, 1)),
        ((2.0, -2.3, 3.0), (-.5, -.2, 1.1), 3.0, 225, (.72, .85, 1)),
        ((-.45, 2.9, 2.75), (0, 4.3, .7), 2.0, 340, (.29, .76, .91)),
    ):
        rotation = (Vector(cible) - Vector(origine)).to_track_quat("-Z", "Y").to_euler()
        area_light(origine, rotation, taille, watts, couleur)
