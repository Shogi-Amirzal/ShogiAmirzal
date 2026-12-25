import numpy as np,sys
from PIL import Image
L=lambda n:np.asarray(Image.open(f'o/{n}.png').convert('RGB')).astype(np.float32)
a1,a0,b1,b0=map(L,sys.argv[2:6]);D=a0-b0
a=1-((a1-b1)*D).sum(2)/(D*D).sum(2);a=np.clip((a-.05)/.9,0,1)
F=np.where(a[...,None]>.02,(a1-(1-a[...,None])*a0)/np.maximum(a[...,None],.02),0)
im=Image.fromarray(np.dstack([np.clip(F,0,255),a*255]).astype(np.uint8),'RGBA');bb=Image.fromarray(((a>.2)*255).astype(np.uint8)).getbbox();im.crop(bb).save('o/'+sys.argv[1]+'.png');print(bb)
