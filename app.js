const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),btn=(a,t,c='soft')=>'<button type="button" class="'+c+'" data-do="'+a+'">'+t+'</button>',actions=(...b)=>'<div class="actions">'+b.join('')+'</div>',svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>',pen=svg('<path d="m4 16 13-13 4 4-13 13-5 1zM14 6l4 4"/>'),symbols={star:'<path d="M12 1l2.8 7.3 7.9.5-6 5 2 7.7-6.7-4.2-6.7 4.2 2-7.7-6-5 7.9-.5z"/>',tree:'<path d="M12 2 5 11h3l-5 7h18l-5-7h3zM12 18v4"/>',moon:'<path d="M18 19A10 10 0 0 1 8 3a10 10 0 1 0 10 16zM17 3v8m-4-4h8"/>'},NY=Date.parse('2027-01-01T00:00:00+08:00'),names={xmas:'圣诞小镇',ny:'跨年烟火',both:'双节来信'},defaults={xmas:'愿今晚的雪，落在你窗外。愿这一盏盏亮起的灯，替我陪你过圣诞。\n\n圣诞快乐！',ny:'新年的第一束烟花，送给你。\n\n愿你在 2027 年，常有期待，也常有意外的欢喜。新年快乐！'},defaultSpec=()=>({mode:'frame',photo:'',zoom:1,panX:0,panY:0,filter:'none',title:'',subtitle:'',stickers:[]}),empty=()=>({theme:'both',to:'',from:'',message:defaults.xmas,second:defaults.ny,openAt:'',photo:'',voice:'',music:'bells',color:'green',stamp:'star',coverXmas:'',coverNy:'',coverSpecs:{xmas:defaultSpec(),ny:defaultSpec()}}),offline=window.WINTER_LETTER;
let draft=empty(),letter,theme,world,timer,epoch=0,preview=false,editing=false,offset=0,track='bells',ctx,loop,playing=false,muted=false,rec,stream,recordTimer,toastTimer,busy=false;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),now=()=>Date.now()+offset;
function toast(s){let n=$('#toast');if(modal.open){modal.append(n);n.style.position='fixed';n.style.bottom='24px';n.style.left='50%';n.style.transform='translateX(-50%)';n.style.width='max-content';n.style.maxWidth='min(88vw,440px)';n.style.zIndex='20'}else{document.body.append(n);n.removeAttribute('style')}n.textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{n.textContent='';n.removeAttribute('style');document.body.append(n)},2800)}
function pop(title,html){modal.className='';modal.removeAttribute('aria-label');document.body.append($('#toast'));modal.innerHTML=btn('close','×','close')+'<h2>'+title+'</h2>'+html;modal.querySelector('.close').ariaLabel='关闭';if(!modal.open)modal.showModal();modal.scrollTop=0}
// The ornament and fairy lights are anchored to the photographed desk.
let stopDesk=()=>{};
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
// All entry points play the user-triggered opening. A previous visit's
// reduced setting must not silently skip the cover on the next visit.
let motionChoice='full';
const reduced=()=>motionChoice?motionChoice==='less':systemMotion.matches;
const quietDesk=()=>reduced()||systemMotion.matches;
const motionButton=document.createElement('select');
motionButton.id='motionChoice';motionButton.setAttribute('aria-label','翻页动画');
motionButton.innerHTML='<option value="">跟随系统</option><option value="full">立体展开</option><option value="light">兼容纸雕</option><option value="less">精简动画</option>';
$('#sound').before(motionButton);
function showMotion(){
 document.documentElement.dataset.motion=reduced()?'less':'full';
 document.documentElement.dataset.deskMotion=quietDesk()?'less':'full';
 motionButton.options[0].textContent=motionChoice?'跟随系统':reduced()?'自动 · 精简':'自动 · 立体';
 motionButton.value=motionChoice;
 motionButton.title='选择翻页动画'+(motionChoice?'':'（当前跟随系统）');
}
motionButton.onchange=()=>{
 motionChoice=motionButton.value;
 showMotion();stopDesk();lightDesk();
 toast(reduced()?'已切换为精简动画':motionChoice==='light'?'已开启兼容纸雕':'已开启立体展开，设备不支持时自动使用兼容纸雕');
};
systemMotion.addEventListener('change',showMotion);showMotion();
function lightDesk(){
 stopDesk();
 const host=document.querySelector('.home,.post');if(!host)return;
 const cv=document.createElement('canvas');cv.className='desk-light';cv.setAttribute('aria-hidden','true');host.prepend(cv);
 const g=cv.getContext('2d'),reduce=systemMotion;
 let id=0,last=-100,w,h,x=0,y=0,tx=0,ty=0;
 const mob=matchMedia('(pointer: coarse)').matches||Math.min(innerWidth,innerHeight)<=540;
 const flecks=Array.from({length:mob?52:165},(_,i)=>[Math.random(),Math.random(),Math.random(),i*2.39996]);
 const bulbs=[[.169,.042],[.25,.061],[.332,.012],[.502,.016],[.78,.068],[.846,.018],[.181,.136]];
 function size(){w=innerWidth;h=innerHeight;let d=Math.min(devicePixelRatio,1.5,2400/Math.max(w,h));cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);if(quietDesk())paint(0)}
 function move(e){tx=e.clientX/w-.5;ty=e.clientY/h-.5}
 function halo(X,Y,r,alpha,color='255,163,56'){let a=g.createRadialGradient(X,Y,0,X,Y,r);a.addColorStop(0,'rgba('+color+','+alpha+')');a.addColorStop(.38,'rgba('+color+','+alpha*.32+')');a.addColorStop(1,'rgba('+color+',0)');g.fillStyle=a;g.fillRect(X-r,Y-r,2*r,2*r)}
 function paint(t){
  g.clearRect(0,0,w,h);x+=(tx-x)*.045;y+=(ty-y)*.045;
  let W=Math.max(w,h*1672/941),H=W*941/1672,X=(w-W)*(w/h<.95?.095:.5),Y=(h-H)/2,L=Math.min(w,h);
  // A glint travels between the engraved centre and the tips of the snowflake.
  for(let [i,[a,b]] of [[.088,.247],[.112,.216],[.068,.168],[.054,.251]].entries()){
   const v=Math.pow(.5+.5*Math.cos(t*1.15+i*1.62),9),px=X+a*W,py=Y+b*H;
   halo(px,py,H*.026,.08+.27*v,'255,191,87');
   if(v>.1){g.save();g.translate(px,py);g.scale(H/940,H/940);g.globalAlpha=v*.76;g.fillStyle='#fff3b1';
    g.beginPath();g.moveTo(0,-12);g.lineTo(1,-1);g.lineTo(8,0);g.lineTo(1,1);g.lineTo(0,12);g.lineTo(-1,1);g.lineTo(-8,0);g.lineTo(-1,-1);g.fill();g.restore()}
  }
  bulbs.forEach(([a,b],i)=>{let u=(.5+.5*Math.cos(t*(1.3+i*.07)+i*4))**3;halo(X+W*a,Y+H*b,L*.056,.12+u*.55);halo(X+W*a,Y+H*b,L*.012,.2+u*.8,'255,240,178')});
  halo(w*(.4+x*.32),h*(.46+y*.35),L*.65,.12,'255,196,114');
  for(let [a,b,z,p] of flecks){
   let u=(b+t*(.009+z*.024))%1,px=a*w+L*.037*Math.sin(p+t*.43)+x*40*z,py=h*(1.05-1.1*u)+y*25*z;
   let edge=Math.abs(px/w-.5),v=Math.sin(Math.PI*u)*(.55+.45*Math.cos(p+t*(1+z)))*(edge>.26?1:.45),r=L/850;
   if(z>.91){halo(px,py,(6+23*z)*r,v*.16);continue}
   g.globalAlpha=v*.84;g.fillStyle='#ffdda0';g.beginPath();g.arc(px,py,Math.max(.55,(.5+z*1.7)*r),0,7);g.fill();
   if(z>.78&&v>.65){let k=9*r*(v-.65)*3;g.fillRect(px-.45,py-k,.9,2*k);g.fillRect(px-k*.68,py-.45,k*1.36,.9);halo(px,py,11*r,.48)}
   g.globalAlpha=1;
  }
 }
 function frame(t){if(!host.isConnected)return;if(t-last>(mob?42:32)){last=t;paint(t/1000)}if(!quietDesk())id=requestAnimationFrame(frame)}
 function restart(){cancelAnimationFrame(id);last=-100;frame(0)}
 size();restart();addEventListener('resize',size);addEventListener('pointermove',move);reduce.addEventListener('change',restart);
 stopDesk=()=>{cancelAnimationFrame(id);removeEventListener('resize',size);removeEventListener('pointermove',move);reduce.removeEventListener('change',restart);cv.remove();stopDesk=()=>{}}
}

