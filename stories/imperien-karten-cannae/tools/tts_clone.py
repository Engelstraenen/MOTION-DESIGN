import torch, soundfile as sf, sys
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
V="voice/"
ref_text="An den Seiten schwenkten Hannibals Afrikaner ein. Und seine Reiterei fiel den Römern in den Rücken."
prompt = m.create_voice_clone_prompt(ref_audio=V+"ref_s4.wav", ref_text=ref_text)
sents = {
 1: "Sommer zweihundertsechzehn vor Christus. Bei Kannä in Süditalien stehen sich zwei Heere gegenüber.",
 2: "Rom hatte das größte Heer aufgestellt, das es bis dahin kannte – geschätzt rund achtzigtausend Mann. Hannibal hatte weniger.",
 3: "Hannibals Mitte wich zurück. Die Römer drängten nach – genau dorthin, wo er sie haben wollte.",
 5: "So schloss sich die Zange von Kannä.",
}
only=[int(x) for x in sys.argv[1:]] or list(sents)
for i in only:
    torch.manual_seed(216)
    wavs, sr = m.generate_voice_clone(text=sents[i], language="German", voice_clone_prompt=prompt)
    sf.write(V+f"s{i}.wav", wavs[0], sr); print(i, len(wavs[0])/sr, flush=True)
