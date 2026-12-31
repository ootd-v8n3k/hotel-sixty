"""없는 녹음만 새로 만든다. 깃허브 작업(voice.yml)이 실행한다.

python tools/voice.py record clips.json 0 6 new   여섯 묶음 중 0번 묶음을 new 폴더에 녹음
python tools/voice.py save clips.json new         녹음을 audio 폴더로 옮기고 목록을 새로 씀
- 목소리: Kokoro (공개 음성 합성 모델). 등장인물마다 목소리가 다르다.
- 만든 문장은 Whisper로 다시 받아 적어 보고, 다르게 들리면 속도를 바꿔 다시 만든다.
"""
import json, os, re, shutil, subprocess, sys, tempfile

SR = 24000
OUT = "audio"
# 낱말만 따로 읽으면 다르게 읽히기 쉬운 것들의 발음
SAY = {
    "a": "[a](/ə/)", "an": "[an](/ˈæn/)", "live": "[live](/lˈɪv/)", "lives": "[lives](/lˈɪvz/)",
    "read": "[read](/ɹˈid/)", "I": "[I](/ˈI/)", "the": "[the](/ðə/)", "to": "[to](/tˈu/)",
}
# 이름은 준(June과 같은 소리)으로 읽게 함. 그냥 두면 '존'처럼 들림
NAMES = {"Jun": "[Jun](/ʤˈun/)"}
# 단어 하나만 읽은 소리가 다르게 들리면 차례로 시도하는 다른 목소리
SPARE = ["af_bella", "am_michael", "bf_emma", "af_nicole", "bm_george"]
# 소리가 같은 단어. 받아 적은 글이 이쪽으로 나와도 맞는 소리임
SAME = [{"two", "to", "too"}, {"no", "know"}, {"right", "write"}, {"here", "hear"}, {"see", "sea", "c"}, {"read", "reed"}, {"there", "their", "they're"}, {"i", "eye"}, {"are", "r"}, {"you", "u"}, {"why", "y"}, {"an", "ann"}, {"him", "hymn"}, {"your", "you're"}, {"or", "oar"}, {"in", "inn"}]
# 받아 적은 글과 비교할 때 같은 것으로 보는 말
NUM = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "60": "sixty"}


def norm(s):
    s = s.lower().replace("’", "'").replace("mr.", "mister").replace("mr ", "mister ")
    s = re.sub(r"\d+", lambda m: NUM.get(m.group(), m.group()), s)
    s = re.sub(r"\b(okay|ok)\b", "okay", s)
    s = re.sub(r"\b(june|joon|june's)\b", "jun", s)
    s = re.sub(r"\b(meena|mena|minna)\b", "mina", s)
    s = re.sub(r"\b(zora|sorra)\b", "sora", s)
    return re.sub(r"[^a-z']+", " ", s).split()


def matches(heard, text):
    a, b = norm(heard), norm(text)
    return a == b or (len(a) == len(b) == 1 and any(a[0] in g and b[0] in g for g in SAME))


def tidy(x):
    """앞뒤의 빈 소리를 자르고 크기를 맞춘다."""
    import numpy as np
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


def recorded(folder):
    return {f[:-4] for f in os.listdir(folder) if f.endswith(".mp3")} if os.path.isdir(folder) else set()


def record(job, shard, shards, new):
    have = recorded(OUT)
    missing = [c for c in job["clips"] if c["k"] not in have]
    todo = missing[shard::shards]
    os.makedirs(new, exist_ok=True)
    print(f"없는 녹음 {len(missing)}개 중 이 묶음 {len(todo)}개", flush=True)
    if not todo:
        return
    import numpy as np
    import soundfile as sf
    from faster_whisper import WhisperModel
    from kokoro import KPipeline
    pipes, ears = {}, WhisperModel("small.en", device="cpu", compute_type="int8")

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
        best, first = None, ""
        tries = [(voice, s) for s in ((0.85, 0.75, 0.95) if word else (0.92, 0.85, 1.0))]
        if word and not c["who"]:
            tries += [(v, 0.85) for v in SPARE]
        say = SAY.get(text) or re.sub(r"\bJun\b", NAMES["Jun"], text)
        for voice, speed in tries:
            x = speak(say + ("." if word else ""), voice, speed)
            if x is None:
                continue
            heard = hear(x)
            if best is None:
                best, first = x, heard
            if matches(heard, text):
                best = x
                break
        else:
            odd.append(f"{c['k']}\t{text}\t{c['who']}\t{first.strip()}")
        if best is None:
            print("소리가 안 만들어짐:", text, flush=True)
            continue
        with tempfile.NamedTemporaryFile(suffix=".wav") as f:
            sf.write(f.name, best, SR)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f.name, "-ac", "1", "-b:a", "56k", f"{new}/{c['k']}.mp3"], check=True)
        if i % 20 == 19:
            print(f"{i + 1}/{len(todo)}", flush=True)
    with open(f"{new}/odd-{shard}.txt", "w", encoding="utf-8", newline="\n") as f:
        f.writelines(line + "\n" for line in odd)
    print(f"녹음 {len(todo)}개, 받아 적기가 다른 것 {len(odd)}개")


def save(job, new):
    want = {c["k"] for c in job["clips"]}
    os.makedirs(OUT, exist_ok=True)
    fresh = recorded(new)
    for k in fresh & want:
        shutil.copyfile(f"{new}/{k}.mp3", f"{OUT}/{k}.mp3")
    for k in recorded(OUT) - want:  # 더 쓰지 않는 녹음은 지움
        os.remove(f"{OUT}/{k}.mp3")
    done = sorted(recorded(OUT))
    with open("data/clips.js", "w", encoding="utf-8", newline="\n") as f:
        f.write("// 녹음된 문장 목록. 녹음 작업(.github/workflows/voice.yml)이 자동으로 채움\n")
        f.write("window.CLIPS = new Set(" + json.dumps(done, separators=(",", ":")) + ");\n")
    # 받아 적기가 원문과 달랐던 소리: 예전 것 중 다시 녹음하지 않은 것 + 이번 것
    odd = []
    if os.path.exists(f"{OUT}/check.txt"):
        with open(f"{OUT}/check.txt", encoding="utf-8") as f:
            odd = [x for x in f.read().splitlines()[1:] if x.split("\t")[0] in want - fresh]
    if os.path.isdir(new):
        for name in sorted(n for n in os.listdir(new) if n.startswith("odd-")):
            with open(f"{new}/{name}", encoding="utf-8") as f:
                odd += f.read().splitlines()
    with open(f"{OUT}/check.txt", "w", encoding="utf-8", newline="\n") as f:
        f.write("받아 적기가 원문과 달랐던 소리 (낱말은 받아 적기가 틀리는 일이 많음)\n" + "".join(x + "\n" for x in odd))
    print(f"녹음 {len(done)}/{len(want)}개, 받아 적기가 다른 것 {len(odd)}개")


if __name__ == "__main__":
    with open(sys.argv[2], encoding="utf-8") as f:
        clips = json.load(f)
    if sys.argv[1] == "record":
        record(clips, int(sys.argv[3]), int(sys.argv[4]), sys.argv[5])
    else:
        save(clips, sys.argv[3])
