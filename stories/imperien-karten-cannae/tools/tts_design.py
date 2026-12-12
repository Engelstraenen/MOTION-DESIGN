import torch, soundfile as sf, sys
from qwen_tts import Qwen3TTSModel
torch.manual_seed(216)
torch.set_num_threads(4)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
instruct = ("Männlicher deutscher Dokumentarfilm-Erzähler, etwa 40 Jahre, klare, präsente Baritonstimme, "
            "ruhig und kraftvoll, sachlich-spannend, zügiges Sprechtempo, wach und deutlich artikuliert, "
            "hochdeutsch ohne Akzent, keine übertriebene Dramatik.")
sents = [
 "Sommer zweihundertsechzehn vor Christus. Bei Cannae in Süditalien stehen sich zwei Heere gegenüber.",
 "Rom hatte das größte Heer aufgestellt, das es bis dahin kannte – geschätzt rund achtzigtausend Mann. Hannibal hatte weniger.",
 "Hannibals Mitte wich zurück. Die Römer drängten nach – genau dorthin, wo er sie haben wollte.",
 "An den Seiten schwenkten Hannibals Afrikaner ein. Und seine Reiterei fiel den Römern in den Rücken.",
 "So schloss sich die Zange von Cannae.",
]
only = [int(x) for x in sys.argv[1:]] or range(len(sents))
for i in only:
    torch.manual_seed(216)
    wavs, sr = m.generate_voice_design(text=sents[i], language="German", instruct=instruct)
    sf.write(f"voice/s{i+1}.wav", wavs[0], sr)
    print(i+1, len(wavs[0])/sr, flush=True)
