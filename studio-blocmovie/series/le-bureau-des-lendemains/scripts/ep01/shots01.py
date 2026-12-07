"""Construit un plan ou rend toute la séquence dans une scène Blender partagée."""
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib import reset
from chronologie import DUREE_PLAN, PLANS, nombre_de_poses
from decor import eclairage, guichet, mara, paysage, pli, telephone
from mouvements import animer, repliques_sur_place

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
selection, largeur, echantillons = args[:3]
scene = reset()
scene.render.resolution_x = int(largeur)
scene.render.resolution_y = int(largeur) * 16 // 9
scene.render.resolution_percentage = 100
scene.render.threads_mode = "FIXED"
scene.render.threads = 4
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = .31

fonce, ivoire, cuivre, _ = paysage()
guichet(fonce, ivoire, cuivre, True)
personnage = mara(cuivre)
courrier = pli()
poste = telephone(fonce, cuivre)
eclairage(scene)
bpy.ops.object.camera_add()
camera = bpy.context.object
camera.data.type = "ORTHO"
scene.camera = camera
repliques = repliques_sur_place(Path(__file__).resolve().parents[2] / "ep01/voix.md")
decoupage = {plan[0]: (i, *plan[1:]) for i, plan in enumerate(PLANS)}


def poser(nom, image):
    i, fps, origine, cible, champ = decoupage[nom]
    temps = min(image, nombre_de_poses(nom, fps)-1)/fps if fps else .45
    fraction = temps/DUREE_PLAN
    animer(i*DUREE_PLAN + temps, personnage, courrier, poste, repliques)
    decalage = Vector(((fraction-.5)*.10, 0, (fraction-.5)*.038))
    camera.location = Vector(origine) + decalage
    visee = Vector(cible) + decalage*.66
    if nom == "04_approche":
        visee.x += .44*(fraction-.5)
        camera.location.x += .32*(fraction-.5)
    camera.data.ortho_scale = champ * (1.025 - .078*fraction)
    camera.rotation_euler = (visee - camera.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()


if __name__ == "__plan__":
    # Seul le vérificateur pilote la pose via scene.frame_set().
    def changer_image(scene_a_verifier, _graphe=None):
        poser(selection, scene_a_verifier.frame_current)

    bpy.app.handlers.frame_change_post.append(changer_image)
    scene.frame_set(0)

s=bpy.context.scene
s.render.use_persistent_data = True
s.cycles.samples = int(echantillons)
s.cycles.max_bounces = 3
s.cycles.use_adaptive_sampling = False
s.render.image_settings.file_format = "PNG"
s.render.image_settings.compression = 12
sortie = Path(args[3])
sortie.mkdir(parents=True, exist_ok=True)
apercu = args[4:] == ["apercu"]
for nom, fps, *_ in PLANS:
    if selection != "tous" and nom not in selection.split(","):
        continue
    images = range(nombre_de_poses(nom, fps))
    if apercu and fps:
        images = sorted({min(image, images.stop-1) for image in (0, fps//2, fps, fps*2, fps*3-1)})
    for image in images:
        destination = sortie / f"{nom}_{image:02d}.png"
        poser(nom, image)
        s.render.filepath = str(destination)
        bpy.ops.render.render(write_still=True)
