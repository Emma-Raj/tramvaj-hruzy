// Small clay armatures. Each rigid part is baked once with pigment per vertex.
import * as T from "three";
import { cardProps, costumes } from "../portrait.js";
import { outfitDetails } from "./sculpts.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { thumbPressed } from "./hand-clay.js";

const ivory=0xf9e6c6, ink=0x392d38, brass=0xe6b655, coral=0xcb6850;
const mould=thumbPressed(new T.SphereGeometry(1,16,12));
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.98});
const templates=new Map();
const approved={
  positive_003:{model:"doctor",skin:0xbd8066,hair:0x474350,suit:0xf4deba,trim:0x347872,head:[.39,.46,.34],y:2.22,shoulder:.43},
  positive_021:{model:"scientist",skin:0xa06348,hair:0x4a2d37,suit:0xd9a749,trim:0x395d68,head:[.405,.42,.35],y:2.19,shoulder:.38},
  positive_011:{model:"grandmother",skin:0xefb198,hair:0xb4a9b5,suit:0x934e70,trim:0x667f80,head:[.45,.385,.36],y:1.99,shoulder:.44},
  positive_027:{model:"musician",skin:0xc38b60,hair:0x613a31,suit:0x366c71,trim:0xd89252,head:[.355,.48,.34],y:2.23,shoulder:.38},
};
const runner={model:"athlete",skin:0xb77954,hair:0x4f3231,suit:0x438681,trim:0xf5bd63,head:[.36,.41,.33],y:2.22,shoulder:.37};

// Costume pigment, edging, hair, complexion and silhouette for each armature.
const wardrobe={
  gardener:[0x73865a,0xd4ac62,0x714c35,0xc88b65,"broad"],
  mechanic:[0x43817b,0xc98856,0x5d4639,0xac775e,"square"],
  volunteer:[0xe3aa68,0xac5e53,0x634436,0xcc946e,"round"],
  librarian:[0xa36783,0x467c79,0x56372e,0xd29b80,"long"],
  astronomer:[0x555f88,0xe3bb74,0x98664a,0xbb8163,"long"],
  judge:[0x504552,0xa69b99,0xb7aba8,0xdaaa8e,"broad"],
  merchant:[0x8e695b,0xd3a951,0x684738,0xc28b68,"square"],
  diplomat:[0x5f7983,0xba775d,0x765349,0xbb8b75,"long"],
  executive:[0x795b77,0xc19589,0x593d38,0xc79376,"square"],
  politician:[0x515e75,0xc37d64,0x5e493d,0xd5a483,"broad"],
  teacher:[0x687a56,0xe2bc70,0x674839,0xb98764,"long"],
  cook:[0xe8dbc4,0xb95e4d,0x684332,0xdba288,"round"],
  farmer:[0x64856a,0xe3b970,0x9a6040,0xbe815f,"broad"],
  firefighter:[0x465b68,0xe5b754,0x674335,0xce9374,"square"],
  artist:[0x647d97,0xcd7962,0x594455,0xc99570,"long"],
  student:[0xb3574d,0x447e76,0x443335,0xb57b5f,"round"],
  woman:[0x967898,0xdbac61,0x594139,0xb67e62,"long"],
  man:[0x638d92,0xb77959,0x916048,0xce9673,"square"],
  grandfather:[0x77835f,0xbbad89,0xbcb2a4,0xd8a38b,"broad"],
  child:[0xe1ac5f,0x6a9c9b,0x744d36,0xc58968,"round"],
  superhero:[0x577d9c,0xbd6559,0x44373c,0xc89070,"square"],
  astronaut:[0xe8d8ba,0xbe7e63,0x664a3e,0xb67f65,"round"],
  detective:[0xb69365,0x86594f,0x503b35,0xcd9474,"long"],
  cartographer:[0x64847b,0xe5b45e,0x714937,0xb98463,"round"]
};
const frames={
  round:[[.42,.395,.36],2.14,.39], long:[[.35,.47,.33],2.27,.37],
  broad:[[.44,.42,.36],2.14,.47], square:[[.39,.435,.346],2.22,.44]
};
const cast=new Map(Object.values(approved).map(p=>[p.model,p]));
cast.set("athlete",runner);
for(const [model,[suit,trim,hair,skin,shape]] of Object.entries(wardrobe)){
  const [head,y,shoulder]=frames[shape];
  cast.set(model,{model,suit,trim,hair,skin,head,y,shoulder,shape});
}