function clear(){stopDesk();document.body.append(document.getElementById("toast"));epoch++;modal.close();clearInterval(timer);world?.dispose();world=null;document.body.classList.remove('night');editing=false;window.scrollTo(0,0)}
function center(s){clear();app.innerHTML='<section class="center">'+s+'</section>'}
function updateAudioHint(){const ub=document.querySelector('[data-do="unseal"].hint');if(ub)ub.textContent=playing||muted?'轻触火漆，拆信':'♪ 轻触火漆，开启音乐并拆信'}
function soundUI(){let b=$('#sound');b.innerHTML=svg('<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>'+(playing?'':'<path d="M3 3l18 18"/>'));b.ariaLabel=playing?'关闭音乐':'打开音乐';b.title=b.ariaLabel;b.classList.toggle('sound-nudge',!playing&&!muted);updateAudioHint()}
function tone(f,d,v,delay=0){if(!ctx)return;let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d+.04)}
let quietUntil=0;
const bgm=window.BGM_DATA?new Audio(window.BGM_DATA):null;
if(bgm){bgm.loop=true;bgm.preload='auto';bgm.volume=.75;window.__BGM=bgm}
let bgmFade=0,duckUntil=0,bgmUnlocked=false,bgmStarting=false,unlockArmed=false;
function fadeBgm(target,ms=350){
 if(!bgm)return;
 clearInterval(bgmFade);
 const start=bgm.volume,steps=12,stepMs=Math.max(16,Math.round(ms/steps));
 let k=0;
 bgmFade=setInterval(()=>{
  k++;const q=Math.min(1,k/steps);
  try{bgm.volume=Math.max(0,Math.min(1,start+(target-start)*q))}catch{}
  if(q>=1){clearInterval(bgmFade);if(target===0&&!playing)bgm.pause()}
 },stepMs);
}
function duckBgm(sec,level=.24){
 if(!bgm||!playing)return;
 duckUntil=Math.max(duckUntil,Date.now()+sec*1000);
 fadeBgm(level,180);
 setTimeout(()=>{if(playing&&Date.now()>=duckUntil-80)fadeBgm(.78,700)},sec*1000);
}
function onFirstGesture(e){
 if(e.target?.closest?.('#sound'))return;
 if(!muted&&!playing&&bgm)startBgm(true);
}
function armUnlock(){
 if(unlockArmed)return;unlockArmed=true;
 for(const ev of ['pointerdown','touchstart','click','keydown'])window.addEventListener(ev,onFirstGesture,{capture:true,passive:true});
}
function removeUnlock(){
 if(!unlockArmed)return;unlockArmed=false;
 for(const ev of ['pointerdown','touchstart','click','keydown'])window.removeEventListener(ev,onFirstGesture,{capture:true});
}
function startBgm(fromGesture=false){
 if(!bgm||muted||bgmStarting)return;
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }catch{}
 if(fromGesture){try{bgm.volume=.75}catch{}}
 bgmStarting=true;
 const p=bgm.play();
 if(p&&typeof p.then==='function'){
  p.then(()=>{
   bgmStarting=false;
   if(muted){bgm.pause();return}
   playing=true;bgmUnlocked=true;removeUnlock();
   if(!fromGesture){try{bgm.volume=.25}catch{};fadeBgm(.78,350)}
   else{try{bgm.volume=.78}catch{}}
   soundUI();
  }).catch(()=>{
   bgmStarting=false;playing=false;armUnlock();soundUI();
  });
 }else{
  bgmStarting=false;playing=true;bgmUnlocked=true;removeUnlock();soundUI();
 }
}
armUnlock();
function music(on){
 quietUntil=0;clearInterval(loop);
 if(on){
  if(bgm){startBgm(true);return}
  playing=true;
  ctx??=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  let i=0,notes=[76,79,84,83,79,76,74,72,74,77,81,79,76,74,72,67];let tick=()=>{if(ctx.currentTime<quietUntil)return;let n=notes[i%16],f=440*2**((n-69)/12);tone(f,2,.049);tone(f*3.01,1,.013);if(i%4===0)tone(f/4,3.3,.042);i++};tick();loop=setInterval(tick,490);
 }else{
  playing=false;
  ctx?.suspend();
  if(bgm)fadeBgm(0,260);
 }
 soundUI()
}
soundUI();
const BASE_IMAGES={xmas:window.IMAGES.xmas,ny:window.IMAGES.ny};
const pic=t=>window.IMAGES[t],mask={};
function cover(t,a){return '<button type="button" class="card '+t+'" data-do="'+a+'" aria-label="'+names[t]+'，'+(a==='turn'?'翻开贺卡':'体验拆信')+'"><img alt="'+names[t]+'" src="'+pic(t)+'"><span class="foil" style="mask-image:url('+ (mask[t]||'') +')"></span></button>'}
function refreshFoil(t){if((offline&&!window.IMAGES[t])||!window.IMAGES[t])return;let im=new Image();im.onload=()=>{let c=document.createElement('canvas');c.width=600;c.height=800;let g=c.getContext('2d');g.drawImage(im,0,0,600,800);let p=g.getImageData(0,0,600,800),d=p.data;for(let i=0;i<d.length;i+=4)d[i+3]=Math.max(0,Math.min(255,(d[i]-d[i+2]-14)*4,(d[i+1]-65)*3));g.putImageData(p,0,0);mask[t]=c.toDataURL();document.querySelectorAll('.'+t+' .foil').forEach(n=>{const u='url('+mask[t]+')';n.style.webkitMaskImage=u;n.style.maskImage=u})};im.src=pic(t)}
function syncCovers(src){if(offline)return;for(const [t,k] of [['xmas','coverXmas'],['ny','coverNy']]){const next=(src&&src[k])||BASE_IMAGES[t];if(window.IMAGES[t]!==next){window.IMAGES[t]=next;document.querySelectorAll('.card.'+t+' img').forEach(img=>{img.src=next});refreshFoil(t)}}}
for(let t of ['xmas','ny'])refreshFoil(t);
document.addEventListener('pointermove',e=>{document.documentElement.style.setProperty('--x',(100-e.clientX/innerWidth*100)+'%')});
function home(){returnToExport=false;clear();syncCovers(null);preview=false;music(false);track='bells';app.innerHTML='<section class="home"><div class="kicker">WINTER POST</div><h1>冬日邮局</h1><div class="gallery">'+cover('xmas','demo-xmas')+cover('ny','demo-ny')+'</div>'+btn('edit',pen+'制作贺卡','primary')+btn('demo-both','体验双节拆信','under')+'</section>';lightDesk()}
function opts(o,v){return Object.entries(o).map(([k,t])=>'<option value="'+k+'" '+(k===v?'selected':'')+'>'+t+'</option>').join('')}
function coverStatusText(d){
 const hasX=!!d.coverXmas,hasN=!!d.coverNy;
 if(d.theme==='both'){
  if(hasX&&hasN)return '已定制：圣诞 + 2027跨年 双封面';
  if(hasX)return '已定制圣诞封面（跨年封面仍为默认）';
  if(hasN)return '已定制2027跨年封面（圣诞封面仍为默认）';
  return '默认鎏金雕花插画（可放合照 / 加贴纸 / 改字）';
 }
 const has=d.theme==='ny'?hasN:hasX;
 return has?'已定制专属封面（含预览与3D翻书同步）':'默认鎏金雕花插画（可放合照 / 加贴纸 / 改字）';
}
function edit(){
 returnToExport=false;clear();syncCovers(draft);editing=true;
 let d=draft,b=d.theme==='both',hasAny=b?(d.coverXmas||d.coverNy):(d.theme==='ny'?d.coverNy:d.coverXmas);
 app.innerHTML='<div class="layout"><aside class="sample">'+cover(d.theme==='ny'?'ny':'xmas','preview')+btn('coverStudio','定制专属封面','primary')+'<span class="sub">点击封面预览收信体验</span>'+btn('home','返回邮局','under')+'</aside><section class="panel"><h2>写一封冬日来信</h2><div class="tabs">'+Object.keys(names).map(t=>'<button type="button" data-do="pick-'+t+'" aria-pressed="'+(t===d.theme)+'">'+names[t]+'</button>').join('')+'</div><div class="cover-entry"><div class="cover-entry-info"><div class="cover-entry-title">专属封面 · 嵌照 / 贴纸 / 烫金字</div><div class="cover-entry-desc">'+esc(coverStatusText(d))+'</div></div><div class="cover-entry-actions">'+btn('coverStudio','定制封面/贴纸','primary')+(hasAny?btn('resetCovers','重置封面','soft'):'')+'</div></div>'+(b?'<p class="sub">一封现在就能寄出的圣诞信，藏着另一封元旦零点才能拆的新年信。</p>':'')+'<div class="row"><label>收信人<input name="to" autocomplete="off" maxlength="32" placeholder="写给谁" value="'+esc(d.to)+'"></label><label>落款<input name="from" autocomplete="off" maxlength="32" placeholder="你的名字" value="'+esc(d.from)+'"></label></div><label>'+(b?'圣诞祝福':'祝福语')+'<textarea name="message" rows="4" maxlength="500">'+esc(d.message)+'</textarea></label>'+(b?'<label>元旦祝福<textarea name="second" rows="4" maxlength="500">'+esc(d.second)+'</textarea></label>':'')+'<details><summary>信纸照片和语音'+(d.photo||d.voice?' · 已添加':'')+'</summary><div><label>在信纸上放一张照片<input type="file" id="photo" accept="image/*"></label><div id="media"></div><div class="row">'+btn('record','录制语音')+'<small>最长 60 秒</small></div><label>或选择已有录音<input type="file" id="voice" accept="audio/*"></label></div></details><div class="row"><label>信封颜色<select name="color">'+opts({green:'松针绿',red:'蔓越莓红',blue:'午夜蓝'},d.color)+'</select></label><label>火漆图案<select name="stamp">'+opts({tree:'圣诞树',star:'星星',moon:'月亮'},d.stamp)+'</select></label><label>配乐<select name="music">'+opts({bells:'冬日铃音',piano:'午夜琴声',off:'无配乐'},d.music)+'</select></label></div><label>'+(b?'第一封信的':'')+'拆信时间（北京时间）<input type="datetime-local" name="openAt" value="'+esc(d.openAt)+'"></label><div class="actions">'+btn('now','立即可拆','under')+btn('xmasNight','圣诞夜(20:00)','under')+btn('nyeNight','跨年夜(23:59)','under')+(!b?btn('newyear','元旦零点','under'):'')+'</div><p class="sub">'+(d.openAt?'按所选时间开放，留空即可随时拆信':'当前为立即可拆')+(b?'。第二封固定在 2027 年 1 月 1 日零点开放':'')+'</p>'+actions(btn('preview','预览拆信'),btn('sealStep','装入信封','primary'))+'</section></div>';
 media()
}
function media(){if(!$('#media'))return;$('#media').innerHTML=(draft.photo?'<img class="thumb" src="'+esc(draft.photo)+'">'+btn('delPhoto','移除照片','under'):'')+(draft.voice?'<audio controls src="'+esc(draft.voice)+'"></audio>'+btn('delVoice','移除语音','under'):'')}
const dataURL=f=>new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)});
async function attach(f,k){if(!f)return;if(k==='photo'){let im=await createImageBitmap(f),c=document.createElement('canvas'),s=Math.min(1,1450/Math.max(im.width,im.height));c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();draft.photo=c.toDataURL('image/jpeg',.88)}else{if(f.size>3500000)throw Error('录音请控制在 3.5 MB 以内');draft.voice=await dataURL(f)}media();toast('已放进信里')}
async function record(){if(rec?.state==='recording'){rec.stop();return}if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('当前浏览器无法录音，请选择已有录音');stream=await navigator.mediaDevices.getUserMedia({audio:true});try{rec=new MediaRecorder(stream);let parts=[];rec.ondataavailable=e=>parts.push(e.data);rec.onstop=()=>{clearTimeout(recordTimer);stream.getTracks().forEach(t=>t.stop());attach(new Blob(parts,{type:rec.mimeType.split(';')[0]}),'voice').catch(fail);let b=$('[data-do=record]');if(b)b.textContent='重新录制'};rec.start();$('[data-do=record]').textContent='停止录音';recordTimer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},60000)}catch(e){stream.getTracks().forEach(t=>t.stop());throw e}}
document.addEventListener('input',e=>{let n=e.target;if(n.closest?.('.cover-studio'))return;if(editing&&n.name){draft[n.name]=n.value;if(n.name==='music'){track=n.value;music(track!=='off')}if(n.name==='openAt')n.closest('label').nextElementSibling.nextElementSibling.textContent=(n.value?'按所选时间开放，留空即可随时拆信':'当前为立即可拆')+(draft.theme==='both'?'。第二封固定在 2027 年元旦零点开放':'')}})
document.addEventListener('change',e=>{if(e.target.closest?.('.cover-studio'))return;if(e.target.files)attach(e.target.files[0],e.target.id).catch(fail)})
function payload(){return {...draft,to:draft.to.trim()||'亲爱的你',from:draft.from.trim()||'惦记你的人',openAt:draft.openAt?new Date(draft.openAt+'+08:00').toISOString():'',second:draft.theme==='both'?draft.second:''}}
function back(){return returnToExport?btn('returnExport','返回下载','soft'):letter?.demo?btn('home','返回邮局','soft'):preview?btn('edit','返回写信','soft'):''}
let sealed=null,returnToExport=false;
const temporary=new Map();
async function archiveCard(id,d){temporary.set(id,{...d})}
async function savedCard(id){
 if(!temporary.has(id))throw Error('请打开之前下载的贺卡文件');
 return temporary.get(id)
}
async function send(){
 if(busy)return;
 busy=true;
 const packet=$('.packet');packet.classList.add('stamping');
 try{
  const d=payload(),id='local-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
  await Promise.all([archiveCard(id,d),wait(500)]);
  if(packet.isConnected)await share(id,d)
 }finally{busy=false}
}
const downloadIcon=svg('<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>');
async function share(id,copy){
 const d=copy||await savedCard(id);
 sealed={id,d};returnToExport=false;preview=false;music(false);
 const timed=d.openAt||d.theme==='both';
 center('<section class="panel delivery">'+
  '<div class="seal-mark" aria-hidden="true">'+insignia(d.stamp)+'</div>'+
  '<div class="postmark">WINTER POST</div><h2>你的贺卡已制作完成</h2>'+
  '<p class="address">致 '+esc(d.to)+' · '+names[d.theme]+'</p>'+
  (temporary.has(id)?'<p class="warning">刷新或关闭页面会清空草稿和信件，请先下载贺卡。</p>':'')+
  btn('download',downloadIcon+'下载贺卡','primary export-card')+
  '<progress hidden max="100" value="0" aria-label="贺卡打包进度"></progress>'+
  '<p class="delivery-status" role="status">一个 HTML 文件，包含动画、祝福和已添加的附件</p>'+
  '<p class="instructions">把下载的文件作为附件发给好友。好友保存后，用浏览器打开即可拆信。若聊天窗口无法预览，请先下载到电脑。</p>'+
  (timed?'<p class="sub">定时拆信按收件设备的时间显示。文件已包含全部内容，可以提前读取。</p>':'')+
  actions(btn('previewSaved','预览贺卡','soft'),btn('edit','修改这张','soft'),btn('fresh','新写一张','soft'))+
  btn('home','返回邮局','under')+'</section>')
}
async function box(){
 const list=Array.from(temporary,([id,d])=>({id,to:d.to,theme:d.theme})).reverse();
 pop('我的信件','<p class="sub">仅显示本次制作的贺卡。刷新或关闭页面前，请下载留存。</p>'+btn('edit','继续写草稿','primary')+
  list.map(x=>'<div class="mail-row">'+btn('share-'+x.id,'致 '+esc(x.to)+' · '+names[x.theme]+(temporary.has(x.id)?'（临时）':''),'entry')+
  btn('export-'+x.id,'重新下载','soft')+'</div>').join(''))
}
function fail(e){toast(e.message||'操作未完成，请再试一次')}

