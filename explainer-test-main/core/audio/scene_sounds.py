#!/usr/bin/env python3
"""
Place and action sounds for story shorts, made offline from code. Same plan in, same sound out.

A plan is {"places": [{"name", "start", "end"}], "cues": [{"name", "t"}]}, in seconds.
story-sounds.mjs writes it; mix_master.py lays it under the voice with under_voice().
To add a sound, write a function and list it in PLACES (n, rng -> n x 2) or CUES (rng -> m x 2).
"""

import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from synth_audio import SR


def band(x, low, high, order=2):
    sos = signal.butter(order, [low, high], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def noise(n, rng, low, high):
    """Stereo noise between two pitches, level 1."""
    x = band(rng.standard_normal((n + SR // 4, 2)), low, high)[SR // 4:]
    return x / (np.sqrt((x ** 2).mean()) + 1e-9)


def drift(n, rng, every, low, high):
    """A smooth random line that changes about every `every` seconds."""
    k = max(4, int(n / SR / every) + 4)
    at = np.linspace(0, k - 1.001, n)
    v, i = rng.uniform(low, high, k + 1), at.astype(int)
    u = at - i
    u = u * u * (3 - 2 * u)
    return (v[i] * (1 - u) + v[i + 1] * u)[:, None]


def scatter(n, rng, per_second, make):
    """Drops short sounds at random moments."""
    out = np.zeros((n, 2))
    for at in np.sort(rng.integers(0, n, max(1, rng.poisson(per_second * n / SR)))):
        s = make()
        m = min(len(s), n - at)
        out[at:at + m] += s[:m]
    return out


def pan(x, p):
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], -1)


def room(x, rng, seconds=1.2, wet=.35, low=120, high=2500):
    """A hall made of fading noise, so hits have a space around them."""
    m = int(seconds * SR)
    tail = noise(m, rng, low, high) * np.exp(-np.arange(m) / SR * 5 / seconds)[:, None]
    tail /= np.sqrt((tail ** 2).sum(0)).max()
    y = np.stack([signal.fftconvolve(x[:, c], tail[:, c]) for c in (0, 1)], -1)
    y *= wet
    y[:len(x)] += x
    return y


# --- Places ---------------------------------------------------------------------------------

def wind(n, rng, low=1.0, whistle=.3):
    out = noise(n, rng, 90, 380) * drift(n, rng, 1.1, .35, 1) * low
    out += noise(n, rng, 350, 1100) * drift(n, rng, .8, .08, .55)
    # Thin tones that come and go where the wind meets rock
    for f in (620, 910):
        out += noise(n, rng, f * .96, f * 1.04) * drift(n, rng, .9, 0, 1) ** 3 * whistle
    return out


def marsh(n, rng):
    def bubble():
        m = int(rng.uniform(.05, .13) * SR)
        t = np.arange(m) / SR
        f = rng.uniform(170, 420) * (1 + rng.uniform(3, 7) * t)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * rng.uniform(25, 45)) * np.minimum(1, t * 400)
        return pan(x * rng.uniform(.6, 2.2), rng.uniform(-.7, .7))
    water = noise(n, rng, 300, 900) * drift(n, rng, .35, 0, .35)
    return wind(n, rng, .8, .08) * .7 + water + room(scatter(n, rng, 3.2, bubble), rng, .5, .3)[:n]


def rumble(n, rng):
    def thunder():
        m = int(2.6 * SR)
        t = np.arange(m)[:, None] / SR
        return noise(m, rng, 60, 420) * drift(m, rng, .16, .15, 1) * np.minimum(1, t * 5) * np.exp(-t * 1.5) * 2.2
    t = np.arange(n) / SR
    # Overtones up to 330 Hz keep it audible on a phone, which can't play the lowest notes.
    hum = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in ((55, .5, 0), (82.6, .4, 1), (110.7, .35, 2), (164.5, .22, 3), (221, .12, 4), (330, .06, 5)))
    return noise(n, rng, 45, 260) * drift(n, rng, .7, .4, 1) + hum[:, None] * drift(n, rng, 1.3, .4, .9) + scatter(n, rng, .3, thunder)


def fire(n, rng):
    def crackle():
        m = int(rng.uniform(.004, .02) * SR)
        x = rng.standard_normal(m) * np.exp(-np.arange(m) / m * 6)
        return pan(x * rng.exponential(1.1), rng.uniform(-.8, .8))
    roar = noise(n, rng, 60, 420) * drift(n, rng, .13, .45, 1) + noise(n, rng, 400, 1500) * drift(n, rng, .09, .05, .35)
    return roar + band(scatter(n, rng, 16, crackle), 900, 6500) * 2.4


