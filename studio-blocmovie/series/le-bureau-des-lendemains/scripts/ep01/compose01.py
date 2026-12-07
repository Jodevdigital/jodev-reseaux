"""Monte les plans à 24 i/s à partir des répliques minutées de voix.md."""
import argparse
from pathlib import Path
import re
import subprocess

from PIL import ImageFont


FPS = 24
PLANS = (
    ("01_reveil", 7, None),
    ("02_mara", 8, 1.1),
    ("03_sortie", 9, 1.3),
    ("04_cachet", 9, None),
    ("05_douze_heures", 9, None),
    ("06_paraphe", 10, None),
    ("07_sonnerie", 9, None),
    ("08_barrage", 11, None),
)
DUREE = sum(duree for _, duree, _ in PLANS)
ENTETE_ASS = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Mara,DejaVu Sans,68,&H00F3F4FC,&H00F3F4FC,&H00131916,&H60000000,-1,0,0,0,100,100,0,0,1,6,2,2,115,115,358,1
Style: Ligne,DejaVu Sans,68,&H00FFDC9D,&H00FFDC9D,&H00131916,&H60000000,-1,0,0,0,100,100,0,0,1,6,2,2,115,115,358,1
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
    police = ImageFont.truetype("DejaVuSans-Bold.ttf", 68)
    dialogues = [
        r"Dialogue: 0,0:00:00.85,0:00:06.60,Titre,,0,0,0,,{\fad(250,300)}Le Bureau des\Nlendemains",
        r"Dialogue: 0,0:00:01.05,0:00:06.60,Episode,,0,0,0,,{\fad(250,300)}LE PLI DE 06 H 17",
    ]
    for ligne in transcription.read_text().splitlines():
        if not re.match(r"^\| \d\d,\d\d \|", ligne):
            continue
        debut, fin, voix, _, phrase = (champ.strip() for champ in ligne.strip("|").split("|"))
        phrase = phrase.replace(" ?", "\u202f?")
        fragments = [phrase]
        if police.getlength(phrase) > 825:
            mots = phrase.split(" ")
            coupures = [(" ".join(mots[:i]), " ".join(mots[i:])) for i in range(1, len(mots))]
            candidates = [
                (abs(police.getlength(gauche) - police.getlength(droite)), gauche, droite)
                for gauche, droite in coupures
                if max(police.getlength(gauche), police.getlength(droite)) <= 825
            ]
            if not candidates:
                raise ValueError(f"Sous-titre trop long : {phrase}")
            _, *fragments = min(candidates)
        texte = r"\N".join(fragments)
        style = "Ligne" if "sur la ligne" in voix else "Mara"
        entree, sortie = (horodatage(float(valeur.replace(",", "."))) for valeur in (debut, fin))
        dialogues.append(f"Dialogue: 1,{entree},{sortie},{style},,0,0,0,,{texte}")
    destination.write_text(ENTETE_ASS + "\n".join(dialogues) + "\n")


def encoder_plan(nom, duree, delai, images, montage, largeur):
    hauteur = largeur * 16 // 9
    nombre = duree * FPS
    if delai is None:
        source = ("-i", str(images / f"{nom}_00.png"))
        zoom = f"min(1.047,1+0.047*on/{nombre})"
        filtre = (f"scale={largeur * 2}:{hauteur * 2},"
                  f"zoompan=z='{zoom}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':"
                  f"d={nombre}:s={largeur}x{hauteur}:fps={FPS}")
    else:
        sequence = montage / f"{nom}.ffconcat"
        lignes = ["ffconcat version 1.0"]
        for indice in range(13):
            chemin = images / f"{nom}_{indice:02d}.png"
            if not chemin.is_file():
                raise FileNotFoundError(chemin)
            # Une clé toutes les 250 ms, deux poses tenues aux extrémités.
            maintien = .25
            if indice == 0:
                maintien += delai
            if indice == 12:
                maintien = duree - delai - 3
            chemin_concat = str(chemin).replace("'", r"'\''")
            lignes += [f"file '{chemin_concat}'", f"duration {maintien:.3f}"]
        lignes.append(lignes[-2])
        sequence.write_text("\n".join(lignes) + "\n")
        source = ("-f", "concat", "-safe", "0", "-i", str(sequence))
        filtre = f"fps={FPS},scale={largeur}:{hauteur}:flags=lanczos"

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
    for nom, duree, delai in PLANS:
        print(nom, flush=True)
        encoder_plan(nom, duree, delai, images, montage, args.largeur)
    (montage / "plans.ffconcat").write_text(
        "ffconcat version 1.0\n" + "".join(f"file '{nom}.mp4'\n" for nom, _, _ in PLANS)
    )
    ffmpeg("-filter_threads", "2", "-f", "concat", "-i", "plans.ffconcat", "-i", str(mix),
           "-vf", "ass=titres.ass", "-t", str(DUREE), "-map", "0:v", "-map", "1:a",
           "-c:v", "libx264", "-threads", "4", "-crf", "20", "-preset", "fast",
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart",
           str(video), cwd=montage)


if __name__ == "__main__":
    main()