function countdown(at,done){let tick=()=>{let left=Math.max(0,Math.ceil((at-now())/1000)),p=n=>String(n).padStart(2,'0');if(!$('.timer'))return;$('.timer').textContent=Math.floor(left/86400)+' 天 '+p(Math.floor(left/3600)%24)+':'+p(Math.floor(left/60)%60)+':'+p(left%60);if(!left){clearInterval(timer);done()}};timer=setInterval(tick,500);tick()}
async function fetchLetter(){offset=0;letter={...offline,locked:Date.parse(offline.openAt)>now(),secondLocked:now()<NY}}
async function receive(){preview=false;await fetchLetter();theme=letter.theme==='ny'?'ny':'xmas';envelope()}
async function gift(){if(!preview)await fetchLetter();if(letter.secondLocked&&!preview){pop('留给 2027 年的你','<p>第二封信将在北京时间 2027 年 1 月 1 日零点打开。到时再来这里，拆开你的新年礼物。</p><div class="timer"></div>'+btn('close','回到小镇'));countdown(NY,()=>gift().catch(fail));return}pop('新年的第一封信','<p>'+(preview?'预览可以提前拆开。收信人要等到北京时间 2027 年元旦零点。':'新年到了，这份礼物终于可以拆开了。')+'</p>'+btn('second','打开新年贺卡','primary'))}
modal.addEventListener('close',()=>{modal.querySelector('audio')?.pause();if(world)clearInterval(timer);csState=null;modal.className='';});
async function download(){}
async function run(a){if(!a)return;if(rec?.state==='recording'&&a!=='record')throw Error('请先停止录音');if(a.startsWith('pick-')){let t=a.slice(5),old=draft.theme==='ny'?'ny':'xmas',next=t==='ny'?'ny':'xmas';if(draft.message===defaults[old])draft.message=defaults[next];draft.theme=t;draft.color=next==='ny'?'blue':'green';draft.stamp=next==='ny'?'moon':'star';let y=scrollY;edit();scrollTo(0,y);return}
if(busy)return;if(a.startsWith('export-')){await share(a.slice(7));return download()}if(a.startsWith('share-'))return share(a.slice(6));
if(a.startsWith('demo-')||a==='preview'){returnToExport=false;preview=true;let t=a.slice(5);letter=a==='preview'?payload():{...empty(),theme:t,to:'亲爱的你',from:'冬日邮局',message:defaults[t==='ny'?'ny':'xmas'],color:t==='ny'?'blue':'green',stamp:t==='ny'?'moon':'star'};theme=letter.theme==='ny'?'ny':'xmas';if(a!=='preview')letter.demo=true;envelope();return}
switch(a){
case 'home':if(offline)return receive();return home();
case 'fresh':draft=empty();sealed=null;return edit();case 'edit':return edit();case 'box':return box();case 'close':return modal.close();
case 'sound':muted=playing;return music(!playing);
case 'record':return record();case 'delPhoto':case 'delVoice':draft[a==='delPhoto'?'photo':'voice']='';media();break;
case 'coverStudio':return openCoverStudio();
case 'resetCovers':draft.coverXmas='';draft.coverNy='';draft.coverSpecs={xmas:defaultSpec(),ny:defaultSpec()};syncCovers(draft);edit();toast('已恢复默认鎏金封面');return;
case 'now':case 'xmasNight':case 'nyeNight':case 'newyear':{let n=$('[name=openAt]');n.value={now:'',xmasNight:'2026-12-25T20:00',nyeNight:'2026-12-31T23:59',newyear:'2027-01-01T00:00'}[a];n.dispatchEvent(new Event('input',{bubbles:true}));break}
case 'sealStep':return sealStep();case 'send':return send();case 'read':return receive();case 'download':return download();
case 'previewSaved':returnToExport=true;preview=true;letter={...sealed.d,locked:false,secondLocked:false};theme=letter.theme==='ny'?'ny':'xmas';return envelope();
case 'returnExport':return share(sealed.id,sealed.d);
case 'unseal':return $('.packet')?.openLetter();case 'replaySeal':return $('.packet')?.replay();
case 'turn':return scene();case 'reopen':front();return scene(true);case 'focus':return world?.focus();case 'fold':return world?.foldBack();
case 'souvenir':return souvenir().catch(fail);case 'again':world?.again();break;case 'act':world?.act();break;case 'salvo':modal.close();world?.salvo?.();break;case 'fortune':return openFortune(false);case 'fortuneReroll':return openFortune(true);case 'note':return world?.note();case 'gift':return gift();case 'second':theme='ny';front();break;
case 'again':theme=letter.theme==='ny'?'ny':'xmas';envelope();break}}
document.addEventListener('click',e=>{let n=e.target.closest('[data-do]');if(n)run(n.dataset.do).catch(fail)});
// One normalized playhead drives the seal, hinged flap, pocket and actual book.
// Reversing the same path inserts the card without replacing the artwork.
const clamp01=x=>Math.min(1,Math.max(0,x)),smooth01=x=>(x=clamp01(x),x*x*(3-2*x)),part=(p,a,b)=>smooth01((p-a)/(b-a));
function gilding(){
 const sprig='<g fill="none" stroke="#d4ae67" stroke-width="1.05"><path d="M0 0Q34 7 85 1"/>'+Array.from({length:14},(_,i)=>{let x=i*5+6,h=4+10*Math.sin(i/14*Math.PI);return '<path d="M'+x+' 3q5 -'+h+' 15 -'+h+'M'+x+' 3q6 '+h+' 15 '+h+'"/>'}).join('')+'</g>';
 return '<svg class="emboss" viewBox="0 0 400 248" preserveAspectRatio="none"><path d="M8 9H392V15L200 232 8 15Z M18 16H382L200 222Z" fill="none" stroke="#caab69" stroke-width=".9"/><g transform="translate(62 42) rotate(47)">'+sprig+'</g><g transform="translate(338 42) scale(-1 1) rotate(47)">'+sprig+'</g><path d="M200 28Q203 52 218 54Q203 56 200 80Q197 56 182 54Q197 52 200 28" fill="#e5bd73"/></svg>'
}
function insignia(k){return k==='fu'?'<svg class="wax-fu" viewBox="0 0 64 64" aria-hidden="true"><text x="32" y="49" text-anchor="middle" fill="currentColor" stroke="currentColor" stroke-width="0.65" font-size="46" font-weight="700" font-family="\'Kaiti SC\',\'STKaiti\',\'KaiTi\',\'Songti SC\',\'STSong\',\'SimSun\',serif">福</text></svg>':k==='star'?'<svg viewBox="0 0 60 60"><path fill="currentColor" d="M30 0l4 22 15-12-11 16 22 4-22 4 11 16-15-12-4 22-4-22-15 12 11-16L0 30l22-4-11-16 15 12z"/><path fill="#985125" d="M30 2v28l4-8zM59 30H30l8 4zM30 58V30l-4 8zM1 30h29l-8-4z"/></svg>':svg(symbols[k])}
function stationery(d,mode){
 clear();let locked=!!d.locked,sending=mode==='send',standalone=mode==='front',e=epoch;
 const who=esc(d.to),stamp=d.stamp||'star';
 app.innerHTML='<section class="post"><div class="worktop"><div class="packet '+d.color+'"><div class="sleeve rear"><div class="lining"></div></div><div class="book">'+cover(theme,'turn')+'</div><div class="sleeve face"><div class="fold left-fold"></div><div class="fold right-fold"></div><div class="fold bottom-fold"></div><svg class="seams" viewBox="0 0 400 516" preserveAspectRatio="none"><path d="M0 393L200 196 400 393" fill="none" stroke="#091314" stroke-opacity=".65" stroke-width="1.2"/><path d="M9 398L200 211 391 398V507H9Z" fill="none" stroke="#d9b873" stroke-width=".9"/></svg><div class="dedication '+(d.to.length>11?'long':'')+'">致 '+who+'</div><div class="imprint">WINTER POST</div>'+(window.IMAGES.jbunny&&window.IMAGES.jbear?'<img class="env-plush left" alt="" src="'+window.IMAGES.jbunny+'"><img class="env-plush right" alt="" src="'+window.IMAGES.jbear+'">':'')+'</div><div class="sleeve lid-layer"><div class="lid-hinge"><div class="lid-front">'+gilding()+'</div><div class="flap-inside"></div></div></div><button class="wax" aria-label="'+(sending?'盖上火漆':locked?'等待拆信':'揭开火漆')+'">'+insignia(stamp)+'</button></div></div><div class="post-controls" aria-live="polite"></div></section>';
 lightDesk();const n=$('.packet'),stage=$('.worktop'),wax=n.querySelector('.wax'),card=n.querySelector('.card'),lid=n.querySelector('.lid-layer'),bar=$('.post-controls');
 let p=0,raf=0,drag=null,opening=false,ready=false,suppress=false;
 const valid=()=>e===epoch&&n.isConnected;
 function draw(v){
  p=clamp01(v);let flap=part(p,.08,.41),peek=part(p,.27,.60),out=part(p,.59,.94),settle=part(p,.82,1),seal=part(p,0,.16);
  // Keep the leading edge inside the stage, even in shallow landscape windows.
  let room=Math.max(0,(stage.clientHeight-n.clientHeight)/2-9);
  let travel=Math.min(.105,room/Math.max(1,n.clientHeight));
  let move=.32*flap+(.195-travel)*peek+.83*out,up=-travel*peek+travel*settle;
  let vars={'--shift':move*100+'%','--lift':up*100+'%','--size':1+.118*settle,'--angle':(179*flap)+'deg','--paper-alpha':1-part(p,.80,.97),'--seal-lift':(-55*seal+move*n.clientHeight)+'px','--twist':(seal*-13)+'deg','--wax-alpha':1-part(p,.025,.16),'--glint':(84-68*peek+55*settle)+'%'};
  for(let [k,v] of Object.entries(vars))n.style.setProperty(k,v);
  lid.style.zIndex=flap>.5?'1':'5';wax.style.pointerEvents=p>.02?'none':'auto';
  n.classList.toggle('ready',p===1);
 }
 function play(to,ms,done){
  cancelAnimationFrame(raf);let previous=null,elapsed=0,from=p,slow=0;
  // A fullscreen resize or a suspended tab can cost seconds between paints.
  // Only advance the paper by a small visible step when rendering resumes.
  function step(t){if(!valid())return;let dt=Math.max(0,t-(previous??t));slow=dt>90?slow+1:0;elapsed+=Math.min(slow>=3?190:65,dt);previous=t;let q=reduced()?1:clamp01(elapsed/Math.max(ms,1));draw(from+(to-from)*q);if(q<1)raf=requestAnimationFrame(step);else{draw(to);done?.()}}
  raf=requestAnimationFrame(step)
 }
 function finish(){ready=true;opening=false;card.disabled=false;wax.disabled=true;bar.innerHTML=btn('turn','翻开贺卡','primary')+(!standalone?btn('replaySeal','再拆一次','under'):'')+back();card.focus({preventScroll:true})}
 function controls(){ready=false;opening=false;card.disabled=true;wax.disabled=locked;
  if(sending){bar.innerHTML=btn('send','盖上火漆','primary')+btn('edit','返回修改','under');return}
  if(locked){bar.innerHTML='<div class="timed"><span>北京时间 '+new Date(d.openAt).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})+' 开启</span><div class="timer"></div></div>';return}
  bar.innerHTML=btn('unseal',playing||muted?'轻触火漆，拆信':'♪ 轻触火漆，开启音乐并拆信','hint')+back()
 }
 function begin(){if(opening||ready||locked||sending)return;opening=true;wax.disabled=true;if(!muted&&track!=='off'&&!playing)music(true);if(!window.__PRELOAD){window.__PRELOAD=true;if(window.WORLD_URL)import(window.WORLD_URL).catch(()=>{});for(const k of ['quay','skyline']){if(window.IMAGES[k]){const im=new Image();im.src=window.IMAGES[k]}}}bar.innerHTML='<span class="hint">向上拖动贺卡，也可等待自动抽出</span>'}
 function open(){if(opening||ready||locked||sending)return;begin();play(.60,1180,()=>{let hold=performance.now();function linger(t){if(!valid()||drag)return;if(!reduced()&&t-hold<430)raf=requestAnimationFrame(linger);else play(1,870,finish)}raf=requestAnimationFrame(linger)})}
 n.openLetter=open;n.replay=()=>{if(!ready)return;card.disabled=true;ready=false;bar.innerHTML='';play(0,1150,controls)};
 wax.onclick=()=>{if(sending)send().catch(fail);else open()};
 stage.addEventListener('pointerdown',ev=>{if(locked||sending||ready||!ev.isPrimary||ev.button!==0||(!opening&&!ev.target.closest('.wax')))return;drag={y:ev.clientY,p,id:ev.pointerId,moved:false};stage.setPointerCapture(ev.pointerId);cancelAnimationFrame(raf)});
 stage.addEventListener('pointermove',ev=>{if(!drag||drag.id!==ev.pointerId)return;let dy=drag.y-ev.clientY;if(!drag.moved&&Math.abs(dy)<5)return;drag.moved=true;begin();draw(Math.max(.01,Math.min(.999,drag.p+dy/Math.max(140,n.clientHeight*.70))))});
 function release(ev){if(!drag||ev.pointerId!==drag.id)return;let d=drag;drag=null;if(!opening){open();return}if(d.moved&&p<.12){play(0,280,controls);return}play(1,Math.max(240,(1-p)*1800),finish)}
 stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);
 controls();
 if(standalone){draw(1);finish()}else if(sending){draw(1);wax.disabled=true;bar.innerHTML='<span class="hint">正在装入信封</span>';play(0,1670,controls)}else draw(0)
}
function envelope(){syncCovers(letter);if(!offline)music(false);track=letter.music;stationery(letter,'read');if(letter.locked)countdown(Date.parse(letter.openAt),()=>receive().catch(fail))}
function front(){syncCovers(letter);stationery(letter,'front')}
function sealStep(){if(!draft.to.trim()||!draft.from.trim()||!draft.message.trim()||(draft.theme==='both'&&!draft.second.trim()))throw Error('请写好称呼、落款和祝福');if(draft.theme==='both'&&Date.parse(payload().openAt)>=NY)throw Error('第一封信请安排在元旦之前');const d=payload();syncCovers(d);theme=d.theme==='ny'?'ny':'xmas';stationery(d,'send')}


