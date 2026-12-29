"""Offline sculpture of reliefs. The browser only loads finished WebP objects."""
from pathlib import Path
import math
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageColor
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as blur, shift, map_coordinates
from scipy.interpolate import PchipInterpolator
out=Path(__file__).parent/'objets'
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
narrow='/usr/share/fonts/truetype/liberation2/LiberationSansNarrow-Bold.ttf'
if not Path(narrow).exists():narrow='/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf'
rng=np.random.default_rng(42)
def mask(size,draw):
 im=Image.new('L',size);draw(ImageDraw.Draw(im));return np.asarray(im)/255
def colour(s):return np.array(ImageColor.getrgb(s))
def textmask(txt,f,size):
 face=ImageFont.truetype(f,size);box=face.getbbox(txt)
 return mask((box[2]-box[0]+30,box[3]-box[1]+30),lambda d:d.text((15-box[0],15-box[1]),txt,255,font=face))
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
def placed(sz,m,x,y):
 im=Image.new('L',sz);im.paste(Image.fromarray(np.uint8(m*255)),(int(x),int(y)));return np.asarray(im)/255
def softmask(m,s):return (blur(m,s)>.45)*1.
# Centre-lines of the hand-rolled Czech wordmark, in units of one letter.
glyph={'T':[[(0,0),(1,0)],[(.52,0),(.49,1)]],'r':[[(0,1),(0,.39),(.12,.59),(.34,.38),(.65,.37)]],'a':[[(.79,.45),(.48,.33),(.16,.42),(.05,.70),(.17,.95),(.45,1),(.73,.82),(.78,.42),(.83,1)]],'m':[[(0,1),(0,.40),(.10,.52),(.36,.36),(.52,.46),(.53,.98)],[(.53,.61),(.78,.37),(1,.42),(1.05,1)]],'v':[[(0,.39),(.38,.99),(.78,.38)]],'j':[[(.51,.40),(.49,.99),(.35,1.24),(.08,1.24)],[(.52,.12),(.53,.13)]],'h':[[(0,.02),(0,1)],[(.01,.60),(.30,.39),(.62,.42),(.73,.61),(.72,.99)]],'ů':[[(.02,.40),(.04,.79),(.15,.96),(.42,.99),(.68,.77),(.71,.40),(.74,.97)],[(.23,.15),(.30,.04),(.46,.035),(.53,.13),(.44,.22),(.29,.22),(.23,.15)]],'z':[[(.02,.39),(.72,.38),(.07,.96),(.75,.99)]],'y':[[(0,.39),(.31,.91),(.45,.92),(.72,.38)],[(.53,.82),(.34,1.22),(.12,1.28)]]}
def rope(word):
 scale=86;im=Image.new('L',(850,160));d=ImageDraw.Draw(im);x=18
 for i,ch in enumerate(word):
  paths=glyph[ch]
  for path in paths:
   pts=np.array(path);u=np.linspace(0,len(path)-1,70);xx=PchipInterpolator(range(len(path)),pts[:,0])(u);yy=PchipInterpolator(range(len(path)),pts[:,1])(u)
   for t,(a,b) in enumerate(zip(xx,yy)):
    px=x+a*scale;py=19+b*scale+2*math.sin(i*3);r=(5 if ch=='ů' and path is paths[1] else 7.7)+.5*math.sin(t/12+i);d.ellipse((px-r,py-r,px+r,py+r),fill=255)
  x+=(max(a for path in paths for a,b in path)+.27)*scale
 return np.asarray(im.crop(im.getbbox()))/255