def night(n, rng):
    t = np.arange(n) / SR
    out = wind(n, rng, .45, 0) * .5
    for f, rate, p in ((4150, 2.1, -.6), (4620, 1.7, .5)):
        chirp = np.maximum(0, np.sin(2 * np.pi * 34 * t)) * (np.sin(2 * np.pi * rate * t + f) > .25)
        chirp = signal.sosfilt(signal.butter(1, 90, fs=SR, output="sos"), chirp)
        out += pan(np.sin(2 * np.pi * f * t) * chirp * .22, p)
    return out


def sea(n, rng):
    t = np.arange(n)[:, None] / SR
    swell = .5 + .5 * np.sin(2 * np.pi * t / 3.7 + rng.uniform(0, 6))
    return noise(n, rng, 120, 700) * (.3 + .6 * swell) + noise(n, rng, 700, 3500) * swell ** 3 * .4


def banners(n, rng):
    flap = noise(n, rng, 180, 900) * drift(n, rng, .07, 0, 1) ** 3 * drift(n, rng, .7, 0, .9)
    return wind(n, rng, .7, .1) * .8 + flap


PLACES = {
    "rocky hills": wind, "dead marshes": marsh, "dark tower": rumble, "mount doom": fire,
    "village": night, "harbor": sea, "fortress": banners,
    # Bare hills and mountains: the same wind as the rocky hills
    "stone of erech": wind, "haunted mountain": wind,
    # Leaves stirring
    "dark forest": lambda n, rng: wind(n, rng, .5, .1) * .7 + noise(n, rng, 1800, 6000) * drift(n, rng, .5, .1, .9) * .3,
    "black gate": lambda n, rng: rumble(n, rng) * .7 + wind(n, rng, .6, .2) * .6,
}


# --- Actions --------------------------------------------------------------------------------

def sweep(rng, seconds, pitches, peak, width=1.7):
    """Air rushing past: noise whose pitch follows `pitches`, loudest at `peak` (0-1)."""
    n = int(seconds * SR)
    u = np.linspace(0, 1, n)
    centre = np.exp(np.interp(u, np.linspace(0, 1, len(pitches)), np.log(pitches)))
    steps = np.geomspace(min(pitches), max(pitches), 9)
    x = np.zeros((n, 2))
    for f in steps:
        x += noise(n, rng, f / width ** .5, f * width ** .5) * np.exp(-(np.log(centre / f) / .3) ** 2)[:, None]
    env = np.where(u < peak, (u / peak) ** 2.2, ((1 - u) / (1 - peak)) ** 2)
    return x * env[:, None]


def sword_swing(rng):
    air = sweep(rng, .34, (700, 1500, 3600, 1300), .55)
    t = np.arange(int(.8 * SR)) / SR
    steel = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in ((2130, .1, 7), (3390, .08, 9), (5270, .05, 13), (6840, .03, 17)))
    out = np.zeros((len(t), 2))
    out[:len(air)] = air
    return out + pan(steel * np.minimum(1, t * 40), .15)


def deep_hit(rng, seconds=1.0, fall=6.0):
    t = np.arange(int(seconds * SR)) / SR
    low = np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-t * 22)) / SR) * np.exp(-t * fall)
    body = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(105 + 150 * np.exp(-t * 30)) / SR)) * np.exp(-t * fall * 1.7) * .55
    knock = noise(len(t), rng, 150, 1400) * np.exp(-t * 48)[:, None] * .5
    return room(pan((low + body) * np.minimum(1, t * 900), 0) * 1.4 + knock, rng, 1.3, .4)


def low_boom(rng):
    x = deep_hit(rng, 1.8, 2.6)
    t = np.arange(len(x)) / SR
    growl = sum(np.sin(2 * np.pi * f * t + f) for f in (73, 77.5, 146, 154, 219)) * np.exp(-t * 1.8) * np.minimum(1, t * 6) * .16
    return x * .8 + growl[:, None]


