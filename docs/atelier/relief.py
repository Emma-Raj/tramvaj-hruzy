"""Nasvícení plastelínového reliéfu pro ateliér i herní rozhraní."""
import numpy as np
from PIL import Image, ImageColor
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as blur, shift, map_coordinates

rng=np.random.default_rng(42)
def colour(s):return np.array(ImageColor.getrgb(s))
def layer(canvas,m,pigment,radius,depth,rough,warp=0):
 y,x=np.indices(m.shape)
 if warp:
  m=map_coordinates(m,[y+warp*np.sin(x/22+y/38),x+warp*.85*np.cos(y/16+x/47)],order=1,mode='constant')
 dist=edt(m>.48); inside=dist>0
 broad=blur(rng.normal(size=m.shape),6)*9
 tiny=blur(rng.normal(size=m.shape),1.25)
 q=np.clip(dist/radius,0,1)
 h=depth*np.sqrt(1-(1-q)**2)+(broad*.92+tiny*1.5)*rough*q+np.log1p(dist)*.7
 gy,gx=np.gradient(blur(h,1))
 length=np.sqrt(gx*gx+gy*gy+1)
 light=np.clip((.46*gx+.58*gy+.67)/length,0,1)
 sheen=np.maximum(0,(.25*gx+.32*gy+.91)/length)**11
 rgb=np.clip(colour(pigment)[None,None,:]*(.63+.46*light[:,:,None]+.035*broad[:,:,None]*rough)+10*sheen[:,:,None],0,255)
 alpha=blur(inside.astype(float),.5)
 def over(rgb,alpha):
  img=Image.fromarray(np.uint8(rgb)).convert('RGBA');img.putalpha(Image.fromarray(np.uint8(np.clip(alpha,0,1)*255)));canvas.alpha_composite(img)
 shadow=shift(blur(alpha,depth*.23+1),(depth*.42,depth*.20),mode='constant')*.35+shift(blur(alpha,1.8),(2,1.4),mode='constant')*.25
 over(np.broadcast_to([58,41,38],(*m.shape,3)),shadow);over(rgb,alpha)
