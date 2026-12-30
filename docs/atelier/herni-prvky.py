"""Jednorázová výroba rozšiřitelných reliéfů varianty B; hra načítá pouze WebP."""
from pathlib import Path
import math
import cairosvg
from io import BytesIO

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from relief import layer

root = Path(__file__).resolve().parents[2]
out = root / 'assets/handcrafted'
pigments = {'salvej': '#367c77', 'hlina': '#bb634a', 'testo': '#f7deb0'}
y, x = np.indices((124, 410))
dx, dy = (x - 204) / 191, (y - 54) / 45
shape = (abs(dx + .022*np.sin(y/17))**4 + abs(dy + .071*np.sin(x/51) + .022*np.cos(x/17))**2.7 < 1).astype(float)
for name, pigment in pigments.items():
    img = Image.new('RGBA', (410, 124))
    layer(img, shape, pigment, 23, 22, .79, 2)
    img.save(out / (name + '.webp'), quality=94)

font = ImageFont.truetype(str(out / 'nunito.ttf'), 76)
font.set_variation_by_axes([900])
titles = {'nova': 'Nastavení nové hry', 'volby': 'Nastavení', 'statistiky': 'Statistiky',
          'kolekce': 'Kolekce', 'pravidla': 'Pravidla hry', 'predani': 'Předejte počítač',
          'spolecne': 'Předejte počítač oběma týmům', 'pauza': 'Partie je pozastavená',
          'odhaleni': 'Odhalení výsledku', 'tym': 'Soukromé rozhraní týmu', 'soudce': 'Rozhraní rozhodčího'}
for name, title in titles.items():
    left, top, right, bottom = font.getbbox(title)
    mask = Image.new('L', (right-left+24, bottom-top+28))
    ImageDraw.Draw(mask).text((12-left, 10-top), title, 255, font=font)
    img = Image.new('RGBA', mask.size)
    layer(img, np.asarray(mask)/255, pigments['salvej'], 6, 8, .70, .85)
    img.save(out / ('nadpis-' + name + '.webp'), quality=94)

# Jednotné reliéfní odznaky využívají stávající kresbu nástrojů.
for svg in sorted((root / 'assets/icons').glob('*.svg')):
    raw = cairosvg.svg2png(url=str(svg),output_width=96,output_height=96)
    glyph = Image.open(BytesIO(raw)).convert('RGBA').getchannel('A').resize((42,42))
    mask = Image.new('L',(66,66))
    ImageDraw.Draw(mask).ellipse((4,3,61,59), fill=255)
    img = Image.new('RGBA', mask.size)
    layer(img, np.asarray(mask)/255, pigments['salvej'], 11, 9, .7, .8)
    mask = Image.new('L',img.size)
    mask.paste(glyph,(11,8))
    layer(img, np.asarray(mask)/255, pigments['testo'], 3, 4, .55, .4)
    img.save(out / ('ikona-' + svg.stem + '.webp'), quality=91)

# Sezónní miniatury se skládají z více samostatně nasvícených kousků hmoty.
def emblem(name, pieces):
    art = Image.new('RGBA', (80,80))
    for pigment, tool, xy in pieces:
        silhouette = Image.new('L',art.size)
        getattr(ImageDraw.Draw(silhouette), tool)(xy, fill=255)
        layer(art,np.asarray(silhouette)/255,pigment,5,6,.68,.55)
    art.save(out / ('svet-' + name + '.webp'),quality=92)

for name, radius, count, petal, center in [('spring',17,6,'#c77383','#edb852'),('summer',22,8,'#dc9649','#f1bb53')]:
    parts=[]
    r=12 if name=='spring' else 5
    for i in range(count):
        cx=39+radius*math.cos(2*math.pi*i/count)
        cy=36+radius*math.sin(2*math.pi*i/count)
        parts.append((petal,'ellipse',(cx-r,cy-r,cx+r,cy+r)))
    r=10 if name=='spring' else 17
    emblem(name,parts+[(center,'ellipse',(39-r,36-r,39+r,36+r))])
emblem('autumn',[('#bd6846','polygon',[(13,52),(19,33),(36,17),(65,10),(63,33),(48,50),(32,56)]),('#845d40','polygon',[(11,61),(9,57),(52,24),(39,40)])])
parts=[]
for i in range(6):
    a=math.pi*i/3
    for sx,sy,ex,ey in [(0,0,0,25),(0,15,7,10),(0,15,-7,10)]:
        def point(x,y):return (39+x*math.cos(a)-y*math.sin(a),37+x*math.sin(a)+y*math.cos(a))
        parts.append(('#70aaa9','polygon',[point(sx-2,sy),point(sx+2,sy),point(ex+2,ey),point(ex-2,ey)]))
emblem('winter',parts)
parts=[('#dfae75','polygon',[(12,55),(12,37),(65,37),(65,57)])]
for x,h in [(16,21),(32,12),(50,22)]:
    parts.extend([('#d4a970','rectangle',(x,h+7,x+12,51)),('#aa5846','polygon',[(x-3,h+9),(x+6,h-6),(x+15,h+9)]),('#48645f','ellipse',(x+4,h+14,x+8,h+22))])
emblem('prague',parts)
for name,base,accent in [('tym-a','#628b95','#b3d2c9'),('tym-b','#b96750','#efb896')]:
    emblem(name,[(base,'ellipse',(9,6,69,66)),(accent,'ellipse',(23,18,37,26))])
emblem('rozhodci',[('#3c6463','ellipse',(8,45,71,59)),('#3e7570','polygon',[(18,16),(59,12),(58,48),(22,49)]),('#d6aa74','polygon',[(22,38),(58,36),(58,43),(22,45)])])
emblem('zamek',[('#34746e','ellipse',(18,8,62,54)),('#efdcbb','ellipse',(25,16,55,47)),('#d8a359','polygon',[(12,33),(65,31),(67,62),(62,67),(15,68),(11,58)]),('#80563b','ellipse',(35,43,44,55))])
