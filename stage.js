import * as T from './vendor/three.module.js';
import {mechanism} from './musicbox.js';
import {buildPaper} from './paper.js';
import {alpine} from './alpine.js';
import {clockcity} from './clockcity.js';
import {theatre,orbitLayout} from './sky.js';
const PI=Math.PI,clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>(t=clamp(t),t*t*(3-2*t)),step=(t,a,b)=>ease((t-a)/(b-a));
const image=k=>window.IMAGES[k];
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function texture(c){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function mesh(parent,geo,mat,x=0,y=0,z=0){let o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o}
function group(parent,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
function paperMap(rand,isMobile=false){
 const W=isMobile?256:512,H=isMobile?358:716,sx=W/512,sy=H/716,n=isMobile?1400:3800;
 let a=canvas(W,H),c=a.getContext('2d'),p=c.createImageData(W,H);
 for(let i=0;i<p.data.length;i+=4){let v=rand()*20-10;p.data.set([241+v,238+v,227+v,255],i)}c.putImageData(p,0,0);
 c.globalAlpha=.14;for(let i=0;i<n;i++){let x=rand()*W,y=rand()*H;c.strokeStyle=i%2?'#9b8565':'white';c.lineWidth=rand()*.9;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rand()*5-2)*sx,y+(rand()*6-3)*sy);c.stroke()}c.globalAlpha=1;
 let g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#986231');g.addColorStop(.35,'#ffd879');g.addColorStop(.8,'#a16b25');g.addColorStop(1,'#eab65c');c.strokeStyle=g;
 for(let m of [8,13]){c.lineWidth=(m===8?2.5:1)*sx;c.strokeRect(m*sx,m*sy,W-2*m*sx,H-2*m*sy)}
 for(let x of [27,485])for(let y of [28,688]){c.save();c.translate(x*sx,y*sy);c.scale(sx,sy);c.fillStyle=g;c.beginPath();for(let i=0;i<16;i++){let r=i%2?3:i%4?7:12;c.lineTo(r*Math.cos(i*PI/8),r*Math.sin(i*PI/8))}c.fill();c.restore()}
 let t=texture(a);t.anisotropy=4;return t
}
function radial(){let a=canvas(128),c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);for(let [u,v] of [[0,1],[.08,.78],[.22,.37],[.5,.10],[1,0]])g.addColorStop(u,'rgba(255,255,255,'+v+')');c.fillStyle=g;c.fillRect(0,0,128,128);return texture(a)}
function starMap(){
 const cv=canvas(256),g=cv.getContext('2d');g.translate(128,128);
 const grad=g.createRadialGradient(0,0,0,0,0,126);
 for(const [d,k] of [[0,'#fff'],[.1,'#fffbe3'],[.36,'#ffdc92b0'],[1,'#ffcf6000']])grad.addColorStop(d,k);
 g.fillStyle=grad;g.beginPath();
 for(let i=0;i<16;i++){let a=i*PI/8,r=i%2?9:i%4?80:127;g.lineTo(r*Math.cos(a),r*Math.sin(a))}g.fill();
 return texture(cv)
}
function stillFlicker(s,d){return s.still?0:.105*Math.sin(s.musicTime*2.4+d*8)+.038*Math.sin(s.musicTime*5.1+d)}
function lightStudio(gl){
 const room=new T.Scene();room.background=new T.Color(.21,.24,.32);
 for(let [x,y,z,w,h,r,g,b] of [[-4,5,3,6,7,3,2.2,1.4],[4,2,-3,4,8,1.4,1.8,3],[1,1,5,1,5,2.4,1.8,.9]]){
  let o=mesh(room,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(r,g,b),side:T.DoubleSide}),x,y,z);o.lookAt(0,0,0)
 }
 const gen=new T.PMREMGenerator(gl),map=gen.fromScene(room,.04,.1,32,{size:64});gen.dispose();room.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});return map
}
function ribbon(parent,center,width,mat,y,side){
 const pos=[],uv=[],idx=[];for(let i=0;i<=100;i++){let z=-3.47+i*6.94/100,x=center(z),l=x-width/2,r=x+width/2;if(side<0){l=Math.min(l,0);r=Math.min(r,0)}else{l=Math.max(l,0);r=Math.max(r,0)}
 pos.push(l,y,z,r,y,z);uv.push(0,i/100,1,i/100);let j=i*2;if(i)idx.push(j-2,j,j-1,j-1,j,j+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(parent,g,mat)
}
function riverSurface(target){
 return new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(0)},ref:{value:target.texture},vp:{value:new T.Matrix4()},time:{value:0},flash:{value:0},ready:{value:0}},
 vertexShader:`uniform mat4 vp;varying vec4 q;varying vec3 pos;varying vec2 tex;void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;tex=uv;q=vp*p;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`uniform vec3 tint;uniform sampler2D ref;uniform float time,flash,ready;varying vec4 q;varying vec3 pos;varying vec2 tex;
 void main(){vec2 p=q.xy/q.w*.5+.5;float x=pos.x,z=pos.z,t=time;
 float wave=sin(z*92.+x*4.+sin(x*6.+t)+t*1.4)*.5+sin(z*181.-x*8.+sin(x*9.-t*1.5))*.27+sin(z*38.+x*2.-t)*.23;
 vec2 uv=clamp(p+vec2(wave*.006,wave*.024+.005*sin(257.*z+x*14.-t)),.002,.998);
 vec3 reflection=texture2D(ref,uv).rgb;
 vec3 color=vec3(.008,.035,.070)+reflection*vec3(.77,.80,.83)*ready;
 color+=vec3(1.,.62,.19)*pow(max(wave,0.),7.)*(.33+flash*.8);
 color+=tint*(.045+.87*pow(max(0.,wave),4.));
 float bank=smoothstep(0.,.06,min(tex.x,1.-tex.x));color=mix(vec3(.41,.29,.14),color,bank);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`})
}
function pose(cam,s,w,h,rect,ny,aim=new T.Vector3(),eye=new T.Vector3()){
  const V=T.Vector3,q=s.unfold,k=s.close,angle=s.yaw+(s.orbit||0)*(1-k),pitch=s.pitch+(s.tilt||0)*(1-k),skyRoom=ny?step(s.lit,-.01,1.45):step(s.lit,.45,2.65)*.7;
  const dial=orbitLayout(w,h),shift=s.dial*(1-k),wide=dial.wide;
  const aspect=w/h,portrait=aspect<.93,baseFov=37,rad=PI/180,tilt=(portrait?.32:.35)+pitch;
  const reveal=step(.72-aspect,0,.18)*step(s.lit,1.2,4.6)*.16;
  const span=Math.max((ny?11.25:10.55)+skyRoom*(portrait?2:1.48), ((portrait?(ny?11.55:12.03):12.2)+Math.abs(Math.sin(s.yaw))*3.4)/aspect)*(1+shift*(wide?Math.max(-.055,1.57/aspect-1):.12))/(mix(s.zoom,1,shift)*(1+reveal)),dist=span/(2*Math.tan(baseFov*rad/2));
  const startD=7*h/(Math.max(1,rect.height)*2*Math.tan(baseFov*rad/2))+.166;
  const center=new V(0,(ny?2.35:2.02)+(portrait?.28:0)+skyRoom*(portrait?.88:.85),0);
  const nearAim=ny?new V(.16,portrait?1.07:.78,1.05):new V(portrait?-.91:-.68,portrait?.88:.78,1.6);
  const nearEye=ny?new V(-.45+angle*2.7,1.58+pitch*2,portrait?6.55:6.18):new V((portrait?-1.45:-.57)+angle*2.7,1.55+pitch*2,portrait?6.55:5.36);
  const sweep=step(q,.26,.86),theta=mix(PI/2-.0001,tilt,sweep),radius=mix(startD,dist,sweep)*(1+.13*Math.sin(PI*sweep));
  aim.set(mix(2.5,0,step(q,.26,.61)),mix(0,center.y,sweep),0).lerp(nearAim,k);
  eye.copy(aim).add(new V(Math.sin(angle*sweep)*Math.cos(theta),Math.sin(theta),Math.cos(angle*sweep)*Math.cos(theta)).multiplyScalar(radius));eye.lerp(nearEye,k);
  cam.position.copy(eye);cam.aspect=aspect;cam.fov=mix(baseFov,portrait?57:53,k);cam.lookAt(aim);cam.clearViewOffset();
  const dx=(w/2-rect.left-rect.width/2)*(1-sweep),dy=(h/2-rect.top-rect.height/2)*(1-sweep)-k*h*(portrait?.045:.012)+(w>h&&h<770?h*.032*sweep*(1-k):0);
  cam.setViewOffset(w,h,dx-(wide?.183*w*shift:0),dy-(wide?0:.115*h*shift),w,h);cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
async function build(gl,ny,rand,sky,linked,isMobile=false){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.45,140),mirror=new T.PerspectiveCamera(),ray=new T.Raycaster(),folds=[],pages=[],hidden=[],roles=[],glows=radial(),paper=paperMap(rand,isMobile);
 const load=k=>new Promise((ok,no)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('无法读取 '+k));im.src=image(k)});
 const [cover,back]=await Promise.all([load(ny?'ny':'xmas'),load(ny?'skyline':'alps')]);
 const plushImgs=ny?await Promise.all(['jbunny','jbear','jamuse'].map(k=>image(k)?load(k).then(im=>[k,im]).catch(()=>null):Promise.resolve(null))):[];
 const env=lightStudio(gl);scene.environment=env.texture;scene.environmentIntensity=.32;
 const ambient=new T.HemisphereLight(0xfff2dd,0x8797be,1.12),sun=new T.DirectionalLight(0xffe5bd,1.75),rim=new T.DirectionalLight(0x9ebfff,1.45),pulse=new T.PointLight(0xffc978,0,20);
 sun.position.set(-5,10,6);rim.position.set(4,5,-6);pulse.position.set(0,6,1);sun.castShadow=true;sun.shadow.mapSize.set(isMobile?1024:1536,isMobile?1024:1536);Object.assign(sun.shadow.camera,{left:-8,right:8,bottom:-8,top:8,near:.1,far:34});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00034;sun.shadow.normalBias=.012;scene.add(ambient,sun,rim,pulse);
 const target=new T.WebGLRenderTarget(isMobile?224:448,isMobile?224:448,{depthBuffer:true}),water=riverSurface(target),skyTex=texture(sky);skyTex.generateMipmaps=false;skyTex.minFilter=T.LinearFilter;
 const river=z=>ny?-.45+.13*z:1.38+.67*Math.cos(z*PI/7),gold=new T.MeshStandardMaterial({color:0xd9a24e,metalness:.68,roughness:.32});
 for(let d of [-1,1]){
  let leaf=group(scene);pages.push(leaf);let base=group(leaf);hidden.push(base);
  mesh(base,new T.BoxGeometry(5,.084,7),new T.MeshStandardMaterial({color:ny?0x112340:0x80122b}),d*2.5,-.123);
  mesh(base,new T.BoxGeometry(4.994,.012,6.99),gold,d*2.5,-.081);
  mesh(base,new T.BoxGeometry(4.99,.07,6.985),new T.MeshStandardMaterial({color:0xffedcf}),d*2.5,-.039);
  let top=mesh(base,new T.PlaneGeometry(5,7),new T.MeshStandardMaterial({map:paper,bumpMap:paper,bumpScale:.026,roughness:.95}),d*2.5,0);top.rotation.x=-PI/2;top.receiveShadow=true;
  const seam=mesh(base,new T.PlaneGeometry(.025,7),gold,d*.013,.006);seam.rotation.x=-PI/2;
  if(d<0){let map=texture(cover);map.anisotropy=8;let face=mesh(base,new T.PlaneGeometry(5,7),new T.MeshBasicMaterial({map}),-2.5,-.172);face.rotation.set(-PI/2,PI,0)}
  base.add(ribbon(base,river,ny?1.55:1.10,water,.012,d));
 }
 function fold(x,z,delay,role=''){let d=x<0?-1:1,hinge=group(pages[d<0?0:1],x,0,z),content=group(hinge);folds.push({hinge,delay,role});if(role){content.userData.role=role;roles.push(content)}return content}
 function glow(p,x,y,z,size,color){let o=new T.Sprite(new T.SpriteMaterial({map:glows,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));o.position.set(x,y,z);o.scale.setScalar(size);p.add(o);return o}
 function pool(p,x,y,z,size,color){let o=mesh(p,new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:glows,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),x,y,z);o.rotation.x=-PI/2;return o}
 // Trim transparent image padding to register the die-cut scenery at the back fold.
 let trim=canvas(256,172),tc=trim.getContext('2d');tc.drawImage(back,0,0,256,172);let px=tc.getImageData(0,0,256,172).data,x0=255,x1=0,y0=171,y1=0;
 for(let y=0;y<172;y++)for(let x=0;x<256;x++)if(px[(y*256+x)*4+3]>120){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 let map=texture(back);map.anisotropy=4;
 for(let d of [-1,1]){let panel=fold(d*2.47,-3.36,.02),h=ny?3.85:5.22,g=new T.PlaneGeometry(4.945,h,20,1),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){uv.setXY(i,(x0+((d<0?0:.5)+uv.getX(i)*.5)*(x1-x0+1))/256,1-(y1+1-uv.getY(i)*(y1-y0+1))/172);let x=g.attributes.position.getX(i);g.attributes.position.setZ(i,.14*(1-Math.cos((x+2.47)*2.54)))}
  let o=mesh(panel,g,new T.MeshBasicMaterial({map,alphaTest:.44,side:T.DoubleSide,color:ny?0xc9c6da:0xd7dffe}),0,h/2,0);o.userData.scenery=true
 }
 const music=mechanism(ny,{scene,glow});
 if(!ny){const rays=starMap();music.root.traverse(o=>{if(o.isSprite&&o.userData.ray)o.material.map=rays})}
 const washes=[-1,1].map(d=>{let l=new T.PointLight(0xffc266,0,ny?14:5.3,2);
  l.position.set(ny?d*5:-1.3,ny?5:d<0?4.96:2.2,ny?2:d<0?.91:1.77);scene.add(l);return l});
 const model=(ny?clockcity:alpine)({fold,river,glow,pool,rand});
 if(ny){
  const spots={jbunny:[-1.92,2.08,1.16,.24,.88],jbear:[1.68,2.74,1.16,-.22,.86],jamuse:[-2.74,2.74,.68,.16,.91]};
  for(const item of plushImgs){
   if(!item)continue;
   const [k,im]=item,sp=spots[k];if(!sp)continue;
   const [px,pz,ph,ry,dl]=sp,pw=ph*(im.width/im.height);
   const pt=texture(im);pt.anisotropy=4;
   const pf=fold(px,pz,dl);
   const pm=new T.MeshStandardMaterial({map:pt,alphaTest:.42,side:T.DoubleSide,roughness:.88,metalness:0});
   const pmesh=mesh(pf,new T.PlaneGeometry(pw,ph),pm,0,ph/2+.015,0);
   pmesh.rotation.y=ry;pmesh.castShadow=false;pmesh.receiveShadow=false;
   const sdisc=mesh(pf,new T.PlaneGeometry(pw*.85,pw*.45),new T.MeshBasicMaterial({map:glows,color:0x080e20,transparent:true,opacity:.36,depthWrite:false}),0,.014,0);
   sdisc.rotation.x=-PI/2;
  }
 }
 if(linked&&!ny){
  const gift=fold(.38,1.39,.91,'next'),blue=new T.MeshStandardMaterial({color:0x112851,roughness:.38});
  mesh(gift,new T.BoxGeometry(.78,.63,.69),blue,0,.32,0);
  mesh(gift,new T.BoxGeometry(.82,.13,.72),blue,0,.65,0);
  mesh(gift,new T.BoxGeometry(.105,.725,.734),gold,0,.36,0);
  mesh(gift,new T.BoxGeometry(.829,.02,.108),gold,0,.72,0);
  for(let d of [-1,1]){let bow=mesh(gift,new T.TorusGeometry(.135,.021,8,30),gold,d*.124,.79,.01);bow.scale.set(1,.48,1);bow.rotation.z=d*.45}
  const tag=canvas(256,112),c=tag.getContext('2d');c.fillStyle='#fce1a0';c.fillRect(0,0,256,112);c.strokeStyle='#a17a35';c.strokeRect(5,5,246,102);c.fillStyle='#172946';c.font='bold 91px Georgia';c.textAlign='center';c.fillText('2027',128,87);
  const label=mesh(gift,new T.PlaneGeometry(.58,.255),new T.MeshBasicMaterial({map:texture(tag)}),.035,.35,.376);label.rotation.z=-.11;
 }
 const V=T.Vector3,aim=new V(),eye=new V(),mat=new T.Matrix4();let lastReflect=-10,lastShadow=-10,shadowSettled=false;
 // Cool ambient night, with warm, local pools of light that travel across the paper.
 ambient.color.setHex(0xb6ccff);ambient.groundColor.setHex(0x767ca6);
 sun.color.setHex(0xffdfb2);rim.color.setHex(0x88acff);rim.intensity=1.02;
 scene.environmentIntensity=.19;
 const lamps=(ny?[[1.35,2.2,-.18],[-1.45,1.22,.45],[0,.91,2.48]]:[[-3.35,1.22,.91],[3.31,1.26,-.24],[-1.15,1.65,2.05]]).map(([x,y,z])=>{
  const o=new T.PointLight(0xffa443,0,4.8,2);o.position.set(x,y,z);scene.add(o);return o
 });
 // A fine fibre pattern in model coordinates keeps the paper grain attached to
 // moving details and makes close-up walls, ribbons and roof panels less flat.
 const materials=new Set(),windowLights=[];
 if(!ny)for(const {hinge} of folds)hinge.traverse(o=>{
  if(o.material?.emissive?.getHex()!==0xff9827)return;
  o.material=o.material.clone();windowLights.push([o.material,hinge.position.x< -2?1.15:hinge.position.x>2?1.65:2.08])
 });
 scene.traverse(o=>{for(const m of [].concat(o.material||[]))if(m?.isMeshStandardMaterial&&!m.map&&!m.metalness)materials.add(m)});
 if(!isMobile)for(const m of materials)m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 fibrePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfibrePos=position;');
  shader.fragmentShader='varying vec3 fibrePos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 grainCell=floor(fibrePos*vec3(213.,287.,251.));
    float fleck=fract(sin(dot(grainCell,vec3(11.73,39.1,57.47)))*18751.19);
    diffuseColor.rgb*=.91+.16*fleck;`);
 };
 function draw(s,w,h,rect){
  let q=s.unfold,b=step(q,0,.78);
  pages[0].rotation.z=-PI*(1-b);pages[1].rotation.z=0;
  for(let {hinge,delay,role} of folds){let f=step(q,.42+delay*.24,.74+delay*.26);hinge.visible=f>.003;hinge.rotation.x=-(1-f)*1.47;hinge.scale.set(1,Math.max(.001,f),mix(.07,1,f))}
  model.update(s);music.update(s);pulse.intensity=s.flash*(ny?12:21);
  washes.forEach((l,i)=>{
   if(ny){let rgb=s.banks?.[i]||[0,0,0];l.color.setRGB(...rgb);l.intensity=46*step(q,.65,1)/Math.max(1,...rgb)}
   else{l.intensity=step(q,.65,1)*((i?4.6:3.2)+s.flash*12+.48*Math.sin(s.musicTime*2+i));l.color.setHex(i?0xffb444:0xffcf69)}
  });

  const beat=s.counting&&!s.still?Math.exp(-5*(Math.ceil(s.remaining)-s.remaining)):0;
  pulse.intensity+=beat*(s.remaining<=3?19:7);
  rim.intensity=1.3+.7*s.flash+beat*.35;
  for(const [m,d] of windowLights){let u=step(s.lit,d,d+.55);m.emissiveIntensity=.12+(.79+stillFlicker(s,d)*.54)*u;m.color.setScalar(.31+.59*u)}
  let light=ny?step(s.lit,0,1):step(s.lit,0,3);ambient.intensity=.61+light*.09;sun.intensity=.77+light*.24+s.flash*.42;ambient.intensity+=s.flash*.21;
  lamps.forEach((o,i)=>o.intensity=(ny?[4,2,1.1][i]:[1.4,1.1,1.7][i])+(ny?[5,4,2][i]:[4,3,2][i])*step(s.lit,ny?0:1.12+i*.35,ny?.95:1.9+i*.35)+(i===2?3*s.open:0));
  pose(cam,s,w,h,rect,ny,aim,eye);
  if(q>(isMobile?.92:.64)&&s.time-lastReflect>(isMobile?.22:.095)){
   lastReflect=s.time;
   mirror.copy(cam);mirror.position.y=-eye.y+.024;mirror.up.set(0,-1,0);mirror.lookAt(aim.x,-aim.y+.024,aim.z);mirror.updateMatrixWorld();
   mat.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);water.uniforms.vp.value.copy(mat);
   hidden.forEach(o=>o.visible=false);skyTex.needsUpdate=true;scene.background=skyTex;gl.shadowMap.autoUpdate=false;gl.setRenderTarget(target);gl.render(scene,mirror);gl.setRenderTarget(null);scene.background=null;hidden.forEach(o=>o.visible=true);gl.shadowMap.autoUpdate=true
  }
  gl.shadowMap.autoUpdate=false;
  if(q===1&&!shadowSettled){shadowSettled=true;gl.shadowMap.needsUpdate=true;lastShadow=s.time}else if((q<1&&s.time-lastShadow>(isMobile?.22:.06))||s.time-lastShadow>(isMobile?1.8:.75)||(s.open>0&&s.open<1)){if(q<1)shadowSettled=false;gl.shadowMap.needsUpdate=true;lastShadow=s.time}
  water.uniforms.tint.value.copy(washes[0].color).add(washes[1].color).multiplyScalar(ny?.59:.055);
  water.uniforms.time.value=s.time;water.uniforms.flash.value=s.flash;water.uniforms.ready.value=step(q,.64,.83);gl.render(scene,cam)
 }
 return {draw,pick(x,y){ray.setFromCamera({x:x*2-1,y:1-y*2},cam);for(let hit of ray.intersectObjects(roles,true)){let o=hit.object;if(o.isSprite)continue;while(o&&!o.userData.role)o=o.parent;if(o)return o.userData.role}return ''},dispose(){let seen=new Set();function free(o){if(o&&!seen.has(o)){seen.add(o);o.dispose?.()}}scene.traverse(o=>{free(o.geometry);if(o.isInstancedMesh)free(o);for(let m of [].concat(o.material||[])){for(let v of Object.values(m))if(v?.isTexture)free(v);free(m)}});free(env);free(target);free(skyTex);sun.shadow.dispose()}}
}


