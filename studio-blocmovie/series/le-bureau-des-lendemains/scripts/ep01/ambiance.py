"""Crée l'ambiance et les bruitages originaux avec NumPy, sans échantillons externes."""
import argparse
from pathlib import Path
import wave

import numpy as np

from chronologie import ATTERRISSAGE, DECROCHE, DUREE, DUREE_SONNERIE, SONNERIES


FREQ = 48000
PI2 = 2 * np.pi


def temps(duree):
    return np.arange(round(duree * FREQ)) / FREQ


def ajouter(sortie, signal, debut, gain, panoramique=0.0):
    i = round(debut * FREQ)
    gains = gain * np.sqrt((1 + np.array([-panoramique, panoramique])) / 2)
    sortie[i:i + len(signal)] += signal[:, None] * gains


def creer():
    rng = np.random.default_rng(617)
    t = temps(DUREE)
    mix = np.zeros((len(t), 2), dtype=np.float32)
    bruit = rng.standard_normal(len(t))
    pluie = np.convolve(bruit, np.ones(8) / 8, mode="same")
    pluie *= .64 + .36 * np.sin(.047 * t + .5) ** 2
    ajouter(mix, pluie, 0, .11, -.22)
    ajouter(mix, np.roll(pluie, 2909), 0, .085, .7)
    for frequence, gain in ((54.8, .064), (82.4, .027), (130.81, .021), (164.81, .016)):
        nappe = np.sin(PI2 * frequence * t + .45 * np.sin(.15 * t))
        nappe *= (.4 + .6 * np.sin(t * .17 + frequence) ** 2)
        ajouter(mix, nappe, 0, gain)
    for debut, frequence, gain, pan in (
        (.04, 138, .31, -.12), (.25, 690, .075, -.2), (6.02, 166, .078, -.52),
        (15.55, 470, .10, -.14), (ATTERRISSAGE, 286, .17, .0), (24.15, 520, .10, .0),
        (36.12, 157, .08, -.4), (DECROCHE, 750, .11, .52),
        (62.03, 111, .14, .02),
    ):
        local = temps(.95)
        impulsion = np.exp(-local * 11) * (1 - np.exp(-local * 400))
        note = np.sin(PI2 * frequence * local * (1 - .08 * local))
        note += .22 * np.sin(PI2 * frequence * 2.45 * local)
        ajouter(mix, impulsion * note, debut, gain, pan)
    local = temps(1.7)
    frottement = rng.standard_normal(len(local)) * (.54 + .46 * np.sin(PI2 * 29 * local))
    ajouter(mix, frottement * np.sin(np.pi * local / 1.7) ** 1.5, .02, .047, .10)
    for debut in SONNERIES:
        local = temps(DUREE_SONNERIE)
        enveloppe = np.minimum(local * 120, 1) * np.minimum((DUREE_SONNERIE - local) * 55, 1)
        oscillations = sum(np.sin(PI2 * freq * local) for freq in (427, 504, 868))
        anneau = (.65 + .35 * np.cos(PI2 * 22 * local)) * oscillations / 3
        ajouter(mix, enveloppe * anneau, debut, .34, .58)
    local = temps(8.7)
    souffle = np.diff(rng.standard_normal(len(local) + 1))
    ajouter(mix, souffle * np.minimum(1, local * 2) * np.minimum(1, (8.7 - local) * 2),
            DECROCHE, .012, .54)
    mix *= np.clip((DUREE - t) / .32, 0, 1)[:, None]
    return np.rint(np.clip(mix, -.95, .95) * 32767).astype("<i2")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sortie", type=Path)
    args = parser.parse_args()
    with wave.open(str(args.sortie), "wb") as sortie:
        sortie.setparams((2, 2, FREQ, 0, "NONE", "not compressed"))
        sortie.writeframes(creer().tobytes())