styles={'a':('#568e80','#cd8068','#ffebcf',.16),'b':('#367c77','#bb634a','#f7deb0',.79),'c':('#354f61','#987047','#f4e3bf',.32)}
for k,(tone,warm,cream,rough) in styles.items():
 def sculpt(img,m,c,r,h,warp=0):layer(img,m,c,r,h,rough,warp)
 # A broad pillow lettering, B continuous hand-rolled strokes, C raised condensed capitals on a layered nameplate.
 sz=(720,268);img=Image.new('RGBA',sz)
 if k=='c':
  for box,c in [((19,15,700,245),warm),((25,15,693,233),tone)]:
   sculpt(img,mask(sz,lambda d:d.rounded_rectangle(box,44,fill=255)),c,18,16,1.5)
 for i,word in enumerate(['Tramvaj','hrůzy']):
  m=rope(word) if k=='b' else softmask(textmask(word.upper() if k=='c' else word,narrow if k=='c' else font,130),2.6 if k=='a' else 1.65)
  raw=Image.fromarray(np.uint8(m*255));raw=raw.crop(raw.getbbox())
  width=[(462,323),(449,310),(418,315)]['abc'.index(k)][i]
  height=(95,96) if k!='b' else (107,105)
  m=np.asarray(raw.resize((width,height[i]),Image.Resampling.LANCZOS))/255
  sculpt(img,placed(sz,m,(sz[0]-width)/2,[18,137][i]),cream if k=='c' else (tone,warm)[i],11 if k!='b' else 8,12,1.3 if k=='b' else .5)
 img=img.crop(img.getbbox());img.save(out/(k+'-titre.webp'),quality=96)
 for idx,(key,txt) in enumerate([('new','Nová hra'),('resume','Pokračovat'),('rules','Pravidla'),('settings','Nastavení'),('stats','Statistiky'),('cards','Kolekce'),('confirm','Potvrdit')]):
  sz=(410,124);im=Image.new('RGBA',sz);y,x=np.indices((sz[1],sz[0]));dx=(x-204)/191;dy=(y-54)/45
  if k=='a':m=(abs(dx)**3.0+abs(dy)**2.1<1)*1.
  elif k=='b':m=(abs(dx+.022*np.sin(y/17))**4+abs(dy+.071*np.sin(x/51)+.022*np.cos(x/17))**2.7<1)*1.
  else:m=mask(sz,lambda d:d.polygon([(32,12),(358,12),(392,42),(393,68),(369,100),(32,100),(14,81),(14,32)],fill=255));m=softmask(m,6)
  col=tone if idx in [0,6] else (warm if k=='b' else '#dcb98a')
  if k=='c':sculpt(im,shift(m,(5,1)),warm,10,9)
  sculpt(im,m,col,42 if k=='a' else 23 if k=='b' else 14,30 if k=='a' else 22,2 if k=='b' else .55)
  # Miniature emblems built from separate coats of clay.
  def part(fn,c,r=5,h=5):sculpt(im,mask(sz,fn),c,r,h,.5)
  fg=cream if idx in [0,6] or k=='b' else '#474747'
  if key in ['new','resume']:
   part(lambda d:d.rounded_rectangle((47,31,104,72),8,fill=255),'#c66d53',8,8)
   for xx in [52,68,84]:part(lambda d:d.rounded_rectangle((xx,37,xx+12,51),3,fill=255),'#afd4c9',3,4)
   for xx in [60,89]:part(lambda d:d.ellipse((xx-5,67,xx+5,77),fill=255),'#503f36',4,4)
   part(lambda d:d.rounded_rectangle((52,58,98,62),2,fill=255),cream,2,2)
  elif key in ['cards','rules']:
   for j,c in enumerate([tone,warm,cream]):part(lambda d:d.rounded_rectangle((49+6*j,35-2*j,84+6*j,73-2*j),5,fill=255),c)
   part(lambda d:d.ellipse((73,43,86,56),fill=255),tone)
  elif key=='settings':
   for j in range(8):
    a=j*math.pi/4;cx=77+16*math.cos(a);cy=53+16*math.sin(a);part(lambda d:d.ellipse((cx-6,cy-6,cx+6,cy+6),fill=255),tone)
   part(lambda d:d.ellipse((59,35,95,71),fill=255),tone);part(lambda d:d.ellipse((70,46,84,60),fill=255),cream)
  elif key=='stats':
   for j,c in enumerate([warm,tone,cream]):part(lambda d:d.rounded_rectangle((54+j*14,53-j*8,65+j*14,71),4,fill=255),c)
  else:part(lambda d:d.line([(56,52),(70,65),(94,36)],fill=255,width=9,joint='curve'),cream)
  m=softmask(textmask(txt,font if k!='c' else narrow,43),1.35);raw=Image.fromarray(np.uint8(m*255));raw=raw.crop(raw.getbbox());m=np.asarray(raw)/255
  sculpt(im,placed(sz,m,122+(236-m.shape[1])/2,54-m.shape[0]/2),fg,3.8,3.7,.45 if k=='b' else .12)
  im.save(out/(k+'-'+key+'.webp'),quality=94)
 for active in (False,True):
  sz=(160,76);im=Image.new('RGBA',sz)
  track=mask(sz,lambda d:d.rounded_rectangle((7,6,149,62),26 if k=='a' else 17,fill=255))
  sculpt(im,track,tone if active else '#a89a89',18,12,2 if k=='b' else .5)
  cx=116 if active else 37
  knob=mask(sz,lambda d:d.ellipse((cx-22,10,cx+22,54),fill=255))
  sculpt(im,knob,cream,23,16,1.5 if k=='b' else .4)
  if active:
   sculpt(im,mask(sz,lambda d:d.line([(cx-10,32),(cx-2,39),(cx+11,24)],fill=255,width=4)),tone,2,2)
  im.save(out/(k+'-switch'+str(int(active))+'.webp'),quality=94)
  sz=(308,364);im=Image.new('RGBA',sz)
  if k=='a':rect=(10,5,296,344);radius=44
  elif k=='b':rect=(11,9,292,341);radius=21
  else:rect=(10,8,296,341);radius=17
  shape=mask(sz,lambda d:d.rounded_rectangle(rect,radius,fill=255))
  sculpt(im,shape,tone if active else warm,19,17,3 if k=='b' else 1)
  inner=mask(sz,lambda d:d.rounded_rectangle((20,16,285,330),radius-5,fill=255))
  sculpt(im,inner,('#d3e2be' if active else '#f0d9b5'),19 if k=='a' else 11,9,2 if k=='b' else .5)
  im.save(out/(k+'-card'+str(int(active))+'.webp'),quality=90)
