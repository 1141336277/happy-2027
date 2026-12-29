import * as T from './vendor/three.module.js';

// Each pop-up part gets a handful of meshes, grouped by paper finish.
// Dimensions are in book units. The central valley is the book's spine.
export function alpine({fold,river,glow,pool,rand}){
 const P=Math.PI,D=2*P,S=Math.sin,C=Math.cos,R=rand||Math.random,
  v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),sat=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=sat(x),x*x*(3-2*x));
 const ice=0xfffbf2,snow=0xf6f7ff,shade=0xcdd9e6,cream=0xffeaca,wood=0x54341f,bark=0x3e2926,
  gold=0xfcc466,brass=0xba762d,silver=0xf6ebcc,red=0xb5192a,ruby=0x8c0e22,holly=0x174731,pine=0x123f34,
  stone=[0xbaab99,0xb7a492,0xa69183,0xc7baa5,0xb0a392],spruce=[0x17523c,0x133f37,0x27533c,0x235b46,0x0e352d],
  choose=a=>a[Math.floor(R()*a.length)],mix=(a,b,t)=>a+(b-a)*t;
 const callbacks=[],glows=[],cache=new Map(),groups=new Map();
 const texData=new Uint8Array(256*256*4);
 for(let i=0;i<texData.length;i+=4){const x=R(),k=x>.978?255:x<.025?87:160+R()*85;texData.set([k,k,k,255],i)}
 const grain=new T.DataTexture(texData,256,256);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true;
 function finish(a){return new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89,map:grain,bumpMap:grain,bumpScale:.009,...a})}
 const paper=finish({}),foil=finish({metalness:.43,roughness:.29,bumpScale:.004,emissive:0x321806,emissiveIntensity:.4}),
  glass=finish({metalness:.28,roughness:.16,bumpMap:null,map:null}),velvet=finish({roughness:.58,bumpScale:.022}),
  windowM=finish({emissive:0xff9827,emissiveIntensity:1.3,bumpMap:null}),
  shine=finish({emissive:0xffbd47,emissiveIntensity:.15,metalness:.24,roughness:.35}),
  secret=finish({emissive:0xffac3c,emissiveIntensity:0}),
  lamps=Array.from({length:7},()=>finish({emissive:0xffbb49,emissiveIntensity:0,bumpMap:null}));
 function group(p,x=0,y=0,z=0,rx=0,ry=0,rz=0){const q=new T.Group;q.position.set(x,y,z);q.rotation.set(rx,ry,rz);p.add(q);return q}
 function root(q){groups.set(q,new Map);return q}
 function bed(x,z,d,role=''){return root(fold(x,z,d,role))}
 function light(p,x,y,z,size,k=0xffb443,mode='room',delay=0,strength=.65,ground=false){let o=(ground?pool:glow)(p,x,y,z,size,k);if(o){glows.push([o,mode,delay,strength,R()*D]);o.material.opacity=0}return o}
 function geometry(q,g,k,m=paper,x=0,y=0,z=0,sx=1,sy=1,sz=1,rot=null){
  const a=new T.Matrix4().compose(v(x,y,z),rot?.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...(rot||[0,0,0]))),v(sx,sy,sz));
  while(!groups.has(q)){q.updateMatrix();a.premultiply(q.matrix);q=q.parent}
  const map=groups.get(q);if(!map.has(m))map.set(m,{p:[],n:[],u:[],c:[],i:[]});const b=map.get(m),base=b.p.length/3;
  if(!cache.has(k))cache.set(k,new T.Color(k));const color=cache.get(k),norm=new T.Matrix3().getNormalMatrix(a),pt=v(),nm=v();
  const pos=g.attributes.position,N=g.attributes.normal;
  for(let i=0;i<pos.count;i++){pt.fromBufferAttribute(pos,i).applyMatrix4(a);nm.fromBufferAttribute(N,i).applyNormalMatrix(norm);b.p.push(pt.x,pt.y,pt.z);b.n.push(nm.x,nm.y,nm.z);b.c.push(color.r,color.g,color.b);b.u.push((pt.x+.53*pt.z)*1.3,(pt.y+.71*pt.z-.14*pt.x)*1.3)}
  for(let i=0;i<(g.index?.count??pos.count);i++)b.i.push(base+(g.index?g.index.getX(i):i))
 }
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7),rock=new T.IcosahedronGeometry(1,0),pearl=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,6),ring=new T.TorusGeometry(1,.115,6,18),up=v(0,1,0);
 function box(q,x,y,z,w,h,d,k,m=paper,rot=null){geometry(q,cube,k,m,x,y,z,w,h,d,rot)}
 function oval(q,x,y,z,a,b,c,k,m=paper,g=pearl,rot=null){geometry(q,g,k,m,x,y,z,a,b,c,rot)}
 function bead(q,x,y,z,r,k,m=paper,g=rock){oval(q,x,y,z,r,r,r,k,m,g)}
 function rod(q,A,B,r,k,m=paper,square=false){const d=B.clone().sub(A),len=d.length();if(len<.00001)return;const a=A.clone().lerp(B,.5);geometry(q,square?cube:cyl,k,m,a.x,a.y,a.z,r,len,r,new T.Quaternion().setFromUnitVectors(up,d.normalize()))}
 function surface(q,points,k,m=paper){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(a=>a.toArray()),3));g.computeVertexNormals();geometry(q,g,k,m)}
 function quad(q,a,b,c,d,k,m=paper){surface(q,[a,b,c,a,c,d],k,m)}
 function prism(q,pts,z,depth,k,m=paper,bevel=.003){const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();geometry(q,new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel}),k,m,0,0,z-depth/2)}
 function wire(q,points,r,k,m=foil,n=18){geometry(q,new T.TubeGeometry(new T.CatmullRomCurve3(points),n,r,5),k,m)}
 function mound(q,x,y,z,a,b,c,k=snow){oval(q,x,y,z,a,b,c,k,paper,pearl)}
 function star(q,x,y,z,r){
  const front=v(x,y,z+r*.33),back=v(x,y,z-r*.24),pts=[];
  for(let i=0;i<16;i++){const a=i*P/8,l=i%2?.31:i%4?.69:i===0?1.15:1;pts.push(v(x+S(a)*r*l,y+C(a)*r*l,z))}
  for(let i=0;i<16;i++){const a=pts[i],b=pts[(i+1)%16];surface(q,[front,b,a,back,a,b],i%2?0xffdf8c:0xc77c23,shine);rod(q,a,b,r*.018,gold,foil);if(!(i%2))rod(q,front,a,r*.018,silver,foil)}
  bead(q,x,y,z+r*.33,r*.14,cream,shine,ball)
 }
 // Folded ribbon strips use a changing tangent frame. Two narrow woven edges
 // and the curved centre ridge give each loop its own moving highlight.
 function ribbon(q,pts,width,kind,color=gold){
  const path=new T.CatmullRomCurve3(pts),sections=[],n=32;
  for(let i=0;i<=n;i++){
   const t=i/n,p=path.getPoint(t),d=path.getTangent(t),axis=kind==='loop'?v(0,0,1):v(1,0,0);
   axis.addScaledVector(d,-axis.dot(d)).normalize().applyAxisAngle(d,(kind==='loop'?.5:.22)*S(t*D+.3));
   const normal=d.clone().cross(axis).normalize(),w=width*(kind==='loop'?.63+.37*S(P*t):1);
   const row=[-1,-.88,0,.88,1].map(j=>p.clone().addScaledVector(axis,j*w*.5).addScaledVector(normal,w*.08*(1-j*j)));
   if(i===n&&kind!=='loop')row[2].addScaledVector(d,-.32*w);
   if(i){const prev=sections[i-1];for(let j=0;j<4;j++)quad(q,prev[j],row[j],row[j+1],prev[j+1],j===0||j===3?0xffe6a9:color,foil)}
   sections.push(row)
  }
 }
 function bow(q){
  for(const d of [-1,1]){
   ribbon(q,[v(0,.07,0),v(d*.23,.29,-.04),v(d*.49,.31,.02),v(d*.57,.15,.08),v(d*.32,.09,.07),v(0,.07,.01)],.23,'loop');
   ribbon(q,[v(.03*d,.08,.04),v(.14*d,.05,.25),v(.28*d,.025,.56),v(.32*d,-.04,.695),v(.33*d,-.35,.75),v(.48*d,-(d<0?.69:.55),.82)],.19,'tail')
  }
  oval(q,0,.115,.036,.133,.109,.148,0xffce76,foil,ball);
  for(let j=-1;j<=1;j++)geometry(q,ring,brass,foil,j*.042,.12,.04,.106,.14,.09,[0,P/2,0])
 }
 function gift(){
  const p=bed(-1.15,2,.73,'gift'),q=group(p,0,0,0,0,-.19);
  mound(q,0,.017,0,.96,.081,.94);
  box(q,0,.12,0,1.25,.13,1.13,ruby,velvet);
  for(const d of [-1,1]){
   box(q,0,.493,d*.544,1.25,.74,.045,red,velvet);box(q,d*.603,.493,0,.044,.74,1.05,red,velvet);
   box(q,0,.867,d*.544,1.25,.016,.045,gold,foil);box(q,d*.603,.867,0,.045,.016,1.06,gold,foil);
   box(q,0,.494,d*.57,.178,.747,.007,gold,foil);box(q,d*.627,.494,0,.007,.747,.178,gold,foil)
  }
  box(q,0,.33,0,1.12,.05,1,cream,secret);
  const lid=root(group(q)),letter=root(group(q));box(lid,0,0,0,1.335,.204,1.205,red,velvet);
  box(lid,0,-.098,0,1.339,.011,1.211,gold,foil);box(lid,0,.003,0,.181,.209,1.212,gold,foil);box(lid,0,.004,0,1.341,.21,.183,gold,foil);
  bow(group(lid,0,.106,0));
  box(letter,0,0,0,1.044,.71,.046,cream);
  for(const d of [-1,1]){rod(letter,v(d*.516,.34,.035),v(0,-.04,.035),.008,brass,foil);rod(letter,v(d*.512,-.34,.034),v(d*.105,.008,.034),.004,gold,foil)}
  prism(letter,[[-.518,.35],[.518,.35],[0,-.041]],.037,.008,ice);oval(letter,0,-.023,.061,.115,.105,.025,red,glass,ball);star(letter,0,-.023,.091,.064);
  light(q,0,.886,.54,1.5,0xffba4a,'open',0,.95);light(q,0,.9,0,2.1,0xffba4a,'open',0,.88);
  light(p,0,.105,.63,2,0xffb934,'open',0,.7,true);
  callbacks.push(s=>{const a=ease(s.open/.73),b=ease((s.open-.28)/.72);lid.position.set(-.86*a,.945+.52*S(a*P)+.18*a,-.86*a);lid.rotation.set(-.72*a,.25*a,.33*a);letter.position.set(.03*b,.454+1.02*b,.15*b);letter.rotation.set(-.16*b,.14*b,-.1*b);secret.emissiveIntensity=a*2.35})
 }
 // Hinged paper boughs. The centre crease and the two toothed wings are
 // separate surfaces. The white cap stops short of the green and foil edges.
 function bough(q,a,h,length,width,drop,k,cap,trim){
  const dir=v(C(a),0,S(a)),side=v(-S(a),0,C(a));
  function pt(t,u,dy=0){return dir.clone().multiplyScalar(t*length).addScaledVector(side,u*width).add(v(0,h-drop*(1.22*t-.22*t*t)-Math.abs(u)*width*.29+dy,0))}
  for(const d of [-1,1]){
   const edge=[[.015,.02],[.32,.83],[.52,1],[.485,.71],[.696,.86],[.65,.53],[.838,.55],[.79,.28],[1,0]];
   const panels=[],tops=[];
   for(let j=0;j<edge.length-1;j++){
    const [t,u]=edge[j],[tt,uu]=edge[j+1],A=pt(t,0),B=pt(t,d*u),E=pt(tt,d*uu),F=pt(tt,0);
    panels.push(A,B,E,A,E,F);
    if(cap){const snowPt=(t,u)=>pt(t*.89,d*u*.81,.024+.018*S(P*t));const a=snowPt(t,0),b=snowPt(t,u),c=snowPt(tt,uu),e=snowPt(tt,0);tops.push(a,b,c,a,c,e)}
    if(trim){const i=B.clone().addScaledVector(side,-d*width*.023),l=E.clone().addScaledVector(side,-d*width*.023);i.y+=.003;l.y+=.003;quad(q,B.clone().add(v(0,.003,0)),E.clone().add(v(0,.003,0)),l,i,gold,foil)}
   }
   surface(q,panels,d===1?k:choose(spruce));if(cap)surface(q,tops,d===1?ice:snow)
  }
 }
 function fir(q,x,z,h){
  const p=group(q,x,0,z);p.scale.set(h/3*(h>3?.61:1),h/3,h/3*(h>3?.61:1));box(p,0,.37,0,.13,.74,.13,wood);
  for(let j=0;j<5;j++)for(let i=0;i<7;i++)bough(p,i*D/7+j*.56,1.09+j*.46,(.86-j*.14)*(.91+R()*.16),.32-j*.049,.75-j*.086,choose(spruce),true,false);
  mound(p,0,.021,0,.49,.18,.47)
 }
 function tree(){
  const p=bed(-1.3,.1,.36,'tree');box(p,0,2.35,0,.195,4.69,.195,bark);
  mound(p,0,.04,0,1.25,.23,1.22);
  for(let j=0;j<9;j++){
   const n=15-Math.floor(j*.7),y=1.23+j*.434,l=1.62-j*.166;
   for(let i=0;i<n;i++){
    const a=i*D/n+j*.66,h=y+.07*R(),r=l*(.89+.14*R()),drop=.82-j*.063;
    bough(p,a,h,r,l*P/n*1.36,drop,choose(spruce),R()<.42||j===8,true);
    if((i+j)%2===0){
     const rr=r*.88,x=C(a)*rr,z=S(a)*rr,y=h-drop*.92,size=(.076+R()*.052)*(1-j*.039);
     rod(p,v(x,y+.033,z),v(x,y-.074,z),.006,gold,foil);box(p,x,y-.061,z,.048,.045,.048,gold,foil);
     bead(p,x,y-.071-size,z,size,choose([red,red,ruby,gold,0xdfaf58]),glass,ball);
     bead(p,x-size*.28,y-.071-size*.51,z+size*.81,size*.125,ice,shine)
    }
   }
  }
  // Garland follows the actual conical silhouette, with a slight catenary sag.
  const path=[];for(let i=0;i<=162;i++){
   const t=i/162,a=D*4.65*t+.28,r=1.63-1.52*t,x=C(a)*r,z=S(a)*r,y=.53+4.07*t+.072*C(3*a);
   path.push(v(x,y,z));const j=Math.min(6,Math.floor(t*7));bead(p,x,y,z,.031,0xffdc7e,lamps[j],pearl);
   if(i%3===0)light(p,x,y,z+.015,.51,0xffad30,'tree',t*.92,.86)
  }
  wire(p,path,.011,gold,foil,296);
  const tip=root(group(p,0,4.98,0));star(tip,0,0,0,.438);
  callbacks.push(s=>{const t=s.still?0:s.musicTime;p.rotation.y=.24*t;tip.rotation.y=-p.rotation.y+.45*S(.82*t);tip.rotation.z=.32*t});
  // The leading light runs along the physical garland and settles on the star.
  const ribbon=Array.from({length:52},(_,i)=>glow(p,0,0,0,i===0?.68:.19,0xffc853));
  const core=glow(p,0,0,0,.26,0xfff9cf),crown=glow(p,0,4.98,.22,2.9,0xffb544);
  callbacks.push(s=>{
   const u=s.lit/1.08;
   ribbon.forEach((o,i)=>{
    let q=u-i*.0055;o.visible=q>=0&&q<=1.08&&!s.still;if(!o.visible)return;
    let t=Math.min(1,q),a=D*4.65*t+.28,r=1.67-1.55*t;
    o.position.set(C(a)*r,.53+4.07*t+.072*C(3*a)+Math.max(0,q-1)*4.5,S(a)*r+.04);
    o.material.opacity=(1-i/52)**1.6;
   });
   core.visible=ribbon[0].visible;core.position.copy(ribbon[0].position);
   crown.material.opacity=.47+.06*S(s.musicTime*2)+.36*ease((s.lit-.94)/.23)+.25*s.flash;
  });
  light(p,0,4.98,.16,1.74,0xffbb43,'tree',.93,.84);light(p,0,4.98,.19,.57,0xffe296,'tree',.93,.92);
  light(p,0,.064,1.11,3.55,0xffae36,'tree',.12,.65,true);
  callbacks.push(s=>{for(let j=0;j<7;j++)lamps[j].emissiveIntensity=2.7+2.1*ease((s.lit-j*.13)/.22);shine.emissiveIntensity=1.16+1.12*ease((s.lit-.9)/.22)+s.flash*.63})
 }
 function wreath(q,x,y,z,r){
  const p=group(q,x,y,z);geometry(p,ring,holly,paper,0,0,0,r,r,r);
  for(let i=0;i<22;i++){
   const a=i*D/22,xx=S(a)*r,yy=C(a)*r;
   oval(p,xx,yy,.015,r*.34,r*.19,.036,choose(spruce),paper,rock,[0,0,-a+.36]);
   if(i%3===0)bead(p,xx,yy,.052,.019,i%2?red:gold,glass);
   if(i%4===0)mound(p,xx,yy+.023,.023,.035,.015,.023)
  }
  for(const d of [-1,1]){oval(p,d*.053,-r,.071,.068,.04,.023,red,velvet,pearl,[0,0,d*.39]);box(p,d*.038,-r-.081,.066,.045,.169,.014,ruby,velvet,[0,0,d*.28])}
  bead(p,0,-r,.089,.032,red,velvet,pearl)
 }
 function window(q,x,y,z,w,h,shutters=true){
  const p=group(q,x,y,z),r=w/2;
  box(p,0,0,.006,w+.069,h+.062,.035,bark);
  box(p,0,0,.028,w,h,.017,0xffdc80,windowM);
  for(const j of [-1,0,1])box(p,j*w*.25,0,.042,j===0?.023:.01,h,.016,wood);
  for(const j of [-1,1])box(p,0,j*h*.168,.043,w,.014,.016,wood);
  box(p,0,-h*.5-.036,.062,w+.12,.063,.13,bark);
  if(shutters){
   for(const d of [-1,1]){
    const xx=d*(r+.115);box(p,xx,0,.053,.143,h+.06,.039,red);
    for(let i=0;i<4;i++)box(p,xx,-h*.42+i*h*.28,.079,.14,.024,.014,ruby);
    for(const j of [-1,1])bead(p,xx+d*.038,j*h*.32,.088,.012,gold,foil)
   }
   for(let j=0;j<11;j++){const xx=(j/10-.5)*(w+.15),yy=-h*.5+.012+.03*R();
    oval(p,xx,yy,.114,.076,.047,.037,choose(spruce),paper,rock);
    if(j%2===0)bead(p,xx,yy,.148,.024,j%4===0?red:gold,glass);
    if(j%3!==1)mound(p,xx,yy+.04,.11,.063,.026,.043)
   }
  }
  light(p,0,0,.089,w*2.27,0xff9f36,'room',0,.32)
 }
 // Evergreen swags follow the actual eaves, bridge arch and snowy fence.
 function swag(q,point,n){
  const pts=Array.from({length:n+1},(_,i)=>point(i/n));
  wire(q,pts,.029,pine,paper,n);
  pts.forEach(({x,y,z},i)=>{
   oval(q,x,y,z,.063,.043,.045,spruce[i%5],paper,rock,[0,0,i%2?.47:-.47]);
   bead(q,x,y-.027,z+.058,i%3?.027:.039,i%3?cream:red,i%3?windowM:glass);
   if(i%3===1)light(q,x,y-.026,z+.117,.51,0xffb446,'tree',.6,1.28);
   if(i===0||i===n||i===n/2){
    for(const d of [-1,1]){
     oval(q,x+d*.059,y,z+.075,.077,.048,.027,red,velvet,pearl,[0,0,d*.36]);
     box(q,x+d*.041,y-.081,z+.072,.048,.146,.016,ruby,velvet,[0,0,d*.33])
    }
    bead(q,x,y,z+.11,.031,gold,foil)
   }
  })
 }
 function chapel(){
  const q=bed(.38,-2.5,.15);
  box(q,0,1.07,0,1.04,2.14,.9,0xffdfad);
  for(const d of [-1,1]){
   box(q,.49*d,1.1,.46,.083,2.2,.08,wood);
   window(q,d*.204,1.51,.46,.21,.63,false);
   box(q,d*.36,2.46,0,.095,1.03,1.15,snow,paper,[0,0,d*.81])
  }
  prism(q,[[-.66,2.12],[.66,2.12],[0,2.81]],0,1.05,wood);
  oval(q,0,2.37,.539,.134,.134,.018,cream,windowM,ball);
  geometry(q,ring,gold,foil,0,2.37,.56,.14,.14,.11);
  for(const a of [0,P/2])box(q,0,2.37,.566,.25,.016,.022,bark,paper,[0,0,a]);
  light(q,0,2.37,.61,.91,0xffac34,'tree',.68,.94);
  box(q,0,3.16,0,.58,1.08,.6,cream);
  for(const d of [-1,1])box(q,d*.27,3.22,.31,.052,.97,.056,bark);
  for(const y of [2.91,3.58,3.69])box(q,0,y,0,.74,.073,.73,gold,foil);
  const dial=group(q,0,3.28,.321);
  oval(dial,0,0,0,.228,.228,.021,cream,windowM,ball);
  geometry(dial,ring,brass,foil,0,0,.021,.218,.218,.18);
  for(let i=0;i<12;i++)bead(dial,.17*S(i*D/12),.17*C(i*D/12),.029,.013,bark);
  for(const x of [-.085,.105])rod(dial,v(0,0,.035),v(x,x<0?.058:.122,.035),.015,bark);
  light(q,0,3.28,.38,1.26,0xffab32,'tree',.8,.56);
  const roof=new T.ConeGeometry(.61,1.19,8);
  geometry(q,roof,0x15493f,foil,0,4.29,0);
  geometry(q,roof,snow,paper,0,4.45,0,.93,.9,.93);
  star(q,0,5.06,0,.167);light(q,0,5.06,.04,.76,0xffbe4d,'tree',.9,.9);
  swag(q,u=>v(u-.5,2.09-.14*S(P*u),.57),16)
 }
 function snowman(){
  const q=bed(-3.72,1.81,.46);q.rotation.y=.25;
  for(const [y,r] of [[.24,.32],[.6,.254],[.93,.218]])oval(q,0,y,0,r,r,r,ice,paper,ball);
  for(const d of [-1,1]){
   bead(q,d*.081,.977,.201,.026,bark);
   rod(q,v(d*.16,.58,0),v(d*.435,.806,0),.027,bark);
   rod(q,v(d*.34,.725,0),v(d*.339,.82,0),.016,bark);
  }
  for(let i=-2;i<=2;i++)bead(q,i*.038,.841+.009*i*i,.196,.012,bark);
  rod(q,v(0,.918,.19),v(.046,.9,.36),.041,0xff6b11);
  for(let i=0;i<3;i++)bead(q,0,.32+i*.147,i===0?.312:.24,.032,bark);
  oval(q,0,.767,0,.255,.069,.246,red,velvet);
  box(q,.12,.614,.221,.101,.318,.039,red,velvet,[0,0,.16]);
  for(let i=0;i<2;i++)box(q,.14,.486+i*.051,.246,.105,.018,.013,cream);
  const hat=group(q,0,1.084,0,0,0,-.14);
  for(const [y,r,h,k] of [[0,.279,.038,0x142236],[.119,.16,.23,0x142236],[.055,.164,.055,red],[.24,.166,.03,snow]])
   geometry(hat,cyl,k,paper,0,y,0,r,h,r);
  bead(hat,-.09,.073,.15,.039,red,glass)
 }
 function market(){
  const q=bed(3.51,1.66,.36);q.rotation.y=-.29;
  box(q,0,.34,0,1.19,.68,.57,ruby);
  for(let i=-4;i<=4;i++)box(q,i*.128,.33,.29,.115,.59,.028,i%2?red:ruby);
  for(const d of [-1,1])box(q,d*.56,.95,0,.076,1.09,.077,wood);
  box(q,0,.694,0,1.33,.074,.71,wood);box(q,0,.661,.357,1.34,.025,.018,gold,foil);
  for(let i=-5;i<=5;i++){
   const x=i*.126,k=i%2?red:cream;
   box(q,x,1.45,0,.126,.059,.98,k,paper,[.27,0,0]);
   box(q,x,1.259,.46,.126,.136,.043,k);
   oval(q,x,1.198,.46,.064,.052,.024,k);
   mound(q,x,1.414,.387,.102,.042,.072,snow);
   if(i%2)bead(q,x,1.176,.467,.022,cream,windowM)
  }
  // A snow cap slopes with the striped awning.
  box(q,0,1.504,0,1.42,.078,.96,snow,paper,[.27,0,0]);
  for(let i=-2;i<=2;i++){
   const x=i*.212;
   geometry(q,cyl,i%2?holly:red,glass,x,.815,.16,.075,.16,.075);
   geometry(q,ring,gold,foil,x+.079,.82,.162,.045,.046,.064);
   bead(q,x,.9,.16,.059,cream);
  }
  wreath(q,0,.36,.316,.18);
  box(q,0,.953,-.22,1.06,.46,.041,wood);
  for(let i=-2;i<=2;i++){
   box(q,i*.201,.953,-.19,.167,.39,.018,cream,windowM);
   box(q,i*.201,.976,-.17,.18,.023,.018,wood);
   light(q,i*.201,1.16,.495,.46,0xffb448,'tree',.78,1.19)
  }
  light(q,0,1.04,.19,1.37,0xff982a,'tree',.75,.79);
  light(q,0,.039,.53,1.69,0xff9633,'room',.5,.74,true)
 }
 function chalet(x,z,size,angle,delay){
  const p=bed(x,z,delay),q=group(p,0,0,0,0,angle);q.scale.setScalar(size);
  prism(q,[[-.88,0],[.88,0],[.88,1.92],[0,3.11],[-.88,1.92]],0,1.31,cream);
  for(const j of [0,1,2])for(let i=0;i<9;i++)box(q,(i-4)*.193,.058+j*.119,.665,.185,.112,.051,choose(stone));
  for(const y of [.37,1.05,1.94])box(q,0,y,0,1.81,.078,1.39,wood);
  for(const d of [-1,1]){
   for(const z of [-.65,.65])box(q,d*.849,.98,z,.085,1.96,.092,bark);
   window(q,d*.43,1.49,.669,.38,.57);
   const side=group(q,d*.886,0,0,0,d*P/2);window(side,0,1.47,0,.45,.52);window(side,0,.62,0,.33,.46,false);
   rod(q,v(d*.84,1.94,.688),v(d*.45,2.44,.688),.079,bark,paper,true);
   for(let j=1;j<=3;j++)box(q,d*j*.188,2.48-j*.124,.684,.054,1.06-j*.248,.054,wood);
   window(q,d*.58,.65,.67,.235,.32,false);
   const roof=group(q,d*.531,2.435,0,0,0,-d*.918);
   box(roof,0,0,0,1.81,.129,1.73,bark);box(roof,0,.104,0,1.85,.17,1.76,snow);
   swag(roof,u=>v((u-.5)*1.76,-.083-.052*S(P*u),.906),20);
   box(roof,0,.005,.873,1.81,.017,.018,gold,foil);
   for(let j=0;j<12;j++){const xx=-.851+j*.154;
    mound(roof,xx,.149,.846,.135,.068+R()*.034,.077);
    mound(roof,d*.872,.147,.78-j*.143,.087,.068,.129);
    if(j%3===0)rod(q,v(d*(.07+j*.083),3.06-j*.112,.856),v(d*(.07+j*.083),2.96-j*.112,.856),.014,ice)
   }
  }
  box(q,0,1.572,.686,.057,.94,.054,bark);box(q,0,2.462,.692,.065,1.079,.056,bark);
  window(q,0,2.579,.731,.145,.198,false);wreath(q,0,2.015,.772,.188);
  box(q,0,.464,.709,.45,.925,.069,wood);box(q,0,.443,.75,.36,.871,.034,holly);
  window(q,0,.65,.774,.19,.245,false);bead(q,.121,.371,.79,.024,gold,foil,pearl);
  box(q,0,.074,.814,.53,.15,.273,choose(stone));box(q,0,.153,.819,.53,.022,.28,snow);
  for(let j=0;j<5;j++)for(const d of [-1,1])box(q,-.54+d*.079,2.57+j*.119,-.22,.15,.113,.273,choose(stone));
  const smoke=Array.from({length:9},()=>glow(q,0,0,0,1,0xd8def4));
  callbacks.push(s=>smoke.forEach((o,i)=>{let u=(s.musicTime*.38+i/9+size)%1;o.position.set(-.54+.44*u*u+.08*S(8*u+size*3),3.25+1.63*u,-.22);o.scale.setScalar(.42+u*1.33);o.material.opacity=s.still?0:.19*(1-u)}));
  box(q,-.54,3.14,-.22,.38,.11,.34,bark);mound(q,-.54,3.225,-.22,.24,.084,.211);
  light(q,0,.028,.98,1.75,0xffad4e,'room',0,.49,true);
  mound(q,-.77,.02,.704,.43,.19,.25);mound(q,.77,.02,.704,.43,.19,.25)
 }
 function lantern(q,x,y,z,h=1){
  const a=group(q,x,y,z);a.scale.setScalar(h);
  box(a,0,.08,0,.14,.16,.14,bark);rod(a,v(0,.12,0),v(0,.97,0),.032,bark);
  for(const yy of [.17,.84,.955])box(a,0,yy,0,.095,.033,.095,gold,foil);
  box(a,0,1.08,0,.15,.235,.15,0xffd37a,windowM);
  for(const d of [-1,1])for(const e of [-1,1])box(a,d*.078,1.08,e*.078,.017,.262,.017,bark);
  box(a,0,.956,0,.21,.031,.21,bark);box(a,0,1.211,0,.26,.035,.26,bark);
  for(let j=0;j<4;j++){const g=group(a,0,0,0,0,j*P/2);surface(g,[v(-.132,1.23,.132),v(.132,1.23,.132),v(0,1.366,0)],gold,foil)}
  bead(a,0,1.368,0,.038,gold,foil,pearl);light(a,0,1.08,.108,.8,0xffae3c,'room',0,.71);light(a,0,.035,0,1.35,0xffbd64,'room',0,.64,true)
 }
 function bridge(){
  const x=river(.4),p=bed(x,.4,.28),q=group(p,0,0,0,0,-.08);
  const top=x=>.765-.444*(x/1.23)**2;
  swag(q,u=>{const x=2.36*(u-.5);return v(x,top(x)+.293-.12*Math.abs(S(2*P*u)),.512)},32);
  for(const d of [-1,1]){
   const x=d*1.19;
   box(q,x,.91,.43,.055,.31,.055,bark);
   box(q,x,1.11,.43,.146,.222,.146,cream,windowM);
   box(q,x,.995,.43,.18,.035,.18,brass,foil);
   geometry(q,new T.ConeGeometry(.166,.16,4),holly,paper,x,1.295,.43,1,1,1,[0,P/4,0]);
   bead(q,x,1.38,.43,.032,gold,foil);
   light(q,x,1.11,.55,.94,0xffac36,'tree',.88,1.2)
  }
  // Each stone is an annular wedge, leaving an actual open arch over the water.
  for(let i=0;i<17;i++){
   const a=i*P/17+.005,b=(i+1)*P/17-.005;
   const arc=(t,r,h)=>[r*C(t),-.035+h*S(t)];
   prism(q,[arc(a,.73,.56),arc(b,.73,.56),arc(b,.93,.72),arc(a,.93,.72)],0,.93,choose(stone),paper,.004)
  }
  for(let i=0;i<24;i++){
   const a=-1.2+i*.1,b=a+.098,lo=x=>Math.abs(x)>.91?-.01:.661*Math.sqrt(1-(x/.92)**2);
   prism(q,[[a,lo(a)],[b,lo(b)],[b,top(b)],[a,top(a)]],0,.883,choose(stone));
   prism(q,[[a,top(a)],[b,top(b)],[b,top(b)+.053],[a,top(a)+.053]],0,.94,snow);
   for(const d of [-1,1]){
    const z=.43*d,yy=top(a);
    rod(q,v(a,yy+.324,z),v(b+.004,top(b)+.324,z),.066,wood,paper,true);
    mound(q,a,yy+.372,z,.094,.041,.061);
    if(!(i%2))rod(q,v(a,yy,z),v(a,yy+.32,z),.031,wood)
   }
  }
  for(const d of [-1,1]){
   for(const e of [-1,1]){
    for(let i=0;i<4;i++)box(q,1.19*d,.09+i*.178,e*.428,.22,.173,.22,choose(stone));
    box(q,1.19*d,.715,e*.428,.263,.058,.263,wood);mound(q,1.19*d,.76,e*.428,.164,.061,.153)
   }
   for(let i=0;i<3;i++){const x=d*(1.26+i*.117);box(q,x,.15-i*.05,0,.144,.31-.1*i,.79,choose(stone));box(q,x,.313-i*.1,0,.145,.013,.8,snow)}
  }
  lantern(q,1.19,.735,.428,.61);light(q,0,.055,.57,1.51,0xffbb68,'room',0,.23,true)
 }
 function berries(q,x,z,s){
  const p=group(q,x,0,z);p.scale.setScalar(s);
  for(let i=0;i<5;i++){
   const a=R()*D,end=v(C(a)*(.2+R()*.27),.42+R()*.33,S(a)*.35),mid=end.clone().multiplyScalar(.57);mid.x*=.64;
   rod(p,v(),mid,.016,bark);rod(p,mid,end,.01,bark);
   for(let j=0;j<3;j++){const t=end.clone().add(v((j-1)*.103,R()*.107,R()*.076));rod(p,mid.clone().lerp(end,.65),t,.007,wood);bead(p,t.x,t.y,t.z,.051,red,glass,pearl);if(j===0)mound(p,t.x,t.y+.042,t.z,.041,.021,.035)}
  }
  mound(p,0,.029,0,.31,.184,.24)
 }
 function garden(){
  const q=bed(0,0,.085);
  for(const d of [-1,1])for(let i=0;i<33;i++){
   const z=-3.26+i*.201,x=river(z)+d*(.615+.045*R());
   oval(q,x,.012,z,.133,.07+.094*R(),.183,choose(stone),paper,rock);
   mound(q,x+d*.048,.128,z,.153,.048+.053*R(),.185)
  }
  // Rounded cobbles lead the eye towards the lifted envelope.
  for(let j=0;j<15;j++)for(let i=0;i<3;i++){
   const z=3.23-j*.206,x=-.46+.38*S(z*1.8)+i*.192+.048*R();
   if(z<2.65&&x<-.45)continue;
   oval(q,x,.014,z,.09,.024,.089,choose(stone),paper,pearl,[0,R()*P,0])
  }
  berries(q,.57,2.93,.79);berries(q,2.51,3.03,1.03);berries(q,-4.39,2.17,1.08);berries(q,3.04,2.33,.56);
  for(const [x,z,s] of [[-4.35,2.87,.56],[3.75,3,.65],[4.28,2.5,.56],[.59,2.83,.35],[-3.34,3.08,.47]])mound(q,x,.034,z,s,.22,s*.7);
  const f=bed(-3.39,2.68,.48);f.rotation.y=-.23;
  for(let i=0;i<6;i++){let x=-1+i*.42;box(f,x,.32,0,.107,.64,.111,wood);mound(f,x,.668,0,.081,.05,.081)}
  for(const y of [.24,.49]){box(f,0,y,.018,2.17,.078,.073,wood);for(let j=0;j<14;j++)mound(f,-1+j*.155,y+.047,.018,.106,.026,.046)}
  swag(f,u=>v(-1+2.1*u,.44-.13*Math.abs(S(2*P*u)),.085),24);
  lantern(f,.57,0,-.47,1.24);
  const side=bed(4.27,1.72,.22);fir(side,0,0,2.47);fir(side,.18,1.04,1.21);
  const back=bed(0,0,.08);
  for(const [x,z,h] of [[-4.17,-2.53,4.7],[-3.19,-2.27,3.45],[-2.28,-2.67,4.06],[-.84,-2.76,2.57],[2.46,-2.73,3.66],[4.19,-2.56,4.22],[.74,-1.25,1.39]])fir(back,x,z,h)
 }
 chalet(-3.798,-.17,.896,.146,.24);
 chalet(3.81,-1.328,.893,-.15,.2);
 chapel();snowman();market();
 garden();bridge();tree();gift();
 for(const [q,map] of groups)for(const [m,b] of map){
  const g=new T.BufferGeometry();
  for(const [name,arr,size] of [['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['color',b.c,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
  g.setIndex(b.i);g.computeBoundingSphere();const o=new T.Mesh(g,m);o.castShadow=m!==shine&&m!==windowM&&!lamps.includes(m);o.receiveShadow=true;q.add(o)
 }
 groups.clear();cache.clear();


 return {update(s){
  for(const cb of callbacks)cb(s);
  const warmth=ease((s.lit-1.13)/1.6);windowM.emissiveIntensity=.23+warmth*1.36;
  for(const [o,mode,d,p,a] of glows){
   const f=mode==='tree'?.58+.42*ease((s.lit-d)/.2):mode==='open'?ease(s.open/.34):.24+warmth*.60;
   o.material.opacity=sat(p*f*(.95+.05*S(s.time*2.18+a))+(mode==='tree'?s.flash*.17:0))
  }
 }}
}


