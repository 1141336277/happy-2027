import * as T from './vendor/three.module.js';

// All solid cut-paper pieces sharing a finish are baked together per moving part.
export function clockcity({fold,river,glow,pool,rand}) {
  const pi=Math.PI,tau=2*pi,cos=Math.cos,sin=Math.sin,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const ivory=0xffedd0,snow=0xfff9ee,cream=0xe5cfaa,ochre=0xc59d65,gold=0xffca62,bright=0xffe3a2,bronze=0xa46225,blue=0x203051,ink=0x131b35,night=0x0d162c,honey=0xffbc48,butter=0xffed9b;
  const paper=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide});
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.26,metalness:.48,side:T.DoubleSide,emissive:0x371a04,emissiveIntensity:.42});
  const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  const batches=new Map(),cache=new Map(),colors=new Map(),glints=[],gears=[],m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),normal=new T.Matrix3(),e=new T.Euler(),p=new T.Vector3(),scale=new T.Vector3();
  const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};
  const geo=(key,build)=>{if(!cache.has(key))cache.set(key,build());return cache.get(key)};
  function put(g,shape,c,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,mat=paper,quat=null) {
    if(!batches.has(g)) batches.set(g,new Map());
    const map=batches.get(g);
    if(!map.has(mat))map.set(mat,{p:[],n:[],c:[],i:[]});
    const b=map.get(mat),base=b.p.length/3,a=shape.attributes.position,n=shape.attributes.normal;
    if(!colors.has(c))colors.set(c,new T.Color(c));
    const color=colors.get(c);
    m.compose(p.set(x,y,z),quat||q.setFromEuler(e.set(rx,ry,rz)),scale.set(sx,sy,sz));normal.getNormalMatrix(m);
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(m);b.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(n,i).applyNormalMatrix(normal);b.n.push(v.x,v.y,v.z);
      b.c.push(color.r,color.g,color.b);
    }
    const idx=shape.index;
    for(let i=0;i<(idx?idx.count:a.count);i++)b.i.push(base+(idx?idx.getX(i):i));
  }
  function bake(){
    for(const [g,map] of batches) for(const [mat,b] of map){
      const geom=new T.BufferGeometry();
      for(const [key,array] of [['position',b.p],['normal',b.n],['color',b.c]])geom.setAttribute(key,new T.Float32BufferAttribute(array,3));
      geom.setIndex(b.i);geom.computeBoundingSphere();
      const mesh=new T.Mesh(geom,mat);mesh.castShadow=mat===paper;mesh.receiveShadow=mat!==light;g.add(mesh);
    }
    batches.clear();for(const a of cache.values())a.dispose();cache.clear();
  }
  const cube=geo('cube',()=>new T.BoxGeometry());
  const box=(g,x,y,z,w,h,d,c,mat=paper,rz=0,ry=0)=>put(g,cube,c,x,y,z,w,h,d,0,ry,rz,mat);
  function cyl(g,x,y,z,r,t,h,c,mat=paper,n=12,ry=0,rx=0){
    const ratio=t/r;
    put(g,geo('c'+n+'/'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n)),c,x,y,z,r,h,r,rx,ry,0,mat);
  }
  const disc=(g,x,y,z,r,d,c,mat=metal,n=36)=>cyl(g,x,y,z,r,r,d,c,mat,n,0,pi/2);
  const ball=(g,x,y,z,r,c,mat=metal,sy=1)=>put(g,geo('ball',()=>new T.SphereGeometry(1,12,8)),c,x,y,z,r,r*sy,r,0,0,0,mat);
  const ring=(g,x,y,z,r,t,c,mat=metal,n=24)=>put(g,geo('r'+n+'/'+t/r,()=>new T.TorusGeometry(1,t/r,5,n)),c,x,y,z,r,r,r,0,0,0,mat);
  const up=new T.Vector3(0,1,0),dir=new T.Vector3(),rot=new T.Quaternion();
  function rod(g,a,b,w,c,mat=metal,d=w){
    dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=dir.length();if(!len)return;
    put(g,cube,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,len,d,0,0,0,mat,rot.setFromUnitVectors(up,dir.normalize()));
  }
  function poly(g,pts,z,d,c,mat=paper){
    const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
    const a=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:5});put(g,a,c,0,0,z,1,1,1,0,0,0,mat);
    a.dispose();
  }
  function arc(g,x,y,z,rx,ry,w,c,mat=paper,N=22,d=w,start=0,end=pi){
    let prev;for(let i=0;i<=N;i++){const a=start+(end-start)*i/N,pt=[x+rx*cos(a),y+ry*sin(a),z];if(prev)rod(g,prev,pt,w,c,mat,d);prev=pt;}
  }
  function flare(g,x,y,z,size,strength=.55,color=0xffb13b){
    const f=glow(g,x,y,z,size,color);glints.push([f,strength,glints.length]);return f;
  }
  function finial(g,x,y,z,h){
    cyl(g,x,y+h*.09,z,h*.115,h*.085,h*.18,ivory,paper,4,pi/4);
    cyl(g,x,y+h*.43,z,h*.085,.003,h*.57,gold,metal,6);
    ball(g,x,y+h*.69,z,h*.044,bright);
    cyl(g,x,y+h*.84,z,h*.024,.001,h*.32,gold,metal,6);
  }
  function column(g,x,y,z,h,w){
    cyl(g,x,y+h/2,z,w*.42,w*.35,h,ivory,paper,8);
    for(const [dy,k,t,c] of [[0,.63,.13,cream],[.14,.53,.055,gold],[h-.21,.45,.055,gold],[h-.14,.63,.15,ivory]]){
      const yy=dy>h/2?y+h-(h-dy)*w:y+dy*w;
      cyl(g,x,yy,z,w*k,w*k,t*w,c,c===gold?metal:paper,8);
    }
  }
  function rosette(g,x,y,z,r,n=6){
    ring(g,x,y,z,r,r*.06,gold,metal,16);
    for(let i=0;i<n;i++){
      const a=i*tau/n;
      ring(g,x+r*.59*sin(a),y+r*.59*cos(a),z,r*.32,r*.043,bright,metal,10);
    }
    disc(g,x,y,z+.005,r*.22,.019,gold,metal,8);
  }
  function lamp(g,x,y,z,h=1){
    cyl(g,x,y+h*.07,z,h*.063,h*.032,h*.14,bronze,metal,8);
    cyl(g,x,y+h*.44,z,h*.023,h*.015,h*.65,ink,metal,8);
    cyl(g,x,y+h*.75,z,h*.03,h*.088,h*.07,gold,metal,6);
    cyl(g,x,y+h*.87,z,h*.073,h*.094,h*.18,butter,light,6);
    for(let i=0;i<6;i++){
      const a=i*tau/6;rod(g,[x+h*.075*sin(a),y+h*.78,z+h*.075*cos(a)],[x+h*.095*sin(a),y+h*.97,z+h*.095*cos(a)],h*.009,bronze);
    }
    cyl(g,x,y+h,z,h*.12,.003,h*.09,ink,metal,6);ball(g,x,y+h*1.065,z,h*.025,gold);
    flare(g,x,y+h*.88,z+.035,h*.75,.73);
  }
  // Pierced rose windows flank the moving escapement.
  const tower=fold(1.42,-1.35,.77,'clock');
  box(tower,0,2.18,-.09,1.83,4.36,1.21,ivory);
  box(tower,0,1.59,.53,1.18,1.99,.06,night);
  disc(tower,0,2.36,.535,.59,.056,night,paper);
  for(const [y,w,h,c] of [[.1,2.1,.2,cream],[.24,2.01,.07,gold],[.37,1.98,.19,ivory],[.52,2.04,.09,gold],[.61,2.01,.08,snow],[2.98,1.97,.07,gold],[3.04,2.03,.06,ivory],[4.59,2.01,.075,gold],[4.66,2.13,.085,snow]]){
    box(tower,0,y,0,w,h,1.45,c,c===gold?metal:paper);
  }
  for(const k of [-1,1]){
    for(const [x,z,h,w] of [[.9,.62,4.58,.145],[.67,.61,2.35,.11],[.785,.62,2.34,.06],[.91,-.61,4.59,.13]])column(tower,k*x,.1,z,h,w);
    box(tower,k*.71,1.5,.62,.027,1.8,.035,gold,metal);
    for(let i=0;i<8;i++)box(tower,k*.9,.8+i*.46,.62,.18,.037,.18,i%2?cream:gold,i%2?paper:metal);
    for(const z of [-.59,.61])finial(tower,k*.92,4.69,z,.81);
    for(let i=0;i<3;i++)finial(tower,k*(.57+i*.115),4.69,.62,.24+i*.08);
    rosette(tower,k*.74,2.78,.615,.128);
    for(let i=0;i<3;i++){
      const z=-.44+i*.39;
      box(tower,k*.922,1.71,z,.025,1.55,.22,blue);
      box(tower,k*.94,1.71,z,.02,1.42,.148,honey,light);
      box(tower,k*.954,1.71,z,.02,1.43,.015,bronze,metal);
      for(let j=0;j<4;j++)box(tower,k*.96,1.14+j*.36,z,.02,.024,.16,gold,metal);
    }
  }
  arc(tower,0,2.36,.615,.664,.65,.102,ivory,paper,36,.12);
  arc(tower,0,2.36,.683,.606,.60,.022,gold,metal,36);
  for(let i=0;i<=18;i++){const a=pi*i/18;ball(tower,.676*cos(a),2.36+.655*sin(a),.688,.024,bright);}
  for(let i=-4;i<=4;i++)rosette(tower,i*.193,.423,.644,.077,4);
  function gear(x,y,z,r,n,speed,phase){
    const g=group(tower,x,y,z);
    ring(g,0,0,0,r*.84,.022,gold,metal,n*2);
    ring(g,0,0,.004,r*.65,.01,bronze,metal,n);
    for(let i=0;i<n;i++){
      const a=i*tau/n;
      box(g,r*.936*sin(a),r*.936*cos(a),0,r*2.85/n,r*.17,.04,bright,metal,-a);
      if(i%(n/6)===0)rod(g,[0,0,0],[r*.84*sin(a),r*.84*cos(a),0],r*.09,gold);
    }
    disc(g,0,0,0,r*.19,.067,bronze);disc(g,0,0,.042,r*.089,.03,bright);gears.push([g,speed,phase]);
  }
  gear(-.19,2.39,.597,.32,24,.18,0);gear(.317,2.36,.61,.222,18,-.24,pi/18);
  gear(.055,1.89,.60,.277,24,-.18,.05);gear(-.361,1.77,.605,.18,18,.24,.04);
  gear(.357,1.54,.607,.21,18,.24,.13);
  const pend=group(tower,0,2.56,.689);
  rod(pend,[0,0,0],[0,-1.42,0],.032,gold);
  for(const k of [-1,1])rod(pend,[k*.07,-.25,0],[k*.036,-1.4,0],.012,bright);
  ball(pend,0,-1.45,0,.19,gold);ring(pend,0,-1.45,.112,.16,.014,bright);disc(pend,0,-1.45,.19,.057,.018,bright);
  flare(tower,0,1.15,.79,1,.27);flare(tower,0,2.37,.79,1.3,.16);
  const face=group(tower,0,3.82,.625);
  disc(face,0,0,.022,.881,.112,bronze,metal,72);
  disc(face,0,0,.062,.844,.036,0xffe3a0,light,72);
  disc(face,0,0,.082,.502,.016,blue,paper,64);
  for(const [r,t,c] of [[.87,.016,bright],[.823,.011,gold],[.745,.006,bronze]])ring(face,0,0,.083,r,t,c,metal,64);
  for(const [r,t,c] of [[.52,.012,bronze],[.48,.011,bright],[.37,.005,ochre]])ring(face,0,0,.093,r,t,c,metal,64);
  for(let i=0;i<60;i++){
    const a=i*tau/60,major=i%5===0;
    box(face,.785*sin(a),.785*cos(a),.084,major?.022:.009,major?.054:.023,.008,ink,paper,-a);
    if(major)ball(face,.409*sin(a),.409*cos(a),.094,.016,bright);
  }
  const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<12;i++){
    const a=i*pi/6,txt=numerals[i],width=ch=>ch==='I'?.038:.084,total=[...txt].reduce((t,c)=>t+width(c),0);
    const at=(x,y)=>[(.631+y)*sin(a)+x*cos(a),(.631+y)*cos(a)-x*sin(a),.086];
    let x=-total/2;
    for(const ch of txt){
      const w=width(ch),cx=x+w/2;
      const stroke=(x1,y1,x2,y2,t=.016)=>rod(face,at(cx+x1,y1),at(cx+x2,y2),t,ink,paper,.008);
      if(ch==='I'){stroke(0,-.068,0,.068);for(const k of [-1,1])stroke(-.016,k*.068,.016,k*.068,.009);}
      else if(ch==='V'){stroke(-.034,.069,0,-.069,.019);stroke(0,-.069,.034,.069,.012);}
      else {stroke(-.034,.069,.034,-.069,.02);stroke(-.034,-.069,.034,.069,.012);}
      x+=w;
    }
  }
  function hand(len,w,z,c){
    const g=group(face,0,0,z);
    box(g,0,len*.36,0,w,len*.98,.014,c,metal);
    poly(g,[[0,len],[-w*1.65,len*.76],[0,len*.69],[w*1.65,len*.76]],-.008,.018,c,metal);
    ring(g,0,-len*.17,0,w*1.3,w*.3,c);return g;
  }
  const hour=hand(.395,.038,.106,bright),minute=hand(.71,.024,.122,gold),second=hand(.765,.011,.136,0xd33f21);
  disc(face,0,0,.148,.055,.024,bright);disc(face,0,0,.162,.021,.014,bronze);
  // Stepped French pavilion roof with raised gilt seams, open cupola and weather vane.
  function roof(g,x,y,z,w,d,h,top){
    for(let i=0;i<4;i++){
      const a=pi/4+i*pi/2;
      rod(g,[x+Math.sign(sin(a))*w/2,y,z+Math.sign(cos(a))*d/2],[x+Math.sign(sin(a))*w*top/2,y+h,z+Math.sign(cos(a))*d*top/2],.025,bright);
    }
    put(g,geo('roof'+top,()=>new T.CylinderGeometry(top,1,1,4)),blue,x,y+h/2,z,w/Math.SQRT2,h,d/Math.SQRT2,0,pi/4,0,paper);
    box(g,x,y,z,w+.035,.047,d+.035,snow);
  }
  roof(tower,0,4.7,0,1.85,1.36,.41,.48);
  box(tower,0,5.125,0,.91,.07,.72,gold,metal);
  for(const k of [-1,1])for(const l of [-1,1])column(tower,k*.292,5.16,l*.231,.38,.084);
  cyl(tower,0,5.32,0,.135,.065,.205,gold,metal);ball(tower,0,5.199,0,.045,bright);
  arc(tower,0,5.35,.232,.293,.188,.035,ivory);
  roof(tower,0,5.535,0,.80,.68,.485,.09);
  finial(tower,0,5.997,0,.29);
  rod(tower,[-.13,6.16,0],[.15,6.16,0],.014,bright);
  poly(tower,[[.17,6.16],[.068,6.21],[.068,6.11]],0,.013,gold,metal);
  for(const k of [-1,1])finial(tower,k*.37,5.16,.29,.33);
  rosette(tower,0,4.825,.656,.16,8);
  flare(tower,0,5.28,.25,.7,.44);
  // Houses are separate folds. Tall façades stay behind the bridge sightline.
  function windowArch(g,x,y,z,w,h,lit=true,ornate=false) {
    const r=w*.5,dy=y+h-r,c=lit?(ornate?butter:honey):blue;
    box(g,x,y+(h-r)/2,z,w+.07,h-r,.038,ochre);
    disc(g,x,dy,z,r+.035,.04,ochre,paper,16);
    box(g,x,y+(h-r)/2,z+.025,w,h-r,.018,c,lit?light:paper);
    disc(g,x,dy,z+.026,r,.018,c,lit?light:paper,18);
    box(g,x,y+h*.49,z+.046,.018,h,.018,bronze,metal);
    for(const f of [.4,1])box(g,x,y+(h-r)*f,z+.047,w,.016,.018,bronze,metal);
    box(g,x,y-.016,z+.039,w+.125,.055,.105,snow);
    if(ornate){
      arc(g,x,dy,z+.054,r+.018,r+.018,.022,gold,metal,12);
      for(let j=1;j<6;j++){const a=pi*j/6;rod(g,[x,dy,z+.052],[x+r*cos(a),dy+r*sin(a),z+.052],.012,bronze);}
      for(const k of [-1,1])column(g,x+k*(r+.075),y,z+.055,h-r,.067);
      flare(g,x,y+h*.48,z+.09,w*1.7,.36);
    }
  }
  function dome(g,x,y,z,r,h){
    cyl(g,x,y,z,r*1.07,r*1.07,.06,gold,metal,16);
    put(g,geo('dome',()=>new T.SphereGeometry(1,16,7,0,tau,0,pi/2)),blue,x,y,z,r,h,r);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      const at=b=>[x+sin(a)*r*cos(b),y+h*sin(b),z+cos(a)*r*cos(b)];
      for(let j=0;j<6;j++)rod(g,at(j*pi/12),at((j+1)*pi/12),.018,bright);
    }
    finial(g,x,y+h,z,.47);
  }
  function home(x,z,w,d,h,style,delay,turn=0){
    const g=group(fold(x,z,delay,''));g.rotation.y=turn;
    const front=d/2,plaster=[ivory,cream,0xf3dfbe,0xfff2dc][style%4];
    box(g,0,h/2,0,w,h,d,plaster);
    box(g,0,.1,0,w+.075,.2,d+.075,cream);
    for(const k of [-1,1]){
      box(g,k*(w/2-.036),h/2,front+.013,.069,h,.054,snow);
      for(let j=0;j<Math.floor(h/.25);j++)box(g,k*(w/2-.035),.19+j*.25,front+.04,.085,.028,.031,cream);
    }
    const floors=h>2.75?3:2,cols=w>1.55?3:2,step=(w-.08)/cols,rise=(h-.13)/floors;
    for(let j=0;j<floors;j++){
      const yy=.21+j*rise;
      box(g,0,yy+rise-.125,0,w+.105,.048,d+.105,snow);
      for(let i=0;i<cols;i++){
        const xx=(i-(cols-1)/2)*step;
        windowArch(g,xx,yy,front+.026,step*.55,rise*.73,rand()>.12,style===3&&j===0);
      }
      for(const k of [-1,1])for(let i=-1;i<=1;i++){
        const xx=k*(w/2+.014),zz=i*d*.29;
        box(g,xx,yy+rise*.35,zz,.022,rise*.61,d*.15,rand()>.23?honey:blue,light);
        box(g,xx+k*.015,yy+rise*.35,zz,.014,rise*.63,.014,bronze,metal);
        box(g,xx+k*.016,yy+rise*.45,zz,.015,.024,d*.15,bronze,metal);
      }
    }
    if(style===0){
      poly(g,[[-w*.5,h],[w*.5,h],[0,h+.72]],-front,d,plaster);
      for(const k of [-1,1])rod(g,[k*(w*.5+.055),h,0],[0,h+.785,0],.085,snow,paper,d+.1);
      rosette(g,0,h+.25,front+.03,.119);finial(g,0,h+.77,0,.29);
    }else if(style===1){
      dome(g,0,h,0,Math.min(w,d)*.495,.58);
      for(const k of [-1,1])finial(g,k*(w*.5-.05),h,front-.05,.28);
    }else{
      roof(g,0,h,0,w+.12,d+.12,.62,.53);
      box(g,0,h+.628,0,(w+.12)*.54,.047,(d+.12)*.54,snow);
      for(let i=0;i<cols;i++){
        const xx=(i-(cols-1)/2)*step*.78;
        box(g,xx,h+.17,front-.053,.229,.315,.22,cream);
        windowArch(g,xx,h+.055,front+.064,.124,.21,true);
        for(const k of [-1,1])rod(g,[xx+k*.145,h+.30,front-.04],[xx,h+.407,front-.04],.044,snow,paper,.27);
      }
      box(g,w*.31,h+.55,-d*.18,.176,.62,.19,cream);
      box(g,w*.31,h+.865,-d*.18,.22,.057,.23,snow);
    }
    if(style===3){
      const y=.18+rise;
      box(g,0,y-.038,front+.16,w*.89,.074,.31,cream);
      box(g,0,y+.225,front+.296,w*.89,.023,.026,gold,metal);
      for(let i=-6;i<=6;i++)box(g,i*w*.07,y+.111,front+.296,.014,.224,.016,bronze,metal);
      for(let i=-3;i<=3;i++)ring(g,i*w*.14,y+.137,front+.294,.06,.007,gold,metal,10);
    }
  }
  home(-4.07,-2.52,1.47,1.45,3.22,2,.32,.05);
  home(-2.58,-2.61,1.36,1.28,2.88,1,.42,-.08);
  home(3.62,-2.36,1.95,1.4,3.06,2,.34,-.08);
  home(-4.04,-.87,1.54,1.5,2.40,0,.49,.12);
  home(3.97,-.72,1.65,1.42,2.73,0,.45,-.12);
  home(-3.95,1.13,1.64,1.59,2.01,3,.60,.18);
  home(3.82,1.17,1.81,1.63,2.16,3,.61,-.18);
  const pavilion=fold(-2.45,.32,.63,'');
  cyl(pavilion,0,.08,0,.62,.62,.16,cream,paper,8);
  cyl(pavilion,0,.84,0,.463,.463,1.42,honey,light,8);
  for(let i=0;i<8;i++){
    const a=i*pi/4,xx=.53*sin(a),zz=.53*cos(a);
    column(pavilion,xx,.15,zz,1.48,.086);finial(pavilion,xx,1.65,zz,.232);
    rod(pavilion,[.466*sin(a+pi/8),.15,.466*cos(a+pi/8)],[.466*sin(a+pi/8),1.62,.466*cos(a+pi/8)],.021,bronze);
  }
  for(const y of [.43,1.21,1.63])cyl(pavilion,0,y,0,.57,.57,.041,gold,metal,8);
  dome(pavilion,0,1.66,0,.583,.433);flare(pavilion,0,.9,.57,1.36,.40);
  // Open arch and a trellis of circular brass balusters along both deck edges.
  const bz=-.25,bridge=fold(river(bz),bz,.68,'');
  const deck=x=>1.31-.62*(x/2.08)**2;
  const soffit=x=>1.065*Math.sqrt(Math.max(0,1-(x/1.38)**2));
  const bridgeLights=[],spans=40;
  for(let i=0;i<spans;i++){
    const a=-2.08+i*4.16/spans,b=a+4.16/spans,loA=soffit(a),loB=soffit(b),hiA=deck(a),hiB=deck(b);
    if(i%2===0){ball(bridge,a,hiA+.334,.39,.032,bright);bridgeLights.push(glow(bridge,a,hiA+.334,.404,.46,0xffb036))}
    poly(bridge,[[a,loA],[b,loB],[b,hiB],[a,hiA]],-.345,.69,ivory);
    for(const k of [-1,1]){
      const z=k*.342;
      rod(bridge,[a,hiA,z],[b,hiB,z],.056,snow,paper,.083);
      rod(bridge,[a,hiA+.29,z],[b,hiB+.29,z],.056,cream,paper,.062);
      rod(bridge,[a,hiA+.326,z],[b,hiB+.326,z],.017,bright);
      if(i%2===0)rod(bridge,[a,hiA,z],[a,hiA+.285,z],.025,ochre,paper);
      if(i%2===1)ring(bridge,a,hiA+.145,z,.093,.012,gold,metal,12);
    }
  }
  for(const z of [-.363,.363]){
    arc(bridge,0,0,z,1.385,1.068,.049,ochre,paper,44);
    arc(bridge,0,0,z,1.42,1.117,.034,snow,paper,44);
    arc(bridge,0,0,z,1.45,1.155,.013,gold,metal,44);
    for(const k of [-1,1])for(let j=0;j<3;j++)rosette(bridge,k*(1.57+j*.172),.4+(j%2)*.16,z,.077,4);
  }
  for(const k of [-1,1]){
    for(const z of [-.34,.34]){
      const x=k*1.665,y=deck(x);
      box(bridge,x,y/2+.16,z,.174,y+.32,.17,cream);
      box(bridge,x,y+.33,z,.223,.072,.21,snow);
      lamp(bridge,x,y+.36,z,.78);
    }
    for(let i=0;i<7;i++)box(bridge,k*(2.12+.095*i),(.66-.09*i)/2,0,.115,.66-.09*i,.71,ivory);
  }
  // Winter banks, layered pine boughs and bare trees, with clear water down the middle.
  function tree(g,x,z,h,evergreen){
    cyl(g,x,h*.32,z,h*.035,h*.018,h*.64,bronze,paper,7);
    if(evergreen){
      for(let j=0;j<5;j++){
        const r=h*(.257-.039*j),y=h*(.27+j*.135);
        cyl(g,x,y,z,r,.009,h*.38,blue,paper,9,j);
        cyl(g,x,y+h*.05,z,r*.94,.002,h*.365,snow,paper,9,j);
      }
    }else{
      const branch=(a,len,ang,depth)=>{
        const b=[a[0]+len*sin(ang),a[1]+len*cos(ang),a[2]+(rand()-.5)*len*.64];
        rod(g,a,b,h*(.007+depth*.004),ochre,paper);
        if(depth>0){branch(b,len*.69,ang*.72-.45-rand()*.3,depth-1);branch(b,len*.73,ang*.73+.41+rand()*.28,depth-1);}
        else if(rand()>.28)ball(g,...b,.018,snow,paper);
      };
      for(const k of [-1,1])branch([x,h*.35,z],h*.24,k*.62,3);
      branch([x,h*.54,z],h*.21,.03,3);
    }
  }
  for(const k of [-1,1]){
    const bank=fold(0,0,.49,'');
    for(let j=0;j<18;j++){
      const z=-3.22+j*.379,x=river(z)+k*(1.04+.07*sin(j));
      put(bank,geo('drift',()=>new T.SphereGeometry(1,10,5)),snow,x,.005,z,.246,.074+rand()*.11,.263);
    }
    tree(bank,k*4.31,2.47,1.74,true);tree(bank,k*3.16,2.73,1.35,false);
    tree(bank,k*2.76,2.16,.83,true);tree(bank,k*3.74,2.14,.86,false);
    for(let i=0;i<7;i++){
      const x=k*(1.03+rand()*3.48),z=2.88+rand()*.25;
      put(bank,geo('drift',()=>new T.SphereGeometry(1,10,5)),snow,x,.01,z,.29,.14+rand()*.16,.25);
    }
    lamp(bank,river(1.34)+k*1.18,0,1.34,.94);
    const f=pool(bank,river(1.34)+k*1.19,.019,1.34,1.23,0xffac39);glints.push([f,.45,3]);
  }
  // The hull is assembled from independent folded faces, with gilded creases.
  const boatFold=fold(0,0,.82,'boat'),boat=group(boatFold),letter=group(boat);
  function facet(g,verts,c,mat=paper){
    const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));
    const ix=[];for(let i=1;i<verts.length-1;i++)ix.push(0,i,i+1);
    a.setIndex(ix);a.computeVertexNormals();put(g,a,c,0,0,0,1,1,1,0,0,0,mat);a.dispose();
  }
  for(const k of [-1,1]){
    const a=[-.322,.015,k*.101],b=[.322,.015,k*.101],c=[.56,.336,0],d=[-.56,.336,0],l=[-.244,.245,k*.185],r=[.244,.245,k*.185];
    facet(boat,[a,b,r,l],ivory);facet(boat,[a,l,d],cream);facet(boat,[b,c,r],snow);
    facet(boat,[l,r,c,d],0xb87530);
    for(const [u,w] of [[d,l],[l,r],[r,c],[d,a],[b,c],[a,b],[a,l],[b,r]])rod(boat,u,w,.009,gold);
    for(const s of [-1,1])for(let j=1;j<4;j++){
      const x=s*(.298+j*.035),y=.114+j*.041;
      ball(boat,x,y,k*(.115-j*.019),.01,bright);
    }
  }
  box(boat,0,.25,0,.212,.034,.17,bronze,metal);
  box(boat,0,.37,0,.166,.205,.125,butter,light);
  for(const k of [-1,1])for(const l of [-1,1])box(boat,k*.088,.371,l*.07,.015,.222,.015,bronze,metal);
  for(const k of [-1,1]){
    rod(boat,[k*.084,.267,.073],[-k*.084,.466,.073],.007,gold);
    rod(boat,[k*.084,.267,-.073],[-k*.084,.466,-.073],.007,gold);
  }
  cyl(boat,0,.505,0,.163,.035,.091,gold,metal,4,pi/4);
  ring(boat,0,.593,0,.051,.009,gold);
  flare(boat,0,.367,.093,.64,.78);
  const wake=pool(boatFold,0,.016,0,1.13,0xffb94c);glints.push([wake,.48,4]);
  box(letter,0,0,0,.60,.37,.028,ivory);
  box(letter,0,0,.015,.58,.35,.005,gold,metal);
  box(letter,0,0,.019,.565,.335,.005,snow);
  facet(letter,[[-.277,.162,.025],[.277,.162,.025],[0,-.044,.026]],cream);
  for(const k of [-1,1])rod(letter,[k*.277,.162,.029],[0,-.044,.03],.008,gold);
  disc(letter,0,-.043,.038,.055,.027,0xb02a24);ring(letter,0,-.043,.054,.042,.003,gold);
  for(let j=0;j<4;j++){const a=j*pi/4;box(letter,0,-.043,.057,.003,.056,.003,gold,metal,a);}
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=208;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle='#382112';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 157px KaiTi, STKaiti, "Noto Serif SC", serif';
      for(let i=0;i<4;i++)ctx.fillText('新年快乐'[i],119+i*177,112);
      const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
      const label=new T.Mesh(new T.PlaneGeometry(.46,.128),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
      label.rotation.x=.35;label.position.set(0,.133,.152);boat.add(label);
    }
  }
  bake();
  function update(s){
    const t=s.still?0:s.musicTime??0,left=Math.max(0,s.remaining),lit=s.lit,open=clamp(s.open);
    // 23:59:50 through midnight, including fractional hour and minute motion.
    hour.rotation.z=left*tau/43200;minute.rotation.z=left*tau/3600;second.rotation.z=left*tau/60;
    bridgeLights.forEach((o,i)=>o.material.opacity=.25+.67*(.5+.5*cos(i*.46-t*2.2))**3);
    pend.rotation.z=.162*sin(t*pi);for(const [g,w,a] of gears)g.rotation.z=a+(t*2.2+(s.still?0:Math.max(0,10-left)**2*.095))*w;
    const drift=Math.max(ease((lit-.6)/4.1),ease(s.close)),z=-.65+3.15*drift+.27*sin(t*.72)*(1-drift);
    boat.position.set(river(z)+.025*sin(t*1.8),.008+.007*sin(t*2.32),z);
    boat.rotation.set(.017*sin(t*1.9),.063*sin(t*.94)-.06,.026*sin(t*1.51));
    wake.position.x=boat.position.x;wake.position.z=z;
    letter.visible=open>.002;letter.position.set(0,.245+.69*open,-.085+.117*open);
    letter.scale.setScalar(.22+.91*open);letter.rotation.x=-.062*open;
    for(const [f,alpha,i] of glints)f.material.opacity=Math.min(1,alpha*(.94+.06*sin(t*2+i*3.1)+.10*s.flash+(lit>=0?.13:0)));
    metal.emissiveIntensity=.42+s.flash*.71;light.color.setRGB(1,.89+.08*s.flash,.76+.17*s.flash);
  }
  update({time:0,remaining:10,lit:-1,close:0,open:0,flash:0});
  return {update};
}