function lump(parent,color,x,y,z,w,h,d,tilt=0,geometry=mould){
  const piece=new T.Mesh(geometry,paint);
  piece.userData.tint=color;piece.position.set(x,y,z);piece.scale.set(w,h,d);piece.rotation.z=tilt;parent.add(piece);
  return piece;
}
function line(parent,color,r,points){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  return lump(parent,color,0,0,0,1,1,1,0,new T.TubeGeometry(curve,Math.max(7,points.length*2),r,6,false));
}
function turned(parent,color,x,y,z,w,h,d,profile){
  const shape=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),20);
  return lump(parent,color,x,y,z,w,h,d,0,thumbPressed(shape));
}
function loop(parent,color,x,y,z,rx,ry,r=.016){
  return lump(parent,color,x,y,z,1,ry/rx,1,0,new T.TorusGeometry(rx,r,6,24));
}
function bake(group){
  const parts=group.children.map(p=>{
    p.updateMatrix();
    const g=p.geometry.clone();
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
    g.applyMatrix4(p.matrix);g.deleteAttribute("uv");
    const pigment=new T.Color(p.userData.tint ?? p.material.color.getHex()),pos=g.attributes.position;
    const rgb=new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++){
      const tone=.95+.045*Math.sin(pos.getX(i)*8+pos.getY(i)*5)*Math.cos(pos.getZ(i)*9);
      rgb.set([pigment.r*tone,pigment.g*tone,pigment.b*tone],3*i);
    }
    g.setAttribute("color",new T.BufferAttribute(rgb,3));return g;
  });
  const result=mergeGeometries(parts);
  result.userData.sharedSculpt=true;
  group.clear();
  return result;
}
function face(head,p){
  const [w,h,d]=p.head,gran=p.model==="grandmother";
  turned(head,p.skin,0,0,0,w,h,d,[[.02,-1],[.50,-.88],[.83,-.59],[1,-.12],[1.01,.26],[.86,.68],[.57,.91],[.03,1]]);
  for(const s of [-1,1]){
    lump(head,p.skin,s*w,-.025,-.03,.082,.115,.074,s*(.12));
    lump(head,0xc68471,s*w,.005,.033,.044,.064,.021,s*.4);
    lump(head,p.skin,s*w*.50,-.07,d*.83,.132,.093,.052,s*.14);
    const ex=s*w*(p.shape==="long"?.39:.42),ey=gran?.022:.062;
    lump(head,ivory,ex,ey,d*.91,.078,.064,.041,s*.13);
    lump(head,ink,ex+.009,ey,d*1.013,.042,.048,.022);
    lump(head,0xffefcb,ex+.022,ey+.023,d*1.067,.014,.017,.007);
    line(head,p.hair,.023,[[ex-.071,ey+.092,d*.91],[ex-.006,ey+.119+s*.014,d*.98],[ex+.069,ey+.101,d*.93]]);
    if(gran || p.model==="scientist")loop(head,gran?brass:0x42636b,ex,ey-.009,d*1.08,.113,gran?.066:.106);
    if(gran)line(head,0xce947f,.009,[[ex-.065,-.093,.326],[ex,-.113,.351],[ex+.053,-.104,.335]]);
  }
  if(["librarian","astronomer","teacher"].includes(p.model)){
    for(const side of [-1,1])loop(head,0x64534f,side*w*.40,.065,d*1.08,.099,.085);
    line(head,brass,.012,[[-.055,.073,d*1.08],[0,.089,d*1.11],[.055,.073,d*1.08]]);
  }
  if(gran || p.model==="scientist")line(head,brass,.012,[[-.064,.038,d*1.08],[0,.056,d*1.11],[.067,.038,d*1.08]]);
  const nose=p.model==="doctor"?[.096,.125,.103]:gran?[.111,.083,.086]:p.shape==="broad"?[.104,.097,.10]:[.073,.092,.084];
  lump(head,p.skin,0,-.041,d*.99,...nose,-.10);
  line(head,0x95584f,.018,[[-.114,-.143,d*.89],[-.045,-.167,d*.97],[.038,-.163,d*.97],[.11,-.121,d*.90]]);
}
function hair(head,p){
  const {model,hair:c}=p,[w,h,d]=p.head;
  lump(head,c,0,h*.59,-.068,w*1.01,h*.54,d*.98,-.08);
  const shade=new T.Color(c).lerp(new T.Color(0xf5c09b),.22).getHex();
  if(["mechanic","detective","cook","farmer","grandfather","firefighter"].includes(model)){
    for(const side of [-1,1])lump(head,c,side*w*.82,.11,.08,.08,.14,.089,-side*.17);
    return;
  }
  if(model==="musician"){
    lump(head,0x874c46,-.05,h*.94,.01,w*1.14,.155,d*1.04,.22);
    lump(head,0xb96e53,-.154,h*1.27,0,.05,.058,.044,.4);
    for(let i=0;i<5;i++)lump(head,c,-.15+i*.073,-.114,.316,.072,.036,.048,-.22+i*.1);
  }else if(model==="scientist" || model==="athlete"){
    const rows=model==="scientist"?3:2;
    for(let row=0;row<rows;row++)for(let i=0;i<9;i++){
      const a=i*.698+row*.43,rad=.31-row*.056;
      lump(head,(i+row)%4?c:shade,Math.cos(a)*rad-.04,h*.6+.09*row+.045*Math.sin(a*2),Math.sin(a)*rad-.066,.132,.125,.135);
    }
    if(model==="athlete")lump(head,c,-.07,h*.62,-.34,.14,.21,.23,-.27);
    if(model==="athlete")turned(head,coral,0,.223,-.025,w*1.025,.105,d,[[.98,0],[1,.26],[.99,.89],[.95,1]]);
    else lump(head,c,-.29,.49,-.16,.22,.20,.205);
  }else{
    for(let j=0;j<7;j++){
      const x=(j-3)*.10;
      lump(head,j%3?c:shade,x,h*.71+.035*Math.cos(j),.199-.56*x*x,.099,.136,.127,granTilt(model,j));
    }
    if(model==="grandmother"){
      lump(head,c,-.09,.39,-.23,.25,.19,.20);loop(head,ivory,-.1,.39,-.05,.113,.064);
    }else for(const s of [-1,1])lump(head,shade,s*.34,.132,.092,.072,.129,.083,-s*.13);
  }
}
function granTilt(model,j){return model==="grandmother"?(j<3?-.52:.52):-.85+j*.055;}

