/* The 3D board: tiles, garages that grow, and each driver's figure as their piece. */
let T3=null;
const G={};                       // geometry cache
const geo=(k,f)=>G[k]||(G[k]=f());
const box=()=>geo('box',()=>new T3.BoxGeometry(1,1,1));
const sph=()=>geo('sph',()=>new T3.SphereGeometry(.5,28,20));
const cyl=(t=1,b=1,s=32)=>geo(`c${t}${b}${s}`,()=>new T3.CylinderGeometry(t/2,b/2,1,s));
const tor=(r,t,arc=6.2832)=>geo(`t${r}${t}${arc}`,()=>new T3.TorusGeometry(r,t,12,36,arc));
const ico=()=>geo('ico',()=>new T3.IcosahedronGeometry(.5,2));
const extr=(k,pts,d=.12)=>geo(k,()=>{const s=new T3.Shape(pts.map(p=>new T3.Vector2(p[0],p[1])));const g=new T3.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2});g.translate(0,0,-d/2);return g});
const starPts=(n,R,r)=>range(n*2).map(i=>{const a=i*Math.PI/n+Math.PI/2,q=i%2?r:R;return[Math.cos(a)*q,Math.sin(a)*q]});
const mats={};
function mat(c,o={}){const k=c+JSON.stringify(o);return mats[k]||(mats[k]=new T3.MeshStandardMaterial({color:c,roughness:o.r??.32,metalness:o.m??.05,flatShading:!!o.flat,transparent:!!o.a,opacity:o.a??1,emissive:o.e||'#000000',emissiveIntensity:o.ei??1}))}
function put3(g,ge,ma,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){const m=new T3.Mesh(ge,typeof ma==='string'?mat(ma):ma);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);m.castShadow=true;g.add(m);return m}
function tube(g,pts,r,ma){const c=new T3.CatmullRomCurve3(pts.map(p=>new T3.Vector3(...p)));const m=new T3.Mesh(new T3.TubeGeometry(c,32,r,12),mat(ma));m.castShadow=true;g.add(m);return m}
const GOLD='#ffc93c',CHROME={m:.95,r:.14};
const BOLT=[[.1,.5],[-.28,-.05],[-.04,-.05],[-.14,-.5],[.28,.1],[.04,.1],[.2,.5]];