def ring_shimmer(rng):
    t = np.arange(int(2.2 * SR)) / SR
    out = np.zeros((len(t), 2))
    for i, f in enumerate((587.3, 880, 1174.7, 1760, 2349.3, 3520)):
        late = np.clip((t - i * .07) / .35, 0, 1)
        for side in (-1, 1):
            tone = np.sin(2 * np.pi * f * (1 + side * .0017) * t + rng.uniform(0, 6))
            out += pan(tone * late ** 2 * np.exp(-np.maximum(0, t - .55) * (1.8 + i * .35)) * (1 + .3 * np.sin(2 * np.pi * (5 + i) * t)) * .26 / (1 + i * .45), side * .6)
    return room(out, rng, 1.4, .5, 500, 6000)


def paper_slide(rng):
    n = int(.26 * SR)
    grain = drift(n, rng, .012, .3, 1)
    return sweep(rng, .26, (1500, 3200, 4600), .4) * grain


def cloth_rustle(rng):
    n = int(.36 * SR)
    return sweep(rng, .36, (500, 1100, 700), .35) * drift(n, rng, .03, .15, 1)


def footsteps(rng):
    out = np.zeros((int(1.15 * SR), 2))
    for i, at in enumerate((0, .46, .92)):
        t = np.arange(int(.2 * SR)) / SR
        thud = np.sin(2 * np.pi * np.cumsum(75 + 70 * np.exp(-t * 40)) / SR) * np.exp(-t * 32)
        step = pan(thud, .1 if i % 2 else -.1) + noise(len(t), rng, 500, 3200) * (np.exp(-t * 38) * .22)[:, None] * drift(len(t), rng, .01, .2, 1)
        s = int(at * SR)
        out[s:s + len(step)] += step
    return out


def footstep(rng):
    """One foot coming down, for a picture whose steps have their own timing."""
    return footsteps(rng)[:int(.25 * SR)]


def ring_out(t, rng, parts):
    """A struck thing: (pitch, level, how fast it dies) for each of its tones."""
    return sum(a * np.sin(2 * np.pi * f * rng.uniform(.98, 1.02) * t + rng.uniform(0, 6)) * np.exp(-t * d) for f, a, d in parts)


WOOD = ((235, .8, 24), (410, .7, 30), (690, .5, 38), (1130, .35, 48), (1870, .2, 65))


def axe_chop(rng):
    t = np.arange(int(.5 * SR)) / SR
    bite = noise(len(t), rng, 900, 6000) * np.exp(-t * 95)[:, None] * .9
    thud = np.sin(2 * np.pi * np.cumsum(85 + 120 * np.exp(-t * 45)) / SR) * np.exp(-t * 20)
    def chip():
        u = np.arange(int(.03 * SR)) / SR
        return pan(ring_out(u, rng, ((rng.uniform(1500, 3200), .5, 160),)), rng.uniform(-.6, .6))
    chips = scatter(len(t), rng, 22, chip) * (np.clip((t - .07) / .03, 0, 1) * np.exp(-t * 7))[:, None]
    return room((pan(ring_out(t, rng, WOOD) + thud * .8, -.1)) * np.minimum(1, t * 1500)[:, None] + bite + chips, rng, .7, .25)


def wood_creak(rng, seconds=.8):
    """Wood under strain: it sticks and slips, faster and faster."""
    n = int(seconds * SR)
    u = np.linspace(0, 1, n)
    slips = np.zeros(n)
    at = 0.0
    while at < seconds - .02:
        slips[int(at * SR)] = rng.uniform(.5, 1)
        at += rng.uniform(.75, 1.25) / np.interp(at / seconds, (0, .45, .8, 1), (24, 52, 90, 60))
    t = np.arange(int(.05 * SR)) / SR
    body = ring_out(t, rng, ((310, .8, 80), (560, .8, 90), (930, .6, 110), (1480, .4, 140), (2300, .2, 170)))
    x = signal.fftconvolve(slips, body)[:n] * np.sin(np.pi * u ** .7) ** .7
    return room(pan(x, -.1), rng, .6, .25)


