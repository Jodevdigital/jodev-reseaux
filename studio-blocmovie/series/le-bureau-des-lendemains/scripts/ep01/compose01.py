"""Monte les plans à 24 i/s à partir des répliques minutées de voix.md."""
import argparse
from pathlib import Path
import re
import subprocess

from PIL import ImageFont


from chronologie import DUREE, DUREE_PLAN, FPS, PLANS, nombre_de_poses

ENTETE_ASS = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Mara,DejaVu Sans,104,&H00F3F4FC,&H00F3F4FC,&H00131916,&H60000000,-1,0,0,0,100,100,0,0,1,9,3,2,101,101,411,1
Style: Ligne,DejaVu Sans,104,&H00FAF6F0,&H00FAF6F0,&H00131916,&H60000000,-1,0,0,0,100,100,0,0,1,9,3,2,101,101,411,1
Style: Titre,DejaVu Serif,88,&H00F3F4FC,&H00F3F4FC,&H00131916,&H40000000,-1,0,0,0,100,100,0,0,1,3,2,8,90,90,150,1
Style: Episode,DejaVu Sans,39,&H008FD4FF,&H008FD4FF,&H00131916,&H40000000,-1,0,0,0,100,100,5,0,1,3,2,8,90,90,381,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def ffmpeg(*args, cwd=None):
    subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", *args],
                   cwd=cwd, check=True)


def horodatage(temps):
    centiemes = round(temps * 100)
    minutes, secondes = divmod(centiemes // 100, 60)
    heures, minutes = divmod(minutes, 60)
    return f"{heures}:{minutes:02d}:{secondes:02d}.{centiemes % 100:02d}"


def sous_titres(transcription, destination):
    dialogues = [
        r"Dialogue: 0,0:00:06.15,0:00:08.88,Titre,,0,0,0,,{\fad(150,160)}Le Bureau des\Nlendemains",
        r"Dialogue: 0,0:00:06.25,0:00:08.88,Episode,,0,0,0,,{\fad(150,160)}LE PLI DE 06 H 17",
    ]
    for ligne in transcription.read_text().splitlines():
        if not re.match(r"^\| \d\d,\d\d \|", ligne):
            continue
        debut, fin, voix, _, phrase = (champ.strip() for champ in ligne.strip("|").split("|"))
        fragments_marques = phrase.replace(" ?", "\u202f?").split("**")
        if len(fragments_marques) != 3:
            raise ValueError(f"Un mot clé est requis : {phrase}")
        mots = []
        texte = "".join(fragments_marques)
        position_accent = len(fragments_marques[0])
        fin_accent = position_accent + len(fragments_marques[1])
        for mot in re.finditer(r"[^ ]+", texte):
            mots.append((mot.group(), mot.start() < fin_accent and mot.end() > position_accent))
        coupures = [(mots, [])] + [(mots[:i], mots[i:]) for i in range(1, len(mots))]
        for taille in (104, 100, 96, 92, 88, 84):
            police = ImageFont.truetype("DejaVuSans-Bold.ttf", taille)
            candidates = []
            for gauche, droite in coupures:
                w1, w2 = (police.getlength(" ".join(mot for mot, _ in groupe)) for groupe in (gauche, droite))
                if max(w1, w2) <= 874:
                    candidates.append((bool(droite), abs(w1-w2), gauche, droite))
            if candidates:
                _, _, gauche, droite = min(candidates, key=lambda ligne: ligne[:2])
                break
        else:
            raise ValueError(f"Sous-titre trop long : {phrase}")
        couleur = r"{\c&HFFDC69&}" if "sur la ligne" in voix else r"{\c&H67CEFF&}"
        def colorer(groupe):
            return " ".join(couleur + mot + r"{\c}" if accent else mot for mot, accent in groupe)
        texte = r"{\fs%d}" % taille + (r"\N".join(colorer(g) for g in (gauche, droite) if g))
        style = "Ligne" if "sur la ligne" in voix else "Mara"
        t_entree, t_sortie = (float(valeur.replace(",", ".")) for valeur in (debut, fin))
        entree, sortie = (horodatage(valeur) for valeur in (t_entree, t_sortie))
        plan = PLANS[int(t_entree/DUREE_PLAN)][0]
        marge_bas = 235 if plan in {
            "08_lit", "10_surprise", "12_douze_heures", "14_reconnait", "16_au_sol", "20_ecoute"
        } else 0
        dialogues.append(f"Dialogue: 1,{entree},{sortie},{style},,0,0,{marge_bas},,{texte}")

    destination.write_text(ENTETE_ASS + "\n".join(dialogues) + "\n")


def encoder_plan(nom, cadence, images, montage, largeur):
    hauteur = largeur * 16 // 9
    nombre = DUREE_PLAN * FPS
    if not cadence:
        source = ("-i", str(images / f"{nom}_00.png"))
        zoom = f"min(1.084,1+0.084*on/{nombre})"
        filtre = (f"scale={largeur * 2}:{hauteur * 2},"
                  f"zoompan=z='{zoom}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':"
                  f"d={nombre}:s={largeur}x{hauteur}:fps={FPS}")
    else:
        poses = nombre_de_poses(nom, cadence)
        if not (images / f"{nom}_{poses-1:02d}.png").is_file():
            raise FileNotFoundError(f"{nom} : attend {poses} poses.")
        source = ("-framerate", str(cadence), "-i", str(images / f"{nom}_%02d.png"))
        filtre = (f"trim=end_frame={poses},fps={FPS},tpad=stop_mode=clone:stop_duration={DUREE_PLAN},"
                  f"scale={largeur}:{hauteur}:flags=lanczos,"
                  f"zoompan=z='1+0.035*on/{nombre}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':"
                  f"d=1:s={largeur}x{hauteur}:fps={FPS}")

    ffmpeg("-filter_threads", "2", *source, "-vf", filtre, "-frames:v", str(nombre),
           "-an", "-c:v", "libx264", "-threads", "4", "-preset", "veryfast",
           "-crf", "17", "-pix_fmt", "yuv420p", str(montage / f"{nom}.mp4"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("images", type=Path)
    parser.add_argument("ambiance", type=Path)
    parser.add_argument("sortie", type=Path)
    parser.add_argument("--largeur", type=int, default=1080, choices=(540, 1080))
    args = parser.parse_args()
    images, mix, video = (p.resolve() for p in (args.images, args.ambiance, args.sortie))
    montage = images.parent / "montage"
    montage.mkdir(parents=True, exist_ok=True)
    video.parent.mkdir(parents=True, exist_ok=True)
    transcription = Path(__file__).resolve().parents[2] / "ep01" / "voix.md"
    sous_titres(transcription, montage / "titres.ass")
    for nom, cadence, *_ in PLANS:
        print(nom, flush=True)
        encoder_plan(nom, cadence, images, montage, args.largeur)
    (montage / "plans.ffconcat").write_text(
        "ffconcat version 1.0\n" + "".join(f"file '{nom}.mp4'\n" for nom, *_ in PLANS)
    )
    ffmpeg("-filter_threads", "2", "-f", "concat", "-i", "plans.ffconcat", "-i", str(mix),
           "-vf", "ass=titres.ass", "-t", str(DUREE), "-map", "0:v", "-map", "1:a",
           "-c:v", "libx264", "-threads", "4", "-crf", "20", "-preset", "fast",
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart",
           str(video), cwd=montage)


if __name__ == "__main__":
    main()