function racingKit(body,p){
  // Rounded singlet follows the ribs and waist; bent arms counterbalance the stride.
  turned(body,p.suit,0,.91,.032,.365,.97,.277,[[.05,0],[.75,.035],[.90,.12],[.80,.36],[.87,.56],[1,.74],[.95,.85],[.72,.94],[.30,1]]);
  lump(body,p.skin,0,1.90,.043,.125,.17,.13);
  for(const s of [-1,1]){
    const elbow=[s*.423,1.35,s*.14],hand=[s*.34,1.51,.19+s*.17];
    line(body,p.skin,.094,[[s*.29,1.68,.04],elbow,hand]);
    lump(body,p.suit,s*.287,1.69,.035,.134,.137,.157,-s*.22);
    lump(body,p.skin,...hand,.09,.095,.089);
    lump(body,0x465968,s*.151,.904,0,.20,.205,.226,-s*.09);
    line(body,p.trim,.021,[[s*.24,1.78,.154],[s*.30,1.64,.18],[s*.25,1.41,.21]]);
  }
  lump(body,ivory,0,1.46,.298,.188,.139,.028,-.035);
  line(body,ink,.020,[[-.081,1.52,.328],[0,1.52,.334],[-.054,1.395,.332]]);
  line(body,ink,.019,[[.032,1.51,.332],[.071,1.531,.33],[.069,1.395,.332]]);
}
function mapCase(body,head){
  lump(head,0xb56745,-.04,.36,-.015,.43,.134,.37,.11);
  lump(head,0xc88b58,.035,.31,.215,.34,.047,.234,.06);
  line(body,0x865b49,.035,[[-.27,1.80,.17],[0,1.56,.34],[.32,1.19,.24]]);
  for(let i=0;i<3;i++){
    const x=-.47+i*.125,y=1.15+.022*(i%2),z=.29+.04*(i%2);
    turned(body,i%2?0xe8cd99:ivory,x,y,z,.097,.32,.034,[[.99,0],[1,.02],[1,.98],[.99,1]]);
    line(body,0x699888,.012,[[x-.048,y+.07,z+.032],[x+.035,y+.14,z+.04],[x-.034,y+.24,z+.031]]);
  }
  loop(body,brass,.39,1.22,.22,.084,.085);
  lump(body,ivory,.39,1.22,.217,.078,.079,.024);
  lump(body,coral,.39,1.22,.247,.014,.056,.011,-.52);
}

