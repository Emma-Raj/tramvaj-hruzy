import * as T from "three";
import { lump, loop, line, castClay } from "./workshop.js";

const plum=0x39263e, lilac=0xd6acdc, ivory=0xffead5, skin=0xe6a684;
const ink=0x263344, blue=0x21599a, coral=0xec565a, ice=0xe9f0e5, brass=0xe5ac61;
const moulds=new Map();

// Horizontal clay sections can independently shift and flatten towards either end.
function form(g,c,sections){
  const vertices=[],indices=[],n=32;
  for(const [y,x,z,w,d] of sections){
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n,k=1+.016*Math.sin(3*a+1.6*y);
      vertices.push(x+w*Math.cos(a)*k,y,z+d*Math.sin(a)*k);
    }
  }
  for(let j=1;j<sections.length;j++)for(let i=0;i<n;i++){
    const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
    indices.push(a,a+n,b,b,a+n,b+n);
  }
  for(let i=1;i<n-1;i++){
    const top=(sections.length-1)*n;
    indices.push(0,i,i+1,top,top+i+1,top+i);
  }
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  return lump(g,c,0,0,0,1,1,1,0,geo);
}
function limb(g,c,a,b,r,d=r){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start),mid=start.lerp(end,.5);
  const piece=lump(g,c,mid.x,mid.y,mid.z,r,v.length()/2+r*.55,d);
  piece.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
}
function face(g,singer){
  form(g,skin,[[-.36,-.012,.045,.089,.092],[-.30,-.015,.034,.20,.179],[-.21,0,.018,.285,.239],[-.08,0,0,.33,.287],[.045,0,-.015,.349,.303],[.17,0,-.02,.332,.287],[.28,0,-.032,.267,.233],[.34,0,-.05,.10,.111]]);
  for(const s of [-1,1]){
    lump(g,skin,s*.332,-.044,-.035,.059,.084,.056);
    if(!singer)continue;
    lump(g,ivory,s*.134,.045,.253,.083,.047,.048,-s*.10);
    lump(g,0x563636,s*.131,.046,.30,.037,.040,.016);
    lump(g,ivory,s*.131+.012,.060,.315,.009,.009,.006);
    line(g,plum,.013,[[s*.048,.060,.292],[s*.135,.089,.286],[s*.223,.069,.235],[s*.242,.087,.212]]);
    line(g,0x50302e,.021,[[s*.063,.146,.271],[s*.14,.177,.26],[s*.224,.145,.20]]);
    loop(g,brass,s*.337,-.133,.01,.054,.072,.012);
  }
  lump(g,skin,0,-.006,.276,.055,.092,.057,-.08);
  lump(g,skin,.012,-.056,.315,.076,.044,.055);
  if(singer){
    lump(g,0x993f52,.014,-.171,.258,.108,.073,.028,-.08);
    lump(g,0x512d40,.015,-.17,.282,.088,.054,.017,-.08);
    lump(g,ivory,.012,-.143,.297,.069,.016,.009,-.08);
    lump(g,0xce7480,.02,-.209,.278,.070,.013,.012);
  }else line(g,0xa05d5b,.012,[[-.083,-.169,.245],[.013,-.181,.259],[.09,-.151,.222]]);
}
function braids(g){
  const brown=0x523532;
  form(g,brown,[[.13,0,-.07,.30,.252],[.225,0,-.065,.331,.277],[.30,0,-.069,.289,.241],[.36,0,-.067,.202,.171],[.393,0,-.07,.04,.039]]);
  for(const s of [-1,1]){
    lump(g,brown,s*.299,.128,-.078,.065,.167,.139,-s*.23);
    for(let j=0;j<7;j++){
      const t=j/6;
      line(g,j%3?0x65443e:0x735047,.025,[[s*.018,.366-.13*t,.01+t*.15],[s*(.14+.07*t),.333-.09*t,.005+.15*t],[s*(.27+.06*t),.211-.06*t,-.015+.07*t],[s*.312,.020,-.083]]);
    }
    for(let i=0;i<9;i++){
      const y=.035-i*.080,x=s*(.313+.047*Math.sin(i*.65)+.016*i),z=-.061+i*.029;
      const color=new T.Color(brown).lerp(new T.Color(0xa47552),i*.064).getHex();
      for(const side of [-1,1])lump(g,color,x+.030*side,y+.018*side,z,.053-i*.0018,.078-i*.003,.059,-side*.56);
    }
    lump(g,brass,s*.43,-.65,.18,.043,.027,.046);
  }
}
function singer(body,head,arm){
  face(head,true);braids(head);
  for(const s of [-1,1]){
    const x=s>0?.24:-.30;
    form(body,plum,[[.18,x,.02,.113,.108],[.29,x,.015,.138,.12],[.57,s*.20,.025,.146,.15],[.79,s*.17,-.014,.166,.162],[1.04,s*.14,-.024,.151,.158]]);
    lump(body,0x413041,x,.128,.09,.148,.115,.196);lump(body,0x79485e,x,.051,.096,.15,.038,.203);
  }
  form(body,lilac,[[.82,-.045,.0,.362,.224],[.88,-.057,0,.404,.239],[1.03,-.05,-.015,.384,.247],[1.20,-.045,-.012,.304,.212],[1.39,-.06,.008,.342,.237],[1.54,-.061,.012,.377,.249],[1.65,-.049,0,.356,.209],[1.745,-.047,-.01,.248,.17],[1.77,-.04,0,.118,.123]]);
  lump(body,skin,-.041,1.81,0,.129,.15,.132);
  for(const s of [-1,1]){
    line(body,0xb782bd,.013,[[s*.13-.05,1.72,.133],[s*.071-.05,1.60,.237],[-.055,1.64,.232]]);
  }
  // Individually pinched petals echo the scattered dark print on stage fabric.
  for(const [x,y,z,rot] of [[-.26,1.53,.205,.5],[.13,1.4,.221,-.4],[-.14,1.22,.209,.35],[.20,1.025,.182,.9],[-.3,.96,.167,-.56],[.046,.92,.238,-.25]]){
    for(let j=0;j<3;j++){const a=rot+j*2.09;lump(body,0x59405e,x+.026*Math.sin(a),y+.031*Math.cos(a),z,.024,.044,.016,-a);}
    lump(body,brass,x,y,z+.016,.014,.015,.009);
  }
  line(body,0xa77aac,.012,[[-.033,1.59,.248],[-.043,1.4,.251],[-.031,1.22,.21],[-.06,.91,.251]]);
  for(const y of [1.50,1.34,1.16,.99])lump(body,brass,-.042,y,.245,.016,.017,.009);
  limb(body,lilac,[-.34,1.58,0],[-.50,1.39,.06],.138);
  limb(body,lilac,[-.50,1.39,.06],[-.68,1.46,.17],.117);
  lump(body,0xb98ec7,-.665,1.456,.161,.060,.094,.093,-.54);
  lump(body,skin,-.715,1.50,.205,.103,.057,.09,-.12);
  for(let j=0;j<4;j++)limb(body,skin,[-.75,1.50,.171+j*.025],[-.842+j*.009,1.54+.014*Math.sin(j),.177+j*.025],.021);
  limb(arm,lilac,[0,0,0],[.168,-.12,.15],.141);
  limb(arm,lilac,[.168,-.12,.15],[.126,.086,.291],.117);
  limb(arm,ink,[.15,.048,.29],[-.063,.345,.382],.031);
  lump(arm,skin,.092,.118,.309,.082,.093,.069,-.46);
  lump(arm,0x566271,-.061,.346,.383,.064,.082,.063,-.49);
  for(let j=0;j<3;j++)line(arm,0xa2a5ad,.008,[[-.105,.328+j*.025,.407],[-.062,.324+j*.025,.443],[-.014,.342+j*.023,.412]]);
}
function helmet(g){
  form(g,blue,[[-.044,0,-.065,.357,.313],[.026,0,-.047,.389,.348],[.149,0,-.040,.405,.354],[.263,0,-.04,.367,.331],[.353,0,-.045,.290,.253],[.418,0,-.052,.171,.16],[.44,0,-.054,.05,.06]]);
  for(const s of [-1,1]){
    lump(g,ink,s*.332,-.064,-.037,.074,.143,.115);
    line(g,coral,.023,[[s*.11,.422,-.004],[s*.207,.373,.122],[s*.305,.263,.166],[s*.378,.119,.086]]);
    for(let j=0;j<2;j++)lump(g,ink,s*(.13+j*.089),.365-.045*j,-.006,.026,.031,.087,-s*.23);
    line(g,ink,.026,[[s*.344,-.045,.02],[s*.293,-.206,.031],[s*.112,-.31,.10]]);
    line(g,ivory,.03,[[s*.299,.086,.177],[s*.386,.095,-.031],[s*.312,.12,-.24]]);
  }
  // Continuous curved snow lens, pinched over the bridge of the nose.
  function visor(color,width,depth,top,bottom){
    const verts=[],ix=[],n=28;
    for(let i=0;i<=n;i++){const t=2*i/n-1,a=t*1.14,k=Math.sqrt(Math.max(.12,1-.80*t*t));
      for(const edge of [0,1]){
        const y=edge?.083+top*k:.063-bottom*k+.055*Math.exp(-t*t/.040);
        verts.push(width*Math.sin(a),y,depth*Math.cos(a)+.045);
      }
    }
    for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}
    const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(verts,3));geo.setIndex(ix);geo.computeVertexNormals();lump(g,color,0,0,0,1,1,1,0,geo);
  }
  visor(ink,.443,.335,.106,.114);visor(0xefa746,.414,.344,.082,.090);
  for(const s of [-1,1])line(g,0x35445c,.014,[[s*.34,.006,.215],[s*.30,-.016,.279],[s*.17,-.036,.351],[s*.065,-.028,.379],[0,-.013,.387]]);
  line(g,0xffdb94,.011,[[-.266,.109,.309],[-.166,.139,.362],[-.080,.144,.383]]);
}
function rider(body,head,arm){
  head.rotation.y=-.09;face(head,false);helmet(head);
  const board=0x276d85;
  form(body,board,[[.026,0,0,.99,.207],[.046,.014,0,1.08,.242],[.082,.015,0,1.082,.243],[.096,.013,0,1.01,.222]]);
  for(const s of [-1,1]){
    lump(body,s>0?coral:blue,s*.93,.105,0,.171,.055,.170,s*.19);
    for(let i=0;i<3;i++)line(body,ice,.011,[[s*(.64+.10*i),.093,-.133],[s*(.74+.10*i),.109,.011],[s*(.69+.10*i),.10,.10]]);
    const boot=[s*.47,.269,.035],knee=[s*.347-.06,.66,.146],hip=[s*.17+.06,.99,-.04];
    limb(body,blue,hip,knee,.174);limb(body,ink,knee,boot,.141);
    lump(body,blue,knee[0],.641,.194,.147,.117,.086);
    lump(body,ink,boot[0],.203,.082,.151,.154,.211);
    lump(body,ice,boot[0],.116,.083,.157,.040,.215);
    lump(body,coral,boot[0],.225,-.084,.156,.141,.047);
    for(let j=0;j<2;j++)line(body,0xf6a456,.026,[[boot[0]-.132,.17+.063*j,.215-.05*j],[boot[0],.213+.09*j,.297-.045*j],[boot[0]+.13,.17+.065*j,.215-.05*j]]);
  }
  form(body,ice,[[.92,.055,-.036,.214,.164],[1.0,.07,-.04,.269,.209],[1.17,.03,-.023,.246,.191],[1.34,-.03,.024,.273,.211],[1.53,-.115,.064,.333,.223],[1.61,-.127,.075,.29,.198],[1.69,-.146,.074,.14,.133]]);
  lump(body,coral,-.14,1.66,.08,.177,.091,.147,-.13);
  for(let i=0;i<3;i++)line(body,[blue,coral,blue][i],.023,[[-.307,1.54-i*.067,.227],[-.17,1.50-i*.068,.28],[.006,1.405-i*.061,.256],[.174,1.36-i*.060,.186]]);
  limb(body,blue,[-.397,1.51,.055],[-.562,1.28,.116],.113);
  limb(body,coral,[-.562,1.28,.116],[-.718,1.29,.251],.097);
  lump(body,ink,-.766,1.29,.276,.115,.075,.10,-.18);
  limb(arm,blue,[0,0,0],[.199,-.082,-.013],.113);
  limb(arm,coral,[.199,-.082,-.013],[.363,.017,.065],.098);
  lump(arm,ink,.421,.039,.08,.112,.080,.086,.27);
  for(let i=0;i<3;i++)lump(arm,ice,.388+i*.036,.069,.143,.012,.037,.009,-.36);
}
export function featuredGuest(key){
  if(key!=="ewa" && key!=="ester")return null;
  const pop=key==="ewa";
  if(!moulds.has(key)){
    const parts=[new T.Group(),new T.Group(),new T.Group()];
    (pop?singer:rider)(...parts);moulds.set(key,parts.map(castClay));
  }
  const root=new T.Group(),[body,head,arm]=moulds.get(key).map(m=>m.clone());
  root.add(body,head,arm);head.position.set(pop?-.048:-.16,pop?2.16:1.99,pop?.018:.09);
  arm.position.set(pop?.259:.12,pop?1.614:1.53,pop?.006:.065);
  root.userData.pose=t=>{head.rotation.set(pop?-.04:.09,pop?-.075*t:.21+.09*t,pop?.075+.046*t:.12);arm.rotation.z=(pop?.12:.15)*t;};
  root.userData.pose(.50);return root;
}