function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return t}
/* glowing circuit-board pattern for the board surface */
function traces(x,w,h,cols,seed){const r=rng(seed);x.fillStyle='#0a0d24';x.fillRect(0,0,w,h);x.strokeStyle='#1b2350';x.lineWidth=2;for(let i=0;i<=16;i++){x.beginPath();x.moveTo(i*w/16,0);x.lineTo(i*w/16,h);x.moveTo(0,i*h/16);x.lineTo(w,i*h/16);x.stroke()}
 x.lineCap=x.lineJoin='round';for(let i=0;i<64;i++){const c=pick(r,cols),g=w/64;let a=Math.floor(r()*64)*g,b=Math.floor(r()*64)*g,d=Math.floor(r()*8);x.globalAlpha=.35+r()*.55;x.strokeStyle=x.fillStyle=c;x.lineWidth=5;x.beginPath();x.arc(a,b,9,0,7);x.fill();x.beginPath();x.moveTo(a,b);for(let j=0;j<4;j++){const n=(2+Math.floor(r()*4))*g,q=d*Math.PI/4;a+=Math.round(Math.cos(q))*n;b+=Math.round(Math.sin(q))*n;x.lineTo(a,b);d+=r()<.5?1:-1}x.stroke();x.beginPath();x.arc(a,b,9,0,7);x.stroke()}
 for(let i=0;i<10;i++){const a=r()*w,b=r()*h;x.globalAlpha=.9;x.fillStyle='#05060f';x.fillRect(a,b,70,46);x.strokeStyle=pick(r,cols);x.lineWidth=4;x.strokeRect(a,b,70,46)}x.globalAlpha=1}
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
class View{
 constructor(cv,o={}){this.cv=cv;this.o=o;const r=this.r=new T3.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:!!o.snap});
  r.outputColorSpace=T3.SRGBColorSpace;r.toneMapping=T3.LinearToneMapping;r.toneMappingExposure=.74;r.shadowMap.enabled=!o.snap;r.shadowMap.type=T3.PCFSoftShadowMap;
  this.scene=new T3.Scene();this.cam=new T3.PerspectiveCamera(30,1,.1,100);
  const env=new T3.Scene();env.background=new T3.Color('#8f83d8');const p=(c,x,y,z,w,h)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:c,side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};p('#ffffff',0,6,2,7,4);p('#ff6fb5',-6,1,2,4,6);p('#5ff0e4',6,1,2,4,6);p('#3a1a8a',0,-5,0,14,14);
  const pm=new T3.PMREMGenerator(r);this.scene.environment=pm.fromScene(env,.03).texture;
  this.scene.add(new T3.HemisphereLight('#ffffff','#4a3fb0',.95));const d=this.sun=new T3.DirectionalLight('#fff4dc',2.1);d.position.set(4,9,6);d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:30});d.shadow.bias=-.0008;d.shadow.radius=4;this.scene.add(d);
  this.root=new T3.Group();this.scene.add(this.root);this.t=0;this.on=true;
  if(!o.snap){const loop=now=>{requestAnimationFrame(loop);if(!this.on||document.hidden||!cv.clientWidth){this.last=now;return}const dt=Math.min(.05,(now-(this.last||now))/1000);this.last=now;this.t+=dt;this.fit();this.tick&&this.tick(dt,this.t);this.r.render(this.scene,this.cam)};requestAnimationFrame(loop)}}
 fit(){const w=this.cv.clientWidth,h=this.cv.clientHeight,pr=Math.min(devicePixelRatio||1,1.75);if(this.w!==w||this.h!==h){this.w=w;this.h=h;this.r.setPixelRatio(pr);this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}if(this.mode?.[0]!=='b'&&this.cam.view){this.cam.clearViewOffset();this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}}
 clear(){while(this.root.children.length)this.root.remove(this.root.children[0]);this.pcs=null;this.bk=null}
 tilePos(i){const s=8,q=((i%32)+32)%32,side=q/s|0,k=(q%s)-4,d=4;const[x,z]=[[k,d],[d,-k],[-k,-d],[-d,k]][side];return[x*1.12,z*1.12]}
 out(i,d){const[x,z]=this.tilePos(i),s=(i/8|0)%4;if(i%8===0)return[x+Math.sign(x)*d*.8,z+Math.sign(z)*d*.8];return[[x,z+d],[x+d,z],[x,z-d],[x-d,z]][s]}
 label(words,c,w=2){const l=[''];words.split(' ').forEach(q=>{if((l[l.length-1]+' '+q).trim().length>11&&l[l.length-1])l.push(q);else l[l.length-1]=(l[l.length-1]+' '+q).trim()});
  const s=new T3.Sprite(new T3.SpriteMaterial({map:canvasTex(512,l.length>1?200:120,(x,W,H)=>{x.fillStyle=INK;x.beginPath();x.roundRect(6,6,W-12,H-12,16);x.fill();x.lineWidth=9;x.strokeStyle=c;x.stroke();x.fillStyle='#fff';x.font='700 60px Oxanium, sans-serif';x.textAlign='center';x.textBaseline='middle';l.slice(0,2).forEach((q,j)=>x.fillText(q,W/2,l.length>1?64+j*74:62,W-46))}),depthTest:false,transparent:true}));s.scale.set(w,w*(l.length>1?.39:.235),1);s.renderOrder=5;return s}
 board(C){if(this.mode==='b'+C.code)return;this.mode='b'+C.code;this.clear();const W=C.W,g=this.root,cols=['#ff2a6d','#00e5ff','#f7f01a','#ff7a1a','#8b3dff'];
  const top=canvasTex(1024,1024,(x,w,h)=>{traces(x,w,h,cols,C.code);const u=1024/14.4,a=512-4.48*u,b=8.96*u;x.lineJoin='round';x.strokeStyle='#05060f';x.lineWidth=u*1.5;x.strokeRect(a,a,b,b);x.strokeStyle='#ffffff';x.lineWidth=4;x.setLineDash([26,20]);x.strokeRect(a-u*.62,a-u*.62,b+u*1.24,b+u*1.24);x.strokeRect(a+u*.62,a+u*.62,b-u*1.24,b-u*1.24);x.setLineDash([]);x.strokeStyle='#00e5ff';x.lineWidth=10;x.strokeRect(14,14,w-28,h-28)});
  const slab=new T3.Mesh(new T3.BoxGeometry(14.4,.5,14.4),[0,0,1,0,0,0].map(t=>t?new T3.MeshStandardMaterial({map:top,roughness:.5}):mat(W.floor)));slab.position.y=-.27;slab.receiveShadow=true;g.add(slab);
  const tx={};for(const k in TI)tx[k]=new T3.MeshStandardMaterial({roughness:.45,map:canvasTex(160,160,x=>{x.fillStyle=TI[k].c;x.fillRect(0,0,160,160);x.fillStyle=x.strokeStyle=INK;x.lineWidth=11;x.lineCap=x.lineJoin='round';const L=(...p)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()},O=(a,b,r,f)=>{x.beginPath();x.arc(a,b,r,0,7);f?x.fill():x.stroke()};x.save();x.translate(16,6);x.scale(.8,.8);
    ({start(){L([24,80],[128,80]);L([88,38],[130,80],[88,122])},garage(){L([22,76],[80,28],[138,76]);L([36,72],[36,130],[124,130],[124,72]);L([56,96],[104,96]);L([56,114],[104,114])},news(){L([24,34],[136,34],[136,100],[84,100],[52,130],[54,100],[24,100],[24,34]);L([48,56],[112,56]);L([48,76],[92,76])},
     race(){for(let a=0;a<5;a++)for(let b=0;b<4;b++)if((a+b)%2===0)x.fillRect(40+a*20,28+b*20,20,20);x.strokeRect(40,28,100,80);L([36,26],[36,138])},dealer(){L([20,104],[30,72],[58,68],[76,46],[108,46],[126,72],[142,78],[142,104],[20,104]);O(50,108,14,1);O(112,108,14,1)},
     police(){x.beginPath();x.arc(80,86,34,Math.PI,0);x.closePath();x.fill();x.fillRect(30,94,100,26);L([80,22],[80,36]);L([26,42],[40,54]);L([134,42],[120,54])},jail(){x.strokeRect(28,30,104,96);for(const a of[54,80,106])L([a,30],[a,126])},nitro(){x.fillRect(52,54,56,80);x.fillRect(66,30,28,18);x.fillStyle=TI[k].c;x.font='800 54px Oxanium';x.textAlign='center';x.fillText('N',80,114)},
     wild(){x.font='800 130px Oxanium';x.textAlign='center';x.fillText('?',80,126)},scrap(){for(let a=0;a<8;a++){x.save();x.translate(80,80);x.rotate(a*Math.PI/4);x.fillRect(-9,-56,18,24);x.restore()}O(80,80,34)},tunnel(){x.beginPath();for(let a=0;a<17;a+=.2){const q=5+a*3.1;x.lineTo(80+Math.cos(a)*q,80+Math.sin(a)*q)}x.stroke()}})[k]();x.restore();
    x.fillStyle=INK;x.font='800 25px Oxanium, sans-serif';x.textAlign='center';x.fillText(({start:'PAYDAY',tunnel:'TUNNEL',dealer:'CARS',nitro:'NITRO',scrap:'SCRAP',garage:'GARAGE',police:'POLICE'}[k]||k).toUpperCase(),80,148,150)})});
  const flat=geo('tile',()=>new T3.PlaneGeometry(1.02,1.02));
  TRACK.forEach((k,i)=>{const[x,z]=this.tilePos(i),b=put3(g,box(),TI[k].c,x,.05,z,1.04,.14,1.04);b.receiveShadow=true;const m=new T3.Mesh(flat,tx[k]);m.rotation.x=-Math.PI/2;m.position.set(x,.125,z);m.receiveShadow=true;g.add(m)});
  this.gars=GAR_AT.map((t,i)=>{const[x,z]=this.out(t,1.5),h=new T3.Group();h.position.set(x,0,z);h.rotation.y=[0,Math.PI/2,Math.PI,-Math.PI/2][t/8|0];g.add(h);const s=this.label(C.gar[i],'#8b9bff',2.35);const[lx,lz]=this.out(t,z>3?2.35:1.6);s.position.set(lx,z>3?.35:2.05,lz);g.add(s);return{h,s,k:''}});
  // the prize cup in the middle
  const mid=this.mid=new T3.Group();g.add(mid);put3(mid,cyl(),mat('#0a0c20',{r:.2}),0,.1,0,5,.12,5);for(let r=1.2;r<2.5;r+=.3)put3(mid,tor(r,.014),'#5a41a8',0,.17,0,1,1,1,Math.PI/2);const au=mat('#ffc62e',{m:.35,r:.25,e:'#a86a00',ei:.55}),cup=this.cup=new T3.Group();g.add(cup);cup.scale.setScalar(1.25);
  put3(cup,cyl(.8,1),INK,0,.3,0,1.1,.3,1.1);put3(cup,cyl(.3,.7),au,0,.62,0,.8,.36,.8);put3(cup,cyl(1,.35),au,0,1.25,0,1.25,.95,1.25);put3(cup,cyl(),mat('#8a5a00'),0,1.73,0,1.1,.02,1.1);for(const q of[-1,1])put3(cup,tor(.27,.06),au,q*.66,1.32,0);put3(cup,extr('st5',starPts(5,.24,.11),.05),'#ff2a6d',0,1.3,.56);
  this.pcs={};this.anim=null;this.foc=new T3.Vector3();this.pathN=undefined;
  this.tick=(dt,t)=>{const[pl,pt,pr,pb]=this.o.pad?.()||[0,0,0,0],vw=Math.max(80,this.w-pl-pr),vh=Math.max(80,this.h-pt-pb),a=vw/vh,s=still()?0:1;this.cam.aspect=a;this.cam.setViewOffset(vw,vh,-pl,-pt,this.w,this.h);cup.rotation.y=t*.6*s;
   const dist=22*Math.max(1,1.36/a),ang=Math.sin(t*.12)*.12*s,f=this.foc;this.cam.fov=35;this.cam.updateProjectionMatrix();this.cam.position.set(Math.sin(ang)*dist*.6+f.x*.1,dist*.76,Math.cos(ang)*dist*.6+f.z*.1);this.cam.lookAt(f.x*.07,-.2,f.z*.07+.45);
   if(this.anim){const A=this.anim;A.t+=dt*(s?4.2:99);const n=A.pts.length-1,i=Math.min(n-1,A.t|0),u=Math.min(1,A.t-i),p=A.pts[i],q=A.pts[i+1];A.p.position.set(p[0]+(q[0]-p[0])*u,.12,p[1]+(q[1]-p[1])*u);A.p.userData.body.position.y=Math.sin(u*Math.PI)*.45*s;if(i!==A.i){A.i=i;this.o.hop?.()}if(A.t>=n){this.anim=null;this.settle()}}
   Object.values(this.pcs).forEach((p,i)=>{const u=p.userData;u.body.renderOrder=20+p.position.z+p.position.x*.01;if(this.anim?.p!==p)u.body.position.y=u.cur?Math.abs(Math.sin(t*3.6))*.16*s:0})}}
 spot(i,slot,all){const same=all.filter(o=>o.pos===i),k=same.findIndex(o=>o.slot===slot),n=same.length;const[x,z]=this.tilePos(i);if(n<2)return[x,z];const r=n>4?.62:.42,a=k/n*6.283+.6;return[x+Math.cos(a)*r,z+Math.sin(a)*r]}
 settle(){if(!this.S||!this.pcs)return;const all=this.S.players.map((p,slot)=>({slot,pos:p.pos}));all.forEach(o=>{const p=this.pcs[o.slot];if(!p||this.anim?.p===p)return;const[x,z]=this.spot(o.pos,o.slot,all);p.position.set(x,.12,z);const n=all.filter(q=>q.pos===o.pos).length;p.scale.setScalar(n>4?.66:n>1?.8:.95)})}
 sync(S){this.S=S;S.players.forEach((p,i)=>{const key=''+p.c;let m=this.pcs[i];if(!m||m.userData.key!==key){const n=token(p.c);n.userData.key=key;if(m){n.position.copy(m.position);this.root.remove(m);if(this.anim?.p===m)this.anim.p=n}this.pcs[i]=m=n;this.root.add(m)}m.userData.cur=S.ph==='turn'&&i===S.cur});
  Object.keys(this.pcs).forEach(i=>{if(!S.players[i]){this.root.remove(this.pcs[i]);delete this.pcs[i]}});
  this.gars.forEach((G,i)=>{const[o,l]=S.gar[i],k=(o<0?'':S.players[o]?.c)+':'+l;if(k===G.k)return;G.k=k;garage3(G.h,o<0?null:DRIVERS[S.players[o].c],l)});
  if(S.path&&S.path[4]!==this.pathN){const first=this.pathN===undefined;this.pathN=S.path[4];if(!first){const[sl,from,,k]=S.path;if(this.pcs[sl]){const pts=range(k+1).map(j=>this.tilePos(from+j));this.anim={p:this.pcs[sl],pts,t:0,i:-1}}}}else if(!S.path)this.pathN=0;
  this.settle();const c=S.players[S.cur];if(c&&S.ph==='turn'){const[x,z]=this.tilePos(c.pos);this.foc.set(x,0,z)}else this.foc.set(0,0,0)}
}
/* a garage: gray and closed until somebody buys it, then painted, then taller */
function garage3(h,d,l){while(h.children.length)h.remove(h.children[0]);const m=d?d.m:'#8c96cf',a=d?d.a:'#c3caff';put3(h,cyl(),d?mat(m,{e:m,ei:.35}):'#4a5290',0,.05,0,1.5,.1,1.5);
 for(let i=0;i<l;i++){const w=1.02-i*.14,y=.1+i*.52;put3(h,box(),i%2?a:m,0,y+.25,0,w,.5,.8-i*.1);put3(h,box(),INK,0,y+.5,0,w+.08,.05,.88-i*.1);if(i)for(const q of[-.26,0,.26])put3(h,box(),mat('#fff3a8',{e:'#ffd21f',ei:.8}),q,y+.27,.41-i*.05,.15,.2,.02)}
 put3(h,box(),d?mat('#00e5ff',{e:'#00e5ff',ei:.5}):'#1b1f3d',0,.3,.41,.62,.36,.02);for(let i=0;i<3;i++)put3(h,box(),INK,0,.2+i*.1,.425,.62,.015,.01);if(l>2){put3(h,cyl(),INK,0,1.85,0,.04,.4,.04);put3(h,extr('st5',starPts(5,.24,.11),.05),mat('#ffd21f',{e:'#ffd21f',ei:.5}),0,2.1,0,.8)}}
/* a driver's piece: the painted figure on its base, standing up to face the players */
const figs={};
function token(c){const g=new T3.Group(),D=DRIVERS[c],t=figs[c]||(figs[c]=(()=>{const i=new Image(),x=new T3.Texture(i);x.colorSpace=T3.SRGBColorSpace;x.anisotropy=8;i.onload=()=>{x.needsUpdate=true};i.src=AV[c];return x})());
 const ring=put3(g,cyl(),mat(D.m,{e:D.m,ei:.6}),0,.02,0,1.5,.05,1.5);ring.castShadow=false;const s=new T3.Sprite(new T3.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));s.center.set(.5,.1);s.scale.set(1.63,3,1);g.add(s);g.userData={body:s};return g}
