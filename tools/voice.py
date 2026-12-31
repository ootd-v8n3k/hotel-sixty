"""없는 녹음만 새로 만든다. 깃허브 작업(voice.yml)이 실행한다.

python tools/voice.py clips.json
- 목소리: Kokoro (공개 음성 합성 모델). 등장인물마다 목소리가 다르다.
- 만든 문장은 Whisper로 다시 받아 적어 보고, 다르게 들리면 속도를 바꿔 다시 만든다.
"""
import json, os, re, subprocess, sys, tempfile

import numpy as np
import soundfile as sf
from kokoro import KPipeline

SR = 24000
OUT = "audio"
# 낱말만 따로 읽으면 다르게 읽히기 쉬운 것들의 발음
SAY = {
    "a": "[a](/ə/)", "an": "[an](/ˈæn/)", "live": "[live](/lˈɪv/)", "lives": "[lives](/lˈɪvz/)",
    "read": "[read](/ɹˈid/)", "I": "[I](/ˈI/)", "the": "[the](/ðə/)", "to": "[to](/tˈu/)",
}
# 받아 적은 글과 비교할 때 같은 것으로 보는 말
NUM = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "60": "sixty"}


def norm(s):
    s = s.lower().replace("’", "'").replace("mr.", "mister").replace("mr ", "mister ")
    s = re.sub(r"\d+", lambda m: NUM.get(m.group(), m.group()), s)
    s = re.sub(r"\b(okay|ok)\b", "okay", s)
    return re.sub(r"[^a-z']+", " ", s).split()


def tidy(x):
    """앞뒤의 빈 소리를 자르고 크기를 맞춘다."""
    loud = np.where(np.abs(x) > 0.012)[0]
    if len(loud) == 0:
        return None
    x = x[max(0, loud[0] - int(0.05 * SR)): loud[-1] + int(0.14 * SR)]
    rms = np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2))
    x = x * min(0.11 / max(rms, 1e-4), 0.95 / max(np.abs(x).max(), 1e-4))
    n = int(0.01 * SR)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return np.concatenate([np.zeros(int(0.04 * SR)), x, np.zeros(int(0.06 * SR))])


def main():
    job = json.load(open(sys.argv[1], encoding="utf-8"))
    os.makedirs(OUT, exist_ok=True)
    want = {c["k"]: c for c in job["clips"]}
    have = {f[:-4] for f in os.listdir(OUT) if f.endswith(".mp3")}
    todo = [c for k, c in want.items() if k not in have]
    for k in have - set(want):  # 더 쓰지 않는 녹음은 지움
        os.remove(f"{OUT}/{k}.mp3")
    print(f"필요 {len(want)}개, 이미 있음 {len(have & set(want))}개, 새로 만들 것 {len(todo)}개", flush=True)

    pipes, ears = {}, None
    if todo:
        from faster_whisper import WhisperModel
        ears = WhisperModel("small.en", device="cpu", compute_type="int8")

    def speak(text, voice, speed):
        lang = voice[0]
        if lang not in pipes:
            pipes[lang] = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M")
        parts = [np.asarray(r.audio) for r in pipes[lang](text, voice=voice, speed=speed) if r.audio is not None]
        return tidy(np.concatenate(parts)) if parts else None

    def hear(x):
        with tempfile.NamedTemporaryFile(suffix=".wav") as f:
            sf.write(f.name, x, SR)
            segs, _ = ears.transcribe(f.name, language="en", beam_size=5, condition_on_previous_text=False)
            return " ".join(s.text for s in segs)

    odd = []
    for i, c in enumerate(todo):
        text, voice = c["t"], job["voices"][c["who"]]
        word = len(text.split()) == 1 and not re.search(r"[.?!]$", text)
        best, heard = None, ""
        for speed in ((0.85, 0.75, 0.95) if word else (0.92, 0.85, 1.0)):
            x = speak(SAY.get(text, text) + ("." if word else ""), voice, speed)
            if x is None:
                continue
            heard = hear(x)
            if best is None:
                best = x
            if norm(heard) == norm(text):
                best = x
                break
        else:
            odd.append(f"{c['k']}\t{text}\t{c['who']}\t{heard.strip()}")
        if best is None:
            print("소리가 안 만들어짐:", text, flush=True)
            continue
        with tempfile.NamedTemporaryFile(suffix=".wav") as f:
            sf.write(f.name, best, SR)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f.name, "-ac", "1", "-b:a", "56k", f"{OUT}/{c['k']}.mp3"], check=True)
        if i % 50 == 49:
            print(f"{i + 1}/{len(todo)}", flush=True)

    done = sorted(k for k in want if os.path.exists(f"{OUT}/{k}.mp3"))
    with open("data/clips.js", "w", encoding="utf-8", newline="\n") as f:
        f.write("// 녹음된 문장 목록. 녹음 작업(.github/workflows/voice.yml)이 자동으로 채움\n")
        f.write("window.CLIPS = new Set(" + json.dumps(done, separators=(",", ":")) + ");\n")
    if todo:
        with open(f"{OUT}/check.txt", "w", encoding="utf-8", newline="\n") as f:
            f.write("받아 적기가 원문과 달랐던 소리 (낱말은 받아 적기가 틀리는 일이 많음)\n" + "\n".join(odd) + "\n")
    print(f"녹음 {len(done)}개, 받아 적기가 다른 것 {len(odd)}개")


main()
