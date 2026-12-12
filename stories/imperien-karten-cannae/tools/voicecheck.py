import numpy as np, soundfile as sf, glob
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
for f in sorted(glob.glob("voice/s*.wav")):
    a, sr = sf.read(f)
    if a.ndim>1: a=a.mean(1)
    # Grundfrequenz grob per Autokorrelation auf stimmhaften Frames
    fr=int(0.04*sr); f0=[]
    for i in range(0,len(a)-fr,fr):
        x=a[i:i+fr]; 
        if np.sqrt((x**2).mean())<0.03: continue
        x=x-x.mean(); c=np.correlate(x,x,'full')[fr-1:]
        lo,hi=int(sr/300),int(sr/70); k=lo+np.argmax(c[lo:hi])
        if c[k]>0.4*c[0]: f0.append(sr/k)
    a16=a.astype(np.float32)
    if sr!=16000:
        import scipy.signal as ss; a16=ss.resample_poly(a16,16000,sr).astype(np.float32)
    segs,_=m.transcribe(a16,language="de")
    txt=" ".join(s.text for s in segs)
    words=len(txt.split()); dur=len(a)/sr
    print(f"{f[-6:]} {dur:.2f}s f0={np.median(f0):.0f}Hz wpm={words/dur*60:.0f} | {txt}")
