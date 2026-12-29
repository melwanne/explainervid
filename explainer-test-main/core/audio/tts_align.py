#!/usr/bin/env python3
"""
explainer-video · core/audio/tts_align.py
Free Neural TTS & Word/Sentence Timestamp Alignment:
1. Primary: edge-tts (zero API key, neural English & Chinese voices + exact boundary cues -> captions.json + .srt).
2. Offline Fallback: macOS `say` + FFmpeg (guarantees local offline tests & previews always succeed).
"""

import argparse
import asyncio
import json
import os
import platform
import shutil
import subprocess
import sys
import tempfile
import time
import wave
import numpy as np


SR = 48000


DEFAULT_VOICES = {
    "en": "en-US-AndrewMultilingualNeural",
    "en-female": "en-US-AriaNeural",
    "zh": "zh-CN-YunxiNeural",
    "zh-female": "zh-CN-XiaoxiaoNeural",
}


def format_srt_time(sec: float) -> str:
    ms_total = max(0, int(round(sec * 1000)))
    hrs = ms_total // 3600000
    rem = ms_total % 3600000
    mins = rem // 60000
    rem %= 60000
    secs = rem // 1000
    ms = rem % 1000
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def write_srt(cues: list, srt_path: str):
    lines = []
    for idx, c in enumerate(cues, 1):
        lines.append(str(idx))
        lines.append(f"{format_srt_time(c['start'])} --> {format_srt_time(c['end'])}")
        lines.append(c["text"])
        lines.append("")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


async def synthesize_edge_tts(text: str, voice: str, rate: str, out_mp3: str):
    import edge_tts

    communicate = edge_tts.Communicate(text, voice=voice, rate=rate, boundary="WordBoundary")
    words = []
    sentences = []
    with open(out_mp3, "wb") as audio_f:
        async for chunk in communicate.stream():
            ctype = chunk.get("type")
            if ctype == "audio":
                audio_f.write(chunk["data"])
            elif ctype == "WordBoundary":
                offset_s = chunk["offset"] / 10_000_000.0
                dur_s = chunk["duration"] / 10_000_000.0
                words.append({"text": chunk["text"], "start": round(offset_s, 3), "end": round(offset_s + dur_s, 3)})
            elif ctype == "SentenceBoundary":
                offset_s = chunk["offset"] / 10_000_000.0
                dur_s = chunk["duration"] / 10_000_000.0
                sentences.append({"text": chunk["text"], "start": round(offset_s, 3), "end": round(offset_s + dur_s, 3)})
    return words, sentences


def group_words_to_cues(words: list, max_words: int = 7) -> list:
    if not words:
        return []
    cues = []
    buf = []
    for w in words:
        buf.append(w)
        punct = w["text"].endswith((".", "!", "?", ",", ";", ":", "。", "！", "？"))
        if len(buf) >= max_words or (punct and len(buf) >= 3):
            cues.append({
                "start": buf[0]["start"],
                "end": max(buf[-1]["end"], round(buf[0]["start"] + 0.45, 3)),
                "text": " ".join(x["text"] for x in buf),
                "words": buf[:],
            })
            buf.clear()
    if buf:
        cues.append({
            "start": buf[0]["start"],
            "end": max(buf[-1]["end"], round(buf[0]["start"] + 0.45, 3)),
            "text": " ".join(x["text"] for x in buf),
            "words": buf[:],
        })
    return cues


def probe_duration(media_path: str) -> float:
    out = subprocess.check_output([
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        media_path,
    ], text=True).strip()
    return float(out)


