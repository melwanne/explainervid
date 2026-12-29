"""Time the words of a finished recording against its script, entirely on this computer.

For voices that come without word times, such as ElevenLabs. Windows' built-in offline voice
reads the same script; it knows when it says each word. Matching the sound of the two
recordings (MFCC + dynamic time warping) carries those times over. Pauses are trimmed first.

python core/audio/align_voice.py --audio in.mp3 --script-file narration.txt --engine elevenlabs
    --voice Arthur --out-wav voice.wav --out-json captions.json --out-srt captions.srt
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import wave
import numpy as np
from scipy.fft import dct

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tts_align import group_words_to_cues, trim_dead_air, write_srt  # noqa: E402

RATE, HOP = 16000, 160  # 10 ms steps
LATE = 0.1  # seconds a sentence may be from its sound before the times are not trusted
SPEAK = r"""
$ErrorActionPreference='Stop'
$TextFile=$env:ALIGN_TEXT;$Wav=$env:ALIGN_WAV;$Out=$env:ALIGN_OUT
Add-Type -AssemblyName System.Speech
$s=New-Object System.Speech.Synthesis.SpeechSynthesizer
$v=$s.GetInstalledVoices()|Where-Object{$_.VoiceInfo.Culture.Name -eq 'en-GB'}|Select-Object -First 1
if(-not $v){$v=$s.GetInstalledVoices()|Where-Object{$_.VoiceInfo.Culture.Name -like 'en*'}|Select-Object -First 1}
$s.SelectVoice($v.VoiceInfo.Name)
# The reported times are only right at 16 kHz.
$f=New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000,[System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,[System.Speech.AudioFormat.AudioChannel]::Mono)
$s.SetOutputToWaveFile($Wav,$f)
Register-ObjectEvent -InputObject $s -EventName SpeakProgress -SourceIdentifier word|Out-Null
$p=$s.SpeakAsync([IO.File]::ReadAllText($TextFile))
while(-not $p.IsCompleted){Start-Sleep -Milliseconds 50}
Start-Sleep -Milliseconds 200
$rows=Get-Event -SourceIdentifier word|ForEach-Object{[string]::Format([Globalization.CultureInfo]::InvariantCulture,'[{0},{1}]',$_.SourceEventArgs.CharacterPosition,$_.SourceEventArgs.AudioPosition.TotalSeconds)}
Unregister-Event -SourceIdentifier word;Get-Event|Remove-Event;$s.Dispose()
[IO.File]::WriteAllText($Out,'['+($rows -join ',')+']')
exit 0
"""


def to_wav(src, dst):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", src, "-ar", "48000", "-ac", "2", dst], check=True)


def mono16k(path):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
                         check=True, stdout=subprocess.PIPE).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def features(x):
    n = 1 + max(0, len(x) - 400) // HOP
    frames = np.stack([x[i * HOP:i * HOP + 400] for i in range(n)]) * np.hanning(400)
    power = np.abs(np.fft.rfft(frames, 512)) ** 2
    mel = np.linspace(0, 2595 * np.log10(1 + 7600 / 700), 34)
    hz = np.floor(513 * 700 * (10 ** (mel / 2595) - 1) / RATE).astype(int)
    bank = np.zeros((32, 257))
    for m in range(32):
        a, b, c = hz[m], max(hz[m + 1], hz[m] + 1), max(hz[m + 2], hz[m] + 2)
        bank[m, a:b] = np.linspace(0, 1, b - a, endpoint=False)
        bank[m, b:c] = np.linspace(1, 0, c - b, endpoint=False)
    f = dct(np.log(power @ bank.T + 1e-7), axis=1, norm="ortho")[:, :13]
    f = (f - f.mean(0)) / (f.std(0) + 1e-9)
    f[:, 0] *= 1.6  # loudness marks pauses and syllables
    return np.hstack([f, 0.7 * np.gradient(f, axis=0)])


def warp(a, b):
    """For each step of a, the matching step of b."""
    cost = np.sqrt(np.maximum(0, (a * a).sum(1)[:, None] + (b * b).sum(1)[None] - 2 * a @ b.T))
    n, m = cost.shape
    total = np.full((n + 1, m + 1), np.inf)
    total[0, 0] = 0
    for s in range(2, n + m + 1):
        i = np.arange(max(1, s - m), min(n, s - 1) + 1)
        j = s - i
        best = np.minimum(total[i - 1, j - 1], np.minimum(total[i - 1, j], total[i, j - 1]) + 1.2)
        total[i, j] = cost[i - 1, j - 1] + best
    i, j, hits = n, m, [[] for _ in range(n)]
    while i > 0 and j > 0:
        hits[i - 1].append(j - 1)
        step = np.argmin([total[i - 1, j - 1], total[i - 1, j] + 1.2, total[i, j - 1] + 1.2])
        if step != 2:
            i -= 1
        if step != 1:
            j -= 1
    return np.array([np.mean(h) if h else 0 for h in hits])


def loudness(x):
    n = max(1, len(x) // HOP)
    return np.sqrt((x[:n * HOP].reshape(n, HOP) ** 2).mean(1))


def reference(text, tmp):
    """The offline voice's recording, pauses trimmed, and the start of every word in it."""
    txt, raw, times = (os.path.join(tmp, n) for n in ("text.txt", "raw.wav", "times.json"))
    with open(txt, "w", encoding="utf-8") as f:
        f.write(text)
    subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command", SPEAK], check=True, timeout=120,
                   env={**os.environ, "ALIGN_TEXT": txt, "ALIGN_WAV": raw, "ALIGN_OUT": times})
    with open(times, encoding="utf-8-sig") as f:
        marks = {int(at): float(sec) for at, sec in json.load(f)}
    tokens = [(m.start(), m.group()) for m in re.finditer(r"\S+", text)]
    missing = [w for at, w in tokens if at not in marks]
    if missing:
        raise SystemExit(f"The offline voice gave no time for: {', '.join(missing)}")
    wav = os.path.join(tmp, "ref.wav")
    to_wav(raw, wav)
    words = [{"text": w, "start": marks[at], "end": marks[at] + 0.05} for at, w in tokens]
    _, words, _ = trim_dead_air(wav, words, [], max_pause=0.16)
    return mono16k(wav), words


