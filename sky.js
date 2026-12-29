import * as T from './vendor/three.module.js';

// Everything is made locally. The two book leaves are independent hinges;
// each paper building has a second hinge at its foot.
const PI=Math.PI,TAU=2*PI,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
const mix=(a,b,x)=>a+(b-a)*x;
function canvas(w,h=w){const c=document.createElement('canvas'); c.width=w;c.height=h;return c}
function star(c,x,y,r,n=5){c.beginPath();for(let i=0;i<2*n;i++){const a=i*PI/n-PI/2,s=i%2?r*.44:r;c.lineTo(x+s*Math.cos(a),y+s*Math.sin(a))}c.closePath();c.fill()}
const _glowCache=new Map();
function _glowTex(key,rgba0){let cv=_glowCache.get(key);if(!cv){cv=canvas(64);const g=cv.getContext('2d'),rg=g.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,rgba0);rg.addColorStop(1,'rgba(255,191,93,0)');g.fillStyle=rg;g.fillRect(0,0,64,64);_glowCache.set(key,cv)}return cv}
function glow(c,x,y,r,color){if(r<=0)return;const m=typeof color==='string'&&color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/);if(m){const key=m[1]+','+m[2]+','+m[3],a=m[4]===undefined?1:parseFloat(m[4]);if(a<=0)return;const cv=_glowTex(key,'rgba('+key+',1)'),prev=c.globalAlpha;c.globalAlpha=prev*a;c.drawImage(cv,x-r,y-r,r*2,r*2);c.globalAlpha=prev;return}const cv=_glowCache.size<32||_glowCache.has(color)?_glowTex(color,color):null;if(cv)c.drawImage(cv,x-r,y-r,r*2,r*2);else{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,191,93,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}}
function sleighArt(){
 const a=canvas(820,240),c=a.getContext('2d');
 c.lineCap='round';c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#ffde96';
 function line(p){c.stroke(new Path2D(p))}
 function shape(p,k){c.fillStyle=k;c.fill(new Path2D(p))}
 function dot(x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 line('M18 184 L195 184 Q241 184 226 161 Q220 155 213 162 M65 181 L58 147 M160 181 L168 142');
 shape('M45 124 Q32 52 73 79 L105 112 Q92 45 138 47 L154 111 L187 110 L221 84 Q214 161 173 161 L63 161 L18 88 Q38 83 45 124','#be2738');
 dot(81,100,34,'#bc8340');dot(144,67,22,'#ffe4b7');shape('M127 69 Q139 76 169 65 Q173 84 159 96 Q124 93 127 69','#fff8dc');
 shape('M116 49 Q107 9 81 37 Q113 -17 158 46','#d63540');dot(78,40,8,'white');c.strokeStyle='white';c.lineWidth=9;line('M119 49 L161 45');
 c.strokeStyle='#ffde96';c.lineWidth=4;line('M19 88 L59 134 Q193 160 218 88 M158 98 Q252 225 316 106 Q425 177 497 94 Q619 158 681 78');
 for(let i=0;i<3;i++){c.save();c.translate(280+183*i,108-16*i);c.rotate(-.14);shape('M0 0 L-10 -14 L9 -9 Q43 -25 63 -10 L83 -52 L106 -52 L122 -41 L103 -34 L93 -2 Q84 17 38 12 L13 7','#ffdda1');c.lineWidth=6;line('M18 4 L-6 24 L-29 24 M30 7 L16 33 L-5 44 M76 4 L114 16 L127 4 M70 6 L96 26 L110 26');c.lineWidth=3;line('M91 -49 Q60 -65 71 -83 M78 -59 L54 -67 L51 -79 M84 -57 L81 -78 M93 -51 L98 -74 L105 -80 M98 -69 L110 -68');dot(121,-42,5,'#fe6151');c.strokeStyle='#d23939';c.lineWidth=6;line('M78 -28 L98 -22');c.restore()}
 return a
}


// Adapted from our festival-motion-lab / 宣发V5 / worlds.cjs (midnight,
// firework) and 星夜V21 / spark.frag. Absolute ages keep the show in sync
// when a frame is missed. Soft point sprites are cached for the canvas.
// Seconds from the midnight bell. Only the two gathering shells feed the year.
const gatherAt=2.85,finaleAt=gatherAt+4.35;
export const showEnd=finaleAt+4.75;
const score=[];
function cue(at,x,y,r,k,bank,flight,seed=-1){
 score.push({at,x,y,r,k,bank,flight,seed})
}
// Three distinct opening phrases, with space between their peaks.
cue(0,.18,.28,.202,0,0,.75);
cue(.22,.82,.25,.216,4,4,.82);
cue(1.38,.26,.21,.157,1,1,.77);
cue(1.78,.49,.18,.163,3,2,.96);
cue(2.13,.74,.22,.171,2,3,.8);
for(let side=0;side<2;side++){
 for(let j=0;j<3;j++){
  const x=.095+.111*j;
  cue(3.06+.24*j+.06*side,side?1-x:x,.34-.088*j,.106+.023*j,[3,1,4][j],side?6:5,.74+.11*j)
 }
 cue(gatherAt+.12*side,side?.82:.18,.258,.26,0,side?4:0,.96,side);
 // Hold the inscription on its own, then fan out from the centre-facing banks.
 for(let j=0;j<3;j++){
  const x=.246-.087*j;
  cue(finaleAt+.155*j+.028*side,side?1-x:x,.183+.084*j,.127+.009*j,[4,side?2:1,0][j],side?3:1,.91-.08*j)
 }
 cue(finaleAt+1.07,side?.845:.155,.291,.282,0,side?6:5,1.06);
 cue(finaleAt+1.34,side?.782:.218,.226,.138,4,side?4:0,.87)
}
score.sort((a,b)=>(a.at-a.flight)-(b.at-b.flight));
export function launchesBetween(last,t){
 return score.filter(e=>last<e.at-e.flight&&t>=e.at-e.flight)
}

// A single bank of golden fountains sweeps outwards. Each grain follows one
// continuous arc, with a shorter, dimmer tail. Nothing is recycled at the end.
function riverFinale(g,t,w,h,sprite,isMobile=false){
 const a=t-finaleAt;
 if(a<-.33||a>4.42)return;
 const L=Math.min(w,h),px=L/900;
 g.save();g.globalCompositeOperation='lighter';
 for(let side of [-1,1])for(let j=0;j<4;j++){
  const start=-.33+.13*j,X=w*(.5+side*(.275+.058*j)),Y=h*(.692+.013*j);
  const u=a-start;
  if(u<0||u>3.7)continue;
  g.globalAlpha=.33*smooth(u/.15)*(1-smooth((u-1.54)/.64));
  glow(g,X,Y,L*.054,'#ff9325');
  const fn=isMobile?105:210;
  for(let i=0;i<fn;i++){
   const b=(i*.61803399+j*.337)%1,v=(i*.75487767+j*.139)%1;
   const age=u-i/fn*1.74,life=1.03+.73*v;
   if(age<0||age>life)continue;
   const angle=(b-.5)*1.12+.14*side,velocity=L*(.33+.35*v)*(1+.26*Math.exp(-((i-163)**2)/210));
   const vx=velocity*Math.sin(angle),vy=velocity*Math.cos(angle);
   const x=X+vx*age,y=Y-vy*age+.5*L*age*age;
   if(y>Y)continue;
   const power=(1-smooth(age/life))*(.51+.49*Math.sin(19*age+i*2.4)**2);
   const tail=Math.min(age,.063),r=px*(5+6*b);
   g.globalAlpha=.59*power;g.strokeStyle=i%4?'#ffad39':'#fff3bb';g.lineWidth=px*(.66+.79*v);
   g.beginPath();g.moveTo(x,y);g.lineTo(x-vx*tail,y+(vy-L*age)*tail+.5*L*tail*tail);g.stroke();
   g.globalAlpha=power;g.drawImage(sprite,x-r/2,y-r/2,r,r)
  }
 }
 // The last two large willows shed a curtain of amber embers down to the water.
 // Keep it on the flanks so the inscription and clock face remain clear.
 const wn=isMobile?115:230;
 for(let side of [-1,1])for(let i=0;i<wn;i++){
  const m=(i*.61803399)%1,b=(i*.75487767)%1,age=a-1.74-.58*b;
  if(age<0||age>2.08)continue;
  const angle=(m-.5)*2.76,r=Math.min(w*.148,L*.267)*(.52+.48*b);
  const x=w*(.5+side*.345)+r*Math.sin(angle)+side*age*age*L*.008;
  const y=h*.296-r*Math.cos(angle)+L*(.055+.109*age+.094*age*age);
  if(y>h*.70)continue;
  const fade=smooth(age/.27)*(1-smooth((age-1.04)/1.04))*(1-smooth((y/h-.56)/.14));
  g.globalAlpha=fade*(.23+.74*Math.pow(.5+.5*Math.cos(i+age*14),3));
  const size=px*(6+7*b);
  g.drawImage(sprite,x-size/2,y-size/2,size,size);
  g.strokeStyle='#ffbc50';g.lineWidth=px*(.55+.48*m);g.beginPath();g.moveTo(x,y);
  g.lineTo(x-side*age*px*1.4,y-L*(.012+.024*age));g.stroke()
 }
 g.restore()
}

export function fireworks(rand,sound,isMobile=false){
 const colors=['#ffbd54','#ff748b','#69d8f9','#ce9aff','#fff4bd'];
 const sprites=colors.map(col=>{let cv=canvas(48),g=cv.getContext('2d'),a=g.createRadialGradient(24,24,0,24,24,24);
  a.addColorStop(0,'#fffcea');a.addColorStop(.085,'#fff4bd');a.addColorStop(.18,col);a.addColorStop(.45,col+'45');a.addColorStop(1,col+'00');g.fillStyle=a;g.fillRect(0,0,48,48);return cv});
 const stars=Array.from({length:250},(_,i)=>{let z=1-2*(i+.5)/250,a=i*2.3999632,r=Math.sqrt(1-z*z);return [r*Math.cos(a),z,r*Math.sin(a),rand(),rand()]});
 const ripples=Array.from({length:135},()=>[rand(),rand(),rand()]);
 const banks=[[.055,.716],[.275,.676],[.5,.637],[.725,.676],[.945,.716],[.155,.70],[.845,.70]];
 let ink=null,engine=null,engineReady=false;
 const seeds=[];
 function ensureEngine(){
  if(!engineReady){engineReady=true;ink=yearInk(isMobile);engine=sparkEngine(ink,isMobile)}
  return engine
 }
 let events=[],time=0,last=-2,manual=0,lastSound=-1,nextCruise=showEnd+.8;
 function reset(){events=[];seeds.length=0;time=0;last=-2;manual=0;lastSound=-1;nextCruise=showEnd+.8}
 function add(at,x,y,r,k,bank,flight,seed=-1){
  const shell={at,x,y,r,k,bank,flight,turn:rand()*TAU,hit:false};
  events.push(shell);
  if(seed>=0)seeds[seed]={...shell,at:at-gatherAt,rays:stars};
  if(events.length>(isMobile?26:44))events.shift()
 }
 function launch(x,y){
  let i=manual++,bank=[0,4,1,3,2,5,6][i%7],flight=.69+.27*Math.abs(x-banks[bank][0]);
  add(time+flight,x,y,.19+rand()*.075,[0,1,2,3,4][i%5],bank,flight)
 }
 function salvo(){
  const plan=[
   [.14,.26,.24,0,0],[.86,.24,.25,0,4],[.25,.19,.21,1,1],[.75,.19,.21,2,3],
   [.18,.31,.22,4,5],[.82,.30,.22,0,6],[.34,.16,.20,0,1],[.66,.16,.20,3,3],
   [.10,.22,.23,1,0],[.90,.22,.24,0,4],[.22,.27,.22,2,5],[.78,.27,.22,4,6],
   [.30,.15,.20,0,1],[.70,.15,.20,1,3],[.15,.20,.24,3,0],[.85,.20,.24,2,4],
   [.26,.29,.22,4,5],[.74,.29,.22,0,6],[.12,.24,.26,0,0],[.88,.24,.26,0,4]
  ];
  const stepGap=isMobile?.24:.20;
  plan.forEach(([x,y,r,k,bank],i)=>{
   const flight=.60+.12*(i%3);
   add(time+flight+i*stepGap,x,y,r,k,bank,flight);
  });
 }
 function paint(c,s,w,h,f){
  s.banks=[[0,0,0],[0,0,0]];
  if(s.lit<0&&!s.counting)return 0;
  const t=s.lit>=0?s.lit+(s.still?showEnd:0):-s.remaining,L=Math.min(w,h),scale=Math.max(.65,L/860),portrait=w<h;
  let flash=0;
  if(t<last)reset();
  time=t;
  for(const e of launchesBetween(last,t)){
   if(t-e.at>=3.2&&e.seed<0)continue;
   add(e.at,e.x,portrait?e.y*1.18:e.y,e.r,e.k,e.bank,e.flight,e.seed)
  }
  if(!s.still&&s.lit>=0&&t>nextCruise){
   nextCruise=t+(isMobile?3.8+rand()*1.6:2.7+rand()*1.4);
   const side=manual%2?1:0;
   const tx=side?(.72+.19*rand()):(.09+.19*rand());
   const ty=portrait?(.15+.14*rand()):(.14+.16*rand());
   const bank=side?[3,4,6][manual%3]:[0,1,5][manual%3];
   const hue=[0,4,1,2,0,3][manual%6];
   manual++;
   add(t+.78,tx,ty,.18+rand()*.07,hue,bank,.78);
  }
  last=t;events=events.filter(e=>t-e.at<3.2);
  const eng=ensureEngine();
  const gpu=eng?.available()&&events.some(e=>t>=e.at);
  if(gpu)eng.begin(c,w,h);
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(let e of events){
   let age=t-e.at,X=e.x*w,Y=e.y*h,R=e.r*L*(portrait?1.06:1.14),k=e.k,col=colors[k],willow=k===0;
   if(age< -e.flight)continue;
   if(age<0){
    let u=1+age/e.flight,[bx,by]=banks[e.bank],ox=bx*w,oy=by*h;
    // Near-bank comets pass in front of the book. During the count the dial stays legible.
    let g=s.counting?c:f;g.save();g.globalCompositeOperation='lighter';
    g.globalAlpha=(1-u)**4*.8;glow(g,ox,oy,36*scale,'#ffbc48');
    for(let j=0;j<90;j++){
     let q=u-j*.004;if(q<0)break;
     let x=mix(ox,X,q*(1.18-.18*q))+Math.sin(j*34+e.turn)*j*.055*scale,
         y=Y+(oy-Y)*(1-q)**1.53+j*.16*scale;
     g.globalAlpha=(1-j/90)**1.65;g.drawImage(sprites[0],x-5*scale,y-5*scale,10*scale,10*scale);
     if(!j){g.drawImage(sprites[k],x-23*scale,y-23*scale,46*scale,46*scale);glint(g,x,y,8*scale)}
    }g.restore();continue
   }
   if(!e.hit){e.hit=true;if(age<.48&&t-lastSound>.19){sound('burst');lastSound=t}}
   let fade=clamp((3.05-age)/1.44),energy=Math.exp(-age*5);
   let wash=s.banks[e.x<.5?0:1],rgb=[[1,.46,.09],[1,.075,.2],[.04,.48,1],[.43,.09,1],[1,.72,.49]][k];
   const power=(.65*energy+.55*Math.exp(-age*1.65))*fade;
   for(let j=0;j<3;j++)wash[j]+=rgb[j]*power;
   if(age<1.85){c.globalAlpha=.25*power;glow(c,X,h*.59,R*1.87,col)}
   flash=Math.max(flash,energy);c.globalAlpha=.48*energy;glow(c,X,Y,R*(.22+.75*(1-energy)),col);
   c.globalAlpha=.105*fade;glow(c,X,Y,R*1.65,col);
   // V5's Fibonacci sphere, perspective weighting and falling tips. A second
   // smaller colour opens inside the first, then breaks into fine embers.
   if(gpu)eng.shell(e,age);
   else for(let i=0;i<stars.length;i++){
    let [x,y,z,v,b]=stars[i],inner=i%5===0,delay=inner?.15:.045*b,u=age-delay;if(u<0)continue;
    let a=e.turn,dx=x*Math.cos(a)-y*Math.sin(a),dy=x*Math.sin(a)+y*Math.cos(a);
    let speed=R*(.79+.34*v)*(1+.13*z)*(inner?.49:1),life=clamp((2.15+.9*b-u)/1.14);
    if(!life)continue;
    let color=inner?(k===4?1:4):k,ink=colors[color],tail=Math.min(u,(.21+.33*b+.19*u)*(willow?1.52:1)),A=life*(.62+.38*v)*(.84+.16*Math.sin(u*14+b*17));
    let px,py,gravity=R*(willow?.114:.086);
    c.beginPath();
    for(let j=0;j<6;j++){
     let q=u-tail*(1-j/5),d=speed*(1-Math.exp(-2.3*q));px=X+d*dx;py=Y+d*dy+gravity*q*q;
     if(!j)c.moveTo(px,py);else c.lineTo(px,py);
     if(j===3){c.globalAlpha=A*.43;c.lineWidth=scale*(.85+v);c.strokeStyle=ink;c.stroke();c.beginPath();c.moveTo(px,py)}
     if(willow&&j%2&&u>.35){c.globalAlpha=A*(.4+.4*Math.sin(25*q+i));c.fillStyle='#ffd874';c.fillRect(px+Math.sin(i*j)*2,py+4*b,1.5*scale,1.5*scale)}
    }
    c.globalAlpha=A*.13;c.strokeStyle=ink;c.lineWidth=scale*(3.8+2*v);c.stroke();
    c.globalAlpha=A;c.lineWidth=scale*(.94+.9*v);c.stroke();
    let size=scale*(9+12*v);c.drawImage(sprites[color],px-size/2,py-size/2,size,size);
    if(b>.926){glint(c,px,py,scale*(2+4*v));if(u>.82&&u<1.6){for(let m=0;m<7;m++){let d=R*.095*(1-Math.exp(-4*(u-.82)));c.globalAlpha=A*clamp((1.6-u)*2);c.drawImage(sprites[4],px+d*Math.cos(m*TAU/7)-3,py+d*Math.sin(m*TAU/7)-3,6,6)}}}
   }
   c.fillStyle=col;for(let [u,v,z] of ripples){let y=h*(.716+v*.282),x=X+(u-.5)*R*(.35+v*.66)+Math.sin(t*5+z*31)*5*scale;
    c.globalAlpha=fade*(.08+.31*z)*(.6+.4*Math.sin(7*t+u*34));c.fillRect(x,y,(3+v*19)*scale,(.8+z)*scale)}
  }
  if(gpu){c.globalAlpha=1;eng.flush(c)}
  c.restore();
  if(!s.still&&s.close<.24)riverFinale(f,t,w,h,sprites[0],isMobile);
  return flash
 }
 return {launch,salvo,paint,seeds,ensureEngine,getInk:()=>ink,getEngine:()=>engine,reset}
}
function numeralDust(){
 const dots={};
 return (f,n,progress,t)=>{
  if(!dots[n]){
   let cv=canvas(240),g=cv.getContext('2d');g.fillStyle='white';g.textAlign='center';g.font='182px Georgia,serif';let m=g.measureText(String(n));g.fillText(String(n),120,120+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
   let p=g.getImageData(0,0,240,240).data,pts=[];for(let y=0;y<240;y+=2)for(let x=0;x<240;x+=2)if(p[(y*240+x)*4+3]>120)pts.push([x-120,y-120,Math.sin(x*7+y*23),Math.cos(y*19-x*31)]);dots[n]=pts
  }
  f.save();let a=f.globalAlpha;for(let [x,y,u,v] of dots[n]){f.globalAlpha=a*(1-progress)*(.68+.31*Math.sin(t*8+u*7));f.fillStyle=v>.45?'#fff9cc':'#ffc352';let r=1.3+.65*v;f.fillRect(x*(1-progress)+u*.7,y*(1-progress)+v*.7,r,r)}f.restore()
 }
}
const digitDust=numeralDust();

// A moving curtain of polar light, rendered at low frequency behind the crisp stars.
function northernLights(isMobile=false){
 const NW=isMobile?260:540,NH=isMobile?110:220,interval=isMobile?.22:.08,sy=NH/220;
 const sheet=canvas(NW,NH),g=sheet.getContext('2d');let last=-10;
 return (c,w,h,t,ny,power)=>{
  if(t-last>interval||t<last){
   last=t;g.clearRect(0,0,NW,NH);g.globalCompositeOperation='lighter';
   for(let j=0;j<2;j++)for(let i=0;i<NW;i++){
    let x=i/NW,u=x*7+t*.12+j*3,b=(100+38*Math.sin(u)+19*Math.sin(2.2*u-t*.23)+15*j)*sy;
    let height=(85+40*Math.cos(u*2+t*.14)+18*Math.sin(x*34+t*.38))*sy;
    let grad=g.createLinearGradient(i,b-height,i,b+10),col=ny?(j?'124,111,234':'61,142,227'):(j?'67,150,204':'38,215,167');
    grad.addColorStop(0,'rgba('+col+',0)');grad.addColorStop(.78,'rgba('+col+',.39)');grad.addColorStop(.91,'rgba('+col+',.54)');grad.addColorStop(1,'rgba('+col+',0)');
    g.globalAlpha=(.48+.52*Math.sin(u*.74)**2)*(.94+.06*Math.cos(i*1.53+t));g.fillStyle=grad;g.fillRect(i,b-height,1,height+11)
   }
  }
  c.save();c.globalAlpha=power;c.globalCompositeOperation='screen';c.drawImage(sheet,0,-h*.055,w,h*.65);c.restore()
 }
}
function glint(c,x,y,r){
 c.save();c.translate(x,y);c.scale(.68,1);c.fillStyle='#fff6c5';c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(r*.09,-r*.08,r,0);c.quadraticCurveTo(r*.09,r*.08,0,r);c.quadraticCurveTo(-r*.09,r*.08,-r,0);c.quadraticCurveTo(-r*.09,-r*.08,0,-r);c.fill();c.restore()
}
function metallic(c,y,r){
 let g=c.createLinearGradient(0,y-r,0,y+r);
 for(let [k,v] of [[0,'#efb550'],[.22,'#fff7c7'],[.49,'#ffd980'],[.55,'#e79d43'],[.8,'#ffe6a2'],[1,'#b47429']])g.addColorStop(k,v);
 return g
}
export function orbitLayout(w,h){let wide=w/h>=1.36;return {wide,x:wide?w*.239:w*.5,y:wide?h*.46:h*.224,r:wide?Math.min(h*.265,w*.165):Math.min(w*.285,h*.147)}}
// A single engraved ring stays intact as it contracts into the midnight star.
function orrery(g,s){
 const u=s.still?0:10-s.remaining,turn=.14*u+.047*Math.max(0,u-4)**2;
 const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
 g.save();
  const metal=metallic(g,0,220);
  const ring=(r,w,k)=>{g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()};
  ring(212,29,'#0a152e');ring(212,25,'#311f1a');ring(212,21,'#121b31');
  for(let r of [196,199,225,228,137,141])ring(r,r===228?2.6:1.2,metal);
  g.save();g.rotate(-turn*.5);g.fillStyle=metal;
  for(let i=0;i<96;i++){g.rotate(TAU/96);g.fillRect(-2.7,-234,5.4,6);if(i%8)g.fillRect(-.7,-220,1.4,4)}
  g.textAlign='center';g.textBaseline='middle';g.font='bold 17px Georgia';
  for(let label of roman){g.fillText(label,0,-211);g.rotate(TAU/12)}g.restore();
  g.save();g.rotate(turn);g.fillStyle=metal;
  for(let j=0;j<36;j++){
   g.rotate(TAU/36);g.fillRect(-1,-150,2,7);
   if(j%6===0){g.beginPath();g.moveTo(0,-157);g.lineTo(5,-145);g.lineTo(0,-135);g.lineTo(-5,-145);g.fill()}
  }
  glint(g,0,-144,13);g.beginPath();g.arc(0,144,9,.7,5.55);g.arc(4,141,8,5.15,1.13,true);g.fill();g.restore();
 g.restore()
}
export function midnightFold(seconds){
 const pull=smooth((seconds+.29)/.57);
 return {scale:1-.986*pull,opacity:1-smooth((pull-.49)/.51),
  spark:smooth((seconds+.13)/.29)*(1-smooth((seconds-.16)/.44))}
}
function dial(f,s,w,h){
 let {x,y,r}=orbitLayout(w,h),after=s.lit>=0,n=Math.max(1,Math.ceil(s.remaining)),t=s.time,phase=n-s.remaining,final=n<=3;
 if(!s.counting&&!(s.hadCount&&after&&s.lit<.61)||after&&s.still)return;
 const seconds=after?s.lit:-s.remaining,fold=midnightFold(seconds),enter=smooth((10-s.remaining)/.53);
 let pulse=s.still?0:Math.exp(-phase*5);
 f.save();f.translate(x,y);f.scale(r/200,r/200);
 if(fold.spark>0){
  f.save();f.globalAlpha=fold.spark;glow(f,0,0,83,'#ffac37');glow(f,0,0,27,'#fff9d5');
  glint(f,0,0,23+22*fold.spark);f.restore()
 }
 if(!fold.opacity){f.restore();return}
 f.scale(fold.scale,fold.scale);f.globalAlpha=enter*fold.opacity;let alpha=f.globalAlpha;
 {
  glow(f,0,0,318,'rgba(5,10,29,.87)');
  let bg=f.createRadialGradient(0,0,12,0,0,237);bg.addColorStop(0,'#211936ed');bg.addColorStop(.61,'#091328df');bg.addColorStop(1,'#07112800');f.fillStyle=bg;f.fillRect(-238,-238,476,476);orrery(f,s);
  f.strokeStyle=metallic(f,0,190);f.lineWidth=1;
  for(let radius of [152,159,190,195]){f.globalAlpha=alpha*(radius===190?.93:.49);f.beginPath();f.arc(0,0,radius,0,TAU);f.stroke()}
  for(let i=0;i<120;i++){let a=TAU*i/120-Math.PI/2,b=i%10===0?161:i%5===0?170:178;f.globalAlpha=alpha*(i%5?.55:1);f.lineWidth=i%10?1:2.2;f.beginPath();f.moveTo(Math.cos(a)*b,Math.sin(a)*b);f.lineTo(Math.cos(a)*186,Math.sin(a)*186);f.stroke()}
  let a=-PI/2+(10-s.remaining)*TAU/10;
  f.globalAlpha=alpha*.24;f.strokeStyle='#ff9d2e';f.lineWidth=8;f.beginPath();f.arc(0,0,190,-PI/2,a);f.stroke();
  f.globalAlpha=alpha;f.strokeStyle='#ffda79';f.lineWidth=3;f.beginPath();f.arc(0,0,190,-PI/2,a);f.stroke();
  let px=Math.cos(a)*190,py=Math.sin(a)*190;glow(f,px,py,34,'#ffad35');glint(f,px,py,17);
  for(let i=0;i<4;i++){let a=i*PI/2;glint(f,198*Math.cos(a),198*Math.sin(a),10)}
  f.textAlign='center';f.textBaseline='middle';f.fillStyle='#ffe2a0';f.font='16px Georgia,serif';f.fillText('2 0 2 6    ✦    2 0 2 7',0,-97);
  f.save();
  const disperse=final&&n===1&&!s.still?smooth((phase-.71)/.29):0;
  const k=(1+pulse*(final?.14:.08))*(1-.45*disperse);
  f.globalAlpha=alpha*(1-disperse);
  glow(f,0,0,final?96:78,'rgba(255,178,68,'+(0.16+0.16*pulse).toFixed(3)+')');
  f.scale(k,k);
  f.font=(final?176:155)+'px Georgia,serif';
  f.textBaseline='alphabetic';
  const m=f.measureText(String(n)),base=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  f.fillStyle=metallic(f,0,64);
  f.fillText(String(n),0,base);
  f.restore();
  f.font='19px SimSun,serif';f.fillStyle='#ffe5a9';f.fillText(final?'迎  接  新  年':'距  离  零  点',0,101);
  if(!s.still&&!after){f.globalAlpha=alpha*(1-phase)*.38;f.lineWidth=1.6;f.beginPath();f.arc(0,0,196+phase*(final?93:43),0,TAU);f.stroke()}
 }
 for(let i=0;i<360;i++){
  let a=i*2.39996+t*(s.still?0:.06+(i%13)*.006);
  let d=202+Math.sin(i*72)*6+((i*37)%97)**2*.005;
  let X=d*Math.cos(a),Y=d*Math.sin(a);
  f.globalAlpha=alpha*(.55+.43*Math.sin(i*3.4+t*2));f.fillStyle=i%4?'#ffc05a':'#fff6bf';f.fillRect(X,Y,i%6?1.6:3,i%6?1.6:3);if(i%37===0)glint(f,X,Y,7)
 }
 f.restore()
}
// Paired, engraved pen flourishes. All sizes follow the actual ink bounds.
function flourish(g,x,y,length,side,t){
 if(length<9)return;
 g.save();g.translate(x,y);g.scale(side*length/100,length/100);
 g.strokeStyle=metallic(g,0,22);g.lineWidth=1.22;g.lineCap='round';
 g.beginPath();g.moveTo(0,3);g.bezierCurveTo(24,-18,65,24,91,0);
 g.bezierCurveTo(104,-13,74,-13,68,3);g.bezierCurveTo(60,22,30,18,36,8);
 g.bezierCurveTo(41,0,54,9,45,12);g.stroke();
 g.beginPath();g.moveTo(12,-1);g.bezierCurveTo(36,-4,44,-22,60,-13);
 g.bezierCurveTo(47,-13,44,-4,12,-1);g.fillStyle='#efbe6a';g.fill();
 g.beginPath();g.arc(99,-6,1.7,0,TAU);g.fill();
 g.translate(65,-18);glint(g,0,0,8+2*Math.sin(t*1.6));g.restore()
}
function dedication(g,msg,w,h,y,t){
 g.save();g.translate(w/2,y);
 const size=Math.max(15,Math.min(w*.047,h*.034)),cap=w*.74;
 g.font=size+'px KaiTi,STKaiti,SimSun,serif';g.textAlign='center';g.textBaseline='middle';
 g.letterSpacing=(size*.14)+'px';
 const span=Math.min(cap,g.measureText(msg).width),gap=size*.62,arm=Math.min(size*2.25,(w-span)/2-gap-7);
 g.shadowColor='#000d20';g.shadowBlur=5;g.fillStyle='#ffe5af';g.fillText(msg,0,0,cap);
 g.shadowBlur=0;
 for(const sign of [-1,1]){
  g.save();g.scale(sign,1);g.translate(span/2+gap,0);
  const gold=g.createLinearGradient(0,0,arm,0);gold.addColorStop(0,'#ffda83');gold.addColorStop(1,'#d5933400');
  g.fillStyle=gold;g.fillRect(6,-.55,arm,1.1);
  g.beginPath();g.moveTo(0,-size*.15);g.lineTo(size*.11,0);g.lineTo(0,size*.15);g.lineTo(-size*.11,0);g.fill();
  g.globalAlpha*=.7+.3*Math.sin(t*1.8);glint(g,arm*.62,0,size*.16);g.restore()
 }
 g.restore()
}
function winterWish(f,s,w,h,name){
 if(s.lit<2.1||s.close>.22)return;
 const p=smooth((s.lit-2.1)/1.25),t=s.still?0:s.lit-2.1;
 const title='Merry Christmas',y=h*(w<h?.16:.102);
 f.save();f.globalAlpha=p*(1-smooth(s.close/.22));f.translate(w/2,y+(1-p)*12);
 f.font='100px WinterScript,Georgia,serif';f.textAlign='left';f.textBaseline='alphabetic';
 const m=f.measureText(title),W=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,H=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
 const k=Math.min(w*.765/W,h*.112/H,h*.66/W),width=W*k,height=H*k;
 const x=-W/2+m.actualBoundingBoxLeft,base=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
 f.save();f.scale(k,k);f.lineJoin='round';
 f.shadowColor='#08050b';f.shadowBlur=7;f.strokeStyle='#713e0e';f.lineWidth=1.85;f.strokeText(title,x,base+1);
 f.shadowColor='#f5a13188';f.shadowBlur=5;f.fillStyle=metallic(f,0,H*.55);f.fillText(title,x,base);
 f.shadowBlur=0;f.strokeStyle='#ffe29a';f.lineWidth=.54;f.strokeText(title,x,base);
 const shine=((t*.17)%1)*1.42-.21,xx=(shine-.5)*W;
 const sweep=f.createLinearGradient(xx-41,0,xx+41,-13);
 for(const [a,c] of [[0,'#fff6ce00'],[.5,'#fffde9dd'],[1,'#fff6ce00']])sweep.addColorStop(a,c);
 f.fillStyle=sweep;f.fillText(title,x,base);f.restore();
 const arm=Math.min(width*.165,(w-width)*.38);
 for(const sign of [-1,1])flourish(f,sign*(width*.5+arm*.14),height*.08,arm,sign,t);
 f.translate(-w/2,-y);dedication(f,name+'，圣诞快乐',w,h,y+height*.55+Math.max(18,h*.029),t);
 f.restore()
}

// The same glyph metrics drive the spark targets and their fine gold rims.
function yearGlyphs(g,outline=false){
 g.font='600px "Times New Roman",serif';g.textBaseline='alphabetic';g.textAlign='left';
 for(let i=0;i<4;i++){
  const ch='2027'[i],m=g.measureText(ch);
  g.save();g.translate(512*i+30,6);g.scale(452/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),626/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));
  if(outline)g.strokeText(ch,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);
  else g.fillText(ch,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);
  g.restore()
 }
}
function yearFinish(g,box,w,h,t,name){
 const arm=Math.min(box.width*.137,(w-box.width)*.33);
 g.save();g.translate(box.x,box.y);g.scale(box.width/2048,box.height/640);
 g.strokeStyle=metallic(g,320,320);g.lineWidth=1.8;g.lineJoin='round';g.globalAlpha*=.78;yearGlyphs(g,true);g.restore();
 for(const sign of [-1,1])flourish(g,w/2+sign*(box.width*.5+arm*.04),box.y+box.height*.58,arm,sign,t);
 dedication(g,name+'，新年快乐',w,h,box.y+box.height+Math.max(16,h*.028),t)
}

