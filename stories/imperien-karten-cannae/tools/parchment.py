import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom
rng=np.random.default_rng(216)
W,H=3400,2200
def octave(scale,amp):
    h,w=max(2,H//scale),max(2,W//scale)
    n=rng.standard_normal((h,w))
    n=zoom(n,(H/h,W/w),order=3)[:H,:W]
    return n*amp
noise=sum(octave(s,a) for s,a in [(400,1.0),(160,0.6),(60,0.35),(20,0.18),(6,0.10),(2,0.07)])
noise=(noise-noise.mean())/noise.std()
# stains
stain=np.zeros((H,W))
for _ in range(14):
    cx,cy=rng.uniform(0,W),rng.uniform(0,H); r=rng.uniform(60,260)
    yy,xx=np.ogrid[:H,:W]; d=np.sqrt((xx-cx)**2+(yy-cy)**2)
    ring=np.exp(-((d-r)/(r*0.06))**2)*0.6+np.exp(-(d/r)**2)*0.35
    stain+=ring*rng.uniform(0.3,1.0)
stain=gaussian_filter(stain,3)
# fibres
fib=gaussian_filter(rng.standard_normal((H,W)),(0.6,6))
fib=(fib-fib.mean())/fib.std()
yy,xx=np.mgrid[:H,:W]
vx=(xx/W-0.5)*2; vy=(yy/H-0.5)*2
vig=np.clip((vx**2*0.8+vy**2*0.9),0,2)
base=np.array([233,218,182],float)
dark=np.array([150,112,62],float)
t=0.10*noise+0.16*stain+0.03*fib+0.42*vig**1.6
t=np.clip(t,-0.3,1.2)
img=base[None,None,:]*(1-t[...,None])+dark[None,None,:]*t[...,None]
img+=rng.normal(0,3.0,(H,W,1))
img=np.clip(img,0,255).astype(np.uint8)
Image.fromarray(img).save('kartentest/assets/pergament.jpg',quality=88)
print('ok')
