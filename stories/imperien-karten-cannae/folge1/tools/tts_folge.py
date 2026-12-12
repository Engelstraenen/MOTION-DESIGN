"""Vertont tts_lines.json mit Qwen3-TTS (Klon der Teststimme voice/ref_s4.wav).
Bereits vorhandene Sätze werden übersprungen. Aufruf aus dem Ordner folge1/."""
import json, os, sys, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
L = json.load(open("tts_lines.json"))
only = set(sys.argv[1:])
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
ref_text = "An den Seiten schwenkten Hannibals Afrikaner ein. Und seine Reiterei fiel den Römern in den Rücken."
prompt = m.create_voice_clone_prompt(ref_audio="../voice/ref_s4.wav", ref_text=ref_text)
for l in L:
    out = f"voice/raw/{l['id']}.wav"
    if (only and l["id"] not in only) or (not only and os.path.exists(out)):
        continue
    torch.manual_seed(216)
    wavs, sr = m.generate_voice_clone(text=l["spoken"], language="German", voice_clone_prompt=prompt)
    sf.write(out, wavs[0], sr)
    print(l["id"], round(len(wavs[0]) / sr, 2), flush=True)
print("FERTIG", flush=True)
