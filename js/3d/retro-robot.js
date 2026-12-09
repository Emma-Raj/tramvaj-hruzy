import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { handClay, thumbPressed } from "./hand-clay.js";

const sage = 0x96afa4, edge = 0x627f78, plum = 0x574c56, cream = 0xe9cfaa;
const peach = 0xc88777, ochre = 0xd4ac70, slate = 0x515e60;
const pebble = thumbPressed(new T.SphereGeometry(1,24,16));
function part(group, geometry, color, x,y,z) {
  const mesh = new T.Mesh(geometry,handClay(color));
  mesh.position.set(x,y,z);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
function oval(group,color,x,y,z,w,h,d) {
  const m = part(group,pebble,color,x,y,z);
  m.scale.set(w,h,d);
  return m;
}
function casing(group,color,x,y,z,w,h,d,r) {
  return part(group,thumbPressed(new RoundedBoxGeometry(w,h,d,4,r)),color,x,y,z);
}
function joint(group,x,y,z) {
  const g = new T.Group();
  g.position.set(x,y,z);
  group.add(g);
  return g;
}
function wire(group,color,r,points) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  return part(group,new T.TubeGeometry(curve,14,r,8,false),color,0,0,0);
}
export function createRetroRobot() {
  const root = new T.Group();
  const head = joint(root,0,2.09,0);
  head.rotation.z = -.052;
  // A tabletop radio cabinet with an inset ivory face and offset aerial.
  casing(head,edge,0,-.025,-.025,1.37,.84,.67,.19);
  casing(head,sage,0,.03,.035,1.36,.82,.65,.18);
  casing(head,plum,0,.04,.325,1.13,.61,.12,.19);
  casing(head,cream,0,.045,.385,1.02,.52,.085,.16);
  for (const side of [-1,1]) {
    oval(head,edge,side*.67,.02,-.015,.105,.208,.18);
    oval(head,ochre,side*.731,.02,-.015,.075,.135,.12);
    oval(head,plum,side*.235,.083,.433,.048,.077,.029);
    oval(head,0xf9e4c8,side*.235-.011,.11,.455,.014,.017,.007);
    oval(head,peach,side*.34,-.037,.424,.075,.029,.012);
  }
  // Shallow parallel thumb marks pressed into one corner of the faceplate.
  for (let i=0; i<3; i++) {
    const x=-.40+i*.035;
    wire(head,0xd7b997,.007,[[x,.107,.423],[x+.018,.161,.428],[x+.069,.199,.422]]);
  }
  wire(head,plum,.018,[[-.113,-.066,.432],[-.016,-.11,.437],[.078,-.084,.433]]);
  oval(head,cream,-.28,.431,-.035,.13,.06,.12);
  wire(head,slate,.041,[[-.28,.44,-.035],[-.29,.58,-.04],[-.42,.70,-.06]]);
  oval(head,peach,-.435,.73,-.06,.107,.099,.098);
  casing(root,plum,0,1.69,0,.40,.22,.35,.08);
  casing(root,sage,0,1.21,0,.91,.85,.66,.20);
  casing(root,edge,0,1.22,.309,.70,.59,.10,.10);
  casing(root,cream,0,1.24,.367,.62,.48,.06,.08);
  // Raised tuning dial, speaker grille and three push-buttons.
  oval(root,ochre,-.164,1.30,.405,.11,.109,.04);
  wire(root,slate,.013,[[-.163,1.30,.447],[-.141,1.326,.445],[-.124,1.347,.442]]);
  for(let i=0;i<3;i++) {
    casing(root,slate,.12,1.265+i*.048,.40,.20,.021,.027,.009);
    oval(root,[peach,sage,ochre][i],-.16+i*.155,1.09,.408,.051,.041,.027);
  }
  root.userData.legs=[];
  for(const s of [-1,1]) {
    const arm=joint(root,s*.49,1.43,0);
    arm.rotation.z=s*.16;
    oval(arm,ochre,0,0,0,.145,.145,.145);
    oval(arm,plum,0,-.20,0,.087,.20,.094);
    for(let i=0;i<3;i++) oval(arm,edge,0,-.115-i*.073,0,.126,.041,.128);
    oval(arm,sage,0,-.42,.012,.141,.15,.135);
    oval(arm,sage,-s*.104,-.386,.09,.061,.084,.063);
    const leg=joint(root,s*.244,.87,0);
    root.userData.legs.push(leg);
    oval(leg,plum,0,-.29,0,.119,.30,.13);
    for(let i=0;i<3;i++) oval(leg,edge,0,-.23-i*.088,0,.149,.046,.15);
    casing(leg,edge,0,-.764,.065,.41,.16,.52,.075);
    casing(leg,peach,0,-.671,.08,.42,.23,.54,.105);
  }
  return root;
}