def given(times, audio, out_wav, max_pause):
    """Word times the voice service sent with the recording, one start and end per character."""
    with open(times, encoding="utf-8") as f:
        a = json.load(f)["alignment"]
    chars, first, last = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
    words, word = [], None
    for c, s, e in zip(chars, first, last):
        if c.isspace():
            word = None
            continue
        if word is None:
            word = {"text": "", "start": s, "end": e}
            words.append(word)
        word["text"] += c
        # A mark such as a full stop can be given the whole pause after it.
        if c.isalnum() or len(word["text"]) == 1:
            word["end"] = e
    to_wav(audio, out_wav)
    dur, words, _ = trim_dead_air(out_wav, words, [], max_pause=max_pause)
    for k, w in enumerate(words):
        start = max(w["start"], words[k - 1]["start"] + 0.01 if k else 0)
        words[k] = {"text": w["text"], "start": round(start, 3), "end": round(min(dur, max(w["end"], start + 0.03)), 3)}
    # The service can end a word while it still sounds, so each lasts until the recording goes quiet.
    level = loudness(mono16k(out_wav))
    quiet, rises = resumes(level)
    # A sentence starts where its sound does, when the service was only slightly off.
    for before, w in zip(words, words[1:]):
        near = min(rises, key=lambda r: abs(r / 100 - w["start"]), default=None) if before["text"][-1] in ".!?" else None
        if near is not None and abs(near / 100 - w["start"]) <= LATE and before["start"] + 0.03 < near / 100 < w["end"]:
            w["start"] = near / 100
            before["end"] = min(before["end"], w["start"])
    for w, after in zip(words, words[1:]):
        i, stop = int(w["end"] * 100), min(len(quiet), int(after["start"] * 100))
        # As in resumes(): a shorter hush is only lips or tongue closing before a last "d" or "p".
        while i < stop and not quiet[i:i + 9].all():
            i += 1
        w["end"] = round(min(after["start"], max(w["end"], i / 100)), 3) if after["start"] > w["end"] else w["end"]
    return dur, words, []


def resumes(level):
    """Which 10 ms steps are quiet, and where speech resumes after a real pause; the closed lips
    inside a "d" or "k" are shorter."""
    quiet = level < max(0.004, np.percentile(level, 90) * 0.06)
    return quiet, [i for i in range(9, len(quiet)) if not quiet[i] and quiet[i - 9:i].all()]


