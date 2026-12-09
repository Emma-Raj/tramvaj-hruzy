import * as T from "three";

// One tile supplies both pigment and relief. All fields repeat at its edges.
function makeImprint() {
  const size = 192, height = new Uint8Array(size * size), pigment = new Uint8Array(size * size * 4);
  const circle = Math.PI * 2;
  for (let i = 0; i < height.length; i++) {
    const u = circle * (i % size) / size, v = circle * Math.floor(i / size) / size;
    const sweep = 3.2 * Math.sin(u + .5 * Math.sin(v)) + 1.8 * Math.cos(v);
    const grooves = Math.cos(9 * sweep + 3 * v);
    const fleck = Math.sin(37*u + 17*v) * Math.cos(21*v - 8*u);
    const stroke = (.55 + .35*Math.sin(u-v)) * grooves;
    height[i] = 128 + 44*stroke + 14*sweep + 6*fleck;
    const tint = Math.round(225 + 19*stroke + 1.7*sweep + 2*fleck);
    pigment.set([tint,tint,tint,255], i*4);
  }
  function tile(bytes, format) {
    const map = new T.DataTexture(bytes,size,size,format);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.generateMipmaps = true;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.magFilter = T.LinearFilter;
    map.needsUpdate = true;
    return map;
  }
  return { map: tile(pigment,T.RGBAFormat), bumpMap: tile(height,T.RedFormat) };
}

let imprint;
const colors = new Map();
export function handClay(color) {
  if (!colors.has(color)) {
    imprint ??= makeImprint();
    colors.set(color,new T.MeshStandardMaterial({
      color, ...imprint, roughness: .99, metalness: 0, bumpScale: .033
    }));
  }
  return colors.get(color);
}

// Continuous displacement keeps adjacent faces joined at their UV seams.
export function thumbPressed(geometry) {
  const p = geometry.attributes.position;
  for (let i=0; i<p.count; i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    const swell = 1 + .016*Math.sin(5*x+3*y)*Math.cos(6*z-2*y);
    p.setXYZ(i, x*swell+.006*Math.cos(8*y), y*swell, z*swell);
  }
  // RoundedBox duplicates vertices at UV boundaries. Preserve its smooth
  // normals across those seams for these small displacements.
  if (geometry.index) geometry.computeVertexNormals();
  return geometry;
}

export function lightClayPortrait(scene) {
  const key = new T.DirectionalLight(0xffdfbe,2.4);
  key.position.set(-3,4,4);
  const rim = new T.DirectionalLight(0xdbeaf4,1.25);
  rim.position.set(3,3,-2);
  scene.add(key,rim,new T.HemisphereLight(0xffeddb,0xa295a3,1.15));
}
