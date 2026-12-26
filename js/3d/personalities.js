import {featuredGuest} from "./ewa-ester.js";
import * as T from "three";
import {lump,turned,loop,line,castClay} from "./workshop.js";

// The face mould controls jaw width, cheekbones, eye spacing, nose and smile.
import { performanceCut } from "./guest-costumes.js";
const cast={
  ewa:   [[.44,.418,.355,.76,.182,.087,.134],0xe8a886,0x513134,0x764068,0xe9a062,.47,2.18,"waves"],
  filip: [[.37,.415,.342,.62,.148,.071,.15],0xefba94,0xaf8054,0x467c79,0xe8bc76,.385,2.22,"curls"],
  pavel: [[.415,.45,.36,.83,.155,.095,.105],0xdbac90,0xa7a4a0,0x495767,0xb5c4ba,.465,2.27,"sweep"],
  ester: [[.378,.41,.335,.60,.164,.069,.128],0xecb194,0xa4734b,0x367b82,0xf2bb6d,.41,2.15,"braid"],
  jagr:  [[.435,.46,.36,.89,.152,.108,.13],0xda9d7c,0x593a30,0x9d473e,0xede2c9,.51,2.27,"mullet"],
  eben:  [[.385,.455,.342,.75,.148,.095,.127],0xe6b394,0x99928a,0x526557,0xcfa26e,.402,2.20,"temples"],
  lucie: [[.369,.447,.35,.55,.171,.075,.144],0xe6aa92,0x352a31,0x473949,0xcc6982,.383,2.21,"cascade"],
  adam:  [[.35,.49,.33,.53,.144,.082,.143],0xd99c75,0x554036,0xb66a42,0x677e68,.41,2.32,"halo"],
  klus:  [[.388,.438,.34,.68,.162,.09,.139],0xe1aa80,0x7d563a,0x70825d,0xc38858,.395,2.22,"tousled"],
  taylor:[[.362,.445,.34,.54,.173,.066,.132],0xf1c1a6,0xc19761,0x7b6894,0xf1cb92,.367,2.29,"fringe"],
  pope:  [[.429,.40,.36,.79,.153,.082,.123],0xe9baa0,0xc2bbb0,0xe9ddc9,0xc39c56,.412,2.12,"cap"]
};
const cream=0xffecd4,ink=0x43333a,gold=0xd5a557;
const box=new T.BoxGeometry(1,1,1);
function panel(g,c,x,y,z,w,h,d,r=0){return lump(g,c,x,y,z,w,h,d,r,box);}
function hairstyle(g,key,style,c,w,h,d){
  const highlight=new T.Color(c).lerp(new T.Color(0xf0cdad),.24).getHex();
  lump(g,c,0,h*.57,-.055,w*(key==="filip"?.94:1.025),h*.54,d*1.01);
  if(key==="ewa"){
    // Swept half-up ponytail. Each overlapping lock follows its own curve
    // and carries a nearby shade of chestnut rather than a contrasting slab.
    for(let j=0;j<22;j++){
      const a=j*2.39996, hue=new T.Color(c).lerp(new T.Color(0xac7762),.08+.22*(1+Math.sin(j*3))/2).getHex();
      const x=Math.cos(a),z=Math.sin(a);
      line(g,hue,.043,[[w*x*.95,.14+.045*z,d*z*.93],[w*x*.80,.30,d*z*.84],[w*x*.39,.41,-.09+d*z*.32],[.03,.435,-.17]]);
      const side=.13*Math.cos(a);
      line(g,hue,.049,[[.03+side*.4,.44,-.16],[.14+side,.36,-.28],[.28+side,.07,-.32+z*.10],[.33+side,-.21,-.19+z*.1],[.25+side,-.40+.11*z,-.11]]);
    }
    for(let i=0;i<5;i++){
      const n=i*.024;
      line(g,i%2?0x694544:0x60403e,.037,[[-.12+n,.388,.08],[-.25+n,.34,.17],[-.33+n*.3,.205,.20],[-.34,.04-n,.14],[-.28,-.105-n,.19]]);
    }
    lump(g,0xb37759,.048,.423,-.18,.108,.054,.084);
  }else if(["halo","curls","tousled"].includes(style)){
    for(let row=0;row<3;row++)for(let j=0;j<11;j++){
      const a=j*.571+row*.36,rad=1-row*.22;
      const x=w*rad*Math.cos(a),y=h*(.52+row*.20)+.042*Math.sin(3*a),z=d*rad*Math.sin(a)-.04;
      const r=style==="halo"?.117:style==="curls"?.088:.104;
      lump(g,(row+j)%4?c:highlight,x,y,z,r,r*1.18,r);
      if(Math.sin(a)>.2 && style!=="tousled")loop(g,highlight,x,y,z+r*.86,r*.48,r*.52,.012);
    }
  }else if(["waves","cascade","fringe","mullet","braid"].includes(style)){
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const long=style==="cascade"?.55:style==="waves"?.41:.29;
      lump(g,j%3?c:highlight,s*(w*.88+.027*Math.sin(j)),-.06-j*.072,.03-j*.076,.101,long,.133,s*(.13+j*.044));
    }
    for(let j=0;j<6;j++)lump(g,j%3?c:highlight,(j-2.5)*.099,.28+.04*Math.cos(j*.8),.18-.02*Math.abs(j-2),.094,style==="fringe"?.143:.127,.129,style==="fringe"?.12:-.61);
    if(style==="braid")for(let j=0;j<5;j++)lump(g,j%2?c:highlight,-.33,.02-j*.10,.115+j*.013,.078,.115,.08,.28*Math.cos(j*3));
  }else{
    for(let j=0;j<7;j++)lump(g,j%2?c:highlight,(j-3)*.094,.30+.024*Math.cos(j),.13-.037*Math.abs(j-3),.094,.107,.15,-.65);
    if(style==="cap")lump(g,cream,0,.37,-.066,.332,.105,.292);
  }
  if(key==="pavel"||key==="klus"){
    for(let j=-5;j<=5;j++){
      const a=j*.245;
      lump(g,j%3?c:highlight,w*.82*Math.sin(a),-.22+.12*(1-Math.cos(a)),d*(.89*Math.cos(a)),.067,key==="pavel"?.091:.056,.062,-a*.5);
    }
    for(const s of [-1,1])lump(g,c,s*.059,-.088,d*.96,.083,.031,.042,s*.18);
  }
}
function sculptHead(key,spec){
  const [[w,h,d,jaw,spacing,nose,smile],skin,hair,,,,,style]=spec,g=new T.Group();
  turned(g,skin,0,0,0,w,h,d,[[.02,-1],[jaw,-.78],[.95,-.41],[1,.10],[.94,.53],[.71,.85],[.04,1]]);
  for(const s of [-1,1]){
    lump(g,skin,s*w,-.017,0,.077,.113,.07,s*.12);
    lump(g,0xc68a75,s*w,-.018,.056,.038,.057,.024,s*.16);
    lump(g,skin,s*w*.54,-.076,d*.79,.12,.099,.063,s*.14);
    lump(g,cream,s*spacing,.051,d*.88,.073,.052,.04,s*.09);
    lump(g,ink,s*spacing+.006,.051,d*.99,.038,.041,.018);
    lump(g,cream,s*spacing+.018,.069,d*1.035,.010,.012,.007);
    line(g,hair,.020,[[s*(spacing-.065),.144,d*.95],[s*spacing,.162+s*.014,d*.94],[s*(spacing+.068),.136,d*.83]]);
  }
  lump(g,skin,0,-.013,d*.975,nose,nose*1.19,nose*1.10,-.075);
  line(g,key==="taylor"?0xb35157:0xa2675e,.016,[[-smile,-.135,d*.91],[-.034,-.163,d*.97],[.057,-.159,d*.96],[smile,-.12,d*.89]]);
  hairstyle(g,key,style,hair,w,h,d);
  if(key==="filip"||key==="pope"){
    for(const s of [-1,1])loop(g,key==="filip"?ink:gold,s*spacing,.046,d*1.112,.105,key==="filip"?.103:.078,.013);
    line(g,ink,.011,[[-.055,.052,d*1.11],[0,.067,d*1.15],[.055,.052,d*1.11]]);
  }
  if(key==="ester"||key==="jagr"){
    lump(g,key==="ester"?0x477f87:ink,0,.35,-.03,w*1.11,.22,d*1.12);
    if(key==="ester"){
      lump(g,ink,0,.284,.255,.34,.104,.096);
      lump(g,0x9fc8cc,0,.29,.327,.302,.073,.036);
      for(const s of [-1,1])line(g,0x353d50,.023,[[s*.29,.30,.29],[s*.38,.31,.04],[s*.34,.32,-.17]]);
    }else for(const s of [-1,1])line(g,cream,.014,[[s*.21,.48,.12],[s*.30,.41,.18],[s*.34,.32,.187]]);
  }
  return g;
}
function microphone(g){
  line(g,ink,.034,[[0,-.40,.11],[0,-.25,.17],[0,-.12,.21]]);
  lump(g,0x627582,0,-.105,.22,.077,.093,.075);
  for(let i=0;i<3;i++)lump(g,0xb4bbb5,0,-.15+i*.035,.275,.059,.009,.021);
}
function details(key,body,hand,base,suit,accent){
  const tile=(...args)=>panel(body,...args);
  if(["ewa","lucie","taylor","filip","eben"].includes(key))microphone(hand);
  if(["lucie","taylor"].includes(key)){
    for(let i=0;i<12;i++){
      const a=i/11;
      lump(body,i%3?accent:cream,(a-.5)*.56,1.58-.18*Math.sin(a*3.14),.29-.11*Math.abs(a-.5),.027,.036,.018,a-.5);
    }
    if(key==="lucie")lump(body,accent,-.25,1.66,.214,.10,.079,.048,-.5);
    if(key==="taylor")turned(body,suit,0,.76,0,.45,.38,.32,[[.95,0],[1,.05],[.79,.75],[.69,1]]);
    if(key==="ewa")lump(body,accent,0,1.1,0,.427,.051,.30);
  }else if(["pavel","eben"].includes(key)){
    for(const s of [-1,1])lump(body,key==="filip"?accent:cream,s*.11,1.63,.24,.093,.22,.04,-s*.44);
    if(key==="pavel")lump(body,0x647787,0,1.54,.303,.048,.17,.025);
    if(key==="eben"){tile(0x865d4b,-.39,1.19,.25,.30,.34,.08,-.14);tile(cream,-.39,1.20,.30,.23,.22,.018,-.14);}
  }else if(key==="ester"){
    /* Board and bindings are sculpted together with the boots. */
    return;
  }else if(key==="jagr"){
    lump(body,cream,0,1.09,0,.51,.069,.324);
    line(body,0x964449,.022,[[0,1.56,.317],[-.086,1.55,.33],[-.10,1.34,.33],[-.004,1.34,.34],[-.004,1.43,.34],[-.09,1.43,.33]]);
    for(const cy of [1.50,1.386])loop(body,0x964449,.11,cy,.33,.052,.059,.021);

  }else if(key==="adam"){
    lump(body,ink,0,1.02,0,.412,.081,.303);
    for(let i=0;i<4;i++)loop(body,i%2?accent:0xb76c54,-.37+i*.045,.93,.19,.108,.178,.024);
    lump(body,0xc39764,.35,.93,-.06,.124,.166,.144);
  }else if(key==="klus"){
    const guitar=new T.Group();guitar.position.set(-.19,1.08,.32);guitar.rotation.z=-.64;
    lump(guitar,0xb97e4f,0,0,0,.236,.26,.092);lump(guitar,0xd39860,0,.21,0,.172,.177,.09);
    lump(guitar,ink,0,.16,.085,.066,.071,.018);
    panel(guitar,0x654a3e,0,.52,.025,.089,.59,.071);lump(guitar,accent,0,.86,.025,.082,.123,.052);
    for(const x of [-.028,0,.028])line(guitar,cream,.006,[[x,-.096,.103],[x,.21,.103],[x,.89,.084]]);
    guitar.updateMatrix();for(const mesh of [...guitar.children]){mesh.applyMatrix4(guitar.matrix);body.add(mesh);}
  }else if(key==="pope"){
    for(const s of [-1,1])lump(body,cream,s*.13,1.35,.258,.092,.39,.047,s*.10);
    line(body,gold,.014,[[-.16,1.67,.24],[0,1.38,.35],[.16,1.67,.24]]);
    lump(body,gold,0,1.29,.35,.02,.092,.023);lump(body,gold,0,1.31,.35,.059,.02,.023);
  }
}
// Angles are authored per gesture, evaluated from a neutral pose on every call.
const gestures={
  ewa:[-.38,.12,.09,.045],filip:[-.22,-.16,.14,.025],pavel:[1.95,.09,-.04,0],
  ester:[.39,-.27,.20,.045],jagr:[-.24,.29,-.12,.02],eben:[-.30,.21,.035,.01],
  lucie:[-.62,-.13,-.11,.02],adam:[2.38,-.16,-.16,.07],klus:[-.78,.13,-.09,.018],
  taylor:[-.48,.26,.12,.05],pope:[1.48,-.10,.055,0]
};
const patterns=new Map();
export function personality(key){
  if(key==="ewa" || key==="ester")return featuredGuest(key);
  const spec=cast[key];if(!spec)return null;
  const [,skin,,suit,accent,w,y]=spec;
  if(!patterns.has(key)){
    const body=new T.Group(),arm=new T.Group(),base=new T.Group(),head=sculptHead(key,spec);
    const robe=key==="pope"||key==="lucie";
    if(["ewa","jagr","ester","adam"].includes(key)) performanceCut(key,body,arm,base,spec);
    else {
    turned(body,suit,0,robe?.24:.80,0,w,y-(robe?.24:.80)-.29,.316,[[.01,0],[robe?1.17:.96,.025],[1,.15],[.81,.49],[1,.78],[.94,.88],[.50,.98],[.25,1]]);
    lump(body,skin,0,y-.36,0,.151,.167,.154);
    for(const s of [-1,1]){
      lump(base,0x535360,s*.186,.51,0,.134,.37,.135,-s*.047);
      lump(base,key==="pope"?0x946d56:ink,s*.195,.131,.078,.16,.125,.211);
      lump(base,accent,s*.195,.048,.083,.155,.042,.216);
      const g=s>0?arm:body,x=s>0?0:-w,ay=s>0?0:y-.54;
      lump(g,suit,x,ay-.154,0,.134,.265,.143,s*.16);
      lump(g,accent,x+s*.04,ay-.32,.044,.116,.061,.137);
      lump(g,skin,x+s*.046,ay-.41,.093,.096,.112,.105);
    }
    }
    // Raised tailoring sits proud of the shell even in frontal miniature shots.
    if(["pavel","eben"].includes(key)){
      for(const side of [-1,1]){
        lump(body,key==="pavel"?0x738095:accent,side*.16,1.64,.291,.082,.211,.039,-side*.56);
        line(body,accent,.014,[[side*.28,1.15,.248],[side*.21,1.125,.292],[side*.14,1.15,.31]]);
      }
      if(key==="eben")for(const side of [-1,1])lump(body,0x743f47,side*.057,1.70,.335,.067,.039,.028,-side*.29);
      if(key==="filip")for(let j=0;j<3;j++)lump(body,cream,0,1.50-j*.095,.318,.021,.022,.013);
      if(key==="pavel")panel(body,cream,.241,1.55,.275,.117,.038,.029,.08);
    }
    if(key==="filip"){
      for(const side of [-1,1])line(body,0x9ca99a,.021,[[side*.14,1.78,.18],[side*.14,1.50,.31],[side*.17,1.09,.28]]);
      lump(body,0x638d87,0,1.05,0,.365,.061,.302);
    }
    if(key==="adam"){
      lump(body,0x474e51,0,1.04,0,.423,.080,.322);
      for(const side of [-1,1]){
        line(body,accent,.035,[[side*.32,1.7,.15],[side*.22,1.44,.293],[side*.10,1.05,.319]]);
        loop(body,0xddb66f,side*.27,.945,.235,.087,.114,.023);
      }
    }
    if(key==="ester")for(let j=0;j<3;j++)
      line(body,j===1?cream:accent,.025,[[-.32,1.65-j*.075,.194],[-.10,1.52-j*.075,.315],[.26,1.61-j*.075,.254]]);
    if(key==="pope")turned(body,cream,0,1.49,0,.44,.30,.335,[[1,0],[.96,.28],[.82,.60],[.47,1]]);
    if(key==="lucie")for(let j=0;j<5;j++)lump(body,j%2?0xa64e69:accent,-.25+.045*Math.cos(j*1.257),1.58+.045*Math.sin(j*1.257),.295,.041,.046,.039);
    if(key==="taylor"){
      line(body,accent,.020,[[-.28,1.72,.18],[-.10,1.61,.30],[.09,1.59,.316],[.27,1.71,.19]]);
      for(let j=0;j<7;j++)lump(body,cream,(j-3)*.075,.82+.03*Math.cos(j),.30-.012*(j-3)**2,.013,.024,.009);
    }
    details(key,body,arm,base,suit,accent);
    patterns.set(key,[body,head,arm,base].map(castClay));
  }
  const root=new T.Group(),[body,head,arm,base]=patterns.get(key).map(m=>m.clone());
  root.add(body,head,arm,base);head.position.y=y;arm.position.set(w,y-.54,0);
  root.userData.pose=phase=>{
    const [wave,turn,tilt,bounce]=gestures[key];
    arm.rotation.z=({klus:-.87,ewa:.42,ester:.20,jagr:-.20,adam:.28}[key]??0)+wave*phase;head.rotation.y=turn*phase;head.rotation.z=tilt*phase;
    body.rotation.z=key==="ester"?-.075*phase:0;root.position.y=bounce*phase;
  };
  root.userData.pose(0);
  return root;
}
