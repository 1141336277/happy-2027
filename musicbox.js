// One miniature mechanism, two renderers. Keep the paper version independent
// of GPU support. Both views share the transforms, rail path and animation clock.
import * as T from './vendor/three.module.js';
const V=T.Vector3,pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin;
const gold=0xeeb656,bright=0xffedaa,bronze=0x935122,ink=0x132036,red=0xb71931,cream=0xfff4d7;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
const group=(p,x=0,y=0,z=0)=>{let o=new T.Group();o.position.set(x,y,z);p.add(o);return o};
const xyz=(x,y,z)=>new V(x,y,z);
function face(p,k,...pts){(p.userData.faces??=[]).push({k,pts})}
function box(p,x,y,z,w,h,d,k){
 const a=[];for(let i=0;i<8;i++)a.push(xyz(x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2));
 for(let f of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]])face(p,k,...f.map(i=>a[i]))
}
function rod(p,a,b,r,k,n=5,r2=r){
 const dir=b.clone().sub(a).normalize(),u=dir.clone().cross(Math.abs(dir.y)>.9?xyz(1,0,0):xyz(0,1,0)).normalize(),v=dir.clone().cross(u);
 const ring=(c,r)=>Array.from({length:n},(_,i)=>c.clone().addScaledVector(u,r*C(i*tau/n)).addScaledVector(v,r*S(i*tau/n)));
 let l=ring(a,r),h=ring(b,r2);for(let i=0;i<n;i++){let j=(i+1)%n;face(p,k,l[i],l[j],h[j],h[i])}
 face(p,k,...l.reverse());face(p,k,...h)
}
function disk(p,x,y,z,r,k,n=12){face(p,k,...Array.from({length:n},(_,i)=>xyz(x+r*C(i*tau/n),y+r*S(i*tau/n),z)))}
function star(p,x,y,z,r){
 const ray=i=>xyz(x+(i%2?.28:1)*r*S(i*pi/8),y+(i%2?.28:1)*r*C(i*pi/8),z);
 for(let i=0;i<16;i++)face(p,i%2?gold:cream,ray(i),ray(i+1),xyz(x,y,z+.08))
}
// Rounded rectangle parameterized by distance, so coupled cars do not bunch up in bends.
const X=5.06,Z=3.54,R=.91,A=2*(X-R),B=2*(Z-R),Q=pi*R/2;
export const circuit=2*(A+B)+4*Q;
export function rail(d,offset=0){
 d=((d%circuit)+circuit)%circuit;
 let x=-X+R,z=Z,a=0;
 for(let len of [A,B,A,B]){
  let l=Math.min(d,len);x+=l*C(a);z-=l*S(a);d-=l;if(d<=0)break;
  let turn=Math.min(d,Q)/R;x+=R*(S(a+turn)-S(a));z+=R*(C(a+turn)-C(a));a+=turn;d-=turn*R;if(d<1e-8)break
 }
 return {x:x+offset*S(a),z:z+offset*C(a),a}
}
function railway(root,animate,halo){
 const track=group(root),front=group(track),rear=group(track);rear.userData.behind=true;
 const N=148;
 for(let i=0;i<N;i++){
  let d=i*circuit/N,next=(i+1)*circuit/N,m=rail((d+next)/2),p=m.z<0?rear:front;
  const at=(d,r,h)=>{let {x,z}=rail(d,r);return xyz(x,h,z)};
  for(let side of [-1,1]){
   let r=side*.205;
   // Inlay the brass band. Overlaid coplanar strips flicker as the camera moves.
   for(const [lo,hi,ink] of [[-.17,-.13,0x482130],[-.13,-.092,gold],[-.092,.019,0x482130]])
    face(p,ink,at(d,r,lo),at(next,r,lo),at(next,r,hi),at(d,r,hi));
   face(p,bright,at(d,r*.63,.058),at(next,r*.63,.058),at(next,r*.91,.058),at(d,r*.91,.058))
  }
  face(p,0x44272b,at(d,-.205,.019),at(next,-.205,.019),at(next,.205,.019),at(d,.205,.019));
  face(p,bronze,at(d,-.2,.032),at(d+.093,-.2,.032),at(d+.093,.2,.032),at(d,.2,.032))
 }
 const cars=[];
 for(let i=0;i<4;i++){
  const car=group(track),paint=[red,0x125043,red,0x125043][i];cars.push(car);
  box(car,0,.23,0,1.04,.14,.43,ink);box(car,0,.30,0,1.05,.044,.45,gold);
  box(car,-.55,.215,0,.24,.045,.065,bronze);
  for(let x of [-.32,.32])for(let side of [-1,1]){
   const wheel=group(car,x,.18,side*.229);
   for(let [r,k,d] of [[.147,ink,0],[.125,gold,.004],[.102,red,.008],[.04,bright,.016]])disk(wheel,0,0,side*d,r,k,16);
   box(wheel,0,0,side*.012,.2,.023,.009,gold);box(wheel,0,0,side*.012,.023,.2,.009,gold);
   animate.push(t=>wheel.rotation.z=-t*10)
  }
  const x=i?0:-.275,w=i?.94:.43;
  box(car,x,.535,0,w,.435,.39,paint);
  for(let side of [-1,1]){
   for(let j=0;j<(i?4:1);j++){
    const u=x+(i?(j-1.5)*.217:0);
    box(car,u,.57,side*.2,i?.176:.25,.235,.018,gold);
    box(car,u,.57,side*.212,i?.14:.205,.19,.009,bright);
    box(car,u,.60,side*.219,.018,.14,.005,bronze);
    const pane=halo(car,u,.56,side*.23,.39,0xffac22,.16);
    animate.push((t,s)=>pane.material.opacity=.14+.54*ease((s.lit-1.1-i*.16)/.46)+.05*S(t*3+j));
    for(const d of [-1,1])disk(car,u+d*.064,.36,side*.217,.012,bright,6)
   }
   box(car,x,.389,side*.2,w,.027,.014,gold);
   box(car,x,.726,side*.2,w,.019,.014,gold);
   if(i){star(car,x,.395,side*.22,.057);for(let d of [-1,1])box(car,x+d*w*.46,.536,side*.20,.021,.37,.022,gold)}
  }
  box(car,x,.775,0,w+.1,.073,.52,ink);box(car,x,.818,0,w+.09,.032,.51,cream);
  if(i)for(let j=-1;j<=1;j++)box(car,x+j*.26,.84,0,.024,.014,.50,gold);
  if(i===3){
   for(const [u,h,k] of [[-.27,.22,red],[.02,.29,0x165449],[.28,.16,red]]){
    box(car,u,.84+h/2,0,.245,h,.26,k);box(car,u,.84+h/2,0,.042,h+.014,.272,gold);
    box(car,u,.85+h,0,.255,.022,.10,gold);
    for(let d of [-1,1])rod(car,xyz(u,.86+h,0),xyz(u+d*.061,.91+h,0),.024,gold,6)
   }
  }
  if(!i){
   rod(car,xyz(-.09,.49,0),xyz(.46,.49,0),.182,red,16);
   for(let u of [.01,.29,.45])rod(car,xyz(u,.49,0),xyz(u+.032,.49,0),.19,gold,16);
   rod(car,xyz(.28,.62,0),xyz(.28,.95,0),.074,ink,10,.117);
   rod(car,xyz(.28,.92,0),xyz(.28,.97,0),.129,gold,10);
   rod(car,xyz(.02,.65,0),xyz(.02,.77,0),.07,gold,10);
   rod(car,xyz(.48,.5,0),xyz(.53,.5,0),.095,bright,12);
   halo(car,.54,.5,0,.85,0xffbb38,.9);
   box(car,.52,.25,0,.13,.1,.49,red);
   if(halo.lit){const lamp=new T.PointLight(0xffb442,2.8,2.45);lamp.position.set(.77,.42,0);car.add(lamp)}
   for(let d of [-1,1]){
    const link=group(car,0,.18,d*.263);box(link,0,0,0,.66,.036,.019,gold);
    for(let x of [-.32,.32])disk(link,x,0,d*.013,.039,bright);
    animate.push(t=>{link.position.x=.065*C(10*t);link.position.y=.18-.065*S(10*t)})
   }
  }
 }
 const speed=1.48,lead=t=>2.65+speed*t;
 const steam=Array.from({length:12},()=>halo(track,0,0,0,1,0xfff4e7,.3));
 animate.push((t,s)=>{
  cars.forEach((o,i)=>{let b=rail(lead(t)-1.16*i);o.position.set(b.x,.018+.009*S(10*t+i),b.z);o.rotation.y=b.a;o.userData.behind=b.z<0});
  steam.forEach((o,i)=>{let u=(t*.66+i/12)%1,b=rail(lead(t-1.52*u)+.28);
   o.position.set(b.x+.11*S(i+6*u),1+u*1.43,b.z);o.scale.setScalar(.29+u*1.18);o.material.opacity=.44*(1-u)**1.5;o.userData.behind=b.z<0});
  track.scale.y=Math.max(.001,ease((s.unfold-.82)/.18)*(1-ease(s.close/.78)));track.visible=track.scale.y>.01
 })
}
function observationWheel(root,animate,halo){
 const stand=group(root,-2.09,0,-3.02),hub=group(stand,0,4.18,0),rim=1.61;
 stand.rotation.y=.13;
 const pt=(a,r,z=0)=>xyz(r*C(a),r*S(a),z);
 for(let d of [-1,1])for(let j of [-1,1])rod(stand,xyz(j*1.56,0,d*.36),xyz(0,4.18,d*.13),.098,bronze,6,.048);
 for(let [r,z,k,w] of [[rim,0,gold,.032],[rim-.105,.02,bright,.018],[rim-.29,0,bronze,.025],[.45,.02,gold,.022],[.30,.04,bright,.017]]){
  for(let i=0;i<80;i++){
   let a=tau*i/80,b=tau*(i+1)/80;face(hub,k,pt(a,r-w,z),pt(b,r-w,z),pt(b,r+w,z),pt(a,r+w,z));
   if(r===rim)disk(hub,r*C(a),r*S(a),.042,.024,cream,6)
  }
 }
 const seats=[],chase=[];
 for(let i=0;i<14;i++){
  let a=i*tau/14;
  for(let offset of [-.19,.19])rod(hub,pt(a+offset,.3),pt(a,rim-.09),.014,gold,3);
  rod(hub,pt(a,rim-.29),pt(a+pi/14,rim),.018,bright,3);
  rod(hub,pt(a+tau/14,rim-.29),pt(a+pi/14,rim),.018,bronze,3);
  const car=group(hub,C(a)*rim,S(a)*rim,.11);seats.push(car);
  rod(car,xyz(0,0,0),xyz(0,-.11,0),.019,gold);
  rod(car,xyz(0,-.13,0),xyz(0,-.045,0),.174,i%2?red:0x216586,8,.025);
  rod(car,xyz(0,-.313,0),xyz(0,-.135,0),.106,bright,8,.13);
  for(let d of [-1,0,1])box(car,d*.089,-.218,.095,.017,.174,.02,bronze);
  rod(car,xyz(0,-.39,0),xyz(0,-.30,0),.076,i%2?red:ink,8,.147);
  chase.push(halo(car,0,-.18,.15,.86,0xffb434,.52));
  for(let j=0;j<4;j++){const b=a+j*tau/56;chase.push(halo(hub,C(b)*rim,S(b)*rim,.07,.35,0xffcb53,.7))}
 }
 disk(hub,0,0,.16,.26,ink,32);star(hub,0,0,.18,.39);halo(hub,0,0,.3,1.35,0xffb03b,.66);
 animate.push((t,s)=>{
  let p=ease((s.unfold-.57)/.33);stand.visible=p>.005;stand.scale.y=Math.max(.001,p);stand.rotation.x=-(1-p)*1.35;
  const a=-t*.19-.13*Math.max(0,s.lit)*(s.still?0:1)/(1+Math.max(0,s.lit)*.25);
  chase.forEach((o,i)=>o.material.opacity=.22+.76*(.5+.5*C(i*tau*3/chase.length-3.4*t))**3);
  hub.rotation.z=a;seats.forEach((o,i)=>o.rotation.z=-a+(s.still?0:.045*S(2*t+i)))
 })
}

