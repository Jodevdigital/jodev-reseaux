# -*- coding: utf-8 -*-
"""
verif_scene.py — contrôle automatique d'un plan de la mini-série « Guide du survivant ».
Rôle : agent « Créateur de la mini-série » (voir ../ROLE-createur-mini-serie.md).

Usage :
  python3 verif_scene.py <script_des_plans.py> <plan> [--regles regles.json] [--anim N FPS]
         [--images 0,12,24] [--sortie dossier] [--pas-de-rendu]

Ce que le script fait, SANS rendre la vidéo :
  1. construit le plan en exécutant le script des plans (tout sauf le rendu final) ;
  2. contrôles automatiques sur chaque image demandée :
     - OBJETS QUI SE TRAVERSENT : un personnage / accessoire enfoncé dans un autre objet (profondeur > 8 cm) ;
     - VISIBILITÉ : chaque sujet est-il dans le cadre ET vraiment vu par la caméra (pas caché derrière / sous un objet) ;
     - APPUIS : les pieds de chaque personnage reposent sur quelque chose (sol, barreau, marche…) ;
  3. contrôles écrits dans regles.json pour ce plan (contacts mains/pieds, position dans la bonne pièce,
     distance minimale entre deux objets, objet dans un contenant, visibilité minimale…) ;
  4. rend 3 vues rapides (caméra du plan, 2e angle à 90°, vue de dessus) en planche, pour vérifier à l'œil.
Le rapport est écrit en français dans <sortie>/<plan>/rapport.md. Code de sortie 1 si un contrôle échoue.
"""
import sys, os, re, json, math, shutil

# ---------------------------------------------------------------- arguments
argv = sys.argv[1:]
if len(argv) < 2:
    print(__doc__); sys.exit(2)
SCRIPT, PLAN = argv[0], argv[1]
def opt(name, n=1, default=None):
    if name in argv:
        i = argv.index(name); return argv[i+1:i+1+n] if n > 1 else argv[i+1]
    return default
REGLES = opt('--regles')
ANIM = opt('--anim', 2)
IMAGES = opt('--images')
SORTIE = opt('--sortie', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'resultats'))
RENDU = '--pas-de-rendu' not in argv

# Les scripts des épisodes attendent leurs modules dans /tmp/vid3 et les textures dans /tmp/vid/tex
SCRIPTS_DIR = os.path.dirname(os.path.abspath(SCRIPT))
RACINE_SCRIPTS = SCRIPTS_DIR if os.path.exists(os.path.join(SCRIPTS_DIR, 'lib.py')) else os.path.dirname(SCRIPTS_DIR)
for d in ('/tmp/vid3', '/tmp/vid/tex'):
    os.makedirs(d, exist_ok=True)
for src_dir in {RACINE_SCRIPTS, SCRIPTS_DIR} | {os.path.join(RACINE_SCRIPTS, e) for e in os.listdir(RACINE_SCRIPTS) if e.startswith('ep')}:
    if os.path.isdir(src_dir):
        for f in os.listdir(src_dir):
            if f.endswith('.py'):
                shutil.copy(os.path.join(src_dir, f), '/tmp/vid3/')
tex = os.path.join(RACINE_SCRIPTS, 'tex')
if os.path.isdir(tex):
    for f in os.listdir(tex): shutil.copy(os.path.join(tex, f), '/tmp/vid/tex/')
sys.path.insert(0, '/tmp/vid3')

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from bpy_extras.object_utils import world_to_camera_view

# ---------------------------------------------------------------- construire le plan (sans rendu)
src = open(SCRIPT, encoding='utf-8').read()
coupe = src.rfind('\ns=bpy.context.scene\n')
if coupe < 0:
    print("Impossible de trouver la fin du plan (ligne 's=bpy.context.scene') dans", SCRIPT); sys.exit(2)