function costume(body,p){
  const {model,suit,trim,skin,shoulder:w}=p,gran=model==="grandmother";
  if(model==="athlete")return racingKit(body,p);
  const hem=gran?.46:.81,top=p.y-.32,height=top-hem;
  turned(body,suit,0,hem,0,w,height,.325,[[.04,0],[gran?1.13:.91,.04],[1.02,.16],[.88,.50],[1,.78],[.92,.89],[.51,.985],[.19,1]]);
  lump(body,skin,0,top-.014,0,.14,.18,.142);
  for(const s of [-1,1]){
    if(model==="musician"){
      const hand=s<0?[-.16,1.22,.47]:[.30,1.69,.41];
      const elbow=[s*.47,1.32,.16];
      line(body,suit,.123,[[s*.34,1.74,0],elbow,[hand[0],hand[1],hand[2]-.07]]);
      lump(body,skin,...hand,.097,.100,.074,s*.37);
      continue;
    }
    const elbow=.15;
    lump(body,suit,s*(w+.026),top-.30,0,.142,.32,.153,s*.21);
    lump(body,trim,s*(w+.06),top-.51,.055,.134,.075,.144,s*.19);
    lump(body,skin,s*(w+.07),top-.58,elbow,.11,.14,.125,-s*.12);
    lump(body,skin,s*(w-.004),top-.55,elbow+.059,.05,.082,.062,s*.43);
  }
  {
    for(const s of [-1,1])lump(body,gran?0xb87e91:ivory,s*.119,top-.14,.214,.105,.174,.059,-s*.62);
    for(let i=0;i<3;i++)lump(body,brass,.018,top-.35-i*.148,.308,.031,.033,.020);
    if(model==="musician"){
      lump(body,coral,-.13,1.68,.29,.085,.189,.047,-.51);
      lump(body,0xcc8155,.02,1.77,.27,.12,.068,.07,.27);
    }
    if(gran){
      for(const s of [-1,1]){
        line(body,0x70495c,.091,[[s*.19,1.62,.12],[s*.26,1.48,.232],[s*.15,1.32,.304]]);
        for(let j=0;j<4;j++)lump(body,j%2?0xd9a57c:0xc398a4,s*(.29-j*.024),1.49-j*.045,.307+j*.016,.021,.036,.018,-s*.55);
      }
      for(const s of [-1,1])for(let i=0;i<4;i++){
        lump(body,i%2?0xd4a08c:0xb985a1,s*(.16+i*.031),.65,.301-i*.019,.035,.060,.019,s*.67);
      }
      line(body,brass,.012,[[-.16,1.60,.22],[-.08,1.45,.31],[.045,1.38,.34],[.17,1.57,.245]]);
      lump(body,brass,.044,1.36,.349,.067,.088,.024);lump(body,0x79a597,.044,1.36,.374,.043,.059,.013);
    }
    if(model==="doctor"){
      line(body,ink,.026,[[-.23,1.84,.13],[-.29,1.51,.29],[-.16,1.36,.323],[-.06,1.56,.31],[.14,1.84,.13]]);
      line(body,ink,.021,[[.14,1.84,.13],[.27,1.61,.274],[.244,1.39,.292]]);
      lump(body,trim,.24,1.37,.302,.066,.070,.029);
      lump(body,0xe3cbaa,-.235,1.09,.264,.14,.115,.033);line(body,trim,.012,[[-.35,1.15,.277],[-.23,1.15,.308],[-.13,1.15,.28]]);
    }
    if(model==="scientist"){
      lump(body,0x457377,-.19,1.13,.263,.151,.118,.043,.07);
      for(let j=0;j<2;j++)line(body,j?coral:ivory,.016,[[-.25+j*.09,1.19,.30],[-.26+j*.09,1.34,.286],[-.27+j*.09,1.40,.27]]);
      turned(body,0x64aca4,.455,1.06,.244,.145,.39,.135,[[.55,0],[1,.11],[.93,.36],[.37,.68],[.39,1]]);
      lump(body,brass,.455,1.46,.244,.069,.036,.064);
      for(let i=0;i<3;i++)lump(body,ivory,.424+.042*(i%2),1.15+i*.045,.364,.02,.021,.011);
    }
    if(model==="musician"){
      const instrument=new T.Group();body.add(instrument);instrument.position.set(-.15,1.12,.34);instrument.rotation.z=-.66;
      lump(instrument,0xae663a,0,0,0,.235,.266,.098);lump(instrument,0xc17b46,0,.225,0,.177,.183,.091);
      lump(instrument,ink,0,.15,.089,.079,.081,.017);
      lump(instrument,0x705144,0,.527,.016,.063,.323,.046);
      lump(instrument,0xc68a54,0,.85,.015,.077,.115,.049);
      for(const x of [-.031,0,.031])line(instrument,ivory,.006,[[x,-.093,.105],[x,.25,.102],[x,.90,.072]]);
      instrument.updateMatrix();for(const part of [...instrument.children]){part.applyMatrix4(instrument.matrix);body.add(part);}body.remove(instrument);
    }
  }
}