def drift(words, wav):
    """How far, at worst, a sentence's time is from where speech is heard to resume. In seconds."""
    _, rises = resumes(loudness(mono16k(wav)))
    starts = [w["start"] for before, w in zip(words, words[1:]) if before["text"][-1] in ".!?"]
    return max((min(abs(r / 100 - s) for r in rises) for s in starts), default=0) if rises else 0


def checked(times, audio, script, out_wav, max_pause):
    """The service's word times, unless the recording shows they drifted; then our own, for free.
    Good times stay within 0.05 s of the sound. Returns a note on what was done as well."""
    made = given(times, audio, out_wav, max_pause)
    off = drift(made[1], out_wav)
    if off <= LATE:
        return *made, None
    note = {"drift": round(float(off), 2), "corrected": False}
    try:
        with tempfile.TemporaryDirectory() as tmp:
            wav = os.path.join(tmp, "voice.wav")
            ours = align(audio, script, wav, max_pause)
            note["corrected"] = bool(drift(ours[1], wav) <= LATE)
    except (SystemExit, OSError, subprocess.SubprocessError):
        pass  # no offline voice on this computer, or no confident match
    return *(ours if note["corrected"] else made), note


def align(audio, script, out_wav, max_pause):
    text = " ".join(open(script, encoding="utf-8").read().split())
    with tempfile.TemporaryDirectory() as tmp:
        to_wav(audio, out_wav)
        dur, _, _ = trim_dead_air(out_wav, [], [], max_pause=max_pause)
        x = mono16k(out_wav)
        ref, words = reference(text, tmp)
    path = warp(features(ref), features(x))
    quiet, rises = resumes(loudness(x))
    starts, report = [], []
    for k, w in enumerate(words):
        at = path[min(len(path) - 1, int(round(w["start"] * RATE / HOP)))]
        if k == 0 or words[k - 1]["text"][-1] in ".!?":
            near = min([0] + rises if k == 0 else rises or [at], key=lambda r: abs(r - at))
            report.append({"word": w["text"], "found": round(at / 100, 2), "speechResumes": round(near / 100, 2)})
            if k and abs(near - at) > 35:
                raise SystemExit(f"Can't place the sentence starting \"{w['text']}\" with confidence: {report[-1]}")
            at = near
        elif words[k - 1]["text"][-1] in ",;:":
            at = min(rises + [at], key=lambda r: abs(r - at) if r != at else 30)
        starts.append(at / 100)
    for k in range(1, len(starts)):
        starts[k] = max(starts[k], starts[k - 1] + 0.04)
    last = np.flatnonzero(~quiet)[-1] / 100 + 0.01
    timed = []
    for k, w in enumerate(words):
        end = starts[k + 1] if k + 1 < len(words) else min(dur, last)
        if w["text"][-1] in ".!?" and k + 1 < len(words):
            # A sentence ends where its last sound does, not where the next one starts.
            loud = np.flatnonzero(~quiet[int(starts[k] * 100):int(end * 100)])
            end = min(end, starts[k] + (loud[-1] + 1) / 100) if len(loud) else end
        timed.append({"text": w["text"], "start": round(starts[k], 3), "end": round(max(end, starts[k] + 0.03), 3)})
    return dur, timed, report


def main():
    p = argparse.ArgumentParser(description="Time a finished recording against its script, offline")
    for name in ("audio", "script-file", "engine", "voice", "out-wav", "out-json", "out-srt"):
        p.add_argument("--" + name, required=True)
    p.add_argument("--times", help="the service's answer with a time for every character, when it has one")
    p.add_argument("--max-pause", type=float, default=0.16)
    a = p.parse_args()
    note = None
    if a.times:
        dur, words, report, note = checked(a.times, a.audio, a.script_file, a.out_wav, a.max_pause)
    else:
        dur, words, report = align(a.audio, a.script_file, a.out_wav, a.max_pause)
    cues = group_words_to_cues(words)
    with open(a.out_json, "w", encoding="utf-8") as f:
        json.dump({"engine": a.engine, "voice": a.voice, "duration": round(dur, 3), "cues": cues, "words": words}, f, indent=2, ensure_ascii=False)
    write_srt(cues, a.out_srt)
    print(json.dumps({"duration": round(dur, 3), "sentences": report, "times": note}, indent=1))


if __name__ == "__main__":
    main()