// Draw fireworks behind the architecture. The same sky is sampled by the river.
export function theatre(sky,front,ny,name,rand,sound,isMobile=false){
 if(!ny)document.fonts?.load('100px WinterScript').catch(()=>{});
 const c=sky.getContext('2d'),f=front.getContext('2d'),sled=sleighArt(),curtain=northernLights(isMobile);
 const gold=sled.getContext('2d');gold.globalCompositeOperation='source-in';gold.fillStyle=metallic(gold,115,120);gold.fillRect(0,0,820,240);
 const flakes=Array.from({length:12},(_,i)=>[i*.618%1,i*.317%1,3+(i%4)*1.5]);
 const stars=Array.from({length:isMobile?130:270},()=>[rand(),rand(),rand(),rand()*6]),snow=Array.from({length:isMobile?85:155},()=>[rand(),rand(),rand(),rand()*6]);
 const show=ny?fireworks(rand,sound,isMobile):null,plate=new Image(),key=ny?'quay':'valley';
 plate.src=window.IMAGES[key];let flash=0,warmed=false,dead=false,warmTimer=0;
 const constellation=ny?yearSparks(show.getInk,show.getEngine,isMobile):null;
 const lanterns=ny?Array.from({length:isMobile?8:14},(_,i)=>{const side=i%2===0;return {x:side?(.04+rand()*.21):(.75+rand()*.21),p:rand(),sp:.018+rand()*.022,sz:.58+rand()*.72,sway:rand()*TAU}}):[];
 const dust=ny?Array.from({length:isMobile?32:75},()=>[rand(),rand(),rand(),rand()*TAU]):[];
 const orbs=ny?Array.from({length:isMobile?4:8},(_,i)=>[(i%2===0?.08+.22*rand():.70+.22*rand()),rand(),18+rand()*26,rand()*TAU]):[];
 function paint(s,w,h,dt){
  let t=s.time,L=Math.min(w,h),a=s.lit;
  for(let [ctx,cv] of [[c,sky],[f,front]]){ctx.setTransform(cv.width/w,0,0,cv.height/h,0,0);ctx.clearRect(0,0,w,h)}
  const bg=c.createRadialGradient(w*.5,h*.57,0,w*.5,h*.57,Math.max(w*.59,h*.71));bg.addColorStop(0,ny?'#42446a':'#2b535a');bg.addColorStop(.56,ny?'#101938':'#0d2734');bg.addColorStop(1,'#030815');c.fillStyle=bg;c.fillRect(0,0,w,h);
  if(plate.naturalWidth){
   const H=Math.min(h,w*.72),Y=(h-H)*.52;
   c.fillStyle=ny?'#050c23':'#031721';c.fillRect(0,0,w,h);
   c.save();c.globalAlpha=ny?.85:.94;c.drawImage(plate,0,Y,w,H);c.restore();
   if(H<h){for(let [edge,dir] of [[Y,1],[Y+H,-1]]){let g=c.createLinearGradient(0,edge,0,edge+dir*H*.22);g.addColorStop(0,ny?'#050c23':'#031721');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,edge-dir,w,dir*(H*.22+2))}}
   c.save();c.translate(w*(.5+(w/h>=1.36?.176*s.dial:0)),h*(.855+(w/h<1.36?.115*s.dial:0)));c.scale(Math.min(w*.49,h*.69),h*.082);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#01030aee');g.addColorStop(.57,'#01030ac4');g.addColorStop(1,'#01030a00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  if(s.unfold>=.8)curtain(c,w,h,s.still?0:t,ny,ny?.105:.31+.19*smooth(a/3));
  if(ny)glow(c,w*.5,h*.6,w*.41,'rgba(255,151,59,'+(.07+.17*flash)+')');
  for(const [x,y,r,b] of stars){c.globalAlpha=.45+.37*Math.sin(t*.8+b);c.fillStyle='#fff1c8';if(r>.955)star(c,x*w,y*h,2.3,4);else c.fillRect(x*w,y*h,.5+1.2*r,.5+1.2*r)}c.globalAlpha=1;
  if(!ny){
   // Low, slow veils in the valley leave the star and inscription clear.
   c.save();c.globalCompositeOperation='screen';c.globalAlpha=.115;
   for(let j=0;j<4;j++){c.save();c.translate(w*(.13+j*.26+.065*Math.sin(t*.11+j)),h*(.57+.055*Math.cos(t*.14+j)));c.scale(1,.19);glow(c,0,0,L*.54,'#8cb7da');c.restore()}c.restore();
   const x=w*(w<h?.83:.82),y=h*(w<h?.085:.134),r=L*.042;glow(c,x,y,r*3.2,'rgba(255,218,132,.38)');c.fillStyle='#ffe9b4';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
   if(a>=0){
    let q=s.still?.72:((Math.max(0,a-.65))%16)/12,sw=Math.min(w*.38,L*.42)*(.64+.44*Math.sin(Math.PI*Math.min(q,1)));
    // Keep the sleigh below the dedication as it passes the centre, then climb toward the moon.
    const route=u=>[mix(-sw*.65,w+sw*.65,u),h*((w<h?.322:.276)+.016*Math.sin(u*TAU)-.19*smooth((u-.65)/.32))];
    let [sx,sy]=route(q);c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<440;i++){
     let v=i/440,[px,py]=route(q-v*.24);px-=sw*.41;py+=sw*.07+v*v*L*.07+Math.sin(i*13+t)*v*L*.034;
     c.globalAlpha=(1-v)*(.61+.38*Math.sin(i+t*4));c.fillStyle=i%4?'#ffc041':'#fff9ce';let r=.8+2*(1-v);c.fillRect(px,py,r,r);if(i%21===0)glint(c,px,py,7);if(i%7===0)glow(c,px,py,10,'#ffae38')
    }
    c.restore();c.save();c.translate(sx,sy);c.rotate(-.13*Math.sin(q*TAU+.8));c.shadowColor='#ffc461';c.shadowBlur=8;c.drawImage(sled,-sw/2,-sw*.15,sw,sw*.293);c.restore();
    winterWish(f,s,w,h,name)
   }
   if(!s.still)for(let [x,y,r] of flakes){
    let px=(x*w+24*Math.sin(t*.42+r)+t*8)%(w+24)-12,py=(y*h+t*(32+4*r))%(h+32)-16;
    let size=r*L/610,blur=f.createRadialGradient(px,py,0,px,py,size);
    blur.addColorStop(0,'#fffbe352');blur.addColorStop(1,'#fffbe300');f.fillStyle=blur;f.fillRect(px-size,py-size,2*size,2*size)
   }
   for(let [x,y,z,b] of snow){let px=(x*w+13*Math.sin(b+t*.43)+t*(2+z*4))%(w+10),py=(y*h+t*(12+z*27))%(h+12)-6;f.globalAlpha=.24+z*.43;f.fillStyle='#fffaf1';f.beginPath();f.arc(px,py,.4+1.6*z*z,0,TAU);f.fill()}f.globalAlpha=1;
  }
  if(ny){
   if(!warmed&&s.unfold>=1){warmed=true;warmTimer=setTimeout(()=>{if(!dead)show.ensureEngine()},400)}
   // Periodic champagne shooting star gliding across upper night sky
   if(!s.still){
    const cycle=t%7.2;
    if(cycle>.6&&cycle<1.65){
     const q=(cycle-.6)/1.05,mx=mix(w*.08,w*.52,q),my=mix(h*.07,h*.23,q),len=L*.17;
     const a=Math.sin(Math.PI*q)*.85;
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;
     const sg=c.createLinearGradient(mx-len,my-len*.36,mx,my);
     sg.addColorStop(0,'rgba(255,220,140,0)');sg.addColorStop(.8,'rgba(255,232,168,.55)');sg.addColorStop(1,'rgba(255,250,224,.98)');
     c.strokeStyle=sg;c.lineWidth=Math.max(1.2,L/520);c.lineCap='round';
     c.beginPath();c.moveTo(mx-len,my-len*.36);c.lineTo(mx,my);c.stroke();
     glow(c,mx,my,12*L/860,'rgba(255,238,180,.9)');c.restore();
    }
   }
   // Warm floating wish lanterns strictly on flanks; fade in only AFTER countdown finishes so dial stays clean!
   const lanternVis=s.counting||s.dial>.05?0:smooth(s.lit/1.2);
   if(lanternVis>.01)for(const lt of lanterns){
    const u=(lt.p+(s.still?0:t*lt.sp))%1;
    const lx=lt.x*w+Math.sin((s.still?0:t*.7)+lt.sway)*18*(L/900);
    const ly=h*(.70-.66*u);
    const fade=Math.sin(Math.PI*u);
    const rw=(11+11*lt.sz)*(L/900),rh=rw*1.32;
    const flicker=s.still?1:(.84+.16*Math.sin(t*4.5+lt.sway));
    c.save();c.globalAlpha=lanternVis*fade*(.58+.28*lt.sz)*flicker;
    glow(c,lx,ly,rw*3.1,'rgba(255,152,48,.38)');
    const lg=c.createLinearGradient(lx,ly-rh/2,lx,ly+rh/2);
    lg.addColorStop(0,'#ffaa48');lg.addColorStop(.62,'#ffdf8e');lg.addColorStop(1,'#fff9d6');
    c.fillStyle=lg;
    c.beginPath();
    c.moveTo(lx-rw*.38,ly-rh*.5);
    c.quadraticCurveTo(lx,ly-rh*.62,lx+rw*.38,ly-rh*.5);
    c.quadraticCurveTo(lx+rw*.56,ly,lx+rw*.24,ly+rh*.48);
    c.lineTo(lx-rw*.24,ly+rh*.48);
    c.quadraticCurveTo(lx-rw*.56,ly,lx-rw*.38,ly-rh*.5);
    c.closePath();c.fill();
    c.fillStyle='#fffbe8';c.beginPath();c.arc(lx,ly+rh*.22,rw*.18,0,TAU);c.fill();
    c.restore();
   }
   dial(f,s,w,h);flash=show.paint(c,s,w,h,f);
   // Subtle floating champagne stardust & soft bokeh orbs in foreground
   if(s.unfold>=.85){
    f.save();f.globalCompositeOperation='lighter';
    for(const [dx,dy,dz,dp] of dust){
     const u=(dy+(s.still?0:t*(.012+dz*.02)))%1;
     const px=dx*w+Math.sin((s.still?0:t*.5)+dp)*14*(L/900),py=h*(1.02-1.06*u);
     const al=Math.sin(Math.PI*u)*(.20+.38*dz)*(.7+.3*Math.sin((s.still?0:t*2.1)+dp));
     f.globalAlpha=al;f.fillStyle=dz>.72?'#fff6cf':'#ffc96c';
     const rs=Math.max(.7,(.7+dz*1.7)*(L/900));
     f.beginPath();f.arc(px,py,rs,0,TAU);f.fill();
    }
    for(const [ox,oy,or,op] of orbs){
     const u=(oy+(s.still?0:t*.01))%1;
     const px=ox*w+Math.sin((s.still?0:t*.28)+op)*22,py=h*(1.04-1.08*u);
     f.globalAlpha=Math.sin(Math.PI*u)*.11;
     glow(f,px,py,or*(L/900),'#ffd482');
    }
    f.restore();
   }
  }
  else flash=a<0?0:Math.exp(-(((a-1.12)/.29)**2))*.56;
  if(ny&&a>=0&&s.close<.24)constellation(f,s,w,h,name,show.seeds);
  return flash
 }
 return {paint,reset:()=>show?.reset(),launch:(x,y)=>show?.launch(x,y),salvo:()=>show?.salvo(),dispose:()=>{dead=true;clearTimeout(warmTimer);show?.getEngine()?.dispose()}}
}