const tabletMould=thumbPressed(new T.BoxGeometry(1,1,1,3,3,2));
function cardAccessory(body,prop){
  const x=-.35;
  if(prop==="laptop" || prop==="billboard"){
    lump(body,0x456877,x,1.22,.39,.39,.27,.055,-.09,tabletMould);
    lump(body,0x9ecac0,x,1.22,.425,.33,.21,.028,-.09,tabletMould);
    for(let i=0;i<3;i++)lump(body,ivory,x-.05+i*.02,1.28-i*.05,.447,.092-i*.016,.012,.007,-.09);
    if(prop==="laptop")lump(body,0x668792,x,1.072,.45,.39,.035,.15,-.09,tabletMould);
  }else if(prop==="phone" || prop==="remote"){
    lump(body,ink,x,1.15,.28,.086,.165,.053,-.16);
    lump(body,0x9bc3b2,x,1.20,.332,.058,.071,.008,-.16);
    for(let j=0;j<3;j++)lump(body,j?ivory:coral,x+(j-1)*.025,1.10,.334,.009,.011,.008);
  }else if(prop==="spanner"){
    line(body,0x627586,.033,[[x,.99,.20],[x-.025,1.17,.23],[x-.065,1.34,.26]]);
    for(const side of [-1,1])lump(body,0x82979e,x-.065+side*.048,1.36,.26,.034,.071,.034,-side*.37);
  }else if(prop==="charger"){
    line(body,ivory,.015,[[x,1.06,.22],[x-.14,.83,.31],[x-.25,1.0,.31],[x-.19,1.17,.28]]);
    lump(body,0x788385,x-.19,1.19,.28,.04,.055,.032);
  }else if(prop==="sock"){
    lump(body,0xb96c73,x,1.04,.28,.074,.14,.041,.15);
    lump(body,0xe5b86b,x-.037,.925,.28,.098,.061,.045,-.1);
    lump(body,ivory,x+.015,1.15,.28,.079,.031,.045,.15);
  }else if(["clock","plate","raisins","medical"].includes(prop)){
    lump(body,brass,x,1.14,.33,.15,.15,.041);
    lump(body,ivory,x,1.14,.37,.127,.127,.024);
    if(prop==="clock")line(body,ink,.012,[[x-.069,1.16,.403],[x,1.14,.403],[x,1.23,.403]]);
    if(prop==="plate")lump(body,brass,x,1.14,.40,.038,.018,.012);
    if(prop==="raisins")for(let j=0;j<4;j++)lump(body,0x76504b,x+.062*Math.cos(j*2),1.14+.064*Math.sin(j*2),.40,.023,.025,.014);
    if(prop==="medical")for(const angle of [0,Math.PI/2])lump(body,coral,x,1.14,.40,.024,.077,.015,angle);
  }else if(["leaf","zucchini","slipper","baton"].includes(prop)){
    const green=prop==="leaf"||prop==="zucchini";
    lump(body,green?0x729151:brass,x,1.17,.35,prop==="baton"?.016:.068,prop==="baton"?.28:.18,.046,-.52);
    if(green)line(body,0xb7bc78,.012,[[x-.065,1.03,.389],[x,1.17,.398],[x+.075,1.32,.37]]);
    if(prop==="slipper")lump(body,ivory,x-.062,1.09,.39,.057,.061,.021);
  }else if(prop==="camera"){
    lump(body,0x596c73,x,1.16,.33,.31,.20,.13,-.04,tabletMould);
    lump(body,brass,x-.084,1.275,.33,.069,.047,.061,0,tabletMould);
    lump(body,ink,x+.014,1.16,.409,.084,.084,.044);
    loop(body,0xb5c6bb,x+.014,1.16,.448,.058,.058);
    lump(body,0x77a4ac,x+.014,1.16,.451,.046,.046,.012);
  }else if(prop==="lock"){
    loop(body,0x9ca9a2,x,1.24,.34,.078,.104,.022);
    lump(body,brass,x,1.12,.34,.228,.18,.093,0,tabletMould);
    lump(body,ink,x,1.13,.393,.021,.036,.011);
  }else if(prop==="dice"){
    lump(body,ivory,x,1.16,.32,.184,.18,.154,.17,tabletMould);
    for(const n of [-1,0,1])lump(body,ink,x+n*.047,1.16+n*.058,.406,.015,.015,.008);
  }else{
    const paper=["book","notes","ledger","ticket","envelope","photo","arrow"].includes(prop);
    lump(body,paper?0x956451:0x546577,x,1.16,.34,.29,.26,.085,-.04,tabletMould);
    lump(body,paper?ivory:0x86a2a3,x,1.16,.395,.25,.22,.025,-.04,tabletMould);
    if(prop==="arrow"){
      line(body,coral,.014,[[x-.10,1.15,.42],[x+.09,1.15,.42]]);
      line(body,coral,.014,[[x+.035,1.21,.42],[x+.10,1.15,.42],[x+.035,1.10,.42]]);
    }else if(prop==="envelope")line(body,coral,.014,[[x-.11,1.22,.42],[x,1.13,.42],[x+.11,1.22,.42]]);
    else if(prop==="cloud"){for(let j=0;j<3;j++)lump(body,ivory,x+(j-1)*.056,1.17+.025*(j%2),.42,.053,.044,.019);}
    else if(prop==="bins"){for(const [j,c] of [brass,0x6e9b86,0x6c93b0].entries())lump(body,c,x+(j-1)*.075,1.16,.42,.056,.11,.022,0,tabletMould);}
    else if(prop==="photo"){lump(body,0x79968b,x,1.15,.42,.082,.069,.014);lump(body,brass,x+.04,1.20,.435,.027,.027,.01);}
    else if(["keyboard","sparkles"].includes(prop)){for(let j=0;j<6;j++)lump(body,prop==="sparkles"?brass:ink,x+(j%3-1)*.069,1.12+Math.floor(j/3)*.075,.42,.018,.017,.009);}
    else if(prop==="cup"){loop(body,ivory,x+.062,1.16,.425,.04,.036);lump(body,ivory,x-.019,1.16,.423,.059,.069,.018);}
    else if(prop==="eraser")lump(body,0xdd999a,x,1.16,.425,.15,.075,.04,.23,tabletMould);
    else for(let j=0;j<3;j++)lump(body,ink,x-.012,1.21-j*.048,.42,.083-j*.008,.009,.006);
  }
}
function template(p){
  const head=new T.Group(),body=new T.Group(),leg=new T.Group();
  face(head,p);hair(head,p);costume(body,p);
  if(p.prop)cardAccessory(body,p.prop);
  if(p.model==="cartographer")mapCase(body,head);
  else if(p.shape)outfitDetails(p.model,body,head);
  lump(leg,p.model==="athlete"?p.skin:0x465668,0,-.32,0,.127,.37,.14);
  lump(leg,p.trim,0,-.51,0,.131,.105,.142);
  if(p.model==="athlete")lump(leg,ivory,0,-.485,.005,.12,.128,.13);
  lump(leg,p.model==="athlete"?0x357d81:0x66505a,0,-.69,.062,.157,.142,.215);
  lump(leg,p.trim,0,-.781,.073,.16,.052,.223);
  for(let i=0;i<2;i++)line(leg,ivory,.011,[[-.061,-.62-i*.035,.222],[0,-.627-i*.035,.242],[.057,-.615-i*.035,.221]]);
  return {head:bake(head),body:bake(body),leg:bake(leg)};
}
export function workshopModel(card){
  let p=cast.get(card.model);
  const costume=costumes[card.id];
  if(p && (costume || Object.hasOwn(cardProps,card.id))){
    const key=card.id;
    if(!cast.has(key))cast.set(key,{...p,suit:costume?.[0]??p.suit,prop:costume?.[1]??cardProps[card.id]});
    p=cast.get(key);
  }
  if(!p || p.model!==card.model)return null;
  if(!templates.has(p))templates.set(p,template(p));
  const shapes=templates.get(p),root=new T.Group();
  function attach(geo,x,y){
    const mesh=new T.Mesh(geo,paint);mesh.position.set(x,y,0);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return mesh;
  }
  attach(shapes.body,0,0);
  root.userData.legs=[attach(shapes.leg,-.18,.83),attach(shapes.leg,.18,.83)];
  if(p.model==="athlete"){
    root.userData.legs.forEach((leg,i)=>{
      leg.position.z=i?.145:-.108;
      leg.userData.restAngle=i?-.22:.26;
      leg.rotation.x=leg.userData.restAngle;
    });
  }
  if(p.model==="child")root.scale.setScalar(.79);
  const head=attach(shapes.head,0,p.y);
  // Small poses follow a twelve-frame exposure; eyes and props stay legible.
  const reading=p.model==="scientist";
  root.userData.idle=(time,still)=>{
    const phase=Math.floor(time*12)/12;
    head.rotation.z=still?0:.036*Math.sin(phase*(p.model==="musician"?2.4:.97));
    head.rotation.y=still?0:.045*Math.sin(phase*1.23+p.y);
    const nod=Math.max(0,Math.sin(phase*.82))**4;
    head.rotation.x=still?0:(reading?.09:p.model==="grandmother"?.06:.018)*nod;
  };
  return root;
}

