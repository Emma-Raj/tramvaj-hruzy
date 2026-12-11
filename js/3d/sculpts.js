import * as T from "three";
import { handClay } from "./hand-clay.js";

// Reuse a gently uneven surface and a fine stamped-clay grain across all parts.
const oval = new T.SphereGeometry(1, 24, 18);
const vertices = oval.attributes.position;
for (let i = 0; i < vertices.count; i++) {
  const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
  const r = 1 + .013 * Math.sin(4*x + 2*z) * Math.cos(5*y - z);
  vertices.setXYZ(i, x*r, y*r, z*r);
}
oval.computeVertexNormals();
const grain = Uint8Array.from({ length: 64*64 }, (_, i) =>
  128 + 38*Math.sin(i%64*.55 + Math.sin(Math.floor(i/64)*.18)*3) + 10*Math.cos(i*13));
const stamp = new T.DataTexture(grain, 64, 64, T.RedFormat);
stamp.magFilter = T.LinearFilter;
stamp.needsUpdate = true;
const materials = new Map();
function clay(color) {
  if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({
    color, roughness: .99, bumpMap: stamp, bumpScale: .016
  }));
  return materials.get(color);
}
function piece(parent, geo, color, x, y, z) {
  const mesh = new T.Mesh(geo, clay(color));
  mesh.position.set(x,y,z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function bead(parent,color,x,y,z,w,h,d,tilt=0) {
  const mesh = piece(parent,oval,color,x,y,z);
  mesh.scale.set(w,h,d);
  mesh.rotation.z = tilt;
  return mesh;
}
function cord(parent,color,r,points) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  return piece(parent,new T.TubeGeometry(curve,14,r,7,false),color,0,0,0);
}
function group(parent,x,y,z) {
  const part = new T.Group();
  part.position.set(x,y,z);
  parent.add(part);
  return part;
}
const ink = 0x362b34, ivory = 0xf6e6cb, jade = 0x347d76;
// Costume palette, hairstyle and accessory are shared by the board and portraits.
const outfits = {
  gardener:[0x82976a,0x824934,"waves"], mechanic:[jade,0x634733,"short"],
  volunteer:[0xe2aa64,0x573d37,"curls"], musician:[0x647b96,0x7d5034,"waves"],
  librarian:[0xa47585,0x603834,"bun"], astronomer:[0x556889,0xa1764a,"braids"],
  judge:[0x433d50,0xaaa19b,"waves"], merchant:[0x8d705d,0x5c4335,"short"],
  diplomat:[0x697f86,0x766459,"waves"], politician:[0x52596c,0x56493f,"short"],
  executive:[0x705568,0x56372e,"bun"],
  ewa:[0x886394,0x54382f,"waves"], pavel:[0x47586d,0xc2bcb3,"short"],
  jagr:[0xb45148,0x593d2e,"waves"], eben:[0x59645f,0x9a8b76,"short"],
  taylor:[0xb892b2,0xd1ae77,"braids"], lucie:[0x443c50,0x392d33,"braids"],
  ester:[0x599294,0x9a6847,"short"], adam:[0xb97956,0x634333,"curls"],
  klus:[0x788b6a,0x684d39,"waves"], pope:[ivory,0xdcd3c1,"short"],
  teacher: [0x647951,0x714037,"waves"], cook: [ivory,0x533527,"short"],
  farmer: [0x5c806c,0x9a5d34,"braids"], firefighter: [0x374957,0x56352c,"short"],
  artist: [0x5d7691,0x533246,"waves"], student: [0xb55348,0x412d32,"curls"],
  woman: [0x92688c,0x55352c,"braids"], man: [0x547982,0x925434,"waves"],
  grandmother: [0xa06582,0xdbd3c4,"bun"], grandfather: [0x77815e,0xcac5af,"short"],
  child: [0xe4aa51,0x824832,"curls"], superhero: [0x547496,0x403240,"waves"],
  astronaut: [0xf3ddad,0x5b463e,"short"], detective: [0xab865e,0x483939,"short"]
};

function person(key) {
  const scientist = key === "scientist";
  const outfit = outfits[key];
  const root = new T.Group();
  const skin = ["student","teacher","astronaut","woman"].includes(key) ? 0xb77d5f : scientist ? 0xb87958 : 0xe9aa83;
  const hair = outfit ? outfit[1] : scientist ? 0x53333a : 0x514438;
  const coat = outfit ? outfit[0] : scientist ? 0xe1b56c : ivory;
  const head = group(root,0,2.25,0);
  bead(head,skin,0,0,0,.4,.46,.36);
  bead(head,skin,0,-.045,.344,.084,.093,.092);
  for (const side of [-1,1]) {
    bead(head,skin,.39*side,-.015,0,.083,.115,.073);
    bead(head,ink,.145*side,.045,.335,.033,.044,.025);
    bead(head,hair,.145*side,.145,.32,.081,.023,.029,-side*.14);
    if (scientist) {
      const rim = piece(head,new T.TorusGeometry(.117,.017,7,24),jade,.145*side,.05,.365);
      rim.scale.y = .87;
      bead(head,0xd7ae58,.41*side,-.108,.04,.034,.045,.033);
    }
  }
  if (scientist) cord(head,jade,.014,[[-.032,.065,.37],[0,.077,.38],[.032,.065,.37]]);
  cord(head,0x985e55,.014,[[-.092,-.152,.329],[0,-.177,.338],[.084,-.139,.329]]);
  bead(head,hair,0,.235,-.05,.406,.28,.35);
  for (let i=0;i<5;i++) bead(head,hair,(i-2)*.116,.295-.043*i,.199,.119,.16,.12,-.57);
  if (scientist) {
    bead(head,hair,-.25,.41,-.185,.27,.25,.23);
    for(let i=0;i<4;i++) bead(head,0x694049,-.34+i*.071,.49,-.13,.061,.16,.115,-.45);
  }
  bead(root,skin,0,1.84,0,.17,.22,.16);
  bead(root,coat,0,1.28,0,.435,.625,.30);
  bead(root,scientist ? 0x885374 : jade,0,1.64,.21,.17,.21,.09);
  const legs=[];
  for (const side of [-1,1]) {
    const leg=group(root,.205*side,.92,0);
    legs.push(leg);
    bead(leg,scientist ? 0x64516a : 0x496b75,0,-.36,0,.155,.43,.163);
    bead(leg,0x634b43,0,-.78,.075,.18,.13,.245);
    bead(root,coat,.424*side,1.32,.01,.14,.395,.15,.13*side);
    bead(root,skin,.48*side,.997,.07,.111,.144,.123);
    if (!outfit || ["diplomat","politician","executive","merchant","pavel","eben"].includes(key)) bead(root,ivory,.13*side,1.56,.248,.085,.202,.047,-.42*side);
  }
  root.userData.legs=legs;
  if (outfit) dress(root, head, key, outfit);
  else if (scientist) {
    bead(root,0x57abb2,.49,1.075,.23,.162,.178,.14);
    bead(root,0x91ccc2,.49,1.27,.23,.075,.14,.072);
    bead(root,ivory,.49,1.39,.23,.091,.035,.085);
  } else {
    cord(root,ink,.026,[[-.21,1.75,.13],[-.26,1.48,.251],[-.11,1.33,.30],[.04,1.47,.31],[.16,1.76,.14]]);
    bead(root,jade,-.11,1.29,.31,.069,.069,.032);
    bead(root,0xc7d7c7,.234,1.39,.232,.098,.067,.032);
  }
  return root;
}
function dress(root, head, key, [coat,hair,style]) {
  const gold = 0xedb952, red = 0xb84d43;
  const hat = (color, height, brim) => {
    bead(head,color,0,.34,.02,brim,.065,brim*.86);
    bead(head,color,0,.42,-.01,.39,height,.33);
  };
  if (style === "braids") for (const side of [-1,1]) {
    for (let i=0;i<4;i++) bead(head,hair,side*(.35+.02*Math.sin(i)),.19-i*.13,-.04,.105,.115,.12);
    bead(head,gold,side*.35,-.29,-.04,.095,.044,.10);
  }
  if (style === "bun") bead(head,hair,0,.35,-.26,.28,.24,.25);
  if (style === "curls" || style === "waves") for(let i=0;i<7;i++) {
    const a=i*.49;
    bead(head,hair,.34*Math.cos(a),.31+.075*Math.sin(a),.24*Math.sin(a),.13,.14,.13);
  }
  const scarf = color => {
    bead(root,color,0,1.76,.035,.28,.10,.245);
    bead(root,color,.16,1.54,.257,.081,.22,.055,.24);
  };
  if (["ewa","lucie","taylor","eben"].includes(key)) microphone(root);
  switch (key) {
    case "gardener":
      hat(0xcaac70,.14,.53); scarf(jade);
      cord(root,jade,.022,[[.48,1,.20],[.48,1.4,.21],[.54,1.67,.22]]);
      for(let i=0;i<6;i++) bead(root,gold,.54+.082*Math.cos(i),1.67+.082*Math.sin(i),.22,.065,.065,.04);
      break;
    case "mechanic":
      hat(jade,.13,.41); bead(root,ink,.47,1.19,.18,.04,.26,.04);
      for(const s of [-1,1]) bead(root,ink,.47+s*.058,1.46,.18,.04,.08,.04,-s*.4);
      break;
    case "volunteer": scarf(0xde755b); bead(root,ivory,.17,1.46,.26,.09,.09,.03); break;
    case "musician": case "klus":
      scarf(0xb87553);
      bead(root,0xc99357,-.16,1.04,.36,.25,.29,.085,-.45);
      bead(root,0xc99357,.01,1.21,.36,.18,.21,.08,-.45);
      bead(root,ink,-.02,1.18,.43,.075,.078,.02);
      cord(root,0x76513d,.052,[[.05,1.25,.38],[.28,1.47,.36],[.52,1.72,.35]]);
      for(const s of [-1,1]) bead(root,ivory,.50+s*.065,1.69,.35,.04,.055,.03);
      break;
    case "librarian": book(root,0x86739a); scarf(jade); break;
    case "astronomer":
      scarf(0x93799c); cord(root,ink,.09,[[.38,1.01,.26],[.53,1.27,.26],[.64,1.49,.25]]);
      bead(root,0xaacccd,.66,1.51,.25,.115,.07,.11,-.5); break;
    case "judge":
      bead(root,coat,0,1.01,0,.49,.42,.34); book(root,0x855640);
      for(const s of [-1,1]) bead(root,ivory,s*.09,1.58,.27,.078,.16,.032,-s*.14);
      break;
    case "merchant": case "executive": case "politician": case "diplomat": case "pavel": case "eben":
      bead(root,key==="pavel"?0x566789:red,0,1.46,.30,.055,.21,.032);
      if(key==="pavel") bead(head,hair,0,-.103,.345,.13,.039,.037);
      if(["merchant","executive"].includes(key)){
        piece(root,new T.TorusGeometry(.09,.022,8,16),ink,-.48,.93,.12);
        bead(root,0x785643,-.48,.72,.12,.26,.17,.10);
      } else if(key!=="eben") bead(root,gold,.21,1.55,.24,.046,.048,.025);
      break;
    case "ester":
      hat(0x709a9c,.27,.44); bead(head,ink,0,.23,.29,.37,.11,.08);
      bead(head,0x91c4c6,0,.24,.36,.29,.074,.04);
      bead(root,0xc77962,0,.065,.045,.93,.06,.24);
      for(const s of [-1,1]) bead(root,ivory,s*.52,.108,.04,.06,.027,.20,-s*.20);
      break;
    case "jagr":
      hat(ink,.20,.43); bead(root,ivory,0,1.24,0,.44,.085,.31);
      cord(root,0x977448,.041,[[.48,1.38,.22],[.56,.74,.24],[.61,.17,.24],[.32,.11,.26]]);
      for(const s of [-1,1]) bead(root,red,s*.425,1.30,.02,.15,.057,.16);
      break;
    case "pope":
      hat(ivory,.21,.33); bead(root,ivory,0,.79,0,.49,.70,.34);
      bead(root,ivory,0,1.56,0,.49,.25,.34);
      cord(root,gold,.014,[[-.18,1.73,.19],[0,1.37,.34],[.18,1.73,.19]]);
      bead(root,gold,0,1.32,.35,.025,.077,.022);bead(root,gold,0,1.35,.35,.056,.022,.021);
      break;
    case "adam":
      bead(root,ink,0,1.01,0,.43,.07,.29);
      for(let i=0;i<3;i++) {
        const loop=piece(root,new T.TorusGeometry(.13,.026,8,24),gold,-.39+i*.036,1.12,.22);
        loop.scale.y=1.55;
      }
      break;
    case "ewa": case "lucie": case "taylor":
      bead(root,coat,0,1.00,0,.48,.32,.32);
      for(let i=0;i<9;i++) bead(root,key==="taylor"?gold:ivory,(i%3-1)*.095,1.38+Math.floor(i/3)*.10,.30,.027,.033,.025);
      if(key==="lucie")scarf(0xb66076);
      break;
    case "teacher":
      book(root,0x995443); scarf(gold); break;
    case "cook":
      hat(ivory,.19,.38);
      for(const x of [-.23,0,.23]) bead(head,ivory,x,.58,0,.20,.21,.23);
      scarf(red);
      for(const x of [-.13,.13]) for(const y of [1.32,1.11]) bead(root,ink,x,y,.285,.031,.031,.025);
      break;
    case "farmer":
      hat(0xc39652,.16,.60); bead(root,0x476879,0,1.32,.25,.29,.26,.09);
      for(const s of [-1,1]) bead(root,0x476879,s*.22,1.57,.20,.052,.21,.065,-s*.2);
      break;
    case "firefighter":
      hat(0xcc5140,.25,.50); bead(head,gold,0,.47,.304,.11,.11,.043);
      bead(root,gold,0,1.19,0,.44,.066,.31); break;
    case "artist":
      bead(head,red,-.09,.43,.01,.48,.16,.37,.22);
      bead(root,0xc49262,-.48,1.04,.26,.22,.14,.07);
      for(const [x,c] of [[-.58,red],[-.47,gold],[-.37,jade]]) bead(root,c,x,1.08,.32,.045,.045,.024);
      cord(root,ink,.025,[[.46,.96,.17],[.50,1.24,.20],[.55,1.49,.22]]); break;
    case "student":
      bead(root,jade,0,1.36,-.28,.39,.42,.20);
      for(const s of [-1,1]) cord(root,jade,.048,[[s*.34,1.27,.20],[s*.30,1.68,.22],[s*.31,1.71,-.19]]);
      book(root,0x536d8f); break;
    case "woman": scarf(0xe4a45f); bead(root,coat,0,1.01,0,.49,.33,.32); break;
    case "man":
      for(const x of [-.19,0,.19]) bead(root,0x78969b,x,1.28,.279,.018,.30,.018);
      bead(head,hair,0,-.106,.344,.13,.042,.044); break;
    case "grandmother":
      for(let i=0;i<7;i++) bead(root,ivory,(i-3)*.061,1.64+.013*(i-3)**2,.25,.037,.04,.034);
      bead(root,coat,0,.97,0,.48,.27,.32); break;
    case "grandfather":
      hat(0x706447,.095,.43);
      cord(root,0x775338,.038,[[.45,.99,.14],[.60,1.06,.18],[.67,.88,.18],[.66,.08,.19]]);
      bead(head,hair,0,-.10,.35,.15,.046,.048); break;
    case "child":
      root.scale.setScalar(.78); head.scale.setScalar(1.13);
      hat(0x658caf,.13,.41); bead(head,0x658caf,0,.29,.29,.30,.045,.25);
      bead(root,red,0,1.35,.30,.13,.13,.035); break;
    case "superhero":
      bead(root,red,0,1.18,-.21,.56,.67,.15);
      for(const side of [-1,1]) bead(head,red,side*.15,.06,.322,.16,.081,.023,side*.18);
      bead(root,gold,0,1.39,.291,.13,.18,.04,-.35); break;
    case "astronaut":
      bead(head,ivory,0,.07,-.12,.52,.55,.42);
      piece(head,new T.TorusGeometry(.44,.07,8,32),ivory,0,.02,.15);
      bead(root,0x566976,0,1.4,.285,.23,.15,.066);
      for(const [x,c] of [[-.11,red],[0,gold],[.11,jade]]) bead(root,c,x,1.43,.347,.032,.032,.02);
      bead(root,ivory,0,1.33,-.32,.39,.38,.20); break;
    case "detective":
      hat(0x7d6248,.19,.51); scarf(0x854d40);
      piece(root,new T.TorusGeometry(.16,.035,8,24),gold,.47,1.34,.22);
      cord(root,ink,.035,[[.49,1.17,.22],[.52,1.06,.20],[.54,.97,.19]]); break;
  }
}
function microphone(root) {
  cord(root,ink,.043,[[.48,1,.16],[.47,1.22,.22],[.44,1.38,.26]]);
  bead(root,0x667779,.44,1.44,.26,.093,.13,.1);
  for(let i=0;i<3;i++) bead(root,0xa6b2ac,.44,1.40+i*.039,.333,.077,.009,.025);
}
function book(root,color) {
  const cover = piece(root,new T.BoxGeometry(.30,.39,.095),color,-.39,1.12,.231);
  cover.rotation.z=.21;
  bead(root,ivory,-.39,1.16,.286,.087,.026,.008,.21);
}
function pet(cat = false) {
  const root=new T.Group(), honey=cat ? 0xb5a6a0 : 0xc58a50, cocoa=cat ? 0x726573 : 0x875738;
  bead(root,honey,0,.75,-.10,.44,.47,.68);
  const legs=[];
  for(const x of [-.29,.29]) for(const z of [-.46,.33]) {
    const leg=group(root,x,.63,z);
    legs.push(leg);
    bead(leg,honey,0,-.25,0,.132,.29,.145);
    bead(leg,ivory,0,-.52,.05,.153,.12,.19);
  }
  root.userData.legs=legs;
  const head=group(root,0,1.39,.36);
  head.rotation.z=-.09;
  bead(head,honey,0,0,0,.45,.44,.39);
  for(const s of [-1,1]) {
    if (cat) {
      const ear=piece(head,new T.ConeGeometry(.19,.42,3),cocoa,s*.28,.39,0);
      ear.rotation.z=-s*.19;
      for(const y of [-.12,-.17]) cord(head,ink,.009,[[s*.14,y,.42],[s*.34,y+.02,.41],[s*.52,y+.05,.38]]);
    } else bead(head,cocoa,s*.397,-.02,-.024,.19,.36,.19,s*.26);
    bead(head,ink,s*.163,.062,.36,.047,.052,.034);
    bead(head,ivory,s*.11,-.098,.39,.148,.125,.148);
  }
  bead(head,ink,0,-.023,.515,.102,.069,.069);
  if (!cat) bead(head,0xcf827b,.064,-.208,.405,.057,.085,.045,-.2);
  bead(root,jade,0,1.05,.30,.396,.095,.34);
  bead(root,0xf5c15d,0,.96,.62,.074,.084,.032);
  const tail=group(root,0,.84,-.63);
  if (cat) cord(tail,cocoa,.081,[[0,0,0],[.28,.38,-.16],[.31,.84,-.23],[.16,1,-.20]]);
  else cord(tail,honey,.104,[[0,0,0],[.12,.16,-.19],[.17,.41,-.26]]);
  if (!cat) bead(tail,ivory,.17,.41,-.26,.105,.12,.105);
  root.userData.tail=tail;
  return root;
}
function visitor() {
  const root = new T.Group(), green = 0x91b69d;
  bead(root,0x776b9d,0,1.06,0,.38,.52,.27);
  bead(root,green,0,1.97,0,.54,.50,.40);
  const legs=[];
  for(const s of [-1,1]) {
    bead(root,ink,s*.22,2.03,.335,.106,.145,.041,-s*.30);
    bead(root,ivory,s*.22+.024,2.09,.379,.026,.033,.014);
    cord(root,green,.04,[[s*.22,2.34,0],[s*.28,2.53,0],[s*.38,2.64,.01]]);
    bead(root,0xe6a16c,s*.38,2.64,.01,.088,.088,.088);
    bead(root,green,s*.36,1.18,0,.10,.32,.11,s*.15);
    const leg=group(root,s*.16,.71,0);
    legs.push(leg);
    bead(leg,green,0,-.27,0,.105,.30,.12);
    bead(leg,0x615979,0,-.57,.055,.14,.11,.19);
  }
  bead(root,ivory,0,1.53,0,.33,.092,.25);
  cord(root,ink,.016,[[-.073,1.82,.38],[0,1.80,.39],[.073,1.82,.38]]);
  // Travel suit with a Saturn collar, twin air flasks and a star-map badge.
  const orbit = piece(root,new T.TorusGeometry(.39,.052,10,40),0xe2b788,0,1.48,0);
  orbit.rotation.set(1.23,.18,-.16);
  for (const side of [-1,1]) {
    bead(root,0xb7bdcb,side*.19,1.18,-.26,.14,.36,.15);
    bead(root,0xd7b68b,side*.19,1.43,-.26,.15,.06,.15);
    bead(root,green,side*.46,2.18,0,.24,.093,.13,side*.39);
    bead(root,0xbac8bb,side*.49,2.19,.084,.11,.041,.046,side*.39);
    for(let i=0;i<3;i++) bead(root,0xcac89d,side*(.21+i*.054),1.88+.02*i,.35-i*.025,.020,.016,.012);
  }
  bead(root,0xc8a997,.10,1.19,.24,.143,.16,.047,-.15);
  cord(root,ivory,.012,[[.02,1.22,.291],[.10,1.17,.30],[.17,1.26,.285]]);
  bead(root,0xc38986,0,2.54,-.055,.27,.12,.19,.24);
  root.traverse(part => {
    if (part.isMesh) part.material=handClay(part.material.color.getHex());
  });
  root.userData.legs=legs;
  return root;
}
export function createBaby() {
  const root=new T.Group(), skin=0xe7b297, suit=0xaac7bf;
  bead(root,suit,0,.52,0,.40,.42,.29);
  bead(root,skin,0,1.20,.04,.45,.46,.39);
  for(const side of [-1,1]) {
    bead(root,skin,side*.43,1.2,.03,.075,.11,.08);
    bead(root,ink,side*.15,1.25,.397,.035,.048,.025);
    bead(root,0xd18d81,side*.27,1.12,.36,.078,.035,.023);
    bead(root,suit,side*.30,.22,.21,.23,.17,.34,side*.35);
    bead(root,skin,side*.33,.19,.47,.13,.12,.12);
    const arm=group(root,side*.35,.70,0);
    bead(arm,suit,side*.10,-.04,.02,.15,.21,.14,-side*.5);
    bead(arm,skin,side*.19,.01,.05,.11,.11,.10);
    root.userData.arms ??= [];root.userData.arms.push(arm);
  }
  bead(root,skin,0,1.16,.413,.062,.07,.07);
  cord(root,0x965c55,.017,[[-.10,1.08,.40],[0,1.03,.42],[.10,1.08,.40]]);
  cord(root,0x9c754f,.030,[[-.07,1.62,.02],[-.10,1.72,.05],[0,1.75,.05],[.06,1.68,.06]]);
  root.traverse(p=>{if(p.isMesh)p.material=handClay(p.material.color.getHex());});
  return root;
}
export function createFilip() {
  const root=person("man");
  const head=root.children[0];
  // Replace existing hair and moustache with short, light brown curls.
  head.children.filter(p=>p.isMesh && p.material.color.getHex()===0x925434).forEach(p=>head.remove(p));
  for(let row=0;row<3;row++) for(let i=0;i<8;i++) {
    const a=(i+row*.43)/8*Math.PI*2;
    const x=Math.cos(a)*(.34-row*.055), y=.23+row*.085, z=Math.sin(a)*.27;
    bead(head,0xa58458,x,y,z,.082,.086,.080);
    if(z>0)piece(head,new T.TorusGeometry(.050,.014,7,15,Math.PI*1.8),0x97754c,x,y,z+.065);

  }
  for(const side of [-1,1]) piece(head,new T.TorusGeometry(.117,.017,8,28),jade,side*.145,.05,.365);
  cord(head,jade,.014,[[-.032,.065,.37],[0,.077,.38],[.032,.065,.37]]);
  cord(root,ink,.044,[[.48,1.0,.13],[.49,1.22,.20],[.49,1.40,.23]]);
  bead(root,0x647b79,.49,1.46,.24,.098,.13,.10);
  for(let i=0;i<3;i++) cord(root,0x99a9a0,.009,[[.42,1.42+i*.035,.30],[.49,1.43+i*.035,.33],[.56,1.42+i*.035,.30]]);
  root.traverse(p=>{if(p.isMesh)p.material=handClay(p.material.color.getHex());});
  return root;
}
export function sculptModel(key) {
  if (key === "baby") return createBaby();
  if (key === "filip") return createFilip();
  if (key === "dog" || key === "cat") return pet(key === "cat");
  if (key === "alien") return visitor();
  if (key === "scientist" || key === "doctor" || outfits[key]) return person(key);
  return null;
}
