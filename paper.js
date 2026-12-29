// A hinged paper theatre for browsers without a WebGL context.
// Use the same camera, fold angles, light cues and picking as the mesh scene.
import {mechanism} from './musicbox.js';
import * as T from './vendor/three.module.js';
const V=T.Vector3,pi=Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const step=(x,a,b)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
function sheet(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function glow(g,x,y,r,k){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,k);a.addColorStop(1,'rgba(255,164,40,0)');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
function ground(ny){
 const cv=sheet(1600,1120),g=cv.getContext('2d');
 let snow=g.createLinearGradient(0,0,0,1120);snow.addColorStop(0,'#637a92');snow.addColorStop(.56,'#c3cfe0');snow.addColorStop(1,'#eee1ce');g.fillStyle=snow;g.fillRect(0,0,1600,1120);
 g.strokeStyle='#ae8242';g.lineWidth=7;g.strokeRect(12,12,1576,1096);g.lineWidth=2;g.strokeRect(25,25,1550,1070);
 let river=y=>ny?800+42*Math.sin(y*.005):985+97*Math.cos(y*.0048);
 for(let y=0;y<1120;y++){
  let x=river(y),r=(ny?112:65)+y*.062;
  g.fillStyle='#f8f6ed';g.fillRect(x-r-7,y,2*r+14,1);g.fillStyle=ny?'#193756':'#5d8da2';g.fillRect(x-r,y,2*r,1);
  for(let i=0;i<4;i++){g.fillStyle=i===0?'#ffc36399':'#afdeff66';g.fillRect(x+Math.sin(y*4+i*29)*r*.82,y,4+15*Math.cos(y*i+2)**2,1)}
 }
 for(let i=0;i<5200;i++){g.fillStyle=i%4?'#fffffe66':'#b2945c55';g.fillRect((i*947)%1600,(i*311.9)%1120,1+i%3,2)}
 g.fillStyle='#53432c40';g.fillRect(797,0,5,1120);g.fillStyle='#fff7';g.fillRect(802,0,3,1120);
 return [-1,1].map((d,i)=>{let a=sheet(800,1120);a.getContext('2d').drawImage(cv,-800*i,0);return a})
}
function token(kind){
 let cv=sheet(300,240),g=cv.getContext('2d'),blue=kind==='next';
 if(kind==='boat'){
  g.fillStyle='#efce84';g.beginPath();g.moveTo(10,129);g.lineTo(151,176);g.lineTo(290,129);g.lineTo(227,220);g.lineTo(64,220);g.fill();
  g.fillStyle='#fff4ce';g.beginPath();g.moveTo(85,153);g.lineTo(150,58);g.lineTo(209,154);g.lineTo(151,176);g.fill();glow(g,150,85,84,'#ffc34b');return cv
 }
 g.fillStyle=blue?'#182f64':'#97162a';g.fillRect(40,67,220,158);g.fillStyle=blue?'#355796':'#ba2936';g.fillRect(29,57,242,48);
 g.fillStyle='#ffcf6a';g.fillRect(133,57,30,168);g.strokeStyle='#f2bb4f';g.lineWidth=13;
 for(let d of [-1,1]){g.beginPath();g.ellipse(150+36*d,39,39,17,-d*.43,0,2*pi);g.stroke()}
 if(blue){g.fillStyle='#0d224e';g.fillRect(61,119,179,72);g.fillStyle='#ffdc8c';g.font='bold 57px Georgia';g.fillText('2027',87,174)}
 return cv
}
// Project each small patch onto the paper plane. The half-pixel overlap keeps
// subpixel seams out of the snow, including on high-DPI screens.
function warp(g,img,point,n=12,m=9){
 let rows=[];
 for(let j=0;j<=m;j++){let row=[];for(let i=0;i<=n;i++)row.push(point(i/n,j/m));rows.push(row)}
 let sw=img.width/n,sh=img.height/m;
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  let a=rows[j][i],b=rows[j][i+1],d=rows[j+1][i],e=rows[j+1][i+1];
  let ux=(b.x-a.x+e.x-d.x)/2,uy=(b.y-a.y+e.y-d.y)/2,vx=(d.x-a.x+e.x-b.x)/2,vy=(d.y-a.y+e.y-b.y)/2;
  let det=ux*vy-uy*vx;if(Math.abs(det)<.001)continue;
  let ex=Math.min(.05,.62*Math.hypot(vx,vy)/Math.abs(det)),ey=Math.min(.05,.62*Math.hypot(ux,uy)/Math.abs(det));
  g.save();g.transform(ux,uy,vx,vy,(a.x+b.x+d.x+e.x)/4-(ux+vx)/2,(a.y+b.y+d.y+e.y)/4-(uy+vy)/2);
  g.drawImage(img,(i-ex)*sw,(j-ey)*sh,(1+2*ex)*sw,(1+2*ey)*sh,-ex,-ey,1+2*ex,1+2*ey);g.restore()
 }
}
function trim(im){
 const thumb=sheet(192,192),ctx=thumb.getContext('2d');ctx.drawImage(im,0,0,192,192);
 let data=ctx.getImageData(0,0,192,192).data,l=191,t=191,r=0,b=0;
 for(let y=0;y<192;y++)for(let x=0;x<192;x++)if(data[(y*192+x)*4+3]>28){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 if(r<=l||b<=t)return im;
 l=Math.max(0,l-1);t=Math.max(0,t-1);r=Math.min(192,r+2);b=Math.min(192,b+2);
 let out=sheet(Math.round(im.width*(r-l)/192),Math.round(im.height*(b-t)/192));
 out.getContext('2d').drawImage(im,-Math.round(l*im.width/192),-Math.round(t*im.height/192));return out
}
// Die-cut snowy spruce. Cache the layered needles once for the riverside groves.
function spruce(){
 const cv=sheet(300,480),g=cv.getContext('2d');
 g.fillStyle='#52321f';g.fillRect(141,317,18,154);
 for(let j=0;j<10;j++){
  let y=400-j*39,r=143-j*14;
  for(let i=0;i<23;i++){
   const x=(i/11-1)*r,tip=y+31*Math.cos(i*15+j)+31*(1-Math.abs(x/r));
   for(let k=0;k<2;k++){
    g.fillStyle=(k?['#9eb5cd','#f7efe1','#dae7f5']:['#102d32','#184439','#26504a'])[(i+j)%3];
    g.beginPath();g.moveTo(150,y-94);g.lineTo(150+x-r*.16,tip-22-k*19);g.lineTo(150+x,tip-k*17);g.lineTo(150+x+r*.13,tip-20-k*19);g.fill()
   }
  }
 }
 return cv
}
function promenade(g,project,prop,tree,ny,s){
 const p=step(s.unfold,.68,.98);if(p<.01)return;
 const t=s.musicTime;
 g.save();g.globalAlpha=p;
 // Broken gold reflections run along the same curve as the printed river.
 for(let i=0;i<145;i++){
  let z=.31+(i*1.319+t*.23)%3.08,y=(z+3.5)*160,x=(ny?42*Math.sin(y*.005):185+97*Math.cos(y*.0048))/160;
  x+=.38*Math.sin(i*47+t*.8);let a=project(x,.025,z),b=project(x+.04+.16*(.5+.5*Math.sin(i+t*3)),.025,z);
  g.strokeStyle=i%4?'#ffd68a99':'#fffbda';g.lineWidth=.85;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()
 }
 function line(a,b,k,l){g.strokeStyle=k;g.lineWidth=l;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
 if(!ny){
  const post=(i,h)=>project(.29+i*.236,p*(.18+.39*Math.sin(i*pi/11)+h),.84);
  let unit=Math.abs(post(0,0).x-post(11,0).x)/2.6;
  for(let i=0;i<12;i++){
   line(post(i,0),post(i,.31),'#60372a',unit*.048);
   if(i){for(let [h,k,r] of [[0,'#563021',.16],[.07,'#e8e2d9',.07],[.3,'#854821',.057],[.33,'#fff6dd',.028]])line(post(i-1,h),post(i,h),k,unit*r)}
  }
 }
 for(let [x,z,h] of (ny?[[-4.18,1,1.81],[4.1,1.06,1.87],[-3.46,1.51,1.2],[3.47,1.5,1.1],[-4.23,2.3,.97],[4.28,2.32,1.09]]:[[-4.05,.12,2.29],[4.1,.28,2.57],[-3.57,.92,1.58],[3.52,1.16,1.7],[-4.09,2.04,1.12],[4.18,2.06,1.21]]))prop(tree,x,z,h*.64,h,.64);
 for(let [x,z] of (ny?[[-1.19,.95],[1.32,.95],[-1.43,2.39],[1.45,2.39],[-3.06,2.72],[3.07,2.72]]:[[-3.04,1.7],[.19,.89],[3.04,1.03],[3.35,2.57]])){
  const pt=y=>project(x,p*y,z),a=pt(.86),r=Math.abs(a.y-pt(.54).y)*.36;
  line(pt(0),pt(.81),'#362332',r*.41);line(pt(.015),pt(.18),'#56371c',r*.86);
  line(pt(.71),pt(.99),'#3b2830',r*1.65);line(pt(.76),pt(.94),'#ffdb71',r*1.15);
  glow(g,a.x,a.y,Math.max(.01,r*(5+.3*Math.sin(t*2+x))),'#ffae3480');
  let b=pt(0);glow(g,b.x,b.y,Math.max(.01,r*4),'#ffbe5470')
 }
 g.restore()
}
export async function buildPaper(surface,ny,linked,image,pose){
 let keys=ny?['ny','skyline','tower','palace']:['xmas','alps','cottages'];
 let [cover,back,middle,front]=await Promise.all(keys.map(async key=>{let im=new Image();im.src=image(key);await im.decode();return key===keys[0]?im:trim(im)}));
 const plushMap={};if(ny)for(const pk of ['jbunny','jbear','jamuse']){if(image(pk)){let im=new Image();im.src=image(pk);await im.decode();plushMap[pk]=im}}
 const g=surface.getContext('2d'),cam=new T.PerspectiveCamera(37,1,.035,140),pages=ground(ny),gift=token('gift'),next=token('next'),boat=token('boat');
 const music=mechanism(ny),pine=spruce();let hits=[],w,h;
 function project(x,y,z){let p=new V(x,y,z).project(cam);return {x:(p.x+1)*w/2,y:(1-p.y)*h/2}}
 function draw(s,width,height,rect){
  w=width;h=height;hits=[];g.setTransform(surface.width/w,0,0,surface.height/h,0,0);g.clearRect(0,0,w,h);
  pose(cam,s,w,h,rect);music.update(s);
  let q=s.unfold,a=-pi*(1-step(q,0,.78)),cs=Math.cos(a),sn=Math.sin(a),lit=step(s.lit,.1,2.2);
  const leaf=(x,z,depth=0)=>project(x*cs-depth*sn,x*sn+depth*cs,z);
  warp(g,pages[1],(u,v)=>project(u*5,0,v*7-3.5));
  if(cs<0)warp(g,cover,(u,v)=>leaf(-u*5,v*7-3.5,-.16),20,14);
  else warp(g,pages[0],(u,v)=>leaf((u-1)*5,v*7-3.5));
  function prop(im,x,z,W,H,delay,role,brightness=1){
   let p=step(q,delay,delay+.265);if(p<.003)return;
   let angle=p*pi/2,up=H*Math.sin(angle),back=H*Math.cos(angle)*(.25+.75*p);
   let point=(u,v)=>project(x+(u-.5)*W,(1-v)*up+.018,z-(1-v)*back);
   let root=point(.5,1),top=point(.5,0),l=point(0,1),r=point(1,1);
   g.save();g.globalAlpha=p*.46;g.translate(root.x,root.y);g.scale(Math.max(1,Math.abs(r.x-l.x)*.55),Math.max(1,h*.018));let shade=g.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,'#120d19');shade.addColorStop(1,'#120d1900');g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
   g.save();g.globalAlpha=step(p,0,.19);warp(g,im,point,14,11);g.restore();
   if(role)hits.push({role,l:Math.min(l.x,r.x),r:Math.max(l.x,r.x),t:top.y,b:root.y});
   if(role==='clock'&&p>.95){
    const at=point(.5,.39),r=Math.abs(point(1,.39).x-at.x)*.50,t=s.still?0:s.musicTime;
    g.save();g.translate(at.x,at.y);g.scale(r,r);
    g.fillStyle='#101e37';g.strokeStyle='#ffcf68';g.lineWidth=.064;
    g.beginPath();g.arc(0,0,1,0,2*pi);g.fill();g.stroke();
    for(let i=0;i<60;i++){g.rotate(pi/30);g.fillStyle='#ffdb8b';g.fillRect(-.018,-.96,.036,i%5?.055:.14)}
    g.font='bold .22px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffdc8a';
    for(let i=0;i<12;i++){let a=i*pi/6;g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],.66*Math.sin(a),-.66*Math.cos(a))}
    for(let [a,l,b] of [[-s.remaining*pi/21600,.47,.075],[-s.remaining*pi/1800,.74,.05],[s.counting?-s.remaining*pi/30:t*pi/30,.86,.021]]){
     g.save();g.rotate(a);g.fillRect(-b,-l,b*2,l+.16);g.restore()
    }
    g.restore();if(s.counting)glow(g,at.x,at.y,h*.055,'rgba(255,187,58,.38)')
   }
  }
  if(!ny)music.paint(g,cam,w,h,"rear");
  prop(back,0,-3.24,9.85,ny?4.1:4.25,.43);
  if(ny){
   music.paint(g,cam,w,h,"wheel");
   prop(middle,.78,-1.68,2.35,6.1,.51,'clock');
   prop(front,0,.18,9.55,3.85,.60);
   promenade(g,project,prop,pine,ny,s);
   if(plushMap.jbunny)prop(plushMap.jbunny,-1.92,2.08,1.16*plushMap.jbunny.width/plushMap.jbunny.height,1.16,.72);
   if(plushMap.jbear)prop(plushMap.jbear,1.68,2.74,1.16*plushMap.jbear.width/plushMap.jbear.height,1.16,.72);
   if(plushMap.jamuse)prop(plushMap.jamuse,-2.74,2.74,.68*plushMap.jamuse.width/plushMap.jamuse.height,.68,.76);
   if(s.banks&&q>.92){
    g.save();g.globalCompositeOperation='screen';
    s.banks.forEach((rgb,i)=>{
     let v=Math.max(...rgb);if(v<.01)return;
     const color='rgb('+rgb.map(x=>Math.round(255*x/v)).join(',')+')',pt=project(i?3:-3,1.9,.12);
     g.globalAlpha=.26*Math.min(1,v);glow(g,pt.x,pt.y,h*.36,color);
     g.fillStyle=color;
     for(let j=0;j<54;j++){let a=project((i?.18:-.18)+.16*Math.sin(j*32+s.musicTime*2),.028,.53+j*.05);g.fillRect(a.x,a.y,2+j%9,1.3)}
    });g.restore()
   }
   let sail=step(s.lit,0,4);prop(boat,.12+.05*Math.sin(s.musicTime*1.8),.55+2.03*sail+.23*Math.sin(s.musicTime*.72),1.08,.87,.7,'boat')
  }else{
   prop(middle,0,-1.02,9.4,3.42,.52);
   promenade(g,project,prop,pine,ny,s);
   if(q>.78){
    g.save();g.globalCompositeOperation='lighter';
    const foot=project(-1.3,.03,.6);g.globalAlpha=.32*step(q,.78,1);glow(g,foot.x,foot.y,h*.153,'#ffb230');
    for(const [x,d] of [[-3.35,1.18],[.18,1.54],[3.53,1.86]]){
     let pt=project(x,1.06,-.99);g.globalAlpha=(.05+.34*step(s.lit,d,d+.5))*(.96+.04*Math.sin(s.musicTime*3+x));glow(g,pt.x,pt.y,h*.105,'#ffab26')
    }
    g.restore()
   }
   music.paint(g,cam,w,h,"tree");
   const top=project(-1.3,5.45,.1),base=project(-1.3,0,.1),half=Math.abs(project(.38,0,.1).x-base.x);
   hits.push({role:'tree',l:base.x-half,r:base.x+half,t:top.y,b:base.y});
   prop(gift,-1.24,2.29,1.24,1,.7,'gift');
   if(linked)prop(next,2.61,2.18,1.24,1,.7,'next');
   music.paint(g,cam,w,h,"front")
  }
 }
 return {draw,pick(x,y){let hit=hits.slice().reverse().find(b=>x*w>=b.l&&x*w<=b.r&&y*h>=b.t&&y*h<=b.b);return hit?.role||''},dispose(){hits=[]}}
}
