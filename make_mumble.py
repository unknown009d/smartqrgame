"""Makes the invented talk of mumble.js: whole sentences in one breath, so that they rise and fall as speech does.

Runs in the backend's image, without a network, from the project folder:
  docker run --rm --network none -v "$PWD/voice-data/supertonic:/voice:ro" -v "$PWD/simulator:/work:ro" -v "<folder>:/out" \
    --entrypoint python smartqrnav-backend /work/make_mumble.py 0,1,2,4,6,7,8,9
Speakers 0 to 4 are women, 5 to 9 men; 3 and 5 are the app's own voices and stay out. Then each WAV becomes Opus
(ffmpeg -ac 1 -ar 24000 -c:a libopus -b:a 20k, .webm) and goes into mumble.js as base64, with the times from its .txt.
"""
import random, re, sys, wave
import numpy as np, sherpa_onnx as so
M = "/voice/"
C = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(
    duration_predictor=M+"duration_predictor.int8.onnx", text_encoder=M+"text_encoder.int8.onnx", vector_estimator=M+"vector_estimator.int8.onnx",
    vocoder=M+"vocoder.int8.onnx", tts_json=M+"tts.json", unicode_indexer=M+"unicode_indexer.bin", voice_style=M+"voice.bin"), num_threads=6))
T = so.OfflineTts(C)
W = "velloo moreen tinno sanoo delva kemmi ravoo lemmo zobbet wenni tomma shiroo kannoo fenna loddy hasso orrin tavvi nelloo bimmo ollam vessi drenna mebba yummeh tarrel issi annoh uvvi sorrem lannet duvvi rommel".split()[:-1]
F = "na a so ve da um eh ya mo li".split()
def clause(r, n):
    out = []
    for i in range(n):
        if r.random() < .55: out.append(r.choice(F))
        out.append(r.choice([w for w in W if w not in out]))
    return " ".join(out)
SHAPES = [(".", [1]), (".", [2]), (".", [2]), (".", [3]), (".", [2, 2]), (".", [3, 2]), (".", [3, 3]), (".", [2, 3, 3]), (".", [4, 3, 3]), (".", [4, 3, 2, 4]), ("?", [1]), ("?", [2]), ("?", [3]), ("?", [2, 3]), ("?", [3, 2, 3]), ("!", [2]), ("!", [3, 2])]
def trim(a, sr):
    e = np.convolve(np.abs(a), np.ones(int(.012*sr))/int(.012*sr), "same"); on = np.where(e > .006)[0]
    return a[max(0, on[0]-int(.02*sr)):min(len(a), on[-1]+int(.06*sr))]
if __name__ == "__main__":
    sids = [int(x) for x in sys.argv[1].split(",")]
    for sid in sids:
        r = random.Random(100+sid); rows = []; parts = []; at = 0.0
        for n, (end, shape) in enumerate(SHAPES):
            text = ", ".join(clause(r, k) for k in shape); text = text[0].upper() + text[1:] + end
            g = so.GenerationConfig(); g.sid = sid; g.speed = 1.12; g.num_steps = 10; g.extra = {"lang": "en"}
            au = T.generate(text, g); sr = au.sample_rate; a = trim(np.array(au.samples, dtype=np.float32), sr)
            a *= .11 / np.sqrt(np.mean(a[np.abs(a) > .01]**2)); a = np.clip(a, -.97, .97); k = int(.008*sr); a[:k] *= np.linspace(0, 1, k); a[-k*4:] *= np.linspace(1, 0, k*4)
            gap = np.zeros(int(.22*sr), np.float32); parts += [gap, a]; rows.append([round(at+.22, 3), round(len(a)/sr, 3), "?.!".index(end), text]); at += .22 + len(a)/sr
        parts.append(np.zeros(int(.3*sr), np.float32)); a = (np.concatenate(parts)*32767).astype("<i2")
        with wave.open(f"/out/s{sid}.wav", "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes(a.tobytes())
        with open(f"/out/s{sid}.txt", "w") as f: f.write("\n".join("\t".join(map(str, q)) for q in rows))
        print(sid, sr, round(at, 1), [q[1] for q in rows], flush=True)