if(offline){$('#boxBtn').hidden=true;receive().then(()=>{if(bgm&&!muted)startBgm(false)}).catch(()=>center('<h2>没有找到这封信</h2><p>请重新保存完整的贺卡文件。</p>'))}else{

 const params=new URLSearchParams(location.search),sample=params.get('unfold');
 if(sample==='xmas'||sample==='ny'){
  // This preview starts at the public sample cover. Never change saved preferences
  // or use these parameters for a private letter.
  if(params.get('paper')==='1'){motionChoice='light';showMotion()}
  preview=true;theme=sample;letter={...empty(),theme,demo:true,to:'亲爱的你',from:'冬日邮局',message:defaults[theme],color:theme==='ny'?'blue':'green',music:theme==='ny'?'piano':'bells'};
  track=letter.music;front()
 }else home()
}





async function souvenir(){
 const current=world,blob=await current?.save();
 if(!blob||world!==current)return;
 const url=URL.createObjectURL(blob),file=theme==='ny'?'冬日邮局-跨年烟火.png':'冬日邮局-圣诞雪镇.png';
 pop('留住这一刻','<figure class="print"><img alt="贺卡画面预览" src="'+url+'"><figcaption>可以长按图片保存，也可以下载原图</figcaption><a class="primary" download="'+file+'" href="'+url+'">下载图片</a></figure>');
 modal.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),30000),{once:true});
}
function cue(kind,beat){
 if(!playing||!ctx)return;
 if(kind==='tree'){[523,659,784,988,1047,1319,1568].forEach((f,i)=>tone(f,1.2,.027,i*.17));return}
 if(kind==='tick'){
  let last=beat<=3;quietUntil=ctx.currentTime+1.1;duckBgm(last?1.5:1.0,.32);
  tone(890,.07,.038);tone(445,.12,.036,.014);tone(last?82:98,last?1.25:.67,last?.14:.065);
  if(last){tone([0,659,587,494][beat],1.55,.063);tone(1174,.15,.024,.5);tone(123,.43,.055,.5)}
  return}
 if(kind==='bell'){quietUntil=ctx.currentTime+4.8;duckBgm(3.4,.22);[392,494,587,784,988,1175,1568].forEach((f,i)=>tone(f,2.6,.034,.12+i*.18));for(let j=0;j<3;j++)for(let [f,v] of [[196,.085],[392,.05],[586,.027],[802,.018],[1260,.009]])tone(f,3.9,v,j*1.6);return}
 let burst=kind==='burst',dur=burst?.72:.48,n=Math.ceil(ctx.sampleRate*dur),buf=ctx.createBuffer(1,n,ctx.sampleRate),a=buf.getChannelData(0);
 for(let i=0;i<n;i++){let u=i/n;a[i]=(Math.random()*2-1)*(burst?Math.exp(-u*6):Math.sin(Math.PI*u)**2*(.55+.35*Math.sin(u*32)))}
 let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=buf;filter.type=burst?'lowpass':'bandpass';filter.frequency.value=burst?310:1800;gain.gain.value=burst?.44:.046;src.connect(filter).connect(gain).connect(ctx.destination);src.start();if(burst)tone(75,.44,.062)
}
const cornerSvg='<svg class="kc" viewBox="0 0 48 48" aria-hidden="true"><path d="M2 46V12Q2 2 12 2H46" fill="none" stroke="#c89b4b" stroke-width="2"/><path d="M9 40V16Q9 9 16 9H40" fill="none" stroke="#d9b772" stroke-width="1"/><path d="M12 12l7 0-7 7z" fill="#c89b4b"/></svg>';
const FORTUNES=[
 {tag:'暴富上上签',title:'财神偏爱 · 横财就手',desc:'2027年钱包只进不出，项目顺手、收益翻倍，买奶茶都能抽中免单！'},
 {tag:'顺遂上上签',title:'万事胜意 · 烦恼清零',desc:'去年所有操心事一键清空，2027 诸事绿灯，好运一路相随。'},
 {tag:'锦鲤上上签',title:'鸿运当头 · 天选之子',desc:'抽奖必中、抢票必成、出门不堵车，全年自带 2027 顶级锦鲤光环！'},
 {tag:'潇洒上上签',title:'吃喝不胖 · 自由自在',desc:'有钱有闲有好睡眠，去想去的地方，看最亮的烟花，天天好心情！'},
 {tag:'贵人上上签',title:'左右逢源 · 步步高升',desc:'2027 贵人相助、灵感爆棚，干啥成啥，悄悄惊艳所有人！'},
 {tag:'喜乐上上签',title:'平安喜乐 · 岁岁长欢',desc:'三餐四季平安顺遂，烟火年年常欢喜，2027 每一天都值得干杯！'}
];
let fortuneIdx=-1;
function openFortune(reroll=false){
 if(!reroll&&fortuneIdx===-1)fortuneIdx=0;
 else{let n;do{n=Math.floor(Math.random()*FORTUNES.length)}while(n===fortuneIdx);fortuneIdx=n}
 const ft=FORTUNES[fortuneIdx];
 modal.className='fortune-modal';
 modal.removeAttribute('aria-label');
 modal.setAttribute('aria-label','2027 新年上上签');
 document.body.append($('#toast'));
 modal.innerHTML=btn('close','×','close')+
  '<div class="fortune-card">'+
   cornerSvg.replace('class="kc"','class="kc tl"')+
   cornerSvg.replace('class="kc"','class="kc tr"')+
   cornerSvg.replace('class="kc"','class="kc bl"')+
   cornerSvg.replace('class="kc"','class="kc br"')+
   '<div class="ft-top">WINTER POST · 2027 御守</div>'+
   '<div class="ft-seal">上上签</div>'+
   '<div class="ft-tag">大吉 · '+esc(ft.tag)+'</div>'+
   '<div class="ft-title">'+esc(ft.title)+'</div>'+
   '<div class="ft-line"></div>'+
   '<p class="ft-desc">'+esc(ft.desc)+'</p>'+
   '<div class="ft-foot">专属签主：陈和（小和） · 2027.01.01</div>'+
   (window.IMAGES.jbunny&&window.IMAGES.jbear?'<img class="ft-plush left" alt="" src="'+window.IMAGES.jbunny+'"><img class="ft-plush right" alt="" src="'+window.IMAGES.jbear+'">':'')+
  '</div>'+
  actions(btn('fortuneReroll','再抽一签','soft'),btn('salvo','✦ 放烟花庆祝','primary'),btn('close','收下好运','soft'));
 modal.querySelector('.close').ariaLabel='关闭';
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function readNote(){
 pop('', '<article class="letter keepsake deluxe">'+
  cornerSvg.replace('class="kc"','class="kc tl"')+
  cornerSvg.replace('class="kc"','class="kc tr"')+
  cornerSvg.replace('class="kc"','class="kc bl"')+
  cornerSvg.replace('class="kc"','class="kc br"')+
  '<div class="keepsake-crest" aria-hidden="true">'+insignia(letter.stamp||'fu')+'</div>'+
  '<h3>致 '+esc(letter.to)+'</h3>'+
  (letter.photo?'<div class="polaroid"><img alt="随信照片" src="'+esc(letter.photo)+'"></div>':'')+
  '<p class="keepsake-body">'+esc(theme==='ny'&&letter.theme==='both'?letter.second:letter.message)+'</p>'+
  '<div class="keepsake-foot"><div class="postmark-stamp" aria-hidden="true"><span>WINTER POST</span><strong>2027.01.01</strong></div>'+(window.IMAGES.jamuse?'<img class="keepsake-plush" alt="" src="'+window.IMAGES.jamuse+'">':'')+'<p class="sign">—— '+esc(letter.from)+'</p></div>'+
  (letter.voice?'<audio controls preload="metadata" src="'+esc(letter.voice)+'"></audio>':'')+
  '</article>'+
  actions(
   ...(theme==='ny'?[btn('fortune','抽2027上上签','primary'),btn('salvo','放场烟花雨','soft')]:[]),
   btn('close','收起信纸','soft'),
   ...(letter.theme==='both'&&theme==='xmas'?[btn('gift','新年礼物','primary')]:[])
  ));
 modal.className='keepsake-modal';
 modal.setAttribute('aria-label','给'+letter.to+'的信');
 let a=modal.querySelector('audio');if(a)a.onplay=()=>music(false)
}
async function scene(replay=false){
 const book=$('.book');if(!book||book.dataset.loading)return;book.dataset.loading='1';
 stopDesk();
 const still=!replay&&reduced(),coverFace=book.querySelector('.card');
 // Start on the actual paper, before importing the scene or allocating a GPU surface.
 // A compositor transform can keep playing while the first shaders are compiled.
 let peel=null;
 if(!still){
  book.classList.add('opening-cover');
  peel=coverFace.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-53deg)'}],
   {duration:680,easing:'cubic-bezier(.32,.06,.30,1)',fill:'forwards'});
  cue('paper');
 }
 let e=epoch,rect=book.getBoundingClientRect(),layer=document.createElement('section');layer.className='theatre preparing';layer.innerHTML='<div id="world" role="img" aria-label="'+(theme==='ny'?'午夜钟楼，点时钟倒计时，点天空放烟花，点船读信':'雪夜小镇，点树点亮小镇，点礼物读信')+'"></div><div class="world-top">'+btn('fold','合上贺卡','quiet')+(returnToExport?btn('returnExport','返回下载','quiet'):preview&&!letter.demo?btn('edit','返回写信','quiet'):'')+btn('souvenir',svg('<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>')+'保存画面','souvenir')+'<span id="modeTag"></span></div><output id="seconds" aria-live="polite"></output><div class="world-dock"></div>';
 app.append(layer);let status=layer.querySelector('#seconds'),dock=layer.querySelector('.world-dock');
 const replayButton=document.createElement('button');replayButton.dataset.do='reopen';replayButton.textContent='重播展开';replayButton.hidden=true;
 layer.querySelector('[data-do=fold]').after(replayButton);
 const turnButton=$('[data-do=turn].primary');if(turnButton){turnButton.disabled=true;turnButton.textContent='正在展开…'}
 let idleTimer,canFade=false;
 function wake(){
  layer.classList.remove('immersive');clearTimeout(idleTimer);
  if(canFade)idleTimer=setTimeout(()=>{if(layer.isConnected&&!layer.querySelector(':focus-visible'))layer.classList.add('immersive')},4200)
 }
 for(const type of ['pointermove','pointerdown','keydown','focusin'])layer.addEventListener(type,wake);
 // The first touch in a clean scene reveals the controls without opening a letter.
 let waking=false;
 layer.addEventListener('pointerdown',ev=>{waking=layer.classList.contains('immersive')&&ev.pointerType!=='mouse';if(waking){wake();ev.stopPropagation()}},true);
 layer.addEventListener('click',ev=>{if(waking){ev.stopPropagation();waking=false}},true);
 function update(s){
  canFade=s.ready&&s.lit&&!s.near&&!s.count&&!still;wake();
  status.textContent=s.count?'距离零点还有 '+s.count+' 秒':s.ny&&s.lit?'新年快乐':'';
  layer.classList.toggle('counting',!!s.count);
  layer.querySelector('.souvenir').hidden=!s.ready||!!s.count;
  replayButton.hidden=!s.ready||!!s.count;
  let tag=layer.querySelector('#modeTag');
  if(s.paper&&!tag.firstChild){
   let info=document.createElement('button');info.textContent='纸雕模式';info.title='查看显示模式';
   info.onclick=()=>pop('纸雕模式','<p>当前使用分层纸雕，可以翻页、旋转和缩放。</p><p>'+esc(s.reason||'当前浏览器未启用 WebGL 2')+'</p>');
   tag.append(info)
  }
  dock.hidden=!s.ready;
  let act=s.ny?(s.lit?'放烟花':s.count?'跳到零点':'开启倒计时'):(s.lit?'再次点灯':'点亮整个小镇');
  let hint=s.ny?(s.count?'钟声响起时，抬头看烟花':s.lit?'轻触夜空放烟花，点纸船读信':'轻触钟面，倒数最后十秒'):(s.lit?'点开树下的红礼物':'轻触树顶星星，点亮小镇');
  if(!s.near)hint+='　·　可拖动、缩放';
  if(s.near)hint=s.ny?'轻触纸船，展开来信':'轻触红礼物，展开来信';
  let markup='<div class="world-hint">'+hint+'</div><div class="tools">'+btn('act',act,'main-act')+(s.ny&&s.lit?btn('salvo','烟花雨','quiet')+btn('fortune','抽上上签','quiet')+btn('again','重看跨年','quiet'):'')+btn('focus',s.near?'回到全景':s.ny?'靠近河面':'走近小镇','quiet')+btn('note','读信','quiet')+(letter.theme==='both'&&theme==='xmas'?btn('gift','新年礼物','quiet'):'')+'</div>';
  if(dock.innerHTML!==markup)dock.innerHTML=markup
 }
 try{
  const module=import(window.WORLD_URL);
  if(peel)await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const m=await module;if(e!==epoch)return;
  let result=await m.mount(layer.querySelector('#world'),{theme,name:letter.to,rect:book.getBoundingClientRect(),still,light:motionChoice==='light',onLetter:readNote,onGift:letter.theme==='both'?()=>gift().catch(fail):null,onFold:front,onState:update,sound:cue});
  if(peel)await peel.finished;
  if(e!==epoch){result.dispose();return}world=result;stopDesk();app.querySelector('.post')?.remove();document.body.classList.add('night');layer.classList.remove('preparing');layer.querySelector('[data-do=fold]').focus({preventScroll:true});result.start()
 }catch(err){peel?.cancel();book.classList.remove('opening-cover');layer.remove();delete book.dataset.loading;if(turnButton){turnButton.disabled=false;turnButton.textContent='翻开贺卡'}throw err}
}