// The first two shells lend their actual outward trajectories to the inscription.
// In the second half of the flight the tangent bends towards the digit.
export function yearPoint(p,t,w,h,box,source){
 const age=Math.max(0,t-source.at-p.delay),u=clamp((age-p.free)/p.flight),q=smooth(u);
 const v=Math.min(age,p.free+.58),d=source.r*Math.min(w,h)*(w<h?1.06:1.14);
 const travel=d*p.speed*(1-Math.exp(-2.3*v)),a=source.turn;
 const x=source.x*w+travel*(p.dx*Math.cos(a)-p.dy*Math.sin(a));
 const y=source.y*h+travel*(p.dx*Math.sin(a)+p.dy*Math.cos(a))+d*(source.k===0?.114:.086)*v*v;
 const bend=Math.sin(Math.PI*u),curl=p.swirl*bend;
 // Bend inwards below the top edge. Preserve the original shell and exact landing positions.
 const target=box.y+box.k*p.y,raw=mix(y,target,q)-bend*d*(.08+.15*p.swirl)+curl*d*.16*Math.sin(6*u+p.seed);
 const ceiling=h*.028+box.k*(5+9*(1+Math.sin(p.seed))),soft=h*.036;
 const safe=raw+soft*Math.log1p(Math.exp(Math.min(60,(ceiling-raw)/soft)));
 return [mix(x,box.x+box.k*p.x,q)+curl*d*.32,mix(raw,safe,smooth(u*3)*(1-smooth((u-.66)/.34))),u]
}
function yearSparks(getInk,getEngine,isMobile=false){
 let seed=20270101;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sprite=['#ffad33','#ffe88c','#fff6de'].map(col=>{
  const cv=canvas(48),g=cv.getContext('2d'),r=g.createRadialGradient(24,24,0,24,24,24);
  for(const [v,k] of [[0,'#ffffff'],[.1,'#fff8cf'],[.19,col],[.31,col+'84'],[.58,col+'20'],[1,col+'00']])r.addColorStop(v,k);
  g.fillStyle=r;g.fillRect(0,0,48,48);return cv
 });
 let dots=null;
 let bound=false;
 return (g,s,w,h,name,sources)=>{
  const ink=getInk(),engine=getEngine();if(!ink)return;
  if(!dots){
   dots=[];
   for(let i=0;i<ink.length;i+=(isMobile?64:32)){
    dots.push({x:ink[i]*290.4,y:ink[i+1]*80,side:+(ink[i]>.5),ray:Math.floor(rand()*250),seed:rand()*TAU,
     free:.71+rand()*.49,flight:1.79+rand()*.55,swirl:rand()*2-1,hot:rand(),size:.65+rand()*.8})
   }
  }
  const t=s.still?5:s.lit-gatherAt,L=Math.min(w,h),box=yearBox(w,h),k=box.k;
  if(t<0||!sources[0]||!sources[1])return;
  if(!bound){
   for(const p of dots){
    const [x,y,z,v,b]=sources[p.side].rays[p.ray],inner=p.ray%5===0;
    p.dx=x;p.dy=y;p.delay=inner?.15:.045*b;p.speed=(.79+.34*v)*(1+.13*z)*(inner?.49:1)
   }bound=true
  }
  const settle=smooth((t-2.55)/.74),pulse=s.still?0:Math.exp(-(((t-3.29)/.21)**2));
  const end=t>3.8;
  g.save();g.globalAlpha=1-smooth(s.close/.24);
  if(t>1.5){
   g.save();g.translate(w*.5,box.y+47*k);g.scale(197*k,66*k);
   const a=g.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,'#040b22c4');a.addColorStop(1,'#040b2200');
   g.globalAlpha*=smooth((t-1.5)/1.45);g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
  }
  g.globalCompositeOperation='lighter';const alpha=g.globalAlpha;
  if(engine?.available()){
   if(t>.55){engine.begin(g,w,h);engine.year(t,sources);engine.flush(g)}
   // A handful of bright flares travel across the already settled gold.
   for(let i=0;i<(isMobile?42:84)&&t>2.95;i++){
    const a=ink[i*4],b=ink[i*4+1],phase=ink[i*4+2]*TAU;
    const shine=Math.pow(.5+.5*Math.cos(t*2.6+phase),19),crest=Math.exp(-(((t-3.38-a*.68)*6)**2));
    const power=(.64*shine+.72*crest)*smooth((t-2.95)/.61);
    if(power<.13)continue;
    const x=box.x+a*box.width,y=box.y+b*box.height;
    g.globalAlpha=alpha*power*.32;glow(g,x,y,k*16,'#ff9324');
    g.globalAlpha=alpha*power;glint(g,x,y,k*(3+7*power))
   }
  }else for(let i=0;i<dots.length;i++){
   const p=dots[i],src=sources[p.side];if(t<src.at+p.delay+.16)continue;
   const [x,y,u]=end?[box.x+k*p.x,box.y+k*p.y,1]:yearPoint(p,t,w,h,box,src);
   const flicker=.5+.5*Math.sin(p.seed+t*(3+4*p.hot)),lit=p.hot>.9;
   const r=Math.max(2.2,k*(lit?7.2:3.65))*p.size*(.84+.26*flicker+.33*pulse);
   const img=sprite[p.hot>.93?2:p.hot>.62?1:0];
   g.globalAlpha=alpha*((.21+.54*flicker+.19*pulse)*(1-.36*settle))*(.14+.86*smooth(u*4));
   if(u>.01&&u<.98&&i%3===0){
    const [bx,by]=yearPoint(p,t-.069,w,h,box,src);
    g.strokeStyle=p.hot>.65?'#fff2b978':'#ffb03773';g.lineWidth=Math.max(.42,k*.57);
    g.beginPath();g.moveTo(bx,by);g.lineTo(x,y);g.stroke()
   }
   g.drawImage(img,x-r/2,y-r/2,r,r);
   if(i%109===0&&u>.96&&flicker>.72)glint(g,x,y,k*(3+8*(flicker-.72)+6*pulse));
   if(end&&!s.still&&i%31===0){
    const drop=(t*.37+p.hot)%1;g.globalAlpha*=.72*(1-drop);
    g.drawImage(img,x+k*5*Math.sin(drop*5+p.seed),y+k*24*drop*drop,r*.64,r*.64)
   }
  }
  g.globalAlpha=alpha;
  if(pulse>.01){g.globalAlpha*=pulse*.44;glow(g,w*.5,box.y+48*k,104*k,'#ffbd56')}
  g.restore();
  if(t>3.52){
   const q=smooth((t-3.52)/.94);
   g.save();g.globalAlpha=q*(1-smooth(s.close/.24));yearFinish(g,box,w,h,t,name);g.restore()
  }
 }
}
// Adapted from 星夜 V21 / 引入 / burst.vert, year.vert and dot.frag.
// Sample the ink, including the broad downstrokes and the fine serifs, once.
export function yearBox(w,h){
 const height=Math.min(h*.171,w*.205),width=height*3.63;
 return {x:(w-width)/2,y:h*(w/h<.64?.094:w<h?.064:.026),width,height,k:height/80}
}
function yearInk(isMobile=false){
 const cv=canvas(2048,640),g=cv.getContext('2d',{willReadFrequently:true});
 yearGlyphs(g);
 const px=g.getImageData(0,0,2048,640).data,points=new Float32Array((isMobile?22000:56000)*4);
 let seed=2027;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<points.length;i+=4){
  let x,y;do{x=rand();y=rand()}while(px[4*((x*2048|0)+2048*(y*640|0))+3]<128);
  const dust=i%32===0?.016:.001;
  points[i]=x+(rand()-.5)*dust;points[i+1]=y+(rand()-.5)*dust*3.63;
  points[i+2]=rand();points[i+3]=rand()
 }
 return points
}
const sparkVertex=`#version 300 es
precision highp float;
layout(location=0) in vec4 ink;
uniform vec2 size;
uniform vec4 shell,leftBank,rightBank,box;
uniform float clock,turn,turnL,turnR,px;
uniform int mode,hue;
out vec3 light;
const float tau=6.2831853;
float hash(float x){return fract(sin(x*17.13+1.37)*43758.545);}
vec2 polar(float a){return vec2(cos(a),sin(a));}
vec3 ray(float i,float rot){
 float z=1.-2.*(i+.5)/420.;
 return vec3(polar(i*2.399963+rot)*sqrt(max(0.,1.-z*z)),z);
}
vec2 flight(vec4 b,float rot,float i,float age,bool willow){
 vec3 dir=ray(i,rot);float v=hash(i+13.),m=hash(i+77.);
 float r=(.75+.37*v)*(1.-exp(-2.43*age))*(mod(i,6.)<1.?.52:1.);
 float depth=1./(1.-.27*dir.z*r);
 return b.xy+b.z*depth*(dir.xy*r+vec2(.019,(willow?.163:.097)+m*.034)*age*age);
}
void main(){
 float id=float(gl_VertexID);vec2 p;float radius;
 if(mode>0){
  float n=ink.z,m=ink.w,phi=tau*n*53.;
  bool right=ink.x>.5;if(hash(id+47.)>.965)right=!right;
  vec4 b=right?rightBank:leftBank;float rot=right?turnR:turnL;
  // Follow selected grains back in time so each ribbon ends at its own moving tip.
  float lag=float(gl_InstanceID)/71.;
  float localTime=clock-.34*lag;
  float i=floor(420.*hash(id+63.)),age=max(0.,b.w-.34*lag);
  float u=smoothstep(.76+.57*m,2.91+.61*n,age);
  vec2 from=flight(b,rot,i,min(age,1.28+.42*m),true);
  vec2 dest=box.xy+box.zw*ink.xy;
  float curl=sin(u*3.14159265),s=box.w;
  // Suspended embers bank into the lettering in a broad wave, then lock in place.
  p=mix(from,dest,u)+curl*s*(vec2(.31*sin(phi+localTime*1.7),.43*cos(phi+localTime*1.7))+
     vec2((right?-1.:1.)*.22*sin(u*tau),-.38+.52*sin(ink.x*tau+u*3.1)));
  float floorY=size.y*.024+s*(.04+.24*m);
  p.y=mix(p.y,floorY+max(0.,p.y-floorY)+s*.12*exp(-abs(p.y-floorY)/(s*.12)),smoothstep(0.,.4,u)*(1.-smoothstep(.68,1.,u)));
  float shimmer=.55+.45*sin(clock*(2.+n*5.)+phi);
  float crest=exp(-pow(abs((clock-3.38-ink.x*.68)*6.),2.));
  float glitter=pow(shimmer,14.)*step(.94,m);
  light=mix(vec3(1.,.24,.019),vec3(1.,.78,.32),n)*(.21+.79*shimmer);
  light*=smoothstep(.56,1.23,age)*(.082+.28*u+.13*crest+1.3*glitter+.20*curl);
  radius=(1.45+2.6*m*m*m+glitter*7.+crest*1.3)*(.9+.22*u)+1.05*curl;
  if(mode==2){
   float dust=hash(id+lag*31.),head=exp(-lag*19.);
   p+=s*.021*lag*polar(phi+31.*dust);
   float glow=smoothstep(.018,.26,u)*(1.-smoothstep(.73,1.,u));
   light=mix(vec3(1.,.29,.024),vec3(1.,.82,.36),head+.16*m)*glow*(.35+.65*dust)*(.43+1.45*head)*pow(1.-lag,1.5);
   radius=3.6+4.2*head+2.1*dust;
  }
 }else{
  float i=floor(id/112.),k=mod(id,112.)/111.,b=hash(i+13.),m=hash(i+77.),grain=hash(id+4.);
  bool willow=hue==0;float age=shell.w;
  float lag=k*min(age,.29+.39*b+age*(willow?.62:.34));
  float a=max(0.,age-lag);
  p=flight(shell,turn,i,a,willow);
  p+=shell.z*k*vec2(.016*(grain-.5)+.004*sin(a*24.+i),.039*grain*k);
  float front=exp(-k*24.),tw=.23+.77*pow(.5+.5*sin(21.*age+i+grain*5.),4.);
  float life=(willow?3.04:2.54)*(.65+.43*m);
  float fade=(1.-smoothstep(.46*life,life,age))*smoothstep(0.,.12,age);
  vec3 gold=mix(vec3(1.,.24,.019),vec3(1.,.72,.24),m);
  vec3 col=hue==0?gold:hue==1?vec3(1.,.065,.15):hue==2?vec3(.095,.56,1.):hue==3?vec3(.52,.13,1.):mix(vec3(1.,.37,.12),vec3(.64,.81,1.),m);
  if(mod(i,6.)<1.)col=hue==0?vec3(1.,.16,.09):gold;
  if(b>.94)col=vec3(1.,.84,.49);
  // Delayed crackling tips break away from the parent strand.
  if(m>.86&&k>.45&&age>.89){
   float j=floor(k*17.),v=age-.89;
   p=flight(shell,turn,i,.89,willow)+shell.z*(polar(j*2.4+i)*(.09+.065*b)*(1.-exp(-4.*v))*(.83+.17*grain)+vec2(.01,.19)*v*v);
   col=gold;fade*=1.-smoothstep(.22,.95,v);tw*=2.;
  }
  light=mix(col,vec3(1.,.81,.48),front*.29)*fade*(.36+tw)*(.49+.86*front)*(1.-.78*k);
  light*=mix(.53,1.,smoothstep(.12,.74,age));
  radius=(3.8+3.5*b+3.3*front+step(.981,grain)*tw*6.)*(1.-.34*k);
 }
 gl_Position=vec4(p/size*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 gl_PointSize=max(1.25,radius*px);
}`;
function sparkEngine(ink,isMobile=false){
 const RAYS=isMobile?220:420,TAIL=isMobile?60:112,RIB_N=isMobile?160:320,RIB_L=isMobile?36:72,PX_BOOST=isMobile?1.24:1;
 const vsrc=sparkVertex.replace(/420\./g,RAYS+'.').replace(/112\./g,TAIL+'.').replace(/111\./g,(TAIL-1)+'.').replace(/71\./g,(RIB_L-1)+'.');
 const cv=canvas(1),gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,preserveDrawingBuffer:false});
 if(!gl)return null;
 const program=gl.createProgram();
 try{
  for(const [type,src] of [[gl.VERTEX_SHADER,vsrc],[gl.FRAGMENT_SHADER,`#version 300 es
   precision highp float; in vec3 light;out vec4 frag;
   void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;vec3 rgb=light*exp(-4.8*d);frag=vec4(rgb,max(rgb.r,max(rgb.g,rgb.b)));}`]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 }catch(e){console.warn('Canvas spark fallback',e);gl.getExtension('WEBGL_lose_context')?.loseContext();return null}
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,ink,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
 gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 const U=Object.fromEntries('size shell leftBank rightBank box clock turn turnL turnR px mode hue'.split(' ').map(k=>[k,gl.getUniformLocation(program,k)]));
 let w,h,L,scale,sScale;
 return {
  available:()=>!gl.isContextLost(),
  begin(g,x,y){
   w=x;h=y;L=Math.min(w,h);scale=g.canvas.width/w;sScale=isMobile?Math.min(1.75,scale):scale;
   const W=Math.round(w*sScale),H=Math.ceil(h*sScale*.74);
   if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
   gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT);
   gl.uniform2f(U.size,w,H/sScale);gl.uniform1f(U.px,Math.max(.53,L/1080)*sScale*PX_BOOST)
  },
  shell(e,age){
   gl.uniform1i(U.mode,0);gl.uniform1i(U.hue,e.k);gl.uniform1f(U.turn,e.turn);
   gl.uniform4f(U.shell,e.x*w,e.y*h,e.r*L*(w<h?1.06:1.14),age);
   gl.drawArrays(gl.POINTS,0,RAYS*TAIL)
  },
  year(t,seeds){
   const b=yearBox(w,h);
   gl.uniform1i(U.mode,1);gl.uniform1f(U.clock,t);gl.uniform4f(U.box,b.x,b.y,b.width,b.height);
   gl.uniform1f(U.px,b.height*sScale*PX_BOOST/185);
   seeds.forEach((e,i)=>{gl.uniform1f(i?U.turnR:U.turnL,e.turn);gl.uniform4f(i?U.rightBank:U.leftBank,e.x*w,e.y*h,e.r*L*(w<h?1.06:1.14),t-e.at)});
   gl.drawArrays(gl.POINTS,0,ink.length/4);
   if(t>.72&&t<3.95){gl.uniform1i(U.mode,2);gl.drawArraysInstanced(gl.POINTS,0,RIB_N,RIB_L)}
  },
  flush(g){g.save();g.globalCompositeOperation='lighter';g.drawImage(cv,0,0,w,cv.height/sScale);g.restore()},
  dispose(){gl.getExtension('WEBGL_lose_context')?.loseContext()}
 }
}