// Advance a hinge by rendered frames. GPU warm-up, tab suspension and fullscreen
// changes must never consume the entire opening. The midnight clock stays real-time.
export function advanceFold(value,dt,closing,still,slowFrames=0){
 if(still)return closing?0:1;
 return clamp(value+Math.min(slowFrames>=3?.18:.055,Math.max(0,dt))*(closing?-1/1.85:1/2.55));
}

export async function mount(el,{theme,name,rect,still=matchMedia('(prefers-reduced-motion: reduce)').matches,light=false,onLetter,onGift,onFold,onState,sound}){
 const ny=theme==='ny';
 let seed=ny?2027:1225;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sky=canvas(1),front=canvas(1);let surface=canvas(1);
 for(let n of [sky,surface,front]){n.className='layer';el.append(n)}
 const isMobile=matchMedia('(pointer: coarse)').matches||Math.min(innerWidth,innerHeight)<=540;
 const fx=theatre(sky,front,ny,name,rand,sound,isMobile);let gl,stage,dead=false,raf,w=0,h=0,drag=null;
 let reason=light?"已手动选择兼容纸雕。":"";
 surface.addEventListener("webglcontextcreationerror",e=>{reason=e.statusMessage||"浏览器无法创建 WebGL 2 绘图环境。"},{once:true});
 if(!light)try{gl=new T.WebGLRenderer({canvas:surface,antialias:true,alpha:true,powerPreference:'high-performance'});gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.setClearColor(0,0);stage=await build(gl,ny,rand,sky,!!onGift,isMobile)}
 catch(err){reason=reason||err.message;console.warn('3D unavailable',reason);gl?.dispose();gl=null}
 if(!stage){
  const replacement=canvas(1);replacement.className='layer';surface.replaceWith(replacement);surface=replacement;
  stage=await buildPaper(surface,ny,!!onGift,image,(cam,s,w,h,r)=>pose(cam,s,w,h,r,ny));
 }
 // Limit fill cost while both leaves, all hinges and their shadows are moving.
 // Restore the full drawing buffer before making the souvenir action available.
 let turning=!still;
 let lastRw=0,lastRh=0;
 const resize=()=>{
  const nw=Math.max(1,el.clientWidth),nh=Math.max(1,el.clientHeight);
  if(isMobile&&lastRw>0&&nw===lastRw&&Math.abs(nh-lastRh)<48)return;
  lastRw=nw;lastRh=nh;w=nw;h=nh;
  if(isMobile){
   const dSky=Math.min(turning?1.15:1.6,devicePixelRatio);
   const dFront=Math.min(turning?1.25:2.5,devicePixelRatio);
   const d3d=Math.min(turning?1.25:2,devicePixelRatio);
   sky.width=Math.round(w*dSky);sky.height=Math.round(h*dSky);
   front.width=Math.round(w*dFront);front.height=Math.round(h*dFront);
   if(gl){gl.setPixelRatio(d3d);gl.setSize(w,h,false)}else{surface.width=front.width;surface.height=front.height}
  }else{
   const limit=turning?1920:3840;
   const d=Math.min(2,devicePixelRatio,limit/Math.max(w,h),Math.sqrt(limit*limit*.5625/(w*h)));
   for(let cv of [sky,front]){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
   if(gl){gl.setPixelRatio(d);gl.setSize(w,h,false)}else{surface.width=sky.width;surface.height=sky.height}
  }
 };
 let ro=new ResizeObserver(resize);ro.observe(el);resize();
 // A fullscreen GPU reset must preserve the running clock and the opened letter.
 if(gl)surface.addEventListener('webglcontextlost',async event=>{
  event.preventDefault();if(dead||!gl)return;
  recovering=true;
  try{
   const replacement=canvas(1);replacement.className='layer';
   const paperStage=await buildPaper(replacement,ny,!!onGift,image,(cam,s,w,h,r)=>pose(cam,s,w,h,r,ny));
   if(dead){paperStage.dispose();return}
   surface.replaceWith(replacement);surface=replacement;
   stage.dispose();gl.dispose();gl=null;stage=paperStage;reason='已切换到动态纸雕';resize();state()
  }finally{recovering=false}
 },{once:true});
 let recovering=false;
 let s={still,dial:0,hadCount:false,counting:false,time:0,lit:-1,remaining:10,open:0,close:0,flash:0,unfold:0,yaw:ny?-.055:.065,pitch:0},yaw=s.yaw,pitch=0,near=false,lightAt=null,midnight=null,tick=-1,opening=null,read=false,closing=false,manual=false,lastState='',last=null;
 let zoom=1,hoverX=0,hoverY=0,pauseOrbit=0;s.zoom=1;s.musicTime=0;s.orbit=0;s.tilt=0;const fingers=new Map();let pinch=null;
 function state(){let obj={ny,near,lit:lightAt!==null,count:ny&&midnight!==null&&lightAt===null?Math.ceil(s.remaining):0,paper:!gl,reason,ready:s.unfold===1&&!closing,closing};let key=JSON.stringify(obj);if(key!==lastState){lastState=key;onState(obj)}}
 function midnightNow(){midnight=s.time;lightAt=s.time;s.remaining=0;sound('bell');state()}
 function act(x,y,skip=true){
  if(closing)return;
  if(ny){if(lightAt!==null)fx.launch(x??(.17+.66*rand()),y??(.12+.15*rand()));else if(midnight===null){near=false;opening=null;yaw=-.055;pitch=0;zoom=1;s.hadCount=true;midnight=s.time+10;tick=-1}else if(skip)midnightNow()}
  else{lightAt=s.time;sound('tree')}
  state()
 }
 function focus(){if(closing)return;near=!near;yaw=0;pitch=0;if(!near){opening=null;read=false}state()}
 function note(){if(closing)return;if(ny&&lightAt===null)midnightNow();if(!ny&&lightAt===null)act();near=true;yaw=0;pitch=0;opening=s.time;read=false;state()}
 function foldBack(){if(closing)return;closing=true;manual=false;near=false;opening=null;yaw=ny?-.055:.065;pitch=0;state();sound('paper')}
 const gap=()=>{let [a,b]=fingers.values();return Math.max(8,Math.hypot(a[0]-b[0],a[1]-b[1]))};
 const limitZoom=z=>Math.min(2.1,Math.max(.84,z));
 el.addEventListener('wheel',e=>{if(!near&&stage){e.preventDefault();zoom=limitZoom(zoom*Math.exp(-e.deltaY*.001))}},{passive:false});
 el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||drag)return;const b=el.getBoundingClientRect();hoverX=((e.clientX-b.left)/w-.5)*.115;hoverY=((e.clientY-b.top)/h-.5)*.054});
 el.addEventListener('pointerleave',()=>{hoverX=hoverY=0});
 function down(e){if(closing)return;pauseOrbit=s.time+5;fingers.set(e.pointerId,[e.clientX,e.clientY]);el.setPointerCapture(e.pointerId);
  if(fingers.size>1){pinch={gap:gap(),zoom};drag=null;manual=false;return}
  let b=el.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,page:!near&&s.unfold>.98&&e.clientX-b.left<w*.24&&e.clientY-b.top>h*.55}}
 function move(e){if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY]);if(pinch&&fingers.size>1){if(!near)zoom=limitZoom(pinch.zoom*gap()/pinch.gap);return}if(!drag||drag.id!==e.pointerId)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(drag.page&&(manual||dx>9&&Math.abs(dx)>Math.abs(dy))){manual=true;s.unfold=1-clamp(dx/(w*.73))}
  else{yaw=Math.max(-.66,Math.min(.66,yaw+(dx-drag.dx)/w*1.95));pitch=Math.max(-.14,Math.min(.25,pitch+(dy-drag.dy)/h*.9))}
  drag.dx=dx;drag.dy=dy
 }
 function up(e){fingers.delete(e.pointerId);if(fingers.size<2)pinch=null;if(!drag||drag.id!==e.pointerId)return;let d=drag;drag=null;if(manual){manual=false;if(s.unfold<.48)foldBack();return}
  if(e.type!=='pointerup'||Math.hypot(d.dx,d.dy)>9||s.unfold<.93)return;
  let b=el.getBoundingClientRect(),x=(e.clientX-b.left)/w,y=(e.clientY-b.top)/h,role=stage?.pick(x,y);
  if(role==='next'&&onGift){onGift();return}
  if(role==='gift'||role==='boat'&&lightAt!==null)note();else if(role==='clock'||role==='tree')act(x,Math.min(.33,y),false);else if(ny)act(x,Math.max(.09,Math.min(.42,y)),false);else if(lightAt===null)act();else focus()
 }
 el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 // Copy the WebGL surface in the same frame, before its drawing buffer is discarded.
 let capture=null;
 function save(){return new Promise((resolve,reject)=>{if(capture||dead)return resolve();capture={resolve,reject}})}
 function snapshot(){
  const job=capture;capture=null;
  try{
   const out=canvas(front.width,front.height),c=out.getContext('2d'),W=out.width,H=out.height;
   c.drawImage(sky,0,0,W,H);
   c.drawImage(surface,0,0,W,H);
   c.drawImage(front,0,0,W,H);
   out.toBlob(blob=>blob?job.resolve(blob):job.reject(Error('无法生成图片')),'image/png')
  }catch(e){job.reject(e)}
 }
 let slowFrames=0;
 function frame(t){
  if(dead)return;if(recovering){last=t;raf=requestAnimationFrame(frame);return}let dt=last===null?0:Math.max(0,(t-last)/1000);last=t;s.time+=dt;
  slowFrames=dt>.09&&!document.hidden?slowFrames+1:0;
  if(!manual&&!document.hidden)s.unfold=advanceFold(s.unfold,dt,closing,still,slowFrames);
  if(closing&&s.unfold<=0){onFold();return}
  if(turning&&s.unfold===1){turning=false;lastRw=0;resize()}
  if(ny&&midnight!==null&&lightAt===null){s.remaining=Math.max(0,midnight-s.time);let n=Math.ceil(s.remaining);if(n===0)midnightNow();else if(n!==tick){tick=n;sound('tick',n)}}
  s.lit=lightAt===null?-1:s.time-lightAt;
  s.counting=ny&&midnight!==null&&lightAt===null&&!closing;
  s.dial=s.hadCount&&!closing?(s.counting?(still?1:step(10-s.remaining,0,.95)):still?0:1-step(s.lit,0,1.32)):0;
  let damp=still?1:1-Math.exp(-dt*6);s.yaw=mix(s.yaw,yaw,damp);s.pitch=mix(s.pitch,pitch,damp);s.zoom=mix(s.zoom,closing?1:zoom,damp);
  s.close=mix(s.close,near?1:0,still?1:1-Math.exp(-dt*2.55));s.open=opening===null?0:still?1:step(s.time-opening,.48,1.36);
  if(opening!==null&&!read&&s.open>.995){read=true;sound('paper');onLetter()}
  const opacity=step(s.unfold,.1,.78);sky.style.opacity=front.style.opacity=String(opacity);
  if(!still&&!document.hidden&&s.unfold>.82&&!closing)s.musicTime+=Math.min(dt,.5);
  const drift=still||near||drag||closing?0:step(s.unfold,.86,1)*step(s.time-pauseOrbit,0,1.8)*(1-.78*s.dial);
  s.orbit+=((.138*Math.sin(s.musicTime*.31)+hoverX)*drift-s.orbit)*(1-Math.exp(-dt*2.1));
  s.tilt+=((.018*Math.sin(s.musicTime*.43)+hoverY)*drift-s.tilt)*(1-Math.exp(-dt*2.1));
  s.flash=fx.paint(s,w,h,Math.min(.15,dt));
  stage.draw(s,w,h,rect);
  if(capture)snapshot();state();raf=requestAnimationFrame(frame)
 }
 function start(){if(dead||raf)return;s.unfold=still?1:.28;frame(performance.now());last=null}
 function salvo(){if(closing||!ny)return;if(lightAt===null)midnightNow();fx.salvo?.();state()}
 function again(){if(!ny||closing)return;fx.reset();lightAt=midnight=opening=null;s.lit=-1;s.remaining=10;read=false;act()}
 return {start,save,again,salvo,act:()=>act(),focus,note,foldBack,dispose(){capture?.resolve();dead=true;cancelAnimationFrame(raf);ro.disconnect();fx.dispose();stage?.dispose();gl?.dispose();gl?.forceContextLoss();el.replaceChildren()}}
}
