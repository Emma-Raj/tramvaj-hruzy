"""Render ten bas-relief clay pieces. Optional offline tool: Pillow, NumPy, SciPy."""
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt, gaussian_filter, shift

N = 320
y,x = np.mgrid[:N,:N]
rng = np.random.default_rng(42)
grain = rng.normal(0,.012,(N,N))+.011*np.sin(np.hypot((x-180)*.8,y-115)*1.3+.9*np.sin(x*.08))
gold, honey, cream, rose, teal = '#edb753','#ba783c','#fff0bc','#d8757d','#63a79c'

def start():
    global rgb
    base = 1-.08*((x-150)**2+(y-90)**2)/40000
    rgb=base[:,:,None]*np.array([236,225,202])+grain[:,:,None]*36

def piece(shape, coords, color, depth=16, smooth=2, width=0):
    global rgb
    mask=Image.new('L',(N,N)); pen=ImageDraw.Draw(mask)
    if shape=='line':
        pen.line(coords,fill=255,width=width,joint='curve')
        for px,py in [coords[0],coords[-1]]:
            r=width/2;pen.ellipse((px-r,py-r,px+r,py+r),fill=255)
    elif shape=='oval':pen.ellipse(coords,fill=255)
    elif shape=='box':pen.rounded_rectangle(coords,radius=8,fill=255)
    else:pen.polygon(coords,fill=255)
    m=np.asarray(mask.filter(ImageFilter.GaussianBlur(smooth)))>120
    dist=distance_transform_edt(m)
    thick=depth*np.sqrt(1-np.exp(-dist/(depth*.73)))
    thick+=m*(.4*np.sin(x*.055+y*.028)+grain*9)
    dy,dx=np.gradient(gaussian_filter(thick,1))
    diffuse=(.65*dx+.62*dy+.72)/np.sqrt(1+dx**2+dy**2)
    col=np.array(list(bytes.fromhex(color[1:])))
    paint=(.64+.47*diffuse+grain)[:,:,None]*col
    shadow=shift(gaussian_filter(m.astype(float),5),[depth*.39,depth*.23],order=1)
    rgb*=1-.28*shadow[:,:,None]
    alpha=gaussian_filter(m.astype(float),.8)[:,:,None]
    rgb=rgb*(1-alpha)+paint*alpha

def line(points,color,width=8):piece('line',points,color,width*.7,1,width)
def oval(bounds,color,depth=16):piece('oval',bounds,color,depth)
def poly(points,color,depth=22):piece('poly',points,color,depth,4)
def box(bounds,color,depth=12):piece('box',bounds,color,depth)
def star(cx,cy,r):
    return [(cx+math.sin(i*math.pi/5)*r*(.5 if i%2 else 1),cy-math.cos(i*math.pi/5)*r*(.5 if i%2 else 1)) for i in range(10)]
def heart(cx,cy,r,col):
    t=np.linspace(0,2*np.pi,160)
    poly(list(zip(cx+r*np.sin(t)**3,cy-r*(13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t))/16)),col)
def make(key):
    start()
    if key=='star':
        poly(star(158,161,111),gold,39);oval((126,151,134,161),honey,4);oval((169,147,177,157),honey,4)
    elif key=='heart':
        heart(158,148,100,rose);line([(87,134),(92,119),(104,110)],'#f5b5a7',7)
    elif key=='potion':
        oval((81,127,231,256),teal,33);box((131,88,181,160),teal);box((125,89,187,110),'#97cab9');box((135,66,177,94),'#bc8b60');oval((93,161,220,246),'#9185b4',24)
        for a,b,r in [(126,184,9),(155,205,5),(174,176,6)]:oval((a-r,b-r,a+r,b+r),'#c4b2d8',5)
    elif key=='clock':
        for a in [76,195]:oval((a,61,a+47,106),teal)
        oval((67,72,249,255),teal,28);oval((84,86,232,237),cream,12)
        for i in range(12):
            a=i*math.pi/6; xx=158+62*math.sin(a);yy=162-62*math.cos(a);oval((xx-3,yy-3,xx+3,yy+3),honey,3)
        line([(123,133),(158,162),(183,128)],'#615a5c',8);oval((151,155,165,169),gold,6)
    elif key=='gift':
        box((81,139,237,245),teal,22);box((74,119,244,154),'#83b9aa');box((145,118,172,244),rose)
        for a in [103,156]:oval((a,75,a+58,124),rose);oval((a+17,88,a+44,109),'#aa626a',6)
        oval((141,102,176,134),'#e39995')
    elif key=='question':
        t=np.linspace(math.pi,2*math.pi+.9,60)
        pts=[(157+53*math.cos(a),118+44*math.sin(a)) for a in t]+[(171,160),(157,177),(157,190)]
        line(pts,'#9184b0',31);oval((139,207,175,243),'#aa96b8',15)
    elif key=='crown':
        poly([(55,108),(113,143),(153,63),(195,144),(252,103),(224,221),(89,225)],gold,25);box((85,203,231,230),honey)
        for a,c in [(107,teal),(158,rose),(208,teal)]:oval((a-10,174,a+10,197),c,9)
    elif key=='bolt':
        poly([(149,55),(218,61),(177,134),(225,138),(109,270),(143,175),(93,171)],gold,28);line([(161,84),(143,120)],cream,5)
    elif key=='book':
        poly([(61,101),(151,86),(241,105),(243,228),(154,213),(65,231)],'#b26b58')
        for pts in [[(69,91),(111,86),(151,99),(152,203),(111,194),(70,210)],[(153,99),(196,83),(233,90),(233,205),(195,193),(154,203)]]:poly(pts,cream,12)
        for i in [0,20,40]:line([(84,118+i),(113,113+i),(136,120+i)],'#c6a889',4)
        poly([(185,92),(198,89),(199,151),(192,144),(186,152)],teal,5)
    elif key=='clover':
        line([(159,157),(171,197),(196,233)],'#53826b',13)
        for i,(cx,cy) in enumerate([(126,119),(184,117),(125,174),(188,172)]):
            oval((cx-35,cy-35,cx+35,cy+35),['#77aa78','#82b88b','#64996f','#88b57d'][i],24)
            line([(cx,cy),(157,149)],'#91b985',5)
        oval((146,139,169,161),'#a2bf80',7)
    im=Image.fromarray(np.uint8(np.clip(rgb,0,255)))
    im.crop((0,16,320,304)).resize((240,216),Image.Resampling.LANCZOS).save(Path(__file__).with_name(key+'.webp'),quality=92)
for key in 'star heart potion clock gift question crown bolt book clover'.split(): make(key)
