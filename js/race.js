/* Race day. Each screen drives its own cars, shares where they are, and draws everyone else from what it hears. */
const Race=(()=>{
let rc=null;const CD=3.4,TAU=Math.PI*2,LAG=.6;
const heard={};                                   // race id -> trace per car, kept even before this screen starts drawing
const cols=w=>{const c=rc.R.cv[w][0];return[CARS[c][6],CARS[c][7]]};
const nameOf=w=>{const p=rc.R.who[w];return p===-1?'Wild '+CARS[rc.R.cv[w][0]][0]:p<0?'':nm(p)};
const badge=w=>{const p=rc.R.who[w];return p>=0?face(S.players[p].c):'<i class="wc">?</i>'};
/* which cars this very screen drives */
const mine=()=>{const R=S.race;return range(R.who.length).filter(w=>R.who[w]>=0&&R.ms[w]===-1&&(R.dr[w]===2&&D.host||R.dr[w]===1&&S.players[R.who[w]].id===D.tok))};
const put1=(id,w,p)=>{const h=heard[id]??={},a=h[w]??=[];if(a.length&&p[0]<a[a.length-1][0]-1)a.length=0;if(!a.length||p[0]>a[a.length-1][0]){a.push(p);h['t'+w]=performance.now()}};
Net.live=l=>{if(!Array.isArray(l))return;for(const a of l){if(!Array.isArray(a)||a.length!==7||!a.every(Number.isFinite)||!S?.race||a[0]!==S.race.id||!isInt(a[1],10))continue;if(rc?.sim[a[1]]&&rc.id===a[0])continue;put1(a[0],a[1],[a[2],a[3],Math.max(0,Math.min(2,a[4])),a[5],a[6]])}};
const quiet=(id,w)=>performance.now()-(heard[id]?.['t'+w]??-1e9);
/* where is car w at race time t */
function at(w,t){const c=rc.sim[w];if(c)return{x:c.x,y:c.y,v:c.v,bt:c.bt>0,air:c.air,iv:c.iv};if(!rc.R.dr[w]&&!rc.bot[w]&&rc.R.who[w]!==-2)rc.bot[w]=botRun(S,w).tr;
 const a=rc.bot[w]||heard[rc.id]?.[w];if(!a?.length)return{x:0,y:rc.R.k===3?w%3:w*2,v:0};const l=a[a.length-1];
 if(t>=l[0]){const x=Math.min(rc.T.L,l[1]+(rc.bot[w]?0:l[3]*Math.min(LAG,quiet(rc.id,w)/1000)));return smooth(w,{x,y:l[2],v:l[3],bt:l[4]&1,air:l[4]&2?.4:0,iv:l[4]&4?1:0})}
 let i=rc.ix[w]||0;if(!a[i]||a[i][0]>t)i=0;while(i<a.length-2&&a[i+1][0]<=t)i++;rc.ix[w]=i;const p=a[i],q=a[i+1]||p,u=q===p?0:Math.max(0,Math.min(1,(t-p[0])/(q[0]-p[0])));
 return smooth(w,{x:p[1]+(q[1]-p[1])*u,y:p[2]+(q[2]-p[2])*u,v:p[3]+(q[3]-p[3])*u,bt:rc.bot[w]?p[3]>43:p[4]&1,air:p[4]&2?.4:0,iv:p[4]&4?1:0})}
const smooth=(w,p)=>{const o=rc.sm[w];if(o&&!rc.bot[w]&&Math.abs(o.x-p.x)<60){p.x=o.x+(p.x-o.x)*.3;p.y=o.y+(p.y-o.y)*.3}return rc.sm[w]=p};
const clock=()=>rc.gate?-CD:(performance.now()-rc.t0)/1000-CD;
const finT=w=>{const c=rc.sim[w];if(c?.f)return c.f*1000;const m=rc.R.ms[w];return m>=0&&(rc.R.dr[w]||clock()*1000>=m)?m:0};

/* ---- art ---- */
const img=(w,f)=>{const k=w+'_'+f;if(rc.im[k])return rc.im[k];const i=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(carArt(rc.R.cv[w],{fire:f}).replaceAll('font-family="Oxanium"','font-family="Oxanium,Arial,sans-serif"').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="704" height="284" '));return rc.im[k]=i};
/* obstacles stand on (x,y); s is about one lane high */
function obst(g,k,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.lineWidth=.05;g.strokeStyle=INK;const P=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();g.stroke()};
 if(k===0)for(const q of[-.27,0,.27]){P('#ff7a1a',[q-.15,0],[q-.04,-.52],[q+.04,-.52],[q+.15,0]);P('#fff',[q-.1,-.18],[q-.07,-.32],[q+.07,-.32],[q+.1,-.18])}
 else if(k===1){P('#c9d2f0',[-.36,0],[-.3,0],[-.3,-.5],[-.36,-.5]);P('#c9d2f0',[.36,0],[.3,0],[.3,-.5],[.36,-.5]);P('#fff',[-.44,-.18],[.44,-.18],[.44,-.55],[-.44,-.55]);g.fillStyle='#ff2a6d';for(let i=0;i<4;i++){g.beginPath();g.moveTo(-.42+i*.22,-.2);g.lineTo(-.31+i*.22,-.2);g.lineTo(-.2+i*.22,-.53);g.lineTo(-.31+i*.22,-.53);g.fill()}g.fillStyle='#ffd21f';g.beginPath();g.arc(-.33,-.62,.07,0,TAU);g.arc(.33,-.62,.07,0,TAU);g.fill()}
 else if(k===2){for(const[q,h]of[[-.2,0],[.2,0],[0,-.27]]){g.fillStyle='#2b3057';g.beginPath();g.ellipse(q,h-.15,.21,.16,0,0,TAU);g.fill();g.stroke();g.fillStyle='#8c96cf';g.beginPath();g.ellipse(q,h-.17,.1,.07,0,0,TAU);g.fill()}}
 else{P('#b9722f',[-.32,0],[.32,0],[.32,-.6],[-.32,-.6]);g.strokeStyle='#ffc98a';g.beginPath();g.moveTo(-.25,-.07);g.lineTo(.25,-.53);g.moveTo(.25,-.07);g.lineTo(-.25,-.53);g.stroke()}
 g.restore()}

/* side view of the road. It follows car w, or with w=-1 it keeps both cars in the picture */
function side(v,t){const g=v.g,W=v.W,H=v.H,w=v.w,al=range(rc.n).filter(k=>rc.R.who[k]!==-2).map(k=>at(k,t)).sort((a,b)=>a.x-b.x),lead=al[al.length-1],all=w<0,me=all?{...al[0],iv:0,bt:0,v:0}:at(w,t),gap=all?Math.min(90,lead.x-me.x):0,T=rc.T,top=H*.24,lh=(H-top)/3,ch=Math.min(lh*.92,W*(W<600?.15:.1)),cw=ch*352/142,nose=Math.max(cw+8,W*(W<600?.4:.34)),px=all?(W-nose)/(62+gap):Math.max((W-nose)/62,4),X=x=>nose+(x-me.x)*px;g.clearRect(0,0,W,H);
 const sh=me.iv>.8?Math.sin(t*70)*5:0;g.save();g.translate(0,sh);
 let q=g.createLinearGradient(0,top,0,H);q.addColorStop(0,'#232849');q.addColorStop(1,'#0c0f22');g.fillStyle=q;g.fillRect(0,top,W,H-top+9);g.fillStyle='#00e5ff';g.fillRect(0,top-4,W,4);
 /* lamp posts rush past behind the road */
 for(let p=Math.floor((me.x-nose/px)/34)*34;X(p)<W+30;p+=34){const x=X(p);g.fillStyle='#0a0c20';g.fillRect(x-3,top-H*.2,6,H*.2);g.fillStyle=['#ff2a6d','#f7f01a','#00e5ff'][((p/34|0)%3+3)%3];g.fillRect(x-16,top-H*.2,32,7)}
 g.fillStyle='#ffffff88';for(const l of[1,2])for(let p=Math.floor((me.x-nose/px)/12)*12;X(p)<W;p+=12)g.fillRect(X(p),top+lh*l-2,px*6,4);
 const Y=y=>top+lh*(y+.93);
 for(const p of T.pads){const x=X(p.x);if(x<-90||x>W+90)continue;const y=top+lh*p.l+lh*.24,h=lh*.6;g.fillStyle=p.j?'#ff2a6d':'#7be32b';for(let i=0;i<3;i++){g.globalAlpha=.55+.45*Math.sin(t*14-i*1.3);g.beginPath();g.moveTo(x+i*22-20,y);g.lineTo(x+i*22-6,y);g.lineTo(x+i*22+10,y+h/2);g.lineTo(x+i*22-6,y+h);g.lineTo(x+i*22-20,y+h);g.lineTo(x+i*22-4,y+h/2);g.fill()}g.globalAlpha=1}
 for(const e of[0,T.L]){const x=X(e);if(x<-60||x>W+60)continue;const z=lh/4;for(let a=0;a<12;a++)for(let b=0;b<3;b++){g.fillStyle=(a+b)%2?'#111':'#fff';g.fillRect(x+b*z,top+a*z,z,z)}}
 const it=[];for(const r of T.rows){const x=X(r.x);if(x>-60&&x<W+60)for(const l of r.b)it.push([l,()=>obst(g,r.k,x+lh*.2,Y(l)-lh*.08,lh*.78)])}
 range(rc.n).forEach(k=>{if(rc.R.who[k]===-2)return;const own=all||k===w,c=k===w?me:at(k,t),x=X(c.x);if(x<-10||x-cw>W)return;it.push([c.y+(k?.02:.01),()=>{if(!own)g.globalAlpha=.8;if(c.iv>0&&own&&Math.sin(t*36)>.2)g.globalAlpha=.45;const y=Y(c.y)+(k?.05:-.15)*lh-(c.air>0?Math.sin(Math.min(1,(.8-c.air)/.8)*Math.PI)*lh*.55:0);g.save();g.translate(x-cw/2,y-ch*.46);if(c.iv>.75)g.rotate(Math.sin(t*30)*.16);
  if(c.bt){g.fillStyle='#ff9a1a';g.beginPath();g.moveTo(-cw*.4,-ch*.1);g.lineTo(-cw*(.75+Math.random()*.2),ch*.06);g.lineTo(-cw*.4,ch*.24);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(-cw*.4,0);g.lineTo(-cw*.58,ch*.06);g.lineTo(-cw*.4,ch*.14);g.fill()}
  const i=img(k,c.bt?1:0);if(i.complete&&i.naturalWidth)g.drawImage(i,-cw/2,-ch*.54+Math.sin(t*25+k)*(c.v>5?1:0),cw,ch);g.restore();g.globalAlpha=1;if(k!==w)tagc(g,nameOf(k),x-cw/2+(all?(k?.24:-.24)*cw:0),y-ch*(k&&all?.86:.98),cols(k)[0])}])});
 it.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
 if(me.bt||me.v>43){g.strokeStyle='#ffffff66';g.lineWidth=2;for(let i=0;i<10;i++){const y=top+((i*97+31)%100)/100*(H-top),x=W-((t*1900+i*311)%(W+260));g.beginPath();g.moveTo(x,y);g.lineTo(x+110,y);g.stroke()}}
 g.restore();
 /* a rival who is off the screen */
 range(rc.n).forEach(k=>{if(k===w||rc.R.who[k]===-2)return;const c=at(k,t),x=X(c.x),d=Math.round(Math.abs(c.x-me.x));if(x-cw>W-20)tagc(g,`${nameOf(k)} ${d}m ahead ▶`,W-8,top+16,cols(k)[0],1);else if(x<0)tagc(g,`◀ ${nameOf(k)} ${d}m back`,8,top+16,cols(k)[0],-1)})}
function tagc(g,s,x,y,c,al=0){g.font='700 14px "Chakra Petch",sans-serif';const w=g.measureText(s).width+14;x=al>0?x-w:al<0?x:x-w/2;g.fillStyle='#05060fdd';g.fillRect(x,y-10,w,21);g.fillStyle=c;g.fillRect(x,y+9,w,3);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.fillText(s,x+7,y+.5)}

/* the view through the windshield of car w */
function pov(v,t){const g=v.g,W=v.W,H=v.H,w=v.w,me=at(w,t),T=rc.T,F=15,LW=Math.min(W*.56,H*1.05),lift=me.air>0?Math.sin(Math.min(1,(.8-me.air)/.8)*Math.PI)*H*.1:0,hz=H*.36+lift,gh=H*1.0-hz+lift*.6,sh=me.iv>.75?Math.sin(t*70)*7:0,s=d=>F/(d+F);
 const lg=x=>T.t[Math.max(0,Math.min(2,x/T.G|0))],bend=lg(me.x)===1?Math.sin((me.x%T.G)/T.G*TAU*1.5)*Math.min(1,(me.x%T.G)/40,(T.G-me.x%T.G)/40):0,cv=d=>bend*W*.5*Math.pow(d/170,2)*1.0;
 const X=(l,d)=>W/2+sh+(l-me.y)*LW*s(d)+cv(d),Y=d=>hz+gh*s(d);g.clearRect(0,0,W,H);
 g.fillStyle='#0a0c20';g.fillRect(0,hz,W,H-hz);const seg=10,m=170;let b=Math.ceil(m/seg)*seg-((me.x%seg)+seg)%seg;
 for(let d=b;d>-seg;d-=seg){const a=Math.max(0,d),z=d+seg,i=Math.round((me.x+d)/seg),Q=(l0,l1,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(X(l0,z),Y(z));g.lineTo(X(l1,z),Y(z));g.lineTo(X(l1,a),Y(a)+1);g.lineTo(X(l0,a),Y(a)+1);g.fill()};
  Q(-30,32,i%2?'#141238':'#0f0d2c');Q(-.62,2.62,i%2?'#ff2a6d':'#f7f01a');Q(-.5,2.5,i%2?'#262b50':'#21264a');if(i%2){Q(.47,.53,'#fff');Q(1.47,1.53,'#fff')}
  const f=Math.round(T.L/seg);if(i===f||i===0)for(let q=0;q<12;q++)Q(-.5+q*.25,-.25+q*.25,(q+(i===f))%2?'#111':'#fff');
  if(i%4===0&&d>2)for(const e of[-1.25,3.25]){const x=X(e,d),h=gh*s(d)*1.25,k=Math.max(1.5,LW*s(d)*.06);g.fillStyle='#05060f';g.fillRect(x-k/2,Y(d)-h,k,h);g.fillStyle=['#00e5ff','#ff2a6d','#f7f01a'][((i/4)%3+3)%3];g.fillRect(x-(e<0?0:k*5),Y(d)-h,k*5,k*1.3)}}
 const it=[];for(const p of T.pads){const d=p.x-me.x;if(d>-2&&d<m)it.push([d+.5,()=>{g.fillStyle=p.j?'#ff2a6d':'#7be32b';for(let i=0;i<3;i++){const a=Math.max(0,d+i*3),z=Math.max(0,d+i*3+2.6);g.globalAlpha=.6+.4*Math.sin(t*14-i*1.3);g.beginPath();g.moveTo(X(p.l-.36,a),Y(a));g.lineTo(X(p.l,z),Y(z));g.lineTo(X(p.l+.36,a),Y(a));g.lineTo(X(p.l+.36,a+1),Y(a+1));g.lineTo(X(p.l,z+1),Y(z+1));g.lineTo(X(p.l-.36,a+1),Y(a+1));g.fill()}g.globalAlpha=1}])}
 for(const r of T.rows){const d=r.x-me.x;if(d>0&&d<m)for(const l of r.b)it.push([d,()=>obst(g,r.k,X(l,d),Y(d),LW*s(d)*.74)])}
 range(rc.n).forEach(k=>{if(k===w||rc.R.who[k]===-2)return;const c=at(k,t),d=c.x-me.x-4;if(d>0&&d<m)it.push([d-.1,()=>{g.globalAlpha=d<30?.5:1;rear(g,X(c.y,d),Y(d)-(c.air>0?LW*s(d)*.2:0),LW*s(d)*.8,k,c.bt);g.globalAlpha=1;if(d<90)tagc(g,nameOf(k),X(c.y,d),Y(d)-LW*s(d)*.74-9,cols(k)[0])}])});
 it.sort((a,b)=>b[0]-a[0]).forEach(i=>i[1]());
 if(me.bt||me.v>43){g.strokeStyle='#ffffff77';g.lineWidth=2.5;for(let i=0;i<22;i++){const a=i*2.4,r=((t*2.6+i*.137)%1),R=W*.62;g.beginPath();g.moveTo(W/2+Math.cos(a)*R*(.35+r*.65),hz+Math.sin(a)*R*(.35+r*.65)*.7);g.lineTo(W/2+Math.cos(a)*R*(.45+r*.75),hz+Math.sin(a)*R*(.45+r*.75)*.7);g.stroke()}}
 /* hood of your own car */
 const[a,c]=cols(w),cx=W/2+sh+(rc.sim[w]?(rc.sim[w].l-me.y)*W*.05:0),hw=Math.min(W*.46,LW*.62),y0=H*.8+Math.sin(t*23)*1.2;g.lineJoin='round';g.lineWidth=5;g.strokeStyle=INK;
 const P=(col,...p)=>{g.fillStyle=col;g.beginPath();p.forEach((q,i)=>i?g.lineTo(cx+q[0]*hw,y0+q[1]*(H-y0)):g.moveTo(cx+q[0]*hw,y0+q[1]*(H-y0)));g.closePath();g.fill();g.stroke()};
 P(a,[-1.15,1.2],[-.92,.32],[-.62,.04],[.62,.04],[.92,.32],[1.15,1.2]);P(c,[-.3,1.2],[-.17,.05],[.17,.05],[.3,1.2]);P('#fff6c9',[-.88,.34],[-.64,.1],[-.5,.14],[-.72,.42]);P('#fff6c9',[.88,.34],[.64,.1],[.5,.14],[.72,.42]);
 if(me.bt){g.fillStyle='#ff9a1a55';g.fillRect(0,0,W,H)}if(me.iv>.8){g.fillStyle='#ff2a6d44';g.fillRect(0,0,W,H)}}
function rear(g,x,y,s,k,bt){const[a,c]=cols(k),d=rc.R.cv[k][0];g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.lineWidth=.045;g.strokeStyle=INK;const P=(q,...p)=>{g.fillStyle=q;g.beginPath();p.forEach((r,i)=>i?g.lineTo(...r):g.moveTo(...r));g.closePath();g.fill();g.stroke()};
 P(INK,[-.44,0],[-.26,0],[-.26,-.26],[-.44,-.26]);P(INK,[.44,0],[.26,0],[.26,-.26],[.44,-.26]);P(a,[-.48,-.1],[.48,-.1],[.46,-.42],[.3,-.5],[-.3,-.5],[-.46,-.42]);P(a,[-.32,-.48],[-.22,-.74],[.22,-.74],[.32,-.48]);P('#4ad6ff',[-.25,-.5],[-.18,-.69],[.18,-.69],[.25,-.5]);P(c,[-.5,-.52],[.5,-.52],[.5,-.6],[-.5,-.6]);P('#ff2a3d',[-.44,-.3],[-.22,-.3],[-.24,-.4],[-.43,-.4]);P('#ff2a3d',[.44,-.3],[.22,-.3],[.24,-.4],[.43,-.4]);P('#fff',[-.13,-.18],[.13,-.18],[.13,-.36],[-.13,-.36]);
 if(d<10){g.fillStyle=INK;g.font='800 .17px Oxanium,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(DRIVERS[d].num,0,-.26)}
 g.fillStyle=bt?'#ff9a1a':c;for(const q of[-.13,.13]){g.beginPath();g.arc(q,-.12,bt?.12:.05,0,TAU);g.fill()}g.restore()}

/* ---- screen ---- */
const ctrl=(w,gp,who)=>`<div class="ctl ${gp?'gp':''}" data-w="${w}">${who?`<b class="cn" style="--m:${cols(w)[0]}">${nameOf(w)}</b>`:''}${gp?`<button class="pd" data-rc="${w}:-1" aria-label="Move left">◀</button><button class="nos" data-rc="${w}:b">BOOST<small></small></button><button class="pd" data-rc="${w}:1" aria-label="Move right">▶</button>`:`<div class="ud"><button class="pd" data-rc="${w}:-1" aria-label="Move up">▲</button><button class="pd" data-rc="${w}:1" aria-label="Move down">▼</button></div><button class="nos" data-rc="${w}:b">BOOST<small></small></button>`}</div>`;
function start(){const R=S.race,gp=R.k===3,me=mine();rc={id:R.id,R,T:course(S),n:R.who.length,gp,sim:{},bot:{},ix:{},sm:{},im:{},t0:performance.now(),born:performance.now(),all:me,left:me.slice(),heat:[],gate:0,views:[],done:0,shown:0,cd:-1,sent:0,acc:0,last:performance.now(),dn:{}};
 for(const k in heard)if(+k!==R.id)delete heard[k];
 $('race').className='scr '+(gp?'gprix':'duel');$('race').innerHTML=`<div class="rbg">${svg(backdrop(C,0))}</div><div class="rtop">${R.t.map((l,i)=>`<div class="lg l${l}" id="rl${i}"><b>${LEGS[l]}</b></div>`).join('')}</div><div id="rmain"></div><div id="count"></div><div id="rgate"></div><div id="rres"></div>`;
 next();SFX.rev();const id=R.id,fr=()=>{if(rc?.id!==id)return;try{frame()}catch(e){console.error(e)}requestAnimationFrame(fr)};requestAnimationFrame(fr)}
/* two people on one screen race side by side in a duel, and one after another in the Grand Prix */
function next(){const h=rc.gp?rc.left.slice(0,1):rc.left.slice(0,2);rc.left=rc.left.slice(h.length);rc.heat=h;h.forEach(w=>{rc.sim[w]=newCar(S,w)});layout();
 if(h.length&&(rc.all.length>1)){rc.gate=1;const n=h.map(nameOf);put($('rgate'),`<div class="card stack"><h2>${rc.gp?n[0]+', you drive next!':n.join(' and ')+', get ready!'}</h2><p>${rc.gp?(D.mode==='tv'?'Take the controls on this screen.':'Pass the phone to '+n[0]+'.')+' Everyone else drives their own lap, and the fastest time wins.':'You race on the same road. Find your name next to your buttons.'}</p>${keys(h)}<button class="b big" data-rg="go">${rc.gp?"I'm ready":'We are ready'}</button>${rc.gp?`<button class="b plain" data-rg="auto">Let the computer drive for ${n[0]}</button>`:''}</div>`)}
 else{rc.gate=0;put($('rgate'),'');if(rc.heat!==rc.first&&rc.first)rc.t0=performance.now();rc.first??=h}}
const keys=h=>matchMedia('(hover:hover) and (pointer:fine)').matches?`<p class="tip">Keyboard: ${h.length>1?`${nameOf(h[0])} uses W, S and D to boost. ${nameOf(h[1])} uses the up and down arrows, and the right arrow to boost.`:'arrow keys to move, space bar to boost.'}</p>`:'';
function go(){rc.gate=0;put($('rgate'),'');rc.t0=performance.now();rc.last=rc.t0;rc.cd=-1;rc.ix={};rc.sm={}}
function layout(){const R=rc.R,all=range(rc.n).filter(w=>R.who[w]!==-2),h=rc.heat;let s;
 if(rc.gp){const w=h[0]??0;s=`<section class="pv"><canvas></canvas><p class="vt" id="vt"></p><div class="pop"></div></section><section class="ov n${rc.n}" id="ov"><div class="ovl">${range(rc.n).map(k=>`<div class="ln ${h.includes(k)?'me':''}" id="ln${k}" style="--m:${cols(k)[0]}"><b class="rk" id="rk${k}"></b>${badge(k)}<div class="tk"><div class="cr" id="cr${k}">${carArt(R.cv[k],{fire:1})}</div></div><span class="nn">${nameOf(k)}</span></div>`).join('')}</div></section>${h.length?ctrl(w,1):''}`;rc.views=[{w,f:pov}]}
 else{const w=h.length===1&&D.mode!=='tv'?h[0]:-1;s=`<div class="pbar"><i style="left:33.3%"></i><i style="left:66.6%"></i>${all.map(k=>`<div class="pf" id="pf${k}">${badge(k)}</div>`).join('')}</div><div class="dv"><section class="sv"><canvas></canvas><div class="pop"></div></section>${h.map(k=>ctrl(k,0,h.length>1)).join('')}</div>`;rc.views=[{w,f:side}]}
 $('rmain').className=rc.gp?'gm':'dm v'+Math.max(1,h.length);$('rmain')._h='';$('rmain').innerHTML=s;const cs=$('rmain').querySelectorAll('canvas');rc.views.forEach((v,i)=>{v.c=cs[i];v.pop=cs[i].parentNode.querySelector('.pop')})}
function size(v){const W=v.c.clientWidth,H=v.c.clientHeight,r=Math.min(2,devicePixelRatio||1);if(v.W!==W||v.H!==H){v.W=W;v.H=H;v.c.width=W*r;v.c.height=H*r;v.g=v.c.getContext('2d');v.g.setTransform(r,0,0,r,0,0)}return W>4&&H>4}
const pop=(w,t,c)=>{const v=rc.views.find(v=>v.w===w||v.w<0);if(!v)return;v.pop.textContent=v.w<0?nameOf(w)+': '+t:t;v.pop.className='pop';void v.pop.offsetWidth;v.pop.className='pop go '+c};
function frame(){const now=performance.now(),t=clock(),R=rc.R;let dt=Math.min(.12,(now-rc.last)/1000);rc.last=now;
 /* countdown */
 const c=$('count'),k=t<-.4?Math.min(3,Math.ceil(-t-.4)):t<.6?0:-2;if(!rc.gate&&k!==rc.cd){rc.cd=k;c.hidden=k===-2;if(k>0){c.innerHTML=k+(rc.heat.length?`<small>${rc.gp?'Left and right to dodge':'Up and down to dodge'}<br>Tap BOOST for a burst of speed</small>`:'');tone(440,0,.12,'square',.05)}else if(k===0){c.textContent='GO!';tone(880,0,.35,'square',.06)}}if(rc.gate)c.hidden=true;
 /* drive my own cars in fixed steps, so every phone is equally fast */
 if(!rc.gate&&t>0){rc.acc+=dt;while(rc.acc>=DT){rc.acc-=DT;for(const w of rc.heat){const s=rc.sim[w];if(s.f)continue;step(s,rc.T);if(s.ev){if(s.ev==='hit'){pop(w,'CRASH!','bad');SFX.bad();navigator.vibrate?.(120)}else{pop(w,'SPEED!','good');SFX.clue()}s.ev=''}if(s.f)crossed(w)}}}
 for(const w of rc.heat){const s=rc.sim[w];if(now-(rc['r'+w]||0)>90){rc['r'+w]=now;if(s.t>0&&!s.f)(heard[rc.id]??={},heard[rc.id][w]??=[]).push([s.t,s.x,s.y,s.v,s.bt>0?1:0])}}
 if(D.mode!=='pass'&&rc.heat.length&&now-rc.sent>190&&(!rc.quiet||now<rc.quiet)){rc.sent=now;Net.race(rc.heat.map(w=>{const s=rc.sim[w],r=x=>Math.round(x*100)/100;return[rc.id,w,r(s.t),r(s.x),r(s.y),r(s.v),(s.bt>0?1:0)|(s.air>0?2:0)|(s.iv>0?4:0)]}))}
 /* boost buttons */
 for(const w of rc.heat){const s=rc.sim[w],e=$('rmain').querySelector(`[data-rc="${w}:b"]`);if(e){const n=s.bo-s.used,h=n?n+' left':'empty';if(e._n!==h){e._n=h;e.lastElementChild.textContent=h;e.classList.toggle('mt',!n)}e.classList.toggle('on',s.bt>0)}}
 /* everyone's progress */
 const T=rc.T,al=range(rc.n).filter(w=>R.who[w]!==-2),ps=al.map(w=>[w,at(w,Math.max(0,t)),finT(w)]),ord=ps.slice().sort((a,b)=>(a[2]&&b[2])?a[2]-b[2]:a[2]?-1:b[2]?1:b[1].x-a[1].x);
 if(rc.gp){ord.forEach(([w,p,f],i)=>{const e=$('cr'+w),r=$('rk'+w);if(!e)return;const W=e.parentNode.clientWidth-e.clientWidth;e.style.transform=`translate(${(p.x/T.L*W).toFixed(1)}px,${p.air>0?-7:0}px)`;e.classList.toggle('nitro',!!p.bt);const n=t<=0?'':i+1;if(r._n!==n){r._n=n;r.textContent=n}});
  const v=rc.views[0],own=rc.heat[0];let ride=own;if(own===undefined||rc.sim[own].f&&now-rc.dn[own]>1800){const run=ord.find(o=>!o[2]);ride=run?run[0]:ord[0][0]}v.w=ride;const ps2=ord.findIndex(o=>o[0]===ride)+1,s=(ride===own?'':'Riding with '+nameOf(ride)+' ')+(t>0?['','1st','2nd','3rd'][ps2]||ps2+'th':'');const e=$('vt');if(e._n!==s){e._n=s;e.innerHTML=s}}
 else ps.forEach(([w,p])=>{const e=$('pf'+w);if(e)e.style.left=p.x/T.L*100+'%'});
 const me=rc.heat[0],lead=ord[0][1].x,L=Math.min(2,(me===undefined?lead:rc.sim[me].x)/T.G|0);if(L!==rc.lg&&t>0){rc.lg=L;range(3).forEach(i=>$('rl'+i).classList.toggle('on',i===L))}
 for(const v of rc.views)if(size(v))v.f(v,Math.max(0,t));
 if(!rc.gate&&rc.heat.length&&rc.heat.every(w=>rc.sim[w].f)&&rc.left.length&&now-Math.max(...rc.heat.map(w=>rc.dn[w]))>2200){rc.heat=[];next()}
 ending(now,t)}
function crossed(w){rc.dn[w]=performance.now();rc.quiet=rc.dn[w]+1500;SFX.win();pop(w,'FINISH!','good');const s=rc.sim[w];setTimeout(()=>{if(S?.race?.id===rc?.id)send(rc.R.who[w],{t:'fin',ms:Math.round(s.f*1000),u:s.used})},0)}
/* results wait until the cars on this screen have crossed the line */
function ending(now,t){const R=rc.R=S.race;if(!R||rc.shown)return;const bots=range(rc.n).filter(w=>!R.dr[w]&&R.ms[w]>0),all=bots.every(w=>t*1000>R.ms[w]+500),hum=R.dr.some(Boolean);
 if(R.fin){rc.fin??=now;if(rc.skip||!rc.gate&&(all&&now-rc.fin>1100||hum&&now-rc.fin>4500)){rc.shown=1;raceEnd(1);return}}
 let m='';if(!hum&&!rc.skip)m='<button class="b plain" data-rg="skip">Skip to the finish</button>';else if(rc.all.length&&rc.all.every(w=>rc.sim[w]?.f)&&!R.fin&&now-Math.max(...rc.all.map(w=>rc.dn[w]))>1800){const x=range(rc.n).filter(w=>R.ms[w]===-1&&R.who[w]>=0).map(nameOf);if(x.length)m=`<p>Still racing: ${x.join(', ')}</p>`}
 put($('rres'),m);$('rres').className=m?'low':''}
/* the host keeps the race honest: a phone that goes silent hands its car to the computer */
setInterval(()=>{if(!D.host||!rc||!S?.race||S.race.id!==rc.id||S.st!=='run'||S.race.fin||document.hidden)return;let ch=0;const now=performance.now();if(now-rc.tick>4000)rc.grace=now+8000;rc.tick=now;if(now<(rc.grace||0))return;S.race.dr.forEach((d,w)=>{if(d===1&&S.race.ms[w]===-1&&!rc.sim[w]&&now-rc.born>14000&&quiet(rc.id,w)>10000&&autopilot(S,w))ch=1});if(ch)changed()},1000);
function hit(w,k){const s=rc?.sim[w];if(!s||rc.gate||!rc.heat.includes(w)||s.f)return;if(k==='b'){if(boost(s)){tone(180,0,.5,'sawtooth',.06);tone(360,.08,.4,'sawtooth',.05)}}else if(steer(s,+k))tone(620,0,.05,'triangle',.05)}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-rc]');if(!b)return;e.preventDefault();b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),130);const[w,k]=b.dataset.rc.split(':');hit(+w,k)},{passive:false});
document.addEventListener('contextmenu',e=>{if(e.target.closest('#race'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-rg]');if(!b||!rc)return;const k=b.dataset.rg;if(k==='go')go();if(k==='skip')rc.skip=1;if(k==='auto'){const w=rc.heat[0];delete rc.sim[w];rc.all=rc.all.filter(x=>x!==w);rc.heat=[];rc.gate=0;put($('rgate'),'');if(autopilot(S,w))changed();if(rc.left.length)next();else{rc.t0=performance.now()-60000;layout()}}});
document.addEventListener('keydown',e=>{if(!rc||e.repeat||!rc.heat.length||rc.shown)return;const h=rc.heat,two=h.length>1,k=e.key.length===1?e.key.toLowerCase():e.key,A=h[0],B=two?h[1]:h[0];
 const m={w:[A,-1],a:[A,rc.gp?-1:0],s:[A,1],d:[A,rc.gp?1:'b'],ArrowUp:[B,rc.gp?'b':-1],ArrowDown:[B,rc.gp?0:1],ArrowLeft:[B,rc.gp?-1:0],ArrowRight:[B,rc.gp?1:'b'],' ':[A,'b'],Enter:[B,'b']}[k];if(!m||rc.gate)return;e.preventDefault();if(m[1])hit(m[0],m[1])});
return{draw(){const R=S.race;if(rc?.id===R.id){rc.R=R;for(const w of rc.heat)if(!R.dr[w]&&!rc.sim[w].f){rc.heat=rc.heat.filter(x=>x!==w);delete rc.sim[w];layout()}if(rc.shown)raceEnd();return}start()},stop(){rc=null},get rc(){return rc}}})();
