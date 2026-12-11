import numpy as np,wave,subprocess
from pathlib import Path
out=Path(__file__).resolve().parent;sr=24000;rng=np.random.default_rng(42)
def save(name,a):
 a=np.tanh(a);a*=.88/max(.88,np.max(np.abs(a)))
 with wave.open('/tmp/rc2.wav','wb') as w:w.setparams((2,2,sr,0,'NONE',''));w.writeframes((a*32767).astype('<i2').tobytes())
 codec,ext=(['-c:a','aac','-b:a','96k','-movflags','+faststart'],'.m4a') if name=='suspense' else (['-c:a','libvorbis','-q:a','3'],'.ogg')
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/rc2.wav',*codec,str(out/(name+ext))],check=True)
def tone(a,start,dur,midi,gain,kind,pan=0):
 n=min(int(dur*sr),len(a)-int(start*sr))
 if n<=0:return
 t=np.arange(n)/sr;f=440*2**((midi-69)/12)
 if kind=='flute':v=np.sin(2*np.pi*f*t+.012*np.sin(2*np.pi*5*t))+.15*np.sin(4*np.pi*f*t);env=np.minimum(t/.12,1)*np.minimum((dur-t)/.18,1)
 elif kind=='strings':v=sum(np.sin(2*np.pi*f*k*t)/k**1.5 for k in range(1,6));env=np.minimum(t/.25,1)*np.minimum((dur-t)/.5,1)
 else:v=np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2*t)+.15*np.sin(2*np.pi*f*3*t);env=np.exp(-t*3)*np.minimum(t/.008,1)
 v*=np.maximum(env,0)*gain
 a[int(start*sr):int(start*sr)+n]+=np.column_stack((v*(1-pan)*.6,v*(1+pan)*.6))
for name in ['menu','nature','suspense','victory']:
 dur=24 if name in ['menu','nature'] else 13 if name=='suspense' else 12
 a=np.zeros((sr*dur,2));beat=.5
 chords=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]]
 melody=[72,76,79,76,74,72,71,67,69,72,76,79,77,76,74,72]
 for i in range(int(dur/2)):
  chord=chords[i%4]
  for j,m in enumerate(chord):tone(a,i*2,2.4,m-12,.075 if name!='suspense' else .10,'strings',(j-1)*.35)
  for j in range(4):tone(a,i*2+j*.5,1.3,chord[j%3],.09,'harp',-.3)
 if name!='suspense':
  for i in range(int(dur/.5)):tone(a,i*.5,.68,melody[i%16]+(0 if name!='victory' else 5),.09 if name=='nature' else .19,'flute',.22)
 else:
  for i in range(44):tone(a,.8+i*.27,.5,48+[0,1,7,1][i%4],.08+i*.002,'strings')
  # A muted timpani pulse gathers under the clay title before the final rest.
  for i in range(20):
   start=7.35+i*.255
   t=np.arange(int(.33*sr))/sr
   drum=np.sin(2*np.pi*(79*t+1.6*(1-np.exp(-21*t))))*np.exp(-13*t)*np.minimum(t/.014,1)
   j=int(start*sr);a[j:j+len(t)]+=drum[:,None]*(.05+i*.005)
 # Short stereo room reflections
 for delay,g in [(int(.083*sr),.18),(int(.173*sr),.12),(int(.291*sr),.08)]:a[delay:]+=a[:-delay]*g
 a*=np.minimum(np.arange(len(a))/sr/.3,1)[:,None]*np.minimum((len(a)-np.arange(len(a)))/sr/.7,1)[:,None]
 save(name,a)
# Crowd-like handclaps with irregular timing, pitches and room tails.
a=np.zeros((sr*5,2))
for person in range(13):
 for t in np.arange(.1,4.0,.38+rng.uniform(-.05,.05)):
  t+=rng.uniform(-.10,.10);n=int(sr*.12);x=rng.normal(size=n);x=np.r_[0,np.diff(x)]*np.exp(-np.arange(n)/sr*48)
  start=max(0,int(t*sr));pan=rng.uniform(-.7,.7);a[start:start+n]+=np.column_stack((x*(1-pan),x*(1+pan)))*.035
for d,g in [(int(.07*sr),.24),(int(.17*sr),.14)]:a[d:]+=a[:-d]*g
save('applause',a)
# Chirps with frequency glides, irregular gaps and quiet wind.
a=rng.normal(0,.002,(sr*24,2))
for i in range(35):
 start=rng.uniform(0,23);n=int(sr*rng.uniform(.09,.27));t=np.arange(n)/sr;f=rng.uniform(1700,3200)
 v=np.sin(2*np.pi*(f*t+900*t*t)+.8*np.sin(t*90))*np.sin(np.pi*np.arange(n)/n)**2*.035
 j=int(start*sr);a[j:j+n]+=np.column_stack((v*.7,v))
save('birds',a)

# Bells over a square, with short pairs of pigeons' coos and room reflections.
a=np.zeros((sr*24,2))
for start,pitch in [(3.1,74),(4.5,70),(16,72)]:
 for multiple,level in [(1,.09),(2.38,.03),(3.1,.015)]:
  t=np.arange(3*sr)/sr
  signal=np.sin(2*np.pi*(440*2**((pitch-69)/12))*multiple*t)*np.exp(-1.6*t)*np.minimum(t/.015,1)
  j=int(start*sr);a[j:j+len(t)]+=signal[:,None]*level*np.array([.7,1])
for start in [1.2,8.4,11.8,20.5]:
 for offset in [0,.38]:
  t=np.arange(int(.34*sr))/sr
  call=np.sin(2*np.pi*(345*t-60*t*t))*.042*np.sin(np.pi*t/.34)**2
  j=int((start+offset)*sr);a[j:j+len(t)]+=call[:,None]*np.array([1,.6])
save('prague',a)