def fallback_offline_tts(text: str, out_wav: str, lang: str) -> tuple:
    """Offline fallback using macOS `say` if available, else clean silence paced at natural WPM."""
    os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)
    clauses = [s.strip() for s in text.replace("。", ".").replace("！", "!").split(".") if s.strip()]
    if not clauses:
        clauses = [text.strip() or "Explainer video"]

    if platform.system().lower() == "darwin" and shutil.which("say"):
        with tempfile.NamedTemporaryFile(suffix=".aiff", delete=False) as tf:
            tmp_aiff = tf.name
        try:
            voice_arg = ["-v", "Tingting"] if lang.startswith("zh") else ["-v", "Samantha"]
            subprocess.run(["say", *voice_arg, "-o", tmp_aiff, text], check=True)
            subprocess.run([
                "ffmpeg", "-y", "-i", tmp_aiff, "-ar", "48000", "-ac", "2", out_wav
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            dur = probe_duration(out_wav)
        finally:
            if os.path.exists(tmp_aiff):
                os.unlink(tmp_aiff)
    else:
        # Pure deterministic silent timing track (155 WPM)
        word_count = max(4, len(text.split()))
        dur = max(2.5, word_count / 2.6)
        subprocess.run([
            "ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo:d={dur:.2f}", out_wav
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    total_chars = sum(len(c) for c in clauses) or 1
    cursor = 0.08
    cues = []
    usable = max(1.0, dur - 0.2)
    for cl in clauses:
        seg_d = usable * (len(cl) / total_chars)
        cues.append({
            "start": round(cursor, 3),
            "end": round(cursor + seg_d - 0.04, 3),
            "text": cl,
        })
        cursor += seg_d
    return dur, cues


def _remap_time(t_sec: float, cuts_sec: list) -> float:
    """Monotonically remap a timestamp after removing sorted non-overlapping [start, end) cuts."""
    removed = 0.0
    for c_start, c_end in cuts_sec:
        if t_sec <= c_start:
            break
        if t_sec >= c_end:
            removed += c_end - c_start
        else:
            removed += t_sec - c_start
            break
    return max(0.0, t_sec - removed)


def _remap_items(items: list, cuts_sec: list, new_dur: float) -> list:
    remapped = []
    for it in items:
        ns = _remap_time(float(it["start"]), cuts_sec)
        ne = _remap_time(float(it["end"]), cuts_sec)
        ns = round(min(max(0.0, ns), max(0.0, new_dur - 0.04)), 3)
        ne = round(max(ns + 0.04, min(new_dur, ne)), 3)
        remapped.append({**it, "start": ns, "end": ne})
    return remapped


def trim_dead_air(
    wav_path: str,
    words: list,
    sentences: list,
    max_pause: float = 0.16,
    lead_silence: float = 0.03,
    tail_silence: float = 0.10,
    threshold: float = 0.008,
) -> tuple:
    """Trim excessive leading, internal, and trailing dead air with 8ms crossfades and remap timestamps."""
    with wave.open(wav_path, "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        raw = wf.readframes(wf.getnframes())

    if sampwidth != 2 or nch != 2 or not raw:
        return probe_duration(wav_path), words, sentences

    samples = np.frombuffer(raw, dtype=np.int16).reshape(-1, 2)
    n_total = len(samples)
    if n_total == 0:
        return 0.0, words, sentences

    mono = np.max(np.abs(samples.astype(np.float64) / 32768.0), axis=1)
    if float(np.max(mono)) < 0.02:
        return n_total / float(sr), words, sentences

    # 10ms smoothed peak envelope using O(N) cumsum moving average
    win = max(1, int(0.010 * sr))
    pad_l = win // 2
    pad_r = win - 1 - pad_l
    padded = np.pad(mono, (pad_l, pad_r), mode="constant", constant_values=0.0)
    cs = np.cumsum(np.insert(padded, 0, 0.0))
    env = (cs[win:] - cs[:-win]) / float(win)

    silent = env < threshold
    # Find contiguous silent intervals [s_idx, e_idx)
    transitions = np.diff(silent.astype(np.int8), prepend=0, append=0)
    starts = np.where(transitions == 1)[0]
    ends = np.where(transitions == -1)[0]

    max_pause_n = int(round(max_pause * sr))
    keep_lead_n = int(round(lead_silence * sr))
    keep_tail_n = int(round(tail_silence * sr))
    post_pad_n = int(round(0.035 * sr))
    pre_pad_n = int(round(max(0.025, max_pause - 0.035) * sr))

    cuts = []
    for s_idx, e_idx in zip(starts, ends):
        s_i, e_i = int(s_idx), int(e_idx)
        if s_i == 0:
            cut_e = max(0, e_i - keep_lead_n)
            if cut_e > 0:
                cuts.append((0, cut_e))
        elif e_i == n_total:
            cut_s = min(n_total, s_i + keep_tail_n)
            if cut_s < n_total:
                cuts.append((cut_s, n_total))
        else:
            if (e_i - s_i) > max_pause_n:
                cut_s = s_i + post_pad_n
                cut_e = e_i - pre_pad_n
                if cut_e > cut_s:
                    cuts.append((cut_s, cut_e))

    if not cuts:
        return n_total / float(sr), words, sentences

    # Build kept slices [k_start, k_end)
    kept = []
    cursor = 0
    for c_s, c_e in cuts:
        if c_s > cursor:
            kept.append((cursor, c_s))
        cursor = max(cursor, c_e)
    if cursor < n_total:
        kept.append((cursor, n_total))

    if not kept:
        return n_total / float(sr), words, sentences

    # Stitch with 8ms linear crossfade across each splice boundary
    xfade = max(1, int(round(0.008 * sr)))
    out_arr = samples[kept[0][0] : kept[0][1]].astype(np.float64)
    ov_lens = []
    for k_s, k_e in kept[1:]:
        seg = samples[k_s:k_e].astype(np.float64)
        ov = min(xfade, len(out_arr), len(seg))
        ov_lens.append(ov)
        if ov > 0:
            fade_out = np.linspace(1.0, 0.0, ov)[:, None]
            fade_in = np.linspace(0.0, 1.0, ov)[:, None]
            blended = out_arr[-ov:] * fade_out + seg[:ov] * fade_in
            out_arr = np.concatenate([out_arr[:-ov], blended, seg[ov:]], axis=0)
        else:
            out_arr = np.concatenate([out_arr, seg], axis=0)

    out_i16 = np.clip(np.round(out_arr), -32768, 32767).astype(np.int16)
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(out_i16.tobytes())

    new_dur = len(out_i16) / float(sr)
    # Include the crossfade overlap removed at each splice so word timestamps stay exact
    cuts_sec = []
    for idx, (c_s, c_e) in enumerate(cuts):
        extra = ov_lens[idx] if idx < len(ov_lens) else 0
        cuts_sec.append((c_s / float(sr), min(n_total, c_e + extra) / float(sr)))
    new_words = _remap_items(words, cuts_sec, new_dur) if words else words
    new_sentences = _remap_items(sentences, cuts_sec, new_dur) if sentences else sentences
    return new_dur, new_words, new_sentences


def with_retries(work, tries: int = 5, wait: float = 4.0):
    """The free voice service drops about one connection in three, at random. Try again before giving up."""
    for n in range(1, tries + 1):
        try:
            return work()
        except Exception as e:
            if n == tries:
                raise
            print(f"The voice service dropped the connection ({type(e).__name__}). Trying again, {n} of {tries - 1}.", file=sys.stderr)
            time.sleep(wait * n)


def generate_voiceover(
    text: str,
    out_wav: str,
    out_json: str = None,
    out_srt: str = None,
    lang: str = "en",
    voice: str = None,
    rate: str = "+0%",
    force_offline: bool = False,
    max_pause: float = 0.16,
    lead_silence: float = 0.03,
    tail_silence: float = 0.10,
    trim_pauses: bool = True,
    require_edge: bool = False,
) -> dict:
    if require_edge and force_offline:
        raise ValueError("Cannot require Edge TTS in offline mode")
    chosen_voice = voice or DEFAULT_VOICES.get(lang, DEFAULT_VOICES["en"])
    os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)

    engine_used = "edge-tts"
    cues = []
    words = []

    if not force_offline:
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
            tmp_mp3 = tf.name
        try:
            words, sentences = with_retries(lambda: asyncio.run(synthesize_edge_tts(text, chosen_voice, rate, tmp_mp3)))
            if os.path.getsize(tmp_mp3) > 512:
                subprocess.run([
                    "ffmpeg", "-y", "-i", tmp_mp3, "-ar", "48000", "-ac", "2", out_wav
                ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                if trim_pauses and max_pause > 0 and engine_used == "edge-tts":
                    dur, words, sentences = trim_dead_air(
                        out_wav,
                        words,
                        sentences,
                        max_pause=max_pause,
                        lead_silence=lead_silence,
                        tail_silence=tail_silence,
                    )
                else:
                    dur = probe_duration(out_wav)
                cues = group_words_to_cues(words) if words else sentences
            else:
                raise RuntimeError("Empty edge-tts stream")
        except Exception:
            if require_edge:
                raise
            engine_used = "offline-fallback"
            dur, cues = fallback_offline_tts(text, out_wav, lang)
        finally:
            if os.path.exists(tmp_mp3):
                os.unlink(tmp_mp3)
    else:
        engine_used = "offline-fallback"
        dur, cues = fallback_offline_tts(text, out_wav, lang)

    payload = {
        "engine": engine_used,
        "voice": chosen_voice,
        "duration": round(dur, 3),
        "cues": cues,
        "words": words,
    }
    if out_json:
        with open(out_json, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2, ensure_ascii=False)
    if out_srt and cues:
        write_srt(cues, out_srt)
    return payload


def main():
    p = argparse.ArgumentParser(description="Generate neural TTS voiceover + word-aligned captions")
    p.add_argument("--text", help="Narration script text")
    p.add_argument("--script-file", help="Path to text file containing narration")
    p.add_argument("--lang", default="en", help="Language preset: en, en-female, zh, zh-female")
    p.add_argument("--voice", default=None, help="Explicit edge-tts voice name")
    p.add_argument("--rate", default="+0%", help="Speech rate adjustment, e.g. +8%%")
    p.add_argument("--max-pause", type=float, default=0.16, help="Max internal silence gap in seconds (0 disables trimming)")
    p.add_argument("--lead-silence", type=float, default=0.03, help="Max leading silence in seconds")
    p.add_argument("--tail-silence", type=float, default=0.10, help="Max trailing silence in seconds")
    p.add_argument("--no-trim-pauses", action="store_true", help="Disable dead-air pause trimming")
    p.add_argument("--offline", action="store_true", help="Force local offline TTS fallback")
    p.add_argument("--require-edge", action="store_true", help="Fail instead of substituting offline audio")
    p.add_argument("--out-wav", required=True, help="Output 48kHz stereo WAV path")
    p.add_argument("--out-json", default=None, help="Output aligned captions JSON path")
    p.add_argument("--out-srt", default=None, help="Output SRT subtitle path")
    args = p.parse_args()

    text = args.text
    if args.script_file:
        with open(args.script_file, "r", encoding="utf-8") as f:
            text = f.read().strip()
    if not text:
        raise SystemExit("Provide --text or --script-file")

    res = generate_voiceover(
        text=text,
        out_wav=args.out_wav,
        out_json=args.out_json,
        out_srt=args.out_srt,
        lang=args.lang,
        voice=args.voice,
        rate=args.rate,
        force_offline=args.offline,
        require_edge=args.require_edge,
        max_pause=args.max_pause,
        lead_silence=args.lead_silence,
        tail_silence=args.tail_silence,
        trim_pauses=not args.no_trim_pauses,
    )
    print(json.dumps({"ok": True, "engine": res["engine"], "duration": res["duration"], "cues": len(res["cues"])}))


if __name__ == "__main__":
    main()
