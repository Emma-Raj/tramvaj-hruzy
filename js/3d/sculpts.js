import * as T from "three";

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
    color, roughness: .96, bumpMap: stamp, bumpScale: .011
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
function person(scientist) {
  const root = new T.Group();
  const skin = scientist ? 0xb87958 : 0xe9aa83;
  const hair = scientist ? 0x53333a : 0x514438;
  const coat = scientist ? 0xe1b56c : ivory;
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
    bead(root,ivory,.13*side,1.56,.248,.085,.202,.047,-.42*side);
  }
  root.userData.legs=legs;
  if (scientist) {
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
function puppy() {
  const root=new T.Group(), honey=0xc58a50, cocoa=0x875738;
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
    bead(head,cocoa,s*.397,-.02,-.024,.19,.36,.19,s*.26);
    bead(head,ink,s*.163,.062,.36,.047,.052,.034);
    bead(head,ivory,s*.11,-.098,.39,.148,.125,.148);
  }
  bead(head,ink,0,-.023,.515,.102,.069,.069);
  bead(head,0xcf827b,.064,-.208,.405,.057,.085,.045,-.2);
  bead(root,jade,0,1.05,.30,.396,.095,.34);
  bead(root,0xf5c15d,0,.96,.62,.074,.084,.032);
  const tail=group(root,0,.84,-.63);
  cord(tail,honey,.104,[[0,0,0],[.12,.16,-.19],[.17,.41,-.26]]);
  bead(tail,ivory,.17,.41,-.26,.105,.12,.105);
  root.userData.tail=tail;
  return root;
}
export function sampleModel(key) {
  if (key === "dog") return puppy();
  if (key === "scientist" || key === "doctor") return person(key === "scientist");
  return null;
}