// ==================== Custom Cover Studio Engine ====================
let csState=null;
const CS_W=900,CS_H=1200;
const CS_FILTERS={
 none:{label:'原图',css:'none'},
 warm:{label:'暖冬烛光',css:'sepia(0.18) saturate(1.18) contrast(1.04) brightness(1.04)'},
 film:{label:'复古胶片',css:'sepia(0.28) contrast(1.08) brightness(0.96) saturate(0.92)'},
 soft:{label:'柔和奶油',css:'brightness(1.07) contrast(0.94) saturate(0.92) sepia(0.08)'}
};
const CS_STICKERS=[
 {type:'star',ico:'✦',label:'八芒星'},
 {type:'snow',ico:'❄',label:'雪花'},
 {type:'bow',ico:'🎀',label:'蝴蝶结'},
 {type:'holly',ico:'🌿',label:'冬青叶'},
 {type:'heart',ico:'♥',label:'鎏金爱心'},
 {type:'firework',ico:'🎆',label:'烟花'},
 {type:'tree',ico:'🎄',label:'圣诞树'},
 {type:'postmark',ico:'📮',label:'冬日邮戳'}
];
function csCloneSpec(s){
 return {mode:s.mode||'frame',photo:s.photo||'',zoom:Number(s.zoom)||1,panX:Number(s.panX)||0,panY:Number(s.panY)||0,filter:s.filter||'none',title:s.title||'',subtitle:s.subtitle||'',stickers:(s.stickers||[]).map(k=>({...k}))};
}
function csLoadImg(src){
 return new Promise((resolve,reject)=>{
  if(!src)return resolve(null);
  const im=new Image();
  im.onload=()=>resolve(im);
  im.onerror=()=>reject(Error('图片加载失败'));
  im.src=src;
 });
}
function csArchPath(g,t,w,h){
 // Calibrated symmetrical baroque arch window matching xmas.jpg & ny.jpg gold frames
 const isNy=t==='ny';
 const xL=isNy?0.079*w:0.090*w, xR=w-xL;
 const yPeak=isNy?0.052*h:0.054*h;
 const ySideTop=isNy?0.270*h:0.285*h;
 const ySideBot=isNy?0.710*h:0.706*h;
 const yBot=isNy?0.742*h:0.739*h;
 const xNotchL=isNy?0.136*w:0.138*w, xNotchR=w-xNotchL;
 const p1x=isNy?0.450*w:0.450*w, p1y=isNy?0.068*h:0.070*h;
 const p2x=isNy?0.395*w:0.395*w, p2y=isNy?0.094*h:0.098*h;
 const midX=isNy?0.314*w:0.316*w, midY=isNy?0.109*h:0.120*h;
 const q1x=isNy?0.228*w:0.230*w, q1y=isNy?0.124*h:0.140*h;
 const q2x=isNy?0.120*w:0.130*w, q2y=isNy?0.178*h:0.194*h;
 const cNotch=isNy?0.128*w:0.132*w;
 g.beginPath();
 g.moveTo(w*0.5,yPeak);
 g.bezierCurveTo(p1x,p1y,p2x,p2y,midX,midY);
 g.bezierCurveTo(q1x,q1y,q2x,q2y,xL,ySideTop);
 g.lineTo(xL,ySideBot);
 g.quadraticCurveTo(cNotch,ySideBot+0.004*h,xNotchL,yBot);
 g.lineTo(xNotchR,yBot);
 g.quadraticCurveTo(w-cNotch,ySideBot+0.004*h,xR,ySideBot);
 g.lineTo(xR,ySideTop);
 g.bezierCurveTo(w-q2x,q2y,w-q1x,q1y,w-midX,midY);
 g.bezierCurveTo(w-p2x,p2y,w-p1x,p1y,w*0.5,yPeak);
 g.closePath();
}
function csRoundRect(g,x,y,w,h,r){
 g.beginPath();
 g.moveTo(x+r,y);
 g.arcTo(x+w,y,x+w,y+h,r);
 g.arcTo(x+w,y+h,x,y+h,r);
 g.arcTo(x,y+h,x,y,r);
 g.arcTo(x,y,x+w,y,r);
 g.closePath();
}
function csDrawGoldGrad(g,x1,y1,x2,y2){
 const gr=g.createLinearGradient(x1,y1,x2,y2);
 gr.addColorStop(0,'#fff6d2');
 gr.addColorStop(.45,'#ebd080');
 gr.addColorStop(.82,'#c79440');
 gr.addColorStop(1,'#f2d68d');
 return gr;
}
function csDrawPhotoFit(g,im,bx,by,bw,bh,spec){
 const scale=Math.max(bw/im.width,bh/im.height)*(spec.zoom||1);
 const dw=im.width*scale,dh=im.height*scale;
 const cx=bx+bw/2+(spec.panX||0)*bw;
 const cy=by+bh/2+(spec.panY||0)*bh;
 g.save();
 const filt=CS_FILTERS[spec.filter]?.css||'none';
 if(filt!=='none')g.filter=filt;
 g.drawImage(im,cx-dw/2,cy-dh/2,dw,dh);
 g.restore();
}
function csDrawSticker(g,st,selected){
 const px=st.x*CS_W,py=st.y*CS_H,s=st.scale||1,rad=(st.rot||0)*Math.PI/180;
 g.save();
 g.translate(px,py);
 g.rotate(rad);
 g.scale(s,s);
 g.shadowColor='rgba(12,6,2,0.52)';
 g.shadowBlur=10;
 g.shadowOffsetY=3;
 const gold=csDrawGoldGrad(g,-45,-45,45,45);
 switch(st.type){
  case 'star':{
   g.fillStyle=gold;
   g.beginPath();
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8-Math.PI/2;
    const r=i%4===0?50:i%2===0?30:11;
    if(i===0)g.moveTo(Math.cos(a)*r,Math.sin(a)*r);else g.lineTo(Math.cos(a)*r,Math.sin(a)*r);
   }
   g.closePath();g.fill();
   g.shadowColor='transparent';g.fillStyle='#fffbe8';g.beginPath();g.arc(0,0,6,0,Math.PI*2);g.fill();
   break;
  }
  case 'snow':{
   g.strokeStyle='#fff8e8';g.lineCap='round';g.lineWidth=4;
   for(let i=0;i<6;i++){
    g.save();g.rotate(i*Math.PI/3);
    g.beginPath();g.moveTo(0,0);g.lineTo(0,-46);
    g.moveTo(0,-20);g.lineTo(-10,-30);g.moveTo(0,-20);g.lineTo(10,-30);
    g.moveTo(0,-34);g.lineTo(-8,-41);g.moveTo(0,-34);g.lineTo(8,-41);
    g.stroke();g.restore();
   }
   g.fillStyle=gold;g.beginPath();g.arc(0,0,6,0,Math.PI*2);g.fill();
   break;
  }
  case 'bow':{
   g.fillStyle='#b81d34';g.strokeStyle=gold;g.lineWidth=2.5;
   // tails
   g.beginPath();g.moveTo(-6,6);g.quadraticCurveTo(-24,30,-32,48);g.lineTo(-14,40);g.lineTo(-4,48);g.closePath();g.fill();g.stroke();
   g.beginPath();g.moveTo(6,6);g.quadraticCurveTo(24,30,32,48);g.lineTo(14,40);g.lineTo(4,48);g.closePath();g.fill();g.stroke();
   // loops
   g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-48,-40,-56,22,-4,8);g.closePath();g.fill();g.stroke();
   g.beginPath();g.moveTo(0,0);g.bezierCurveTo(48,-40,56,22,4,8);g.closePath();g.fill();g.stroke();
   g.fillStyle=gold;g.beginPath();g.ellipse(0,2,10,9,0,0,Math.PI*2);g.fill();
   break;
  }
  case 'holly':{
   for(const dir of [-1,1]){
    g.save();g.scale(dir,1);g.rotate(-0.48);
    g.fillStyle='#2b6844';g.strokeStyle='#dfbc73';g.lineWidth=2;
    g.beginPath();g.moveTo(0,0);
    g.quadraticCurveTo(18,-18,46,-8);g.quadraticCurveTo(32,6,40,14);g.quadraticCurveTo(18,12,0,0);
    g.fill();g.stroke();g.restore();
   }
   g.fillStyle='#d12334';g.strokeStyle='#f5d08a';g.lineWidth=1.5;
   for(const [bx,by] of [[0,-7],[-8,5],[8,5]]){g.beginPath();g.arc(bx,by,8,0,Math.PI*2);g.fill();g.stroke()}
   break;
  }
  case 'heart':{
   g.fillStyle=gold;g.strokeStyle='#fff3c9';g.lineWidth=2;
   g.beginPath();g.moveTo(0,38);
   g.bezierCurveTo(-52,4,-50,-38,-18,-36);
   g.bezierCurveTo(-4,-35,0,-20,0,-18);
   g.bezierCurveTo(0,-20,4,-35,18,-36);
   g.bezierCurveTo(50,-38,52,4,0,38);
   g.closePath();g.fill();g.stroke();
   break;
  }
  case 'firework':{
   g.lineCap='round';
   const colors=['#ffeb9e','#ffd06e','#ff9e68','#fff6da'];
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8,len=i%2===0?48:32;
    g.strokeStyle=colors[i%colors.length];g.lineWidth=i%2===0?3.4:2.2;
    g.beginPath();g.moveTo(Math.cos(a)*10,Math.sin(a)*10);g.lineTo(Math.cos(a)*len,Math.sin(a)*len);g.stroke();
    g.fillStyle='#fffbe8';g.beginPath();g.arc(Math.cos(a)*(len+5),Math.sin(a)*(len+5),i%2===0?3.2:2,0,Math.PI*2);g.fill();
   }
   g.fillStyle='#fff7d6';g.beginPath();g.arc(0,0,5,0,Math.PI*2);g.fill();
   break;
  }
  case 'tree':{
   g.fillStyle='#8c572b';g.fillRect(-7,30,14,18);
   g.fillStyle='#245c40';g.strokeStyle=gold;g.lineWidth=2.2;
   for(const [w,y1,y2] of [[42,32,2],[34,12,-16],[24,-8,-34]]){
    g.beginPath();g.moveTo(0,y2);g.lineTo(-w,y1);g.lineTo(w,y1);g.closePath();g.fill();g.stroke();
   }
   g.fillStyle='#ffeb99';g.beginPath();
   for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2===0?11:4.5;if(i===0)g.moveTo(Math.cos(a)*r,-40+Math.sin(a)*r);else g.lineTo(Math.cos(a)*r,-40+Math.sin(a)*r);}
   g.closePath();g.fill();
   g.fillStyle='#d62b3d';
   for(const [bx,by] of [[-13,20],[11,16],[-7,0],[9,-2],[0,-18]]){g.beginPath();g.arc(bx,by,4,0,Math.PI*2);g.fill()}
   break;
  }
  case 'postmark':{
   g.strokeStyle='#f3d38b';g.fillStyle='rgba(36,18,12,0.28)';
   g.lineWidth=3.2;g.beginPath();g.arc(0,0,50,0,Math.PI*2);g.fill();g.stroke();
   g.lineWidth=1.4;g.beginPath();g.arc(0,0,41,0,Math.PI*2);g.stroke();
   g.shadowColor='transparent';g.fillStyle='#ffebb0';g.textAlign='center';g.textBaseline='middle';
   g.font='700 12px Georgia,serif';g.fillText('WINTER POST',0,-18);
   g.font='700 22px Georgia,serif';g.fillText('2027',0,3);
   g.font='600 11px "Songti SC","Microsoft YaHei",serif';g.fillText('冬 日 邮 局',0,23);
   break;
  }
 }
 if(selected){
  g.shadowColor='transparent';
  g.setLineDash([7,6]);
  g.strokeStyle='#ffe7a6';
  g.lineWidth=2.4/Math.max(.5,s);
  g.beginPath();g.arc(0,0,60,0,Math.PI*2);g.stroke();
  g.setLineDash([]);
 }
 g.restore();
}
function csDrawCornerFlourish(g,x,y,sx,sy){
 g.save();g.translate(x,y);g.scale(sx,sy);
 g.strokeStyle='#ebd08a';g.fillStyle='#ebd08a';g.lineWidth=2;
 g.beginPath();g.moveTo(0,48);g.quadraticCurveTo(4,6,48,0);g.stroke();
 g.beginPath();g.moveTo(0,30);g.quadraticCurveTo(10,10,30,0);g.stroke();
 g.beginPath();g.moveTo(10,10);g.lineTo(18,10);g.lineTo(10,18);g.closePath();g.fill();
 g.restore();
}
function csDrawTitle(g,t,spec){
 const title=String(spec.title||'').trim();
 const sub=String(spec.subtitle||'').trim();
 if(!title&&!sub)return;
 const isFull=spec.mode==='full';
 g.save();
 if(!isFull){
  // Velvet gradient cartouche covering default "Merry Christmas" / "2027"
  const px=t==='ny'?CS_W*0.175:CS_W*0.138,py=CS_H*0.766,pw=t==='ny'?CS_W*0.65:CS_W*0.724,ph=CS_H*0.114;
  const bg=g.createLinearGradient(0,py,0,py+ph);
  if(t==='ny'){bg.addColorStop(0,'#091731');bg.addColorStop(.5,'#061024');bg.addColorStop(1,'#091731')}
  else{bg.addColorStop(0,'#5d0713');bg.addColorStop(.5,'#41040c');bg.addColorStop(1,'#5d0713')}
  csRoundRect(g,px,py,pw,ph,14);
  g.fillStyle=bg;g.fill();
  g.strokeStyle='rgba(232,193,108,0.52)';g.lineWidth=1.8;g.stroke();
  csRoundRect(g,px+6,py+6,pw-12,ph-12,10);
  g.strokeStyle='rgba(232,193,108,0.22)';g.lineWidth=1;g.stroke();
 }
 const mainY=sub?(isFull?CS_H*0.845:CS_H*0.812):(isFull?CS_H*0.865:CS_H*0.824);
 const maxW=CS_W*(isFull?0.80:0.58);
 if(title){
  let fs=isFull?68:56;
  const fam='"Songti SC","STSong","Noto Serif CJK SC","Microsoft YaHei",SimSun,serif';
  while(fs>26){g.font='700 '+fs+'px '+fam;if(g.measureText(title).width<=maxW)break;fs-=2}
  g.textAlign='center';g.textBaseline='middle';
  g.shadowColor='rgba(10,4,2,0.82)';g.shadowBlur=12;g.shadowOffsetY=3;
  g.fillStyle=csDrawGoldGrad(g,CS_W*0.2,mainY-fs/2,CS_W*0.8,mainY+fs/2);
  g.fillText(title,CS_W/2,mainY);
 }
 if(sub){
  const sy=isFull?CS_H*0.902:CS_H*0.858;
  g.shadowColor='rgba(8,3,1,0.8)';g.shadowBlur=6;g.shadowOffsetY=1;
  g.font='600 '+(isFull?26:21)+'px Georgia,"Songti SC","Microsoft YaHei",serif';
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#f4dea6';
  g.fillText(sub.split('').join(' '),CS_W/2,sy,maxW);
 }
 g.restore();
}
async function csRender(g,t,spec,selectedId,bake=false){
 g.clearRect(0,0,CS_W,CS_H);
 const [baseImg,userImg]=await Promise.all([
  csLoadImg(BASE_IMAGES[t]),
  spec.photo?csLoadImg(spec.photo):Promise.resolve(null)
 ]);
 if(spec.mode==='full'){
  if(userImg){csDrawPhotoFit(g,userImg,0,0,CS_W,CS_H,spec)}
  else if(baseImg){g.drawImage(baseImg,0,0,CS_W,CS_H)}
  // Top & bottom luxury vignette
  const topG=g.createLinearGradient(0,0,0,CS_H*0.24);
  topG.addColorStop(0,'rgba(12,8,12,0.42)');topG.addColorStop(1,'rgba(12,8,12,0)');
  g.fillStyle=topG;g.fillRect(0,0,CS_W,CS_H*0.24);
  const botG=g.createLinearGradient(0,CS_H*0.64,0,CS_H);
  botG.addColorStop(0,'rgba(12,6,8,0)');botG.addColorStop(.55,'rgba(14,7,8,0.52)');botG.addColorStop(1,'rgba(10,5,7,0.80)');
  g.fillStyle=botG;g.fillRect(0,CS_H*0.64,CS_W,CS_H*0.36);
  // Double champagne-gold border & corners
  g.strokeStyle=csDrawGoldGrad(g,0,0,CS_W,CS_H);
  g.lineWidth=4;g.strokeRect(26,26,CS_W-52,CS_H-52);
  g.lineWidth=1.5;g.strokeRect(38,38,CS_W-76,CS_H-76);
  csDrawCornerFlourish(g,38,38,1,1);
  csDrawCornerFlourish(g,CS_W-38,38,-1,1);
  csDrawCornerFlourish(g,38,CS_H-38,1,-1);
  csDrawCornerFlourish(g,CS_W-38,CS_H-38,-1,-1);
 }else{
  if(baseImg)g.drawImage(baseImg,0,0,CS_W,CS_H);
  if(spec.mode==='frame'&&userImg){
   g.save();
   csArchPath(g,t,CS_W,CS_H);
   g.clip();
   const bx=CS_W*0.075,by=CS_H*0.06,bw=CS_W*0.85,bh=CS_H*0.70;
   csDrawPhotoFit(g,userImg,bx,by,bw,bh,spec);
   // Subtle inner bevel shadow so photo feels recessed under the gilded frame
   const vig=g.createRadialGradient(CS_W*0.5,CS_H*0.42,CS_W*0.24,CS_W*0.5,CS_H*0.42,CS_W*0.56);
   vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(12,6,4,0.34)');
   g.fillStyle=vig;g.fillRect(0,0,CS_W,CS_H);
   g.restore();
   // Thin gold inner rim right on arch seam
   g.save();
   csArchPath(g,t,CS_W,CS_H);
   g.strokeStyle='rgba(236,198,118,0.88)';g.lineWidth=3.2;g.stroke();
   g.restore();
  }else if(spec.mode==='frame'&&!bake){
   g.save();
   csArchPath(g,t,CS_W,CS_H);
   g.setLineDash([12,8]);g.strokeStyle='rgba(255,233,172,0.75)';g.lineWidth=3;g.stroke();
   g.setLineDash([]);
   g.fillStyle='rgba(24,12,8,0.62)';
   csRoundRect(g,CS_W*0.24,CS_H*0.38,CS_W*0.52,72,36);g.fill();
   g.fillStyle='#fff3cf';g.font='600 24px "Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';
   g.fillText('点右侧上传照片，嵌入画框',CS_W*0.5,CS_H*0.38+36);
   g.restore();
  }
 }
 csDrawTitle(g,t,spec);
 for(const st of spec.stickers||[]){
  csDrawSticker(g,st,!bake&&st.id===selectedId);
 }
}
function csSyncSliderTrack(el){
 if(!el)return;
 const min=Number(el.min)||0,max=Number(el.max)||100,val=Number(el.value)||0;
 el.style.setProperty('--progress',((val-min)/(max-min||1)*100)+'%');
}
function openCoverStudio(){
 const active=draft.theme==='ny'?'ny':'xmas';
 const specs={
  xmas:csCloneSpec(draft.coverSpecs?.xmas||defaultSpec()),
  ny:csCloneSpec(draft.coverSpecs?.ny||defaultSpec())
 };
 csState={active,specs,selectedId:null,dirty:{xmas:false,ny:false},drag:null};
 modal.className='cover-studio';
 modal.removeAttribute('aria-label');
 document.body.append($('#toast'));
 const showBoth=draft.theme==='both';
 modal.innerHTML='<button type="button" class="close" data-do="close" aria-label="关闭">×</button>'+
  '<h2>定制专属封面</h2>'+
  (showBoth?'<div class="cs-tabs" role="tablist"><button type="button" data-cs-tab="xmas" aria-pressed="'+(active==='xmas')+'">圣诞小镇封面</button><button type="button" data-cs-tab="ny" aria-pressed="'+(active==='ny')+'">2027 跨年封面</button></div>':'')+
  '<div class="cs-body">'+
   '<div class="cs-stage-wrap"><div class="cs-canvas-box"><canvas id="coverCanvas" width="'+CS_W+'" height="'+CS_H+'" aria-label="定制封面实时预览画布"></canvas></div><div class="cs-tip">直接拖拽画布可移动照片或贴纸 · 滚轮可缩放</div></div>'+
   '<div class="cs-controls">'+
    '<div class="cs-group"><div class="cs-group-label">封面样式</div><div class="cs-mode-row">'+
     '<button type="button" class="cs-chip" data-cs-mode="frame">雕花画框嵌照</button>'+
     '<button type="button" class="cs-chip" data-cs-mode="full">整图鎏金满铺</button>'+
     '<button type="button" class="cs-chip" data-cs-mode="orig">原版插画+装饰</button>'+
    '</div></div>'+
    '<div class="cs-group" id="csPhotoGroup"><div class="cs-group-label"><span>封面照片</span><button type="button" class="cs-inline-btn" id="csResetPhoto">居中复位</button></div>'+
     '<div class="cs-upload-row">'+
      '<label class="cs-file-btn">上传封面照片<input type="file" id="csPhoto" accept="image/*"></label>'+
      (draft.photo?'<button type="button" class="cs-inline-btn" id="csUseLetterPhoto">用信纸照片</button>':'')+
      '<button type="button" class="cs-inline-btn danger" id="csClearPhoto">移除照片</button>'+
     '</div>'+
     '<div class="cs-slider-row"><label for="csZoom">缩放</label><input type="range" id="csZoom" min="0.6" max="2.6" step="0.02" value="1"><output id="csZoomOut">1.00×</output></div>'+
     '<div class="cs-filter-row">'+Object.entries(CS_FILTERS).map(([k,v])=>'<button type="button" class="cs-chip" data-cs-filter="'+k+'">'+v.label+'</button>').join('')+'</div>'+
    '</div>'+
    '<div class="cs-group"><div class="cs-group-label">封面烫金文字（选填，留空保留原版）</div>'+
     '<div class="cs-text-row">'+
      '<label>主标题<input type="text" id="csTitle" maxlength="16" placeholder="如：致最爱的你"></label>'+
      '<label>副标题<input type="text" id="csSubtitle" maxlength="20" placeholder="如：2026.12.25"></label>'+
     '</div>'+
    '</div>'+
    '<div class="cs-group"><div class="cs-group-label"><span>装饰贴纸（点击添加）</span><button type="button" class="cs-inline-btn" id="csClearStickers">清空贴纸</button></div>'+
     '<div class="cs-stickers">'+CS_STICKERS.map(k=>'<button type="button" class="cs-sticker-btn" data-cs-add="'+k.type+'"><span class="ico" aria-hidden="true">'+k.ico+'</span><span>'+k.label+'</span></button>').join('')+'</div>'+
     '<div class="cs-sticker-edit" id="csStickerEdit" hidden>'+
      '<div class="cs-slider-row"><label for="csStSize">大小</label><input type="range" id="csStSize" min="0.4" max="2.2" step="0.02" value="1"><output id="csStSizeOut">1.00×</output></div>'+
      '<div class="cs-slider-row"><label for="csStRot">旋转</label><input type="range" id="csStRot" min="-180" max="180" step="1" value="0"><output id="csStRotOut">0°</output></div>'+
      '<div class="cs-upload-row"><button type="button" class="cs-inline-btn danger" id="csDelSticker">删除选中贴纸</button></div>'+
     '</div>'+
    '</div>'+
   '</div>'+
  '</div>'+
  '<div class="cs-footer">'+
   '<button type="button" class="cs-inline-btn danger" id="csResetAll">恢复默认封面</button>'+
   '<div class="cs-footer-right"><button type="button" class="soft" data-do="close">取消</button><button type="button" class="primary" id="csSave">保存并应用封面</button></div>'+
  '</div>';

 const cv=$('#coverCanvas'),g=cv.getContext('2d');
 const cur=()=>csState.specs[csState.active];
 let renderReq=0;
 async function paint(){
  const my=++renderReq,st=csState;if(!st)return;
  await csRender(g,st.active,st.specs[st.active],st.selectedId,false);
  if(my!==renderReq)return;
 }
 function syncUI(){
  if(!csState)return;
  const s=cur();
  modal.querySelectorAll('[data-cs-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.csTab===csState.active));
  modal.querySelectorAll('[data-cs-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.csMode===s.mode));
  modal.querySelectorAll('[data-cs-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.csFilter===s.filter));
  $('#csPhotoGroup').hidden=s.mode==='orig';
  $('#csClearPhoto').hidden=!s.photo;
  const zoom=$('#csZoom');zoom.value=s.zoom;$('#csZoomOut').textContent=Number(s.zoom).toFixed(2)+'×';csSyncSliderTrack(zoom);
  $('#csTitle').value=s.title||'';
  $('#csSubtitle').value=s.subtitle||'';
  const sel=s.stickers.find(x=>x.id===csState.selectedId);
  const editBox=$('#csStickerEdit');editBox.hidden=!sel;
  if(sel){
   const sz=$('#csStSize'),rt=$('#csStRot');
   sz.value=sel.scale;$('#csStSizeOut').textContent=Number(sel.scale).toFixed(2)+'×';csSyncSliderTrack(sz);
   rt.value=sel.rot;$('#csStRotOut').textContent=Math.round(sel.rot)+'°';csSyncSliderTrack(rt);
  }
  $('#csClearStickers').hidden=!s.stickers.length;
  paint().catch(fail);
 }
 function markDirty(){csState.dirty[csState.active]=true}
 // Controls wiring
 modal.querySelectorAll('[data-cs-tab]').forEach(b=>b.onclick=()=>{csState.active=b.dataset.csTab;csState.selectedId=null;syncUI()});
 modal.querySelectorAll('[data-cs-mode]').forEach(b=>b.onclick=()=>{cur().mode=b.dataset.csMode;markDirty();syncUI()});
 modal.querySelectorAll('[data-cs-filter]').forEach(b=>b.onclick=()=>{cur().filter=b.dataset.csFilter;markDirty();syncUI()});
 $('#csPhoto').onchange=async e=>{
  const f=e.target.files?.[0];if(!f)return;
  try{
   const im=await createImageBitmap(f),c=document.createElement('canvas'),k=Math.min(1,1400/Math.max(im.width,im.height));
   c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
   c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();
   cur().photo=c.toDataURL('image/jpeg',0.90);
   cur().zoom=1;cur().panX=0;cur().panY=0;
   if(cur().mode==='orig')cur().mode='frame';
   markDirty();syncUI();toast('照片已放入封面');
  }catch(err){fail(err)}
  e.target.value='';
 };
 const useLp=$('#csUseLetterPhoto');
 if(useLp)useLp.onclick=()=>{cur().photo=draft.photo;cur().zoom=1;cur().panX=0;cur().panY=0;if(cur().mode==='orig')cur().mode='frame';markDirty();syncUI();toast('已复用信纸照片')};
 $('#csClearPhoto').onclick=()=>{cur().photo='';markDirty();syncUI()};
 $('#csResetPhoto').onclick=()=>{cur().zoom=1;cur().panX=0;cur().panY=0;markDirty();syncUI()};
 $('#csZoom').oninput=e=>{cur().zoom=Number(e.target.value);$('#csZoomOut').textContent=cur().zoom.toFixed(2)+'×';csSyncSliderTrack(e.target);markDirty();paint().catch(fail)};
 $('#csTitle').oninput=e=>{cur().title=e.target.value;markDirty();paint().catch(fail)};
 $('#csSubtitle').oninput=e=>{cur().subtitle=e.target.value;markDirty();paint().catch(fail)};
 modal.querySelectorAll('[data-cs-add]').forEach(b=>b.onclick=()=>{
  const s=cur(),n=s.stickers.length;
  const presets=[[.22,.22],[.78,.22],[.22,.70],[.78,.70],[.50,.15],[.50,.68],[.30,.46],[.70,.46]];
  const [px,py]=presets[n%presets.length];
  const st={id:'st-'+Date.now()+'-'+Math.random().toString(16).slice(2,6),type:b.dataset.csAdd,x:px,y:py,scale:1,rot:0};
  s.stickers.push(st);csState.selectedId=st.id;markDirty();syncUI();
 });
 $('#csStSize').oninput=e=>{const sel=cur().stickers.find(x=>x.id===csState.selectedId);if(!sel)return;sel.scale=Number(e.target.value);$('#csStSizeOut').textContent=sel.scale.toFixed(2)+'×';csSyncSliderTrack(e.target);markDirty();paint().catch(fail)};
 $('#csStRot').oninput=e=>{const sel=cur().stickers.find(x=>x.id===csState.selectedId);if(!sel)return;sel.rot=Number(e.target.value);$('#csStRotOut').textContent=Math.round(sel.rot)+'°';csSyncSliderTrack(e.target);markDirty();paint().catch(fail)};
 $('#csDelSticker').onclick=()=>{cur().stickers=cur().stickers.filter(x=>x.id!==csState.selectedId);csState.selectedId=null;markDirty();syncUI()};
 $('#csClearStickers').onclick=()=>{cur().stickers=[];csState.selectedId=null;markDirty();syncUI()};
 $('#csResetAll').onclick=()=>{csState.specs[csState.active]=defaultSpec();csState.selectedId=null;markDirty();syncUI();toast('当前封面已恢复默认')};
 $('#csSave').onclick=async()=>{
  const saveBtn=$('#csSave');saveBtn.disabled=true;saveBtn.textContent='正在合成封面…';
  try{
   const targets=draft.theme==='both'?['xmas','ny']:[draft.theme==='ny'?'ny':'xmas'];
   for(const t of targets){
    const s=csState.specs[t];
    const isCustomized=(s.mode==='full'&&!!s.photo)||(s.mode==='frame'&&!!s.photo)||!!s.title.trim()||!!s.subtitle.trim()||s.stickers.length>0;
    draft.coverSpecs[t]=csCloneSpec(s);
    if(isCustomized){
     const off=document.createElement('canvas');off.width=CS_W;off.height=CS_H;
     await csRender(off.getContext('2d'),t,s,null,true);
     draft[t==='ny'?'coverNy':'coverXmas']=off.toDataURL('image/jpeg',0.90);
    }else{
     draft[t==='ny'?'coverNy':'coverXmas']='';
    }
   }
   modal.close();
   syncCovers(draft);
   edit();
   toast('定制封面已应用，翻书与导出均已同步');
  }catch(err){fail(err);saveBtn.disabled=false;saveBtn.textContent='保存并应用封面'}
 };
 // Direct canvas pointer drag & wheel zoom
 function pt(ev){const r=cv.getBoundingClientRect();return {x:(ev.clientX-r.left)/r.width,y:(ev.clientY-r.top)/r.height}}
 function hitSticker(x,y){
  const list=cur().stickers;
  for(let i=list.length-1;i>=0;i--){
   const st=list[i],dx=(x-st.x)*CS_W,dy=(y-st.y)*CS_H,rad=62*(st.scale||1);
   if(dx*dx+dy*dy<=rad*rad)return st;
  }
  return null;
 }
 cv.addEventListener('pointerdown',ev=>{
  if(!csState)return;
  const p=pt(ev),hit=hitSticker(p.x,p.y);
  if(hit){
   csState.selectedId=hit.id;
   csState.drag={kind:'sticker',id:hit.id,ox:p.x-hit.x,oy:p.y-hit.y,pid:ev.pointerId};
  }else{
   csState.selectedId=null;
   if(cur().mode!=='orig'&&cur().photo){
    csState.drag={kind:'photo',sx:p.x,sy:p.y,px:cur().panX||0,py:cur().panY||0,pid:ev.pointerId};
   }
  }
  if(csState.drag){try{cv.setPointerCapture(ev.pointerId)}catch{}}
  syncUI();
 });
 cv.addEventListener('pointermove',ev=>{
  if(!csState?.drag||csState.drag.pid!==ev.pointerId)return;
  const p=pt(ev),d=csState.drag;
  if(d.kind==='sticker'){
   const st=cur().stickers.find(x=>x.id===d.id);
   if(st){st.x=Math.max(0.05,Math.min(0.95,p.x-d.ox));st.y=Math.max(0.05,Math.min(0.95,p.y-d.oy));markDirty();paint().catch(fail)}
  }else{
   cur().panX=Math.max(-0.8,Math.min(0.8,d.px+(p.x-d.sx)));
   cur().panY=Math.max(-0.8,Math.min(0.8,d.py+(p.y-d.sy)));
   markDirty();paint().catch(fail);
  }
 });
 function endDrag(ev){if(csState?.drag?.pid===ev.pointerId)csState.drag=null}
 cv.addEventListener('pointerup',endDrag);
 cv.addEventListener('pointercancel',endDrag);
 cv.addEventListener('wheel',ev=>{
  if(!csState)return;
  const s=cur(),sel=s.stickers.find(x=>x.id===csState.selectedId);
  if(sel){
   ev.preventDefault();
   sel.scale=Math.max(0.4,Math.min(2.2,sel.scale+(ev.deltaY<0?0.06:-0.06)));
   markDirty();syncUI();
  }else if(s.mode!=='orig'&&s.photo){
   ev.preventDefault();
   s.zoom=Math.max(0.6,Math.min(2.6,s.zoom+(ev.deltaY<0?0.08:-0.08)));
   markDirty();syncUI();
  }
 },{passive:false});
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 syncUI();
}