// Keep the animal and infant armatures, including their original moving joints.
export function finishSmallFigure(root,key){
  const motions=root.userData;
  if(key==="baby"){
    for(const s of [-1,1]){
      lump(root,0xe29d88,s*.24,1.115,.34,.078,.050,.025,s*.2);
      lump(root,ivory,s*.25,.64,.226,.083,.045,.032,s*.55);
    }
    for(let i=0;i<3;i++)lump(root,0xd78f77,0,.62-i*.074,.29,.020,.023,.013);
    loop(root,brass,.37,.76,.14,.115,.115,.023);
    lump(root,0xd5856a,.37,.90,.141,.099,.075,.069);
  }else{
    const head=root.children.find(c=>c.isGroup && c!==motions.tail && !motions.legs.includes(c));
    for(const s of [-1,1]){
      lump(head,key==="cat"?0x957579:0x9c613e,s*.26,.13,.257,.134,.093,.046,s*.32);
      lump(head,ivory,s*.163+.012,.080,.389,.015,.017,.009);
      for(let j=0;j<3;j++)lump(head,ink,s*(.092+.033*j),-.091+.016*(j%2),.523-.009*j,.010,.011,.008);
      if(key==="cat"){
        lump(head,0xd49d9b,s*.28,.39,.082,.084,.118,.043,-s*.20);
        for(let j=0;j<3;j++)lump(head,0x897681,s*(.05+j*.07),.27,.23-j*.014,.032,.104,.040,s*.45);
      }else{
        line(head,0xbd8455,.021,[[s*.39,.18,.087],[s*.46,.01,.101],[s*.43,-.19,.093]]);
      }
    }
    lump(root,key==="dog"?0xa35649:0x64798d,0,.91,.465,.17,.19,.076,.12);
    for(const s of [-1,1])line(root,ivory,.012,[[s*.11,1.03,.51],[s*.09,.94,.55],[s*.035,.82,.52]]);
  }
  function finish(group){
    const fixed=new T.Group();
    for(const part of [...group.children]){
      if(part.isMesh)fixed.add(part);
      else finish(part);
    }
    if(fixed.children.length){
      const shape=new T.Mesh(bake(fixed),paint);
      shape.castShadow=shape.receiveShadow=true;group.add(shape);
    }
  }
  finish(root);
  return root;
}

const tagShapes=new Map();
export function attachCompanionProp(root,card){
  const costume=costumes[card.id];
  if(!costume || !["robot","dog","cat"].includes(card.model))return;
  if(!tagShapes.has(card.id)){
    const clay=new T.Group();
    cardAccessory(clay,costume[1]);
    tagShapes.set(card.id,bake(clay));
  }
  const prop=new T.Mesh(tagShapes.get(card.id),paint);
  if(card.model==="robot")prop.position.set(-.15,-.14,-.10);
  else {prop.scale.setScalar(.81);prop.position.set(.49,-.09,.28);}
  prop.castShadow=true;root.add(prop);
}

// Shared sculpting tools for independently posed guest armatures.
export { lump, turned, loop, line };
export function castClay(group){
  const mesh=new T.Mesh(bake(group),paint);
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}
