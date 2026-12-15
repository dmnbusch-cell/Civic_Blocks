"""Render family recordings locally. No voice model is shipped to players.

Install kokoro-onnx==0.4.9, Node and FFmpeg. Download kokoro-v1.0.int8.onnx
and voices-v1.0.bin from https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
and put them together outside the game directory.

    python scripts/render-interviews.py MODEL_DIR OUTPUT_DIR [jada luis ...]

Listen to the takes before copying reviewed MP3s to dist/voices.
"""

import argparse
import json
from pathlib import Path
import subprocess

from kokoro_onnx import Kokoro
import numpy as np
import onnxruntime as rt

ROOT = Path(__file__).resolve().parents[1]
# Resident ID -> (Kokoro preset, speed). Both answers use the same preset.
voices = {
    "jada": ("af_heart", .97), "luis": ("am_michael", .96), "mira": ("af_sarah", .94),
    "leo": ("am_eric", .97), "repair": ("af_kore", .96), "late": ("af_bella", .94),
    "curb": ("af_alloy", .99), "ruth": ("bf_emma", .92), "dani": ("af_aoede", .98),
    "amari": ("am_echo", .96), "ren": ("af_sky", 1.01), "luz": ("af_nova", .99),
    "kai": ("am_puck", .95), "owner": ("bm_george", .97), "deposit": ("am_onyx", .98),
    "location": ("af_jessica", .96), "renewal": ("af_river", .95), "commute": ("am_liam", .97)
}


# These longer sentences ran together at the resident's usual pace.
PACE = {("commute", 2): .82, ("location", 1): .84, ("renewal", 2): .80, ("ruth", 2): .80}


def render(engine, key, story, output):
    voice, speed = voices[key]
    for number, index in enumerate((2, 4), start=1):
        samples, rate = engine.create(
            story[index], voice=voice, speed=PACE.get((key, number), speed),
            lang="en-gb" if voice.startswith("b") else "en-us",
        )
        if not np.isfinite(samples).all() or np.max(np.abs(samples)) < .05:
            raise ValueError(f"Invalid audio for {key}-{number}")
        name = story[0].split(",")[0]
        title = f"{name} · {story[1]} ({number})"
        destination = output / f"{key}-{number}.mp3"
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-f", "s16le",
            "-ar", str(rate), "-ac", "1", "-i", "pipe:0",
            "-af", "loudnorm=I=-18:TP=-2:LRA=9,aresample=24000,adelay=80,apad=pad_dur=0.32",
            "-c:a", "libmp3lame", "-b:a", "96k", "-metadata", "title=" + title,
            str(destination),
        ], input=(np.clip(samples, -1, 1) * 32000).astype("<i2").tobytes(), check=True)
        print(destination, flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("models", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("residents", nargs="*")
    args = parser.parse_args()
    # Read the same stories as the game without duplicating dialogue here.
    source = (ROOT / "dist/interviews.js").read_text(encoding="utf8")
    stories = json.loads(subprocess.check_output(
        ["node"], input=source + "\nconsole.log(JSON.stringify(familyStories))", text=True,
    ))
    if stories.keys() != voices.keys() or set(args.residents) - voices.keys():
        parser.error("Check the requested resident IDs and voice assignments against interviews.js")

    args.output.mkdir(parents=True, exist_ok=True)
    options = rt.SessionOptions()
    options.intra_op_num_threads = 1
    options.inter_op_num_threads = 1
    session = rt.InferenceSession(
        str(args.models / "kokoro-v1.0.int8.onnx"), sess_options=options,
        providers=["CPUExecutionProvider"],
    )
    engine = Kokoro.from_session(session, str(args.models / "voices-v1.0.bin"))
    for key in args.residents or voices:
        render(engine, key, stories[key], args.output)


if __name__ == "__main__":
    main()
