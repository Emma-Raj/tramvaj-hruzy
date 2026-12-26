// Costumes are sculpted around bent joints. Each rigid group is baked by
// the personality workshop so seams, bindings and laces share its draw call.
import * as T from "three";
import {lump,line,loop} from "./workshop.js";
const navy=0x304253,ivory=0xffe6c6,berry=0xa44959,amber=0xecaf59;
function segment(g,c,a,b,width,depth=width){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),m=A.lerp(B,.5);
  const piece=lump(g,c,m.x,m.y,m.z,width,v.length()/2+width*.62,depth);
  piece.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
}
export function performanceCut(key,body,hand,base,spec){
  const [,skin,,suit,trim,w,y]=spec;
  const ice=key==="jagr",snow=key==="ester",climb=key==="adam",pop=key==="ewa";
  const jacket=ice?0xf0dfc9:suit;
  // Dropped shoulder, elastic hem and loose trousers have separate volumes.
  lump(body,jacket,-.035,1.43,.015,w*1.04,.55,.31,-.10);
  lump(body,jacket,.012,1.14,0,w*.95,.30,.294,.13);
  lump(body,skin,0,y-.39,0,.15,.19,.15);
  for(const s of [-1,1]){
    const hip=[s*.18,.99,0], knee=[s*(snow?.42:.27),.58,s>0?.18:-.08], foot=[s*(climb?.24:snow?.49:.34),.18,s>0?.04:-.08];
    const pant=ice?navy:snow?0x536980:climb?0x54776f:0x43354f;
    segment(base,pant,hip,knee,ice||snow?.205:.16);
    segment(base,ice?ivory:pant,knee,foot,ice||snow?.155:.13);
    const [x,,z]=foot;
    lump(base,climb?0xc2a153:navy,x,.18,z+.09,.157,climb?.088:.15,.214);
    lump(base,climb?navy:ivory,x,.095,z+.10,.153,.045,.212);
    for(let i=0;i<3;i++)line(base,ice||snow?ivory:trim,.012,[[x-.074,.20+i*.025,z+.24-i*.03],[x,.22+i*.025,z+.25-i*.03],[x+.07,.21+i*.025,z+.24-i*.03]]);
    if(ice){
      for(const dz of [-.055,.16])lump(base,0xb9c0b9,x,.064,z+dz,.032,.055,.033);
      lump(base,0x899daa,x,.027,z+.095,.034,.027,.265);
      lump(base,berry,knee[0],.48,knee[2],.158,.048,.155);
    }
    if(snow){
      loop(base,0xed9e68,x,.155,z+.13,.158,.092,.032).rotation.x=.85;
      lump(base,trim,x,.19,z-.057,.177,.16,.047);
    }
    const g=s>0?hand:body, ax=s>0?0:-w,ay=s>0?0:y-.54;
    const reach=climb&&s<0;
    const elbow=[ax+s*(snow?.26:.15),ay+(reach?.23:-.20),.05];
    const wrist=[ax+s*(snow?.43:.11),ay+(reach?.49:pop?-.12:-.31),.22];
    segment(g,jacket,[ax,ay,0],elbow,.146);
    segment(g,climb?skin:jacket,elbow,wrist,climb?.091:.12);
    lump(g,ice?berry:snow?navy:skin,...wrist,ice?.16:.106,ice?.14:.112,.118);
    if(ice)for(let k=0;k<3;k++)lump(g,navy,wrist[0]+(k-1)*.067,wrist[1]+.027,.307,.032,.08,.034);
  }
  if(ice){
    lump(body,0xf5dfc4,0,1.385,.285,.205,.218,.048);
    line(body,navy,.035,[[-.20,1.83,.14],[0,1.65,.30],[.18,1.82,.14]]);
    for(const s of [-1,1])line(body,berry,.041,[[s*.34,1.79,.15],[s*.45,1.69,.13],[s*.54,1.61,.12]]);
    line(hand,navy,.041,[[.13,-.05,.20],[.085,-.37,.24],[-.38,-1.30,.36],[-.53,-1.61,.42]]);
    segment(hand,0x76513f,[-.53,-1.60,.42],[-.94,-1.55,.47],.067,.044);
    for(let j=0;j<4;j++)lump(hand,ivory,-.91+j*.054,-1.56-.007*j,.47,.026,.057,.048);
  }
  if(snow){
    lump(base,0xbb656c,0,.03,.02,1.1,.059,.275);
    for(const s of [-1,1]){
      const tip=lump(base,0xd78e77,s*.91,.06,.02,.22,.059,.224,s*.15);
      tip.rotation.y=s*.08;
    }
    line(body,ivory,.015,[[.01,1.83,.18],[.02,1.56,.33],[.016,1.30,.327],[.06,1.04,.282]]);
  }
  if(climb){
    for(const s of [-1,1]){
      loop(base,navy,s*.21,.80,.024,.164,.14,.034).rotation.x=1.03;
      line(body,navy,.029,[[s*.32,1.04,.14],[s*.21,.88,.18],[s*.11,.84,.16]]);
    }
    lump(body,0x547987,-.35,.96,.08,.13,.166,.14);
    loop(body,ivory,-.35,1.08,.09,.115,.114,.023).rotation.x=Math.PI/2;
    loop(body,amber,.27,1.00,.247,.057,.092,.019);
  }
  if(pop){
    lump(body,0xb96980,-.17,1.51,.223,.201,.326,.102,-.26);
    for(const side of [-1,1])lump(body,berry,side*.40,1.69,.06,.153,.154,.16,side*.4);
    for(let j=0;j<3;j++)
      line(body,j===1?ivory:trim,.014,[[-.3,1.62-j*.066,.271],[-.15,1.54-j*.064,.332],[.01,1.51-j*.064,.324]]);
    for(const s of [-1,1])loop(body,amber,s*.14,1.03,.28,.045,.037,.012);
  }
}