def tree_crash(rng):
    """A great tree strikes the ground: the blow, breaking boughs, then leaves settling."""
    n = int(1.7 * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    hit = deep_hit(rng, 1.2, 4.0)
    m = min(n, len(hit))
    out[:m] += hit[:m] * 1.1
    def crack():
        u = np.arange(int(.07 * SR)) / SR
        k = rng.uniform(.7, 1.6)
        return pan(ring_out(u, rng, [(f * k, a, d * 1.6) for f, a, d in WOOD]) + rng.standard_normal(len(u)) * np.exp(-u * 150) * .5, rng.uniform(-.8, .8)) * rng.uniform(.3, 1)
    out += scatter(n, rng, 42, crack) * np.exp(-t * 4.2)[:, None] * .9
    out += noise(n, rng, 1400, 6500) * drift(n, rng, .05, .3, 1) * (np.minimum(1, t * 14) * np.exp(-t * 3.2))[:, None] * .5
    return out


def throat(n, rng, pitch, formants, rough=.05):
    """One deep voice. pitch is its height over time; formants are (pitch, level) of the open mouth."""
    wobble = 1 + rough * (drift(n, rng, .018, -1, 1)[:, 0] + .6 * drift(n, rng, .11, -1, 1)[:, 0])
    ph = np.cumsum(pitch * wobble) / SR
    buzz = 2 * (ph % 1) - 1 + rng.standard_normal(n) * .12
    return sum(a * band(buzz, f * .82, f * 1.2) for f, a in formants)


def roar(rng):
    """Many Ents roaring at once: deep, open throats that rise fast and die away."""
    n = int(1.35 * SR)
    t = np.arange(n) / SR
    u = t / t[-1]
    out = np.zeros((n, 2))
    for i in range(7):
        late = rng.uniform(0, .07) if i else 0
        f0 = rng.uniform(62, 118) * np.interp(u, (0, .16, .5, 1), (.72, 1.16, 1.04, .62))
        x = throat(n, rng, f0, ((520, 1), (860, .9), (1500, .35), (2500, .25)), .09)
        env = np.clip((t - late) / .07, 0, 1) ** 1.5 * np.interp(u, (0, .45, 1), (1, .8, 0))
        out += pan(np.tanh(x * 3) * env, 0 if not i else rng.uniform(-.8, .8)) * (1 if not i else .5)
    out += noise(n, rng, 250, 2200) * (np.clip(t / .09, 0, 1) * np.interp(u, (0, .3, 1), (1, .6, 0)))[:, None] * .22
    return room(out, rng, 1.4, .4)


def deep_voices(rng):
    """Slow, low talk with no words in it."""
    n = int(2.0 * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for p in (-.6, .1, .65):
        f0 = rng.uniform(66, 96) * drift(n, rng, .35, .85, 1.2)[:, 0]
        vowel = drift(n, rng, .2, 0, 1)[:, 0]
        x = throat(n, rng, f0, ((330, 1), (640, .4)), .03) * vowel + throat(n, rng, f0, ((480, 1), (900, .5)), .03) * (1 - vowel)
        out += pan(x * drift(n, rng, .15, 0, 1)[:, 0] ** 1.5, p)
    return room(out * np.minimum(1, np.minimum(t * 8, (t[-1] - t) * 4))[:, None], rng, .9, .35)


def heavy_step(rng):
    """One footfall of something huge."""
    t = np.arange(int(.75 * SR)) / SR
    low = np.tanh(2 * np.sin(2 * np.pi * np.cumsum(62 + 95 * np.exp(-t * 26)) / SR)) * np.exp(-t * 9)
    knock = ring_out(t, rng, ((150, .6, 16), (235, .5, 22), (340, .3, 30)))
    earth = noise(len(t), rng, 250, 2600) * drift(len(t), rng, .012, .1, 1) * (np.exp(-t * 17) * .4)[:, None]
    return room(pan((low + knock) * np.minimum(1, t * 500), 0) + earth, rng, .9, .3)


def leaves_rustle(rng):
    n = int(.7 * SR)
    u = np.linspace(0, 1, n)[:, None]
    return noise(n, rng, 1700, 7000) * drift(n, rng, .028, 0, 1) ** 1.6 * np.sin(np.pi * u ** .6)


STONE = ((180, .9, 30), (330, .8, 38), (610, .6, 50), (1050, .4, 70), (1900, .25, 95))


def rock_knock(rng, size=1.0):
    """One stone striking another. A bigger size is deeper and longer."""
    t = np.arange(int(.12 * size * SR)) / SR
    x = ring_out(t, rng, [(f / size, a, d / size) for f, a, d in STONE]) + rng.standard_normal(len(t)) * np.exp(-t * 170 / size) * .5
    return pan(x, rng.uniform(-.8, .8)) * rng.uniform(.35, 1)


def stone_crack(rng):
    """A crack runs through stone: sharp snaps close together, grit after them."""
    n = int(.8 * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    at = 0.0
    for i in range(7):
        s = rock_knock(rng, 1.5 if i == 0 else rng.uniform(.6, 1.1)) * (1.4 if i == 0 else .8 * .8 ** i)
        a = int(at * SR)
        out[a:a + len(s)] += s
        at += rng.uniform(.012, .05) * (1 + i * .4)
    grit = noise(n, rng, 900, 5000) * drift(n, rng, .012, 0, 1) ** 2 * np.exp(-t * 6)[:, None] * .3
    return room(out + grit, rng, .8, .3)


def wall_crash(rng):
    """A great wall bursts: the blow, blocks tumbling and landing, then rubble settling."""
    n = int(2.0 * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    hit = deep_hit(rng, 1.4, 3.4)
    m = min(n, len(hit))
    out[:m] += hit[:m]
    out += scatter(n, rng, 34, lambda: rock_knock(rng, rng.uniform(.8, 2.4))) * np.exp(-t * 2.1)[:, None] * .9
    out += noise(n, rng, 120, 1500) * drift(n, rng, .06, .3, 1) * (np.minimum(1, t * 25) * np.exp(-t * 3.2))[:, None] * .6
    return room(out, rng, 1.2, .3)


def stones_land(rng):
    """Heavy blocks hit the ground one after another."""
    n = int(1.0 * SR)
    out = np.zeros((n, 2))
    at = 0.0
    for i in range(6):
        s = rock_knock(rng, rng.uniform(1.8, 3.0))
        t = np.arange(int(.3 * SR)) / SR
        thud = pan(np.sin(2 * np.pi * np.cumsum(70 + 80 * np.exp(-t * 40)) / SR) * np.exp(-t * 18), rng.uniform(-.5, .5))
        for x, g in ((s, .7), (thud, .9)):
            a = int(at * SR)
            m = min(len(x), n - a)
            out[a:a + m] += x[:m] * g * .86 ** i
        at += rng.uniform(.05, .16)
    return room(out, rng, .8, .3)


def fire_burst(rng):
    """Fire leaps up: a soft rush that swells at once, a low push under it, then crackle."""
    n = int(1.3 * SR)
    t = np.arange(n) / SR
    env = (np.minimum(1, t / .07) * np.exp(-np.maximum(0, t - .07) * 3.2))[:, None]
    rush = noise(n, rng, 140, 1500) * drift(n, rng, .05, .6, 1.1) * env
    air = noise(n, rng, 1500, 5000) * env ** 2 * .22
    push = pan(np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-t * 9)) / SR) * np.minimum(1, t / .03) * np.exp(-t * 4.5), 0)
    spit = noise(n, rng, 1800, 7000) * (drift(n, rng, .009, 0, 1) ** 7) * np.exp(-t * 1.8)[:, None] * 1.1
    return room(rush * .55 + air + push * 1.2 + spit, rng, .9, .25)


def steam_hiss(rng):
    """Fire drowned: a sharp spit of steam that thins out, with bubbles under it."""
    n = int(1.5 * SR)
    t = np.arange(n) / SR
    env = (np.minimum(1, t / .025) * (.75 * np.exp(-t * 3.4) + .25 * np.exp(-t * 1.5)))[:, None]
    hiss = noise(n, rng, 2600, 9000) * drift(n, rng, .06, .55, 1.1) * env
    body = noise(n, rng, 700, 2400) * env ** 1.4 * .5

    def bubble():
        m = int(rng.uniform(.03, .07) * SR)
        s = np.arange(m) / SR
        return pan(np.sin(2 * np.pi * np.cumsum(rng.uniform(260, 520) * (1 + s * 7)) / SR) * np.sin(np.pi * s * SR / m), rng.uniform(-.5, .5)) * rng.uniform(.3, .8)
    return room(hiss * .5 + body + scatter(n, rng, 16, bubble) * np.exp(-t * 1.6)[:, None] * .5, rng, .7, .2)


def blade_scrape(rng):
    """Steel dragged along something it cannot cut: a dry rasp that stutters, with the blade singing under it."""
    n = int(1.3 * SR)
    t = np.arange(n) / SR
    env = np.minimum(1, t / .03) * np.minimum(1, (1.3 - t) / .35) ** 1.5
    catch = drift(n, rng, .018, .15, 1) ** 1.6
    rasp = noise(n, rng, 1500, 6500) * catch * .8 + noise(n, rng, 300, 1100) * catch * .45
    slide = 1 + .06 * t / 1.3
    steel = sum(a * np.sin(2 * np.pi * np.cumsum(f * slide) / SR) for f, a in ((1870, .1), (2790, .08), (4310, .05))) * (.35 + .65 * catch[:, 0])
    return room((rasp + pan(steel, .1)) * env[:, None], rng, .6, .22)


def jaws_snap(rng):
    """Teeth meet: a hard dry click, a lower knock, and a second click just after."""
    n = int(.3 * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for at, g, f in ((0.0, 1.0, 1150), (.034, .55, 1500)):
        a = int(at * SR)
        s = t[:n - a]
        click = np.sin(2 * np.pi * f * s) * np.exp(-s * 95) + .6 * np.sin(2 * np.pi * f * 2.7 * s) * np.exp(-s * 160)
        out[a:] += pan(click, 0) * g + noise(n - a, rng, 1800, 7000) * np.exp(-s * 170)[:, None] * g * .4
    out += pan(np.sin(2 * np.pi * 170 * t) * np.exp(-t * 32), 0) * .9
    return room(out, rng, .4, .2)


def long_fall(rng):
    """Air rushing past something that drops away: the pitch sinks as it fades."""
    n = int(1.6 * SR)
    u = np.arange(n) / n
    low = noise(n, rng, 180, 520)
    mid = noise(n, rng, 520, 1300)
    high = noise(n, rng, 1300, 3000)
    up, down = np.minimum(1, u / .12), (1 - u) ** 1.2
    x = high * (np.clip(1 - u / .35, 0, 1) * .45)[:, None] + mid * (np.exp(-((u - .35) / .22) ** 2) * .7)[:, None] + low * np.clip((u - .15) / .4, 0, 1)[:, None]
    return x * (up * down)[:, None] * drift(n, rng, .09, .75, 1.1)


def wing_beat(rng):
    """One stroke of a very large wing: a soft thump of air, then feathers sweeping after it."""
    n = int(.62 * SR)
    t = np.arange(n) / SR
    puff = np.sin(2 * np.pi * np.cumsum(44 + 50 * np.exp(-t * 14)) / SR) * np.minimum(1, t / .04) * np.exp(-t * 8)
    air = sweep(rng, .62, (170, 420, 760, 240), .34, 2.4)
    feathers = noise(n, rng, 1200, 4200) * (drift(n, rng, .022, .1, 1) ** 2) * np.exp(-((t - .24) / .13) ** 2)[:, None] * .28
    return room(pan(puff, 0) * .9 + air * 1.1 + feathers, rng, .6, .2)


def monster_growl(rng):
    """A huge beast warning someone off: a deep rattle in the chest that swells, then sinks."""
    n = int(1.15 * SR)
    t = np.arange(n) / SR
    u = t / t[-1]
    out = np.zeros((n, 2))
    for i, p in enumerate((0, -.45, .45)):
        f0 = (54 + 7 * i) * np.interp(u, (0, .35, 1), (.85, 1.12, .7))
        x = throat(n, rng, f0, ((240, 1), (430, .9), (760, .5), (1300, .22)), .13)
        # The rattle: the throat opens and shuts some twenty times a second
        rattle = .35 + .65 * np.clip(np.sin(2 * np.pi * np.cumsum(23 + 5 * drift(n, rng, .1, -1, 1)[:, 0]) / SR), 0, 1)
        out += pan(np.tanh(x * 2.6) * rattle, p) * (1 if not i else .5)
    out += noise(n, rng, 300, 1500) * .1
    return room(out * (np.minimum(1, t / .14) * np.interp(u, (0, .55, 1), (1, .85, 0)))[:, None], rng, .9, .3)


def monster_breath(rng):
    """One slow breath of something enormous asleep: air drawn in, a hush, then a long rumbling sigh. It stops dead, so a scene can go quiet."""
    n = int(1.75 * SR)
    t = np.arange(n) / SR
    draw = np.interp(t, (0, .1, .5, .68), (0, .5, 1, 0)) ** 1.3
    sigh = np.interp(t, (.78, .95, 1.25, 1.7), (0, 1, .7, 0))
    air = noise(n, rng, 500, 1700) * draw[:, None] * .5 + noise(n, rng, 260, 1000) * sigh[:, None] * .9
    f0 = 46 * drift(n, rng, .3, .92, 1.08)[:, 0]
    chest = np.tanh(2 * throat(n, rng, f0, ((210, 1), (390, .7), (650, .3)), .1)) * sigh * .6
    return air * drift(n, rng, .05, .8, 1.1) + pan(chest, 0)


def cry(rng, seconds, pitch, partials, rough, breath):
    """A voice that is no man's: `pitch` over the length, with overtones, a rasp and breath."""
    n = int(seconds * SR)
    u = np.linspace(0, 1, n)
    f = np.interp(u, np.linspace(0, 1, len(pitch)), pitch) * (1 + rough * (drift(n, rng, .012, -1, 1)[:, 0]))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(a * np.sin(k * ph + k) for k, a in partials)
    env = np.minimum(1, u / .06) * np.clip((1 - u) / .35, 0, 1) ** 1.3
    return pan(np.tanh(1.5 * x) * env, 0) + noise(n, rng, 1800, 6500) * (env * breath)[:, None]


def eagle_cry(rng):
    """High and clear, falling at the end."""
    x = cry(rng, .85, (1500, 2350, 2500, 2050, 1500), ((1, .7), (2, .35), (3, .16)), .035, .22)
    return room(x, rng, 1.4, .4)


def wraith_shriek(rng):
    """A long thin wail that climbs and breaks, with a second voice just out of tune."""
    a = cry(rng, 1.35, (620, 1250, 1780, 1690, 1840, 900), ((1, .6), (2, .4), (3, .3), (5, .12)), .05, .3)
    b = cry(rng, 1.35, (655, 1190, 1890, 1770, 1700, 840), ((1, .5), (2, .3), (4, .16)), .06, .2)
    return room((a + b) * .6, rng, 1.8, .55)


def arrow_flight(rng):
    """Two or three arrows hissing past, one after another."""
    out = np.zeros((int(.75 * SR), 2))
    for at, side, g in ((0.0, -.6, .8), (.13, .5, 1.0), (.27, -.1, .6)):
        s = sweep(rng, .36, (1500, 3900, 4600, 1700), .42, 1.4)
        a = int(at * SR)
        out[a:a + len(s)] += s * np.array([1 - max(0, side), 1 + min(0, side)]) * g
    return out


# The moments a story turns on. They may come closer to the voice than the rest; the words stay clear.
STRONG = {"stone crack", "wall crash", "axe chop", "tree crash", "roar", "deep hit", "sword swing", "fire burst", "jaws snap", "wraith shriek"}

# name: (sound, loudest level against the voice's usual level)
CUES = {
    "fire burst": (fire_burst, 1.7), "jaws snap": (jaws_snap, 1.5), "long fall": (long_fall, .8), "steam hiss": (steam_hiss, 1.1), "blade scrape": (blade_scrape, .9),
    "wing beat": (wing_beat, 1.0), "monster growl": (monster_growl, 1.1), "monster breath": (monster_breath, .8), "eagle cry": (eagle_cry, .8), "wraith shriek": (wraith_shriek, .9), "arrow flight": (arrow_flight, .8),
    "stone crack": (stone_crack, 1.3), "wall crash": (wall_crash, 2.3), "stones land": (stones_land, 1.2),
    "axe chop": (axe_chop, 1.6), "wood creak": (wood_creak, .7), "tree crash": (tree_crash, 2.2), "roar": (roar, 2.0),
    "deep voices": (deep_voices, .5), "heavy step": (heavy_step, 1.1), "leaves rustle": (leaves_rustle, .4),
    "sword swing": (sword_swing, 1.0), "deep hit": (deep_hit, 2.2), "low boom": (low_boom, 1.2),
    "ring shimmer": (ring_shimmer, .75), "paper slide": (paper_slide, .4), "cloth rustle": (cloth_rustle, .3),
    "footsteps": (footsteps, .6), "footstep": (footstep, .6),
}


def loud(x, seconds=.05):
    """Loudness over time, both sides together."""
    m = max(1, int(seconds * SR))
    p = np.cumsum(np.insert((x ** 2).mean(1), 0, 0))
    i = np.arange(len(x))
    a, b = np.maximum(0, i - m // 2), np.minimum(len(x), i + m // 2 + 1)
    return np.sqrt(np.maximum(0, p[b] - p[a]) / (b - a))


def render(plan, n, wanted=None):
    """The places and the actions, each n x 2. Places have level 1; actions peak at their own level.
    wanted(name) picks which actions to make."""
    beds, acts = np.zeros((n, 2)), np.zeros((n, 2))
    fade = int(.12 * SR)
    for i, p in enumerate(plan.get("places", [])):
        if p["name"] not in PLACES:
            raise SystemExit(f"There is no place sound called \"{p['name']}\"")
        # Neighbours overlap a little, so one place melts into the next.
        a, b = max(0, int(p["start"] * SR) - fade), min(n, int(p["end"] * SR) + fade)
        if b - a < 2:
            continue
        x = PLACES[p["name"]](b - a, np.random.default_rng(1000 + i))
        # Level by what a phone can play, so deep places aren't lost there
        x /= 1.3 * np.sqrt((band(x, 140, 8000) ** 2).mean()) + 1e-9
        k = min(2 * fade, (b - a) // 2)
        ramp = np.sin(np.linspace(0, np.pi / 2, k))[:, None]
        # The first and last edges are short: the video loops.
        edge = min(k, int(.015 * SR))
        quick = np.linspace(0, 1, edge)[:, None]
        if a: x[:k] *= ramp
        else: x[:edge] *= quick
        if b < n: x[-k:] *= ramp[::-1]
        else: x[-edge:] *= quick[::-1]
        beds[a:b] += x
    for i, c in enumerate(plan.get("cues", [])):
        if c["name"] not in CUES:
            raise SystemExit(f"There is no sound called \"{c['name']}\"")
        if wanted and not wanted(c["name"]):
            continue
        make, level = CUES[c["name"]]
        level *= .5 if c.get("soft") else 1
        x = make(np.random.default_rng(2000 + i * 17))
        x *= level / (loud(x).max() + 1e-9)
        at = max(0, int(c["t"] * SR))
        m = min(len(x), n - at)
        if m > 0:
            acts[at:at + m] += x[:m]
    tail = int(.03 * SR)
    acts[-tail:] *= np.linspace(1, 0, tail)[:, None]
    return beds, acts


def speech(voice):
    """How loud the voice is over time, its usual level, and the level a sound under it is judged by."""
    v = loud(voice, .15)
    usual = np.sqrt((v[v > max(.004, v.max() * .1)] ** 2).mean()) if v.max() > .004 else .1
    # A soft word between loud ones ("took the Ring") must be judged by its own level, not its neighbours'
    # The floor is about 29 dB under the usual voice: a higher one let a heavy step cover a whispered "the"
    soft = np.where(v > usual * .12, np.minimum(v, np.maximum(loud(voice, .08), usual * .035)), v)
    return v, usual, soft


def heard_level(cue, voice, seed=0, strong_db=-5.0, said=None):
    """The loudest one strong cue gets in its first moments once the voice has turned it down, against the voice's usual level.
    said is speech(voice), when it is known already."""
    make, level = CUES[cue["name"]]
    a, b = max(0, int((cue["t"] - .5) * SR)), min(len(voice), int((cue["t"] + 1) * SR))
    x = make(np.random.default_rng(2000 + seed * 17))
    x = x * level / (loud(x).max() + 1e-9)
    full, at = np.zeros((b - a, 2)), max(0, int(cue["t"] * SR)) - a
    m = min(len(x), len(full) - at)
    if m <= 0:
        return 0.0
    full[at:at + m] = x[:m]
    v, usual, soft = said or speech(voice)
    out = loud(hold(full * usual, v[a:b], usual, strong_db, soft[a:b])) / usual
    # The strike itself, not a tail that comes up again after the word
    k = int(np.argmax(loud(full)))
    return float(out[max(0, k - int(.12 * SR)):k + int(.12 * SR)].max())


def under_voice(plan, voice, bed_db=-21.0, act_db=-9.0, strong_db=-5.0):
    """Both layers at levels that leave every word clear. voice is n x 2."""
    beds, acts = render(plan, len(voice), lambda name: name not in STRONG)
    _, strong = render({"cues": plan.get("cues", [])}, len(voice), STRONG.__contains__)
    v, usual, soft = speech(voice)
    # During speech each layer stays this far below the voice; between words it keeps its own level.
    return hold(beds * usual * 10 ** (bed_db / 20), v, usual, -12.0, soft) + hold(acts * usual, v, usual, act_db, soft) + hold(strong * usual, v, usual, strong_db, soft)


def hold(x, v, usual, below, soft):
    # A footstep is over in a moment, so its loudest instant counts too, not only the average round it
    heard = np.maximum(loud(x, .15), loud(x, .06))
    limit = np.where(v > usual * .12, soft * 10 ** (below / 20) / (heard + 1e-9), 1)
    # Turn down just before a word, never after it has begun
    w = int(.04 * SR)
    limit = minimum_filter1d(np.minimum(1, limit), 2 * w + 1)
    return x * uniform_filter1d(limit, w)[:, None]