fake = ['blender', '--', PLAN, '360', '4'] + (['anim', ANIM[0], ANIM[1]] if ANIM else [])
sys.argv = fake
g = {'__name__': '__plan__', '__file__': SCRIPT}
exec(compile(src[:coupe], SCRIPT, 'exec'), g)
scene = bpy.context.scene
cam = scene.camera
if cam is None:
    print('Aucune caméra dans le plan', PLAN); sys.exit(2)

regles_plan = {}
if REGLES and os.path.exists(REGLES):
    regles_plan = json.load(open(REGLES, encoding='utf-8')).get(PLAN, {})

if IMAGES:
    images = [int(x) for x in IMAGES.split(',')]
elif 'images' in regles_plan:
    images = regles_plan['images']
elif ANIM:
    n = int(ANIM[0]); images = sorted({0, n // 4, n // 2, 3 * n // 4, n})
else:
    images = [scene.frame_current]

# ---------------------------------------------------------------- outils
def groupe(o):
    """Le 'propriétaire' d'un objet : personnage, chien, malle, radio, échelle… (racine nommée)."""
    cur = o
    while cur.parent is not None:
        p = cur.parent
        if cur.type == 'EMPTY' and not cur.name.startswith(p.name):
            # ex. 'dog' posé dans 'trunk', 'lidp' sous 'trunk' : on garde le chien comme sujet à part
            if not re.match(r'^(lidp|hatchp)', cur.name): return cur.name
        cur = p
    return cur.name

def rendable(o):
    if o.type != 'MESH' or o.hide_render: return False
    if hasattr(o, 'visible_camera') and not o.visible_camera: return False
    p = o.parent
    while p is not None:
        if p.hide_render: return False
        p = p.parent
    return True

def nom_court(n): return re.sub(r'\.\d{3}$', '', n)

class Maillage:
    def __init__(self, o, dg):
        ev = o.evaluated_get(dg); me = ev.to_mesh(); M = o.matrix_world
        self.obj = o; self.nom = o.name; self.groupe = groupe(o)
        self.verts = [M @ v.co for v in me.vertices]
        polys = [tuple(p.vertices) for p in me.polygons]
        self.bvh = BVHTree.FromPolygons(self.verts, polys) if polys else None
        ev.to_mesh_clear()
        xs = [v.x for v in self.verts]; ys = [v.y for v in self.verts]; zs = [v.z for v in self.verts]
        self.mini = Vector((min(xs), min(ys), min(zs))) if xs else Vector((0, 0, 0))
        self.maxi = Vector((max(xs), max(ys), max(zs))) if xs else Vector((0, 0, 0))
        self.fin = (self.maxi - self.mini).length < 0.0 or min(self.maxi - self.mini) < 0.06  # plaque / panneau
    def boites_touchent(self, autre, marge=0.0):
        return all(self.mini[i] - marge <= autre.maxi[i] and autre.mini[i] - marge <= self.maxi[i] for i in range(3))

def construire(dg):
    return [Maillage(o, dg) for o in scene.objects if rendable(o)]

def trouver(maillages, motif):
    r = re.compile(motif)
    return [m for m in maillages if r.search(m.nom)]

def profondeur_dedans(p, m):
    """>0 si le point p est à l'intérieur du volume fermé m (profondeur en unités)."""
    if m.bvh is None or m.fin: return 0.0
    loc, nor, idx, dist = m.bvh.find_nearest(p)
    if loc is None: return 0.0
    if (p - loc).dot(nor) < 0:   # derrière la face = dedans
        # confirmation par parité des rayons (évite les faux positifs sur volumes ouverts)
        hits = 0; o = p.copy(); d = Vector((0.0123, 0.0317, 1.0)).normalized()
        for _ in range(20):
            h = m.bvh.ray_cast(o, d)
            if h[0] is None: break
            hits += 1; o = h[0] + d * 1e-4
        return dist if hits % 2 == 1 else 0.0
    return 0.0

def lancer(maillages, origine, direction, maxd=1e9, exclure=None):
    best = None
    for m in maillages:
        if m.bvh is None or (exclure and m.groupe in exclure): continue
        h = m.bvh.ray_cast(origine, direction, maxd)
        if h[0] is not None and (best is None or h[3] < best[1]): best = (m, h[3], h[0])
    return best

def echantillon(liste, n):
    if len(liste) <= n: return liste
    pas = len(liste) / n; return [liste[int(i * pas)] for i in range(n)]

# ---------------------------------------------------------------- contrôles
SEUIL_TRAVERSE = regles_plan.get('seuil_traverse', 0.08)
VIS_MIN = regles_plan.get('visibilite_min', 0.25)
APPUI_MAX = regles_plan.get('appui_max', 0.12)
tolere = [tuple(p) for p in regles_plan.get('traverse_permis', [])]   # paires de motifs autorisées
en_l_air = regles_plan.get('en_l_air', [])                           # personnages qui ont le droit d'être en l'air

def permis(a, b):
    for x, y in tolere:
        if (re.search(x, a) and re.search(y, b)) or (re.search(x, b) and re.search(y, a)): return True
    return False

def sujets_de(maillages):
    s = regles_plan.get('sujets')
    if s: return s
    # par défaut : tout ce qui est un personnage / animal / accessoire monté (racine vide nommée)
    return sorted({m.groupe for m in maillages if bpy.data.objects[m.groupe].type == 'EMPTY'})

def controle_image(f):
    scene.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    M = construire(dg)
    res = []  # (ok, texte)
    sujets = sujets_de(M)
    camp = cam.matrix_world.translation

    # 1. objets qui se traversent (sujets contre tout le reste)
    vus = set()
    for a in M:
        if a.groupe not in sujets: continue
        for b in M:
            if b.groupe == a.groupe or not a.boites_touchent(b): continue
            cle = tuple(sorted((a.nom, b.nom)))
            if cle in vus or permis(a.nom, b.nom): continue
            vus.add(cle)
            prof = max([profondeur_dedans(v, b) for v in echantillon(a.verts, 80)] +
                       [profondeur_dedans(v, a) for v in echantillon(b.verts, 80)] + [0])
            if prof > SEUIL_TRAVERSE:
                res.append((False, f"TRAVERSE : « {nom_court(a.nom)} » ({a.groupe}) est enfoncé de {prof*100:.0f} cm dans « {nom_court(b.nom)} » ({b.groupe})"))

    # 2. visibilité de chaque sujet
    for s in sujets:
        pts = [v for m in M if m.groupe == s for v in m.verts]
        if not pts: continue
        pts = echantillon(pts, 150)
        dans_cadre = vus_ok = 0
        for p in pts:
            c = world_to_camera_view(scene, cam, p)
            if not (0 <= c.x <= 1 and 0 <= c.y <= 1 and c.z > 0): continue
            dans_cadre += 1
            d = (p - camp); L = d.length; d.normalize()
            h = lancer(M, camp, d, L + 0.05)
            if h is None or h[0].groupe == s or h[1] >= L - 0.03: vus_ok += 1
        mini = regles_plan.get('visibilite', {}).get(s, VIS_MIN if s in regles_plan.get('sujets', [s]) else 0)
        part = vus_ok / len(pts)
        if dans_cadre == 0:
            res.append((mini == 0, f"VISIBLE : « {s} » est HORS DU CADRE"))
        else:
            ok = part >= mini
            res.append((ok, f"VISIBLE : « {s} » vu à {part*100:.0f} % ({dans_cadre*100//len(pts)} % dans le cadre, minimum demandé {mini*100:.0f} %)"))

    # 3. appuis des pieds
    for s in sujets:
        pieds = [m for m in M if m.groupe == s and re.search(r'_(shoe|paw)', m.nom)]
        if not pieds or s in en_l_air: continue
        manque = []
        for m in pieds:
            bas = min(m.verts, key=lambda v: v.z)
            cx = sum(v.x for v in m.verts) / len(m.verts); cy = sum(v.y for v in m.verts) / len(m.verts)
            o = Vector((cx, cy, bas.z + 0.05))
            h = lancer(M, o, Vector((0, 0, -1)), 50, exclure={s})
            d = (h[1] - 0.05) if h else 99
            if d > APPUI_MAX:
                manque.append(f"{nom_court(m.nom)} à {d*100:.0f} cm au-dessus de {nom_court(h[0].nom) if h else 'rien'}")
            else:
                res.append((True, f"APPUI : {nom_court(m.nom)} repose sur « {nom_court(h[0].nom)} »"))
        if manque:
            res.append((False, f"APPUI : « {s} » ne repose sur rien : " + ' ; '.join(manque)))

    # 4. règles écrites pour ce plan
    for r in regles_plan.get('contacts', []):          # mains / pieds qui doivent toucher quelque chose
        parts = trouver(M, r['partie']); cibles = trouver(M, r['touche'])
        tol = r.get('tol', 0.15)
        if not parts or not cibles:
            res.append((False, f"CONTACT : objet introuvable ({r['partie']} / {r['touche']})")); continue
        for p in parts:
            dmin = min(((v - c.bvh.find_nearest(v)[0]).length for v in p.verts for c in cibles if c.bvh and c.bvh.find_nearest(v)[0] is not None), default=99)
            res.append((dmin <= tol, f"CONTACT : {nom_court(p.nom)} → {r['touche']} : {dmin*100:.0f} cm (max {tol*100:.0f})" + (f" — {r['pourquoi']}" if r.get('pourquoi') else '')))
    for r in regles_plan.get('position', []):          # objet à un endroit précis de la maison (bonne pièce)
        ms = trouver(M, r['objet'])
        if not ms: res.append((False, f"POSITION : {r['objet']} introuvable")); continue
        c = (ms[0].mini + ms[0].maxi) / 2
        cible = Vector(r['xy'] + [c.z])
        d = math.hypot(c.x - cible.x, c.y - cible.y)
        res.append((d <= r.get('tol', 0.5), f"POSITION : {nom_court(ms[0].nom)} en ({c.x:.1f}, {c.y:.1f}), attendu ({r['xy'][0]}, {r['xy'][1]}) à {r.get('tol',0.5)} près — {r.get('pourquoi','')}"))
    for r in regles_plan.get('loin_de', []):            # ex. le trou du plafond ne doit PAS être sur la trappe
        a = trouver(M, r['objet']); b = trouver(M, r['de'])
        if not a or not b: res.append((False, f"DISTANCE : {r['objet']} ou {r['de']} introuvable")); continue
        ca = (a[0].mini + a[0].maxi) / 2; cb = (b[0].mini + b[0].maxi) / 2
        d = math.hypot(ca.x - cb.x, ca.y - cb.y)
        res.append((d >= r['min'], f"DISTANCE : {nom_court(a[0].nom)} ↔ {nom_court(b[0].nom)} = {d:.1f} (minimum {r['min']}) — {r.get('pourquoi','')}"))
    for r in regles_plan.get('dans', []):               # objet dans un contenant (chien dans la malle, radio dans le carton)
        a = [m for m in M if m.groupe == r['objet'] or re.search(r['objet'], m.nom)]
        b = trouver(M, r['contenant'])
        if not a or not b: res.append((False, f"DANS : {r['objet']} ou {r['contenant']} introuvable")); continue
        amin = Vector([min(m.mini[i] for m in a) for i in range(3)]); amax = Vector([max(m.maxi[i] for m in a) for i in range(3)])
        bm, bM = b[0].mini, b[0].maxi
        dedans_xy = all(bm[i] - 0.05 <= amin[i] and amax[i] <= bM[i] + 0.05 for i in (0, 1))
        res.append((dedans_xy and amin.z >= bm.z - 0.05, f"DANS : « {r['objet']} » dans « {r['contenant']} » : {'oui' if dedans_xy else 'NON, dépasse sur les côtés'} (bas à z={amin.z:.2f}, fond du contenant z={bm.z:.2f})"))
    # 5. objets qui NE doivent PAS se voir (ex. radio avant sa révélation, objet d'une autre pièce)
    for nom, maxi in regles_plan.get('invisible', {}).items():
        pts = [v for m in M if m.groupe == nom or re.search(nom, m.nom) for v in m.verts]
        if not pts: res.append((True, f"INVISIBLE : « {nom} » absent du plan")); continue
        pts = echantillon(pts, 150); vus_ok = 0
        for p in pts:
            c = world_to_camera_view(scene, cam, p)
            if not (0 <= c.x <= 1 and 0 <= c.y <= 1 and c.z > 0): continue
            d = (p - camp); L = d.length; d.normalize(); h = lancer(M, camp, d, L + 0.05)
            if h is None or h[0].groupe == nom or re.search(nom, h[0].nom) or h[1] >= L - 0.03: vus_ok += 1
        part = vus_ok / len(pts)
        res.append((part <= maxi, f"INVISIBLE : « {nom} » vu à {part*100:.0f} % (maximum {maxi*100:.0f} %) — il ne doit pas apparaître dans ce plan"))
    # 6. une pièce doit passer PAR une ouverture (haut de l'échelle dans la trappe, pas dans le plâtre)
    for r in regles_plan.get('par_ouverture', []):
        parts = trouver(M, r['objet']); cx, cy, hx, hy, z = r['ouverture']; mg = r.get('marge', 0.15)
        if not parts: res.append((False, f"OUVERTURE : {r['objet']} introuvable")); continue
        pire = 0.0; nom_pire = ''
        for m in parts:
            for v in m.verts:
                if v.z < z - 0.05: continue
                dx = abs(v.x - cx) - (hx - mg); dy = abs(v.y - cy) - (hy - mg); d = max(dx, dy, 0)
                if d > pire: pire, nom_pire = d, nom_court(m.nom)
        res.append((pire == 0, f"OUVERTURE : tout ce qui dépasse z={z} doit être DANS l'ouverture ({cx},{cy}) ±({hx-mg:.2f},{hy-mg:.2f}) : " + ('oui' if pire == 0 else f"NON, « {nom_pire} » sort de {pire*100:.0f} cm (il rentre dans le plafond)") + (f" — {r['pourquoi']}" if r.get('pourquoi') else '')))
    # 7. continuité entre plans : un objet de décor doit être au même endroit dans tous les plans
    for r in regles_plan.get('continuite', []):
        o = bpy.data.objects.get(r['objet'])
        if o is None: continue
        fich = os.path.join(os.path.dirname(REGLES) if REGLES else '.', r.get('fichier', 'continuite.json'))
        base = json.load(open(fich)) if os.path.exists(fich) else {}
        mat_ = [round(x, 3) for row in o.matrix_world for x in row]
        ref = base.get(r['objet'])
        if ref is None or ref['plan'] == PLAN:
            base[r['objet']] = {'plan': PLAN, 'm': mat_}; json.dump(base, open(fich, 'w'), indent=1)
            res.append((True, f"CONTINUITÉ : position de « {r['objet']} » enregistrée comme référence (plan {PLAN})"))
        else:
            ecart = max(abs(a - b) for a, b in zip(mat_, ref['m']))
            res.append((ecart <= r.get('tol', 0.05), f"CONTINUITÉ : « {r['objet']} » écart {ecart:.2f} avec le plan {ref['plan']} (max {r.get('tol',0.05)})"))
    # 8. permissions dangereuses : une structure (plafond, mur, sol) ne se traverse jamais
    for x, y in tolere:
        if re.search(r'ceiling|wall|floor|plank|mur|plafond', x + y) and not regles_plan.get('structure_traversable'):
            res.append((False, f"RÈGLE DANGEREUSE : la permission ({x} / {y}) laisse un objet traverser un plafond, un mur ou un sol — interdit"))
    return res

# ---------------------------------------------------------------- vues rapides (planche 3 angles)
def rendre_planche(f, dossier):
    scene.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    M = construire(dg)
    sujets = sujets_de(M)
    pts = [v for m in M if m.groupe in sujets for v in m.verts] or [Vector((0, 0, 0))]
    centre = sum(pts, Vector()) / len(pts)
    taille = max((p - centre).length for p in pts) + 2
    r = scene.render
    r.engine = 'CYCLES'; scene.cycles.samples = 6; scene.cycles.use_denoising = True
    r.resolution_x, r.resolution_y = 300, 533; r.image_settings.file_format = 'PNG'
    chemins = []
    dir_cam = (centre - cam.matrix_world.translation); dir_cam.z = 0
    if dir_cam.length < 1e-3: dir_cam = Vector((0, 1, 0))
    dir_cam.normalize(); cote = Vector((-dir_cam.y, dir_cam.x, 0))
    vues = [('camera', None), ('angle2', centre - cote * taille * 1.4 + Vector((0, 0, taille * 0.35))),
            ('dessus', centre + Vector((0, 0.01, taille * 2.2)))]
    cam0 = scene.camera
    haut_sujets = max(p.z for p in pts)
    caches = []
    for nom, pos in vues:
        for o in caches: o.hide_render = False
        caches = []
        if nom == 'dessus':   # on enlève plafond / toit pour voir d'en haut
            caches = [m.obj for m in M if m.groupe not in sujets and m.mini.z > haut_sujets - 0.3]
            for o in caches: o.hide_render = True
        if pos is None:
            scene.camera = cam0
        else:
            bpy.ops.object.camera_add(location=pos); c = bpy.context.object
            d = centre - pos; c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
            c.data.lens = 18; scene.camera = c
        p = os.path.join(dossier, f'img{f:03d}_{nom}.png'); r.filepath = p
        bpy.ops.render.render(write_still=True); chemins.append(p)
    for o in caches: o.hide_render = False
    scene.camera = cam0
    try:
        from PIL import Image, ImageDraw
        ims = [Image.open(p) for p in chemins]
        W = sum(i.width for i in ims) + 20; H = max(i.height for i in ims) + 30
        out = Image.new('RGB', (W, H), (20, 20, 24)); x = 0; d = ImageDraw.Draw(out)
        for nom, im in zip(('Camera du plan', '2e angle (90 deg)', 'Vue de dessus'), ims):
            out.paste(im, (x, 30)); d.text((x + 6, 8), f'{PLAN} image {f} - {nom}', fill=(255, 255, 255)); x += im.width + 10
        planche = os.path.join(dossier, f'planche_img{f:03d}.png'); out.save(planche)
        for p in chemins: os.remove(p)
        return planche
    except Exception as e:
        print('planche impossible :', e); return chemins[0]

# ---------------------------------------------------------------- rapport
dossier = os.path.join(SORTIE, PLAN); os.makedirs(dossier, exist_ok=True)
lignes = [f'# Vérification du plan « {PLAN} »', '', f'Script : `{os.path.basename(SCRIPT)}` — images contrôlées : {images}', '']
echecs = 0
for f in images:
    lignes.append(f'## Image {f}')
    for ok, t in controle_image(f):
        lignes.append(f"- {'OK ' if ok else '❌ '} {t}"); echecs += (not ok)
    if RENDU:
        pl = rendre_planche(f, dossier); lignes.append(f'- Planche 3 angles : `{os.path.basename(pl)}` (À REGARDER : mains, pieds, pièce, objets)')
    lignes.append('')
lignes.insert(3, f"**Résultat : {'✅ aucun défaut détecté par le script' if echecs == 0 else f'❌ {echecs} défaut(s)'}** — le contrôle à l'œil de la grille reste obligatoire.\n")
open(os.path.join(dossier, 'rapport.md'), 'w', encoding='utf-8').write('\n'.join(lignes))
print('\n'.join(lignes))
sys.exit(1 if echecs else 0)
