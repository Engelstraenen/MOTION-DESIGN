import subprocess, json, soundfile as sf, numpy as np
V="voice/"
TEMPO=1.12; GAP=0.38; START=0.35
starts=[];durs=[];t=START
for i in range(1,6):
    subprocess.run(["ffmpeg","-v","error","-y","-i",V+f"s{i}.wav","-af",
      f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo={TEMPO},aresample=48000",
      V+f"t{i}.wav"],check=True)
    a,sr=sf.read(V+f"t{i}.wav"); d=len(a)/sr
    starts.append(round(t,2)); durs.append(round(d,2)); t+=d+GAP
json.dump({"starts":starts,"durs":durs},open(V+"timing.json","w"))
print(starts,durs,t)
inputs=[];flt=[]
for i in range(5):
    inputs+=["-i",V+f"t{i+1}.wav"]; flt.append(f"[{i}]adelay={int(starts[i]*1000)}:all=1[d{i}]")
flt.append("".join(f"[d{i}]" for i in range(5))+"amix=inputs=5:normalize=0,apad=whole_dur=30,atrim=0:30,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.5:LRA=9[o]")
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(flt),"-map","[o]","-ar","48000","-ac","2",
   "kartentest/assets/stimme.wav"],check=True)