// A folded evergreen for the software renderer. Every skirt is faceted,
// with an independent snow cap, so rotating it reveals actual side branches.
function paperFir(p,animate,halo){
 const body=group(p),tip=group(p,0,4.98,0);
 rod(body,xyz(0,0,0),xyz(0,4.6,0),.15,0x583727);
 const bulbs=[];
 for(let j=0;j<9;j++){
  let n=16-j,r=1.53-j*.155,y=.53+j*.465;
  const pt=(a,l,h)=>xyz(C(a)*l,y+h,S(a)*l);
  for(let i=0;i<n;i++){
   let a=tau*i/n+j*.63,b=pi/n,L=r*(.96+.084*S(i*38+j)),h=.89-j*.033;
   for(let side of [-1,1]){
    face(body,[0x16483c,0x0b352f,0x236454][(i+j+(side>0?1:0))%3],pt(a,.08,h),pt(a,L,.025),pt(a+side*b,L*.84,.23));
    face(body,side===1?0xfff5de:0xbacde4,pt(a,.09,h+.025),pt(a,L*.92,.145),pt(a+side*b*.84,L*.68,.37))
   }
   let pos=pt(a,L,.04),o=group(body,pos.x,pos.y,pos.z);
   const m=group(o);m.rotation.y=pi/2-a;
   disk(m,0,0,0,.082,i%3?red:gold);disk(m,-.022,.027,.004,.019,cream,6);
   if(i%2===0)bulbs.push([halo(o,0,.08,0,.47,0xffb43b,0),j])
  }
 }
 star(tip,0,0,0,.44);const crown=halo(tip,0,0,.08,1.65,0xffc452,.4);
 animate.push((t,s)=>{body.rotation.y=t*.24;tip.rotation.y=.45*S(.82*t);tip.rotation.z=.32*t;crown.material.opacity=.53+.43*ease(s.lit-.8);
  for(let [o,j] of bulbs)o.material.opacity=.44+.51*ease((s.lit-j*.13)*4)})
}
// Fixed bulbs rotate with the branches. The travelling comet is a separate light.
function garland(p,animate,halo){
 const strings=group(p),bulbs=[];
 for(let i=0;i<=148;i++){
  const u=i/148,a=tau*4.65*u+.28,r=1.71-1.57*u;
  const pos=[C(a)*r,.53+4.07*u+.072*C(3*a),S(a)*r];
  const bulb=halo(strings,...pos,i%7?.20:.53,i%7?0xffdf73:0xffbf3b,1);
  bulb.userData.ray=i%7===0;bulbs.push(bulb)
 }
 const beacon=halo(p,0,4.98,.15,1.94,0xffda68,1);beacon.userData.ray=true;
 const heart=halo(p,0,4.98,.19,.61,0xfff9d6,1);
 animate.push((t,s)=>{
  strings.rotation.y=.24*t;
  const wave=Math.max(0,s.lit),burst=Math.exp(-(((wave-1.17)/.28)**2));
  beacon.scale.setScalar(1.84+.14*S(2*t)+1.62*burst);beacon.material.rotation=.17*t;
  heart.scale.setScalar(.56+.08*S(t*2)+burst*.45);
  bulbs.forEach((o,i)=>{
   const beam=Math.exp(-(((wave-i/148*1.12)/.13)**2))*(s.lit>=0?1:0);
   const twinkle=.5+.5*C(2.8*t+i*1.63);
   o.material.opacity=.67+.29*twinkle+.04*beam;
   o.scale.setScalar((i%7?.22:.64)*(.92+.20*twinkle+.76*beam));
  })
 });
 const trail=Array.from({length:86},(_,i)=>halo(p,0,0,0,i===0?1.1:i%8?.19:.35,i%4?0xffbb30:0xfff6af,.9));
 const core=halo(p,0,0,0,.28,0xfffcee,1);
 animate.push((t,s)=>{
  const surge=s.still?0:Math.max(0,s.lit),phase=t*.135+.47*(1-Math.exp(-surge*1.8));
  trail.forEach((o,i)=>{
   const u=(phase+1-i*.0025)%1,a=u*tau*3.25+t*.21,r=1.87-1.76*u;
   o.position.set(r*C(a),.46+4.54*u,r*S(a));
   o.material.opacity=(1-i/86)**1.4*(.78+.21*C(i*4+t*5))*(s.lit<0?.78:1)
  });
  core.position.copy(trail[0].position)
 })
}
// Convert each rigid part to one batch. Canvas projects the same faces with
// the same camera and sorts them with the lights before compositing the town.
export function mechanism(ny,{scene,glow}={}){
 const root=new T.Group(),animate=[],paper=!scene,lights=[],parts=[];
 if(scene)scene.add(root);
 function halo(p,x,y,z,r,k,opacity){
  if(!paper){let o=glow(p,x,y,z,r,k);o.material.opacity=opacity;return o}
  let o=group(p,x,y,z);o.scale.setScalar(r);o.material={opacity};o.userData.ink='#'+k.toString(16).padStart(6,'0');lights.push(o);return o
 }
 halo.lit=!paper;
 if(ny)observationWheel(root,animate,halo);
 else{
  railway(root,animate,halo);
  const tree=group(root,-1.3,0,.1);tree.userData.tree=true;
  if(paper)paperFir(tree,animate,halo);
  garland(tree,animate,halo);
  animate.push((t,s)=>{let u=ease((s.unfold-.61)/.29);tree.visible=u>.003;tree.scale.y=Math.max(.001,u);tree.rotation.x=-(1-u)*1.46})
 }
 const material=paper?null:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.39,metalness:.24,emissive:0x291304,emissiveIntensity:.3});
 const luminous=paper?null:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 root.traverse(o=>{if(o.userData.faces)parts.push(o)});
 for(const o of parts){
  const pos=[[],[]],colors=[[],[]];
  for(const f of o.userData.faces){
   let [a,b,c]=f.pts,normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
   const k=new T.Color(f.k).multiplyScalar(.72+.32*Math.abs(normal.dot(xyz(-.42,.63,.66))));
   f.color='#'+k.getHexString();
   const m=+(f.k===bright||f.k===cream||ny&&f.k===gold);
   if(!paper)for(let i=2;i<f.pts.length;i++)for(const v of [a,f.pts[i-1],f.pts[i]]){pos[m].push(v.x,v.y,v.z);colors[m].push(k.r,k.g,k.b)}
  }
  if(!paper){for(let j=0;j<2;j++)if(pos[j].length){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos[j],3));geo.setAttribute('color',new T.Float32BufferAttribute(colors[j],3));o.add(new T.Mesh(geo,j?luminous:material))}delete o.userData.faces}
 }
 const vp=new T.Matrix4(),m=new T.Matrix4();
 function paint(g,cam,w,h,layer){
  const list=[];vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  function include(o){
   let kind=ny?'wheel':'front';
   for(let a=o;a;a=a.parent){if(!a.visible)return false;if(a.userData.behind)kind='rear';if(a.userData.tree)kind='tree'}
   return layer===kind
  }
  function screen(v){let p=v.clone().applyMatrix4(m);return [(p.x+1)*w*.5,(1-p.y)*h*.5,p.z]}
  for(const o of parts)if(include(o)){
   m.multiplyMatrices(vp,o.matrixWorld);
   for(const f of o.userData.faces){
    const pts=f.pts.map(screen);if(pts.some(p=>p[2]>1||p[2]<-1))continue;
    let z=pts.reduce((sum,p)=>sum+p[2],0)/pts.length;list.push({z,pts,color:f.color})
   }
  }
  for(const o of lights)if(include(o)&&o.material.opacity>.006){
   let v=new V().setFromMatrixPosition(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
   if(v.z>-.05)continue;
   let r=-o.scale.x*h*cam.projectionMatrix.elements[5]/(4*v.z);v.applyMatrix4(cam.projectionMatrix);
   list.push({z:v.z-.000008,x:(1+v.x)*w/2,y:(1-v.y)*h/2,r,color:o.userData.ink,ray:o.userData.ray,rotation:o.material.rotation||0,alpha:o.material.opacity})
  }
  list.sort((a,b)=>b.z-a.z);g.save();g.lineJoin='round';g.lineWidth=.28;
  for(const f of list){
   if(f.pts){g.beginPath();for(let p of f.pts)g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=g.strokeStyle=f.color;g.fill();g.stroke()}
   else{let {x,y,r,color}=f;if(!(r>0))continue;let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,creamHex);a.addColorStop(.16,color+'d8');a.addColorStop(.46,color+'45');a.addColorStop(1,color+'00');g.globalAlpha=f.alpha;g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);
    if(f.ray){g.save();g.translate(x,y);g.rotate(f.rotation);g.fillStyle='#fff7bc';g.beginPath();
     for(let i=0;i<16;i++){let l=r*(i%2?.067:i%4?.53:.93);g.lineTo(l*C(i*pi/8),l*S(i*pi/8))}g.fill();g.restore()}
    g.globalAlpha=1}
  }
  g.restore()
 }
 const creamHex='#fffbe6';
 return {root,paint,update(s){for(let fn of animate)fn(s.still?0:s.musicTime,s);if(paper)root.updateMatrixWorld(true)}}
}
