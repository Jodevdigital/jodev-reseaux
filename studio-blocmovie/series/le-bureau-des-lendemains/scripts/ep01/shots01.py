"""Plans de l'épisode 1, appelables par le vérificateur du studio."""
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib import reset
from decor import eclairage, guichet, mara, paysage, pli, telephone


CADRAGES = {
    # position de la caméra, point visé, hauteur du champ
    "01_reveil": ((.55, -3.2, 1.96), (0, .48, 1.42), 2.45),
    "02_mara": ((-.58, -4.1, 1.76), (-1.20, -.28, 1.02), 2.45),
    "03_sortie": ((.75, -3.8, 2.08), (0, .40, 1.22), 1.92),
    "04_cachet": ((0, -.26, 4.7), (0, -.01, 1.205), 1.30),
    "05_douze_heures": ((-.81, -3.25, 1.64), (-1.285, -.24, 1.08), 1.94),
    "06_paraphe": ((.36, -.82, 4.7), (.02, -.08, 1.205), 1.28),
    "07_sonnerie": ((1.63, -3.9, 3.04), (.72, .11, 1.22), 1.18),
    "08_barrage": ((1.25, -5.3, 2.9), (-.41, .0, 1.16), 4.78),
}

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
plan, largeur, echantillons = args[:3]
animation = len(args) > 3 and args[3] == "anim"
n = int(args[4]) if animation else 12
scene = reset()
scene.render.resolution_x = int(largeur)
scene.render.resolution_y = int(largeur) * 16 // 9
scene.render.resolution_percentage = 100
scene.render.threads_mode = "FIXED"
scene.render.threads = 4
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = .38

fonce, ivoire, cuivre, lueur = paysage()
guichet(fonce, ivoire, cuivre, True)
tete = mara(cuivre)
tete.rotation_euler.z = math.radians(16)
if plan == "02_mara":
    for image, z in ((0, -8), (n, 25)):
        tete.rotation_euler.z = math.radians(z)
        tete.keyframe_insert(data_path="rotation_euler", frame=image)
elif plan == "05_douze_heures":
    tete.rotation_euler.z = math.radians(22)
    tete.rotation_euler.x = math.radians(8)
elif plan == "08_barrage":
    tete.rotation_euler.z = math.radians(25)
    tete.rotation_euler.x = math.radians(3)

papier = pli(plan >= "04_cachet", plan >= "06_paraphe")
papier.location.y = .78 if plan in ("01_reveil", "02_mara", "03_sortie") else -.02
if plan == "03_sortie":
    for image, y in ((0, .78), (n, -.02)):
        papier.location.y = y
        papier.keyframe_insert(data_path="location", frame=image)

telephone(fonce, cuivre, plan in ("07_sonnerie", "08_barrage"))
eclairage(scene)
origine, cible, champ = CADRAGES[plan]
bpy.ops.object.camera_add(location=origine)
camera = bpy.context.object
camera.data.type = "ORTHO"
camera.data.ortho_scale = champ
camera.rotation_euler = (Vector(cible) - camera.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = camera
scene.frame_set(0)
bpy.context.view_layer.update()

s=bpy.context.scene
s.cycles.samples = int(echantillons)
s.cycles.max_bounces = 4
s.render.image_settings.file_format = "PNG"
dossier = Path(args[6] if animation else args[3])
dossier.mkdir(parents=True, exist_ok=True)
for image in range(n + 1) if animation else (0,):
    s.frame_set(image)
    s.render.filepath = str(dossier / f"{plan}_{image:02d}.png")
    bpy.ops.render.render(write_still=True)
