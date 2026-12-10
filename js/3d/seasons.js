import * as T from "three";
import { handClay } from "./hand-clay.js";
const palettes={
 spring:{grass:0x9bbd83,leaf:[0x638d65,0x86a777,0x76937c],sky:0xbadce2,flower:0xe6a8b8},
 summer:{grass:0x99ac69,leaf:[0x638052,0x7d9957,0x5d815f],sky:0xc9dce1,flower:0xe2bf67},
 autumn:{grass:0xaaa477,leaf:[0xb27a53,0xc39c59,0xa65d49],sky:0xe2cec0,flower:0xc98e74},
 winter:{grass:0xe1e7df,leaf:[0xb9c9c4,0xd7e0d9,0xcbd6d1],sky:0xc8d7e1,flower:0xd9e1df}
};
export function applySeason(scene,season,low,decorations=scene) {
 const p=palettes[season]??palettes.spring;
 scene.background=new T.Color(p.sky);
 if(scene.fog)scene.fog.color.setHex(p.sky);
 const leaves=new Map([[0x53784b,0],[0x729052,1],[0x3f725b,2]]);
 scene.traverse(obj=>{
  if(obj.isDirectionalLight)obj.color.setHex(season==="winter"?0xe1eaf2:season==="summer"?0xffe2ad:0xffedcd);
  if(!obj.isMesh||Array.isArray(obj.material))return;
  const hex=obj.material.color.getHex();
  if(hex===0x86ab60){obj.material=handClay(p.grass).clone();obj.material.bumpScale=.003;}
  if(leaves.has(hex))obj.material=handClay(p.leaf[leaves.get(hex)]);

 });
 const group=new T.Group();decorations.add(group);
 const sphere=new T.SphereGeometry(1,10,7);
 function bead(color,x,y,z,w,h,d) {const m=new T.Mesh(sphere,handClay(color));m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m;}
 const stems=[];
 const count=low?14:28;
 for(let i=0;i<count;i++){
  const a=i*2.399,r=9.4+(i%6)*.8,x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.abs(x)<10.3&&Math.abs(z)<8)continue;
  if(season==="winter"){bead(0xeaf0e8,x,0,z,.55,.12,.43);continue;}
  const height=season==="summer"?.80:.43;
  const stem=bead(0x758e64,x,height/2,z,.028,height/2,.03);stems.push(stem);
  if(season==="autumn"){
   bead(0xe3c7a6,x,.17,z,.06,.18,.06);bead(0xb47858,x,.35,z,.23,.10,.20);
  }else{
   for(let j=0;j<6;j++){const a=j*Math.PI/3;bead(p.flower,x+Math.cos(a)*.12,height+Math.sin(a)*.12,z,.10,.09,.045);}
   bead(season==="summer"?0x755544:0xe5c77e,x,height,z+.035,.075,.075,.035);
  }
 }
 const flyers=[];
 for(let i=0;i<(low?5:12);i++){
  const g=new T.Group();group.add(g);
  if(season==="winter"){
   g.add(new T.Mesh(sphere,handClay(0xf6f5eb)));g.scale.setScalar(.035);
  }else if(season==="autumn"){
   const m=new T.Mesh(sphere,handClay(i%2?0xd4ae69:0xb57350));m.scale.set(.12,.025,.06);g.add(m);
  }else{
   for(const s of [-1,1]){
    const wing=new T.Mesh(sphere,handClay(i%2?0xd6acbe:0xe3cc91));wing.position.x=s*.10;wing.scale.set(.12,.025,.17);g.add(wing);
   }
  }
  flyers.push(g);
 }
 return time=>{
  stems.forEach((s,i)=>s.rotation.z=.09*Math.sin(time+i));
  flyers.forEach((g,i)=>{
   const a=time*.3+i*2.4,r=9+i%3;
   g.position.set(Math.cos(a)*r,season==="winter"?5-(time*.4+i*.7)%5:1.6+.5*Math.sin(time+i),Math.sin(a)*r);
   g.rotation.y=a;
   if(season==="spring"||season==="summer")g.children.forEach((w,j)=>w.rotation.z=Math.sin(time*8+i)*.5*(j?1:-1));
   else g.rotation.z=time+i;
  });
 };
}
