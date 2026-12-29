#!/usr/bin/env python3
"""
Finds loud sounds that land on a quiet word, straight after the voice is made.

The mix keeps every word clear by turning a sound down while somebody speaks, and further under a softly spoken word. A blow
timed on such a word is then hardly heard. This works out how loud each important sound really ends up, with the same code as the
mix, and looks for a better moment close by. Prints a JSON list: [{"name", "t", "level", "better"}].

    python cue_check.py --voice out/voice.wav --sounds out/sounds.json
"""

import argparse
import json

import numpy as np
from mix_master import read_wav_stereo
from scene_sounds import SR, STRONG, heard_level, speech

# Below this share of the voice's usual level a blow is lost, on a phone above all.
LOST = .2
# How far a cue may move and still belong to what is seen, in seconds.
NEAR = .3


def check(plan, voice):
    found, said = [], speech(voice)
    for i, c in enumerate(plan.get("cues", [])):
        if c["name"] not in STRONG or c.get("soft"):
            continue
        level = heard_level(c, voice, i, said=said)
        if level >= LOST:
            continue
        tries = [(heard_level({**c, "t": c["t"] + d}, voice, i, said=said), abs(d), d) for d in np.arange(-NEAR, NEAR + .01, .05) if 0 <= c["t"] + d < len(voice) / SR]
        good = [q for q in tries if q[0] >= max(LOST, level * 1.5)]
        better = min(good, key=lambda q: q[1])[2] if good else None
        found.append({"name": c["name"], "t": c["t"], "level": round(float(level), 2), "better": None if better is None else round(float(c["t"] + better), 2)})
    return found


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--voice", required=True)
    p.add_argument("--sounds", required=True)
    a = p.parse_args()
    with open(a.sounds, encoding="utf-8") as f:
        print(json.dumps(check(json.load(f), read_wav_stereo(a.voice))))
