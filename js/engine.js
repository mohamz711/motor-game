/* Rules. No screen code: the same file runs on the TV, on phones and in tests. */
function rng(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}
 return()=>{h|=0;h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shuf=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const range=n=>[...Array(n).keys()],isInt=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
const CODE_ABC='BCDFGHJKLMNPQRSTVWXZ',newCode=()=>range(5).map(()=>CODE_ABC[Math.floor(Math.random()*20)]).join('');
const games={};
function makeGame(code){if(games[code])return games[code];const r=rng('motor-'+code);return games[code]={code,W:pick(r,WORLDS),gar:shuf(r,GNAMES).slice(0,10)}}

const RULES={cash:600,payday:200,garage:200,up:[0,0,150,250],fee:[0,40,80,140],part:60,bail:100,decline:50,purse:100,maxCars:6,gp:[600,300,150]};
const newState=code=>({code,ph:'lobby',len:1,players:[],gar:range(10).map(()=>[-1,1]),round:0,max:8,cur:0,st:'',roll:[0,0],did:0,path:null,ev:null,offer:[],race:null,sk:'',si:0,ack:{},win:null,eid:0,tv:0,bye:null,out:[],pre:0});
const roundsFor=(n,len)=>Math.max(3,(n<=2?14:n===3?11:n===4?9:n<=6?7:n<=8?5:4)+(len===0?-3:len===2?4:0));
/* a car in someone's garage is [catalog number, engine, tires, jets] */
const mk=c=>{const s=c[1]+c[2]+c[3];return s>=8?3:s>=4?2:1},stat=(c,i)=>CARS[c[0]][2+i]+c[1+i]+mk(c)-1,power=c=>stat(c,0)+stat(c,1)+stat(c,2),carVal=c=>PRICE[CARS[c[0]][8]]+(c[1]+c[2]+c[3])*60;
const garVal=l=>RULES.garage+(l>1?RULES.up[2]:0)+(l>2?RULES.up[3]:0);
const worth=(S,i)=>S.players[i].cash+S.players[i].cars.reduce((a,c)=>a+carVal(c),0)+S.gar.reduce((a,g)=>a+(g[0]===i?garVal(g[1]):0),0);
const best=p=>p.cars.reduce((b,c,i)=>power(c)>power(p.cars[b])?i:b,0);
const partCost=(S,i,g)=>{const[o,l]=S.gar[g];return RULES.part*l/(o===i?2:1)};
const moves=S=>[...new Set([S.roll[0],S.roll[1],S.roll[0]+S.roll[1]])].sort((a,b)=>a-b);
const edge=(a,b)=>TYPES[CARS[a[0]][1]].beats===CARS[b[0]][1]?2:0;
const event=(S,o)=>{S.ev={...o,n:++S.eid}};
const give=(S,i,x)=>{const p=S.players[i],d=Math.max(-p.cash,x);p.cash+=d;return d};
const toJail=(S,i)=>{S.players[i].pos=8;S.players[i].j=1};
/* who has to do something right now */
function actors(S){if(S.ph==='gp'||S.ph==='turn'){if(S.st==='pick')return S.race.who.filter((w,i)=>w>=0&&!S.race.pk[i]);if(S.st==='ask')return[S.race.who[1]];if(S.ph==='gp')return[];return[S.cur]}return[]}
function pool(S){const own=new Set(S.players.flatMap(p=>p.cars.map(c=>c[0])));const f=range(CARS.length).filter(i=>i>9&&!own.has(i));return f.length>2?f:range(CARS.length).filter(i=>i>9)}
function draw(S,rnd){const o=pool(S),t=rnd(),late=S.round/S.max,w=t<.6-late*.35?1:t<.93-late*.13?2:3,f=o.filter(i=>CARS[i][8]===w&&!S.offer.includes(i)),g=o.filter(i=>!S.offer.includes(i));return pick(rnd,f.length?f:g.length?g:o)}
const newTrack=rnd=>range(3).map(()=>Math.floor(rnd()*3));
function begin(S,rnd){const n=S.players.length;S.players=shuf(rnd,S.players);S.max=roundsFor(n,S.len);S.gar=range(10).map(()=>[-1,1]);S.players.forEach(p=>Object.assign(p,{pos:0,cash:RULES.cash,nit:2,cars:[[p.c,0,0,0]],j:0,card:0,w:0}));
 Object.assign(S,{round:0,cur:0,st:'roll',ev:null,path:null,race:null,offer:[],win:null,did:0,ph:'story',sk:'intro',si:0})}
function advance(S,rnd){S.race=null;S.offer=[];S.did=0;S.cur++;if(S.cur>=S.players.length){S.cur=0;S.round++;
  if(S.round>=S.max){S.ph='gp';S.st='pick';S.race={k:3,who:range(S.players.length),bet:0,t:[0,1,2],pk:S.players.map(()=>null),cv:[],s:null,id:++S.eid};S.ev=null;return}}
 S.st=S.players[S.cur].j?'jail':'roll'}
function gain(S,i,car){const p=S.players[i];p.cars.push(car);if(p.cars.length>RULES.maxCars){let k=0;p.cars.forEach((c,j)=>{if(carVal(c)<carVal(p.cars[k]))k=j});const[c]=p.cars.splice(k,1);p.cash+=Math.round(carVal(c)/2)}}
/* the driver in last place collects double */
const payday=(S,i)=>{const v=S.players.map((_,j)=>worth(S,j)),last=S.round>0&&v[i]===Math.min(...v)&&v[i]<Math.max(...v);give(S,i,RULES.payday*(last?2:1));return last};
function land(S,i,rnd,depth=0){const p=S.players[i],t=TRACK[p.pos];S.st='res';
 if(t==='start'){const last=payday(S,i);event(S,{k:'start',p:i,a:last?2:1})}
 else if(t==='garage'){const g=GAR_AT.indexOf(p.pos),[o,l]=S.gar[g];S.did=0;S.st='gar';if(o>=0&&o!==i){const d=-give(S,i,-RULES.fee[l]);give(S,o,d);event(S,{k:'fee',p:i,q:o,a:d,g})}else S.ev=null}
 else if(t==='nitro'){p.nit=Math.min(6,p.nit+2);event(S,{k:'nitro',p:i})}
 else if(t==='jail')event(S,{k:'visit',p:i});
 else if(t==='police'){if(p.card){p.card=0;event(S,{k:'saved',p:i})}else{toJail(S,i);event(S,{k:'busted',p:i})}}
 else if(t==='scrap'){S.st='scrap';S.ev=null;if(p.cars.every(c=>c[1]+c[2]+c[3]===9)){S.st='res';give(S,i,100);event(S,{k:'cash',p:i,a:100})}}
 else if(t==='tunnel'){S.st='warp';S.ev=null}
 else if(t==='dealer'){S.st='deal';S.ev=null;S.offer=[];for(let k=0;k<3;k++)S.offer.push(draw(S,rnd))}
 else if(t==='race'){S.ev=null;S.st=S.players.some((q,j)=>j!==i&&!q.j)?'race':'res';if(S.st==='res'){give(S,i,50);event(S,{k:'cash',p:i,a:50})}}
 else if(t==='wild'){S.ev=null;const d=draw(S,rnd);S.race={k:2,who:[i,-1],bet:0,t:newTrack(rnd),pk:[null,[0,0,0,0]],w:[d,0,0,0],cv:[],s:null,id:++S.eid};S.st='pick'}
 else if(t==='news'){const n=Math.floor(rnd()*NEWS.length),[,e,a]=NEWS[n];let d=a;const mine=S.gar.filter(g=>g[0]===i).length;
  if(e==='cash')d=give(S,i,a);
  if(e==='each'){d=0;S.players.forEach((q,j)=>{if(j===i)return;if(a>0){const x=-give(S,j,-a);give(S,i,x);d+=x}else{const x=-give(S,i,a);give(S,j,x);d-=x}})}
  if(e==='tax')d=give(S,i,-a*mine);if(e==='nitro')p.nit=Math.min(6,p.nit+a);if(e==='allnitro')S.players.forEach(q=>q.nit=Math.min(6,q.nit+a));
  if(e==='jail'){if(p.card)p.card=0;else toJail(S,i)}if(e==='card')p.card=1;
  if(e==='part'){const c=p.cars[best(p)],k=[1,2,3].reduce((b,j)=>c[j]<c[b]?j:b,1);c[k]=Math.min(3,c[k]+1)}
  if(e==='torace'){while(TRACK[p.pos]!=='race'){p.pos=(p.pos+1)%32;if(!p.pos)payday(S,i)}land(S,i,rnd,1)}
  event(S,{k:'news',p:i,id:n,a:d})}}
/* ---- driving. The same sums run on every screen, so computer cars look identical everywhere ---- */
const DT=1/60,legLen=k=>k===3?400:300,raceLen=k=>3*legLen(k);
const _co={};
/* rows of obstacles (never all three lanes) and speed pads, laid out from the race number */
function course(S){const R=S.race,key=S.code+R.id+':'+R.k;if(_co.key===key)return _co.v;const r=rng(key+'t'),G=legLen(R.k),L=3*G,rows=[],pads=[];
 for(let x=105;x<L-50;){const l=R.t[Math.min(2,x/G|0)],gap=(l===1?48:l===0?64:57)+r()*16;rows.push({x,b:shuf(r,[0,1,2]).slice(0,r()<(l===1?.5:.33)?2:1),k:Math.floor(r()*4)});if(r()<.5)pads.push({x:x+gap*.52,l:Math.floor(r()*3),j:l===2});x+=gap}
 _co.key=key;return _co.v={L,G,rows,pads,t:R.t}}
/* top speed on each leg: a better car helps, but one crash costs more than a few points of stats */
function newCar(S,w){const R=S.race,c=R.cv[w],foe=R.who.length===2&&R.k!==3?R.cv[1-w]:null;return{t:0,x:0,v:0,l:R.k===3?w%3:w*2,y:R.k===3?w%3:w*2,sp:R.t.map(g=>34.6+.36*(stat(c,g)+(foe?edge(c,foe):0))),bo:R.bo[w],used:0,bt:0,sk:0,iv:0,air:0,o:0,p:0,hits:0,f:0,ev:''}}
const steer=(c,d)=>{const l=Math.max(0,Math.min(2,c.l+d));if(l===c.l||c.f)return false;c.l=l;return true};
const boost=c=>{if(c.f||c.bt>.15||c.used>=c.bo||c.t<=0)return false;c.used++;c.bt=1.1;c.sk=0;return true};
function step(c,T){if(c.f)return;c.t+=DT;let g=c.sp[Math.min(2,c.x/T.G|0)];if(c.bt>0){c.bt-=DT;g*=1.5}if(c.sk>0){c.sk-=DT;g=15}if(c.iv>0)c.iv-=DT;if(c.air>0)c.air-=DT;
 c.v=c.v<g?Math.min(g,c.v+(c.bt>0?50:14)*DT):Math.max(g,c.v-(c.sk>0?95:24)*DT);const d=c.l-c.y,m=6.5*DT;c.y=Math.abs(d)<=m?c.l:c.y+(d>0?m:-m);c.x+=c.v*DT;
 for(let o;(o=T.rows[c.o])&&o.x<=c.x;c.o++)if(c.air<=0&&c.iv<=0&&o.b.some(q=>Math.abs(q-c.y)<.46)){c.sk=.45;c.iv=1.1;c.bt=0;c.hits++;c.ev='hit'}
 for(let o;(o=T.pads[c.p])&&o.x<=c.x;c.p++)if(Math.abs(o.l-c.y)<.55){c.bt=Math.max(c.bt,.9);c.sk=0;if(o.j)c.air=.8;c.ev='pad'}
 if(c.x>=T.L){c.f=c.t-(c.x-T.L)/c.v;c.x=T.L}}
/* a computer driver: spots most obstacles, not all of them */
function botRun(S,w){const T=course(S),c=newCar(S,w),r=rng(S.code+S.race.id+'b'+w),tr=[[0,0,c.y,0]];let seen=-1,k=0;
 while(!c.f&&c.t<120){const o=T.rows[c.o],p=T.pads[c.p];
  if(o&&seen!==c.o&&o.x-c.x<44){seen=c.o;if(o.b.includes(c.l)&&r()>.27){const f=[0,1,2].filter(q=>!o.b.includes(q)).sort((a,b)=>Math.abs(a-c.l)-Math.abs(b-c.l));steer(c,f[0]-c.l)}if(r()<.3)boost(c)}
  else if(p&&(!o||p.x<o.x)&&p.x-c.x<20&&p.x-c.x>19.2&&r()<.7)steer(c,Math.sign(p.l-c.l));
  step(c,T);if(++k%6===0||c.f)tr.push([c.t,c.x,c.y,c.v])}
 return{tr,ms:Math.round((c.f||c.t)*1000),used:c.used}}
/* everyone has chosen a car: line up. dr says who drives: 0 computer, 1 their own phone, 2 the host's screen */
function resolve(S){const R=S.race;R.cv=R.who.map((w,i)=>w<0?R.w:S.players[w].cars[R.pk[i][0]].slice());
 R.bo=R.who.map(w=>1+(w<0?1:Math.min(3,S.players[w].nit)));R.dr=R.who.map(w=>w<0||S.players[w].b?0:S.players[w].l===1?1:2);R.ms=R.who.map(()=>-1);R.us=R.who.map(()=>0);R.fin=0;S.st='run';
 R.dr.forEach((d,w)=>{if(!d){const b=botRun(S,w);R.ms[w]=b.ms;R.us[w]=b.used}})}
/* a phone went quiet, or nobody wants to drive: the computer finishes the race for that car */
function autopilot(S,w,rnd=Math.random){const R=S.race;if(S.st!=='run'||R.fin||R.ms[w]!==-1)return false;const b=botRun(S,w);R.dr[w]=0;R.ms[w]=b.ms;R.us[w]=b.used;settle(S,rnd);return true}
function settle(S,rnd){const R=S.race;if(R.fin||R.ms.includes(-1))return;R.fin=1;
 R.who.forEach((w,i)=>{if(w>=0){const p=S.players[w];p.nit=Math.max(0,p.nit-Math.max(0,R.us[i]-1))}});
 if(R.k!==3){R.win=R.ms[0]===R.ms[1]?(rnd()<.5?0:1):R.ms[0]<R.ms[1]?0:1;
  const a=R.who[R.win],b=R.who[1-R.win];if(a>=0)S.players[a].w++;
  if(R.k===0){const d=-give(S,b,-R.bet);give(S,a,d+RULES.purse);R.got=d+RULES.purse}
  if(R.k===1){const bi=R.pk[1-R.win][0],[car]=S.players[b].cars.splice(bi,1);if(!S.players[b].cars.length)S.players[b].cars.push([S.players[b].c,0,0,0]);gain(S,a,car)}
  if(R.k===2&&a>=0)gain(S,a,R.w);
  R.cop=0;if(R.k<2&&rnd()<.17){if(S.players[a].card){S.players[a].card=0;R.cop=2}else{toJail(S,a);R.cop=1}}}
 else{const ord=range(R.who.length).filter(x=>R.who[x]>=0).sort((x,y)=>R.ms[x]-R.ms[y]||x-y);R.ord=ord;R.win=ord[0];ord.slice(0,3).forEach((o,k)=>give(S,R.who[o],RULES.gp[k]));S.players[R.who[ord[0]]].w++}}
function crown(S){const w=S.players.map((_,j)=>worth(S,j)),m=Math.max(...w);S.win=range(w.length).filter(j=>w[j]===m);S.race=null;S.st='';S.ph='over'}
/* they come back: same piece, place, cars and cash, and every garage nobody else has bought since */
function back(S,c,id,l,rnd=Math.random){const k=(S.out||[]).findIndex(o=>o.p.c===c);if(k<0||S.ph==='lobby'||S.ph==='over'&&!S.pre||S.players.length>9||S.players.some(p=>p.c===c||p.id===id))return false;
 const[{p,g}]=S.out.splice(k,1),i=S.players.push({...p,id,l})-1;g.forEach(([x,lv])=>{if(S.gar[x][0]<0)S.gar[x]=[i,lv]});S.bye={n:p.n,id:++S.eid,k:1};
 if(S.ph==='over'){const gp=S.pre===2;S.pre=0;S.win=null;S.ph='turn';S.ev=null;S.path=null;if(gp){S.round=S.max-1;S.cur=i}else S.cur=-1;advance(S,rnd)}
 else if(S.ph==='gp'&&S.st==='pick'){S.race.who.push(i);S.race.pk.push(null)}return true}
/* somebody leaves: their piece, cars and money go, and their garages are for sale again. What they had is kept in S.out, in case it was an accident */
function drop(S,i,rnd=Math.random){const p=S.players[i];if(!p||S.ph==='over')return false;S.players.splice(i,1);if(S.ph==='lobby')return true;if(!p.b)S.out=[...(S.out||[]).filter(o=>o.p.c!==p.c),{p,g:S.gar.map(([o,l],x)=>[x,l,o]).filter(q=>q[2]===i).map(q=>[q[0],q[1]])}].slice(-9);const gpDone=S.ph==='gp'&&S.race?.fin,wasGp=S.ph==='gp';
 const m=x=>x>i?x-1:x,R=S.race,was=S.cur,at=R?R.who.indexOf(i):-1;S.gar=S.gar.map(([o,l])=>o===i?[-1,1]:[m(o),l]);S.path=null;S.bye={n:p.n,id:++S.eid};
 if(S.ev){if(S.ev.p===i||S.ev.q===i)S.ev=null;else{S.ev.p=m(S.ev.p);if('q'in S.ev)S.ev.q=m(S.ev.q)}}
 if(S.players.length<2||S.players.every(q=>q.b)){S.cur=0;crown(S);S.pre=gpDone?0:wasGp?2:1;return true}
 if(R)R.who=R.who.map(x=>x===i?-2:m(x));
 if(S.ph==='turn'){if(i===was){S.cur=i-1;advance(S,rnd);return true}S.cur=m(was);if(at>=0){S.race=null;S.st='res';event(S,{k:'off',p:S.cur})}return true}
 S.cur=0;if(S.ph!=='gp')return true;
 if(S.st==='pick'){R.who.splice(at,1);R.pk.splice(at,1);if(R.pk.every(Boolean)){resolve(S);settle(S,rnd)}}
 else{R.ms[at]=-2;R.dr[at]=0;if(R.fin){R.ord=R.ord.filter(o=>o!==at);R.win=R.ord[0]}else settle(S,rnd)}return true}
/* returns true when the move was allowed */
function act(S,i,a,rnd=Math.random){const p=S.players[i],mine=S.ph==='turn'&&i===S.cur,st=S.st;
 switch(a.t){
 case'start':if(S.ph!=='lobby'||S.players.length<2)return false;begin(S,rnd);return true;
 case'next':if(S.ph!=='story'||a.i!==S.si)return false;if(++S.si>2){S.ph='turn';S.si=0}return true;
 case'roll':if(!mine||st!=='roll')return false;S.roll=[1+Math.floor(rnd()*6),1+Math.floor(rnd()*6)];S.st='move';S.ev=null;return true;
 case'bail':if(!mine||st!=='jail'||p.cash<RULES.bail)return false;p.cash-=RULES.bail;p.j=0;S.st='roll';event(S,{k:'free',p:i});return true;
 case'break':{if(!mine||st!=='jail')return false;S.roll=[1+Math.floor(rnd()*6),1+Math.floor(rnd()*6)];if(Math.max(...S.roll)>=5||p.j>=3){p.j=0;S.st='move';event(S,{k:'escape',p:i})}else{p.j++;S.st='res';event(S,{k:'stuck',p:i})}return true}
 case'move':{if(!mine||st!=='move'||!moves(S).includes(a.k))return false;const from=p.pos;if(from+a.k>31&&(from+a.k)%32){payday(S,i);p.nit=Math.min(6,p.nit+1)}p.pos=(from+a.k)%32;S.path=[i,from,1,a.k,++S.eid];land(S,i,rnd);return true}
 case'warp':if(!mine||st!=='warp'||!isInt(a.to,32)||a.to===27)return false;p.pos=a.to;land(S,i,rnd);return true;
 case'buyg':{if(!mine||st!=='gar'||S.did)return false;const g=GAR_AT.indexOf(p.pos),G=S.gar[g];if(G[0]<0&&p.cash>=RULES.garage){p.cash-=RULES.garage;G[0]=i;S.did=1;event(S,{k:'bought',p:i,g});return true}
  if(G[0]===i&&G[1]<3&&p.cash>=RULES.up[G[1]+1]){p.cash-=RULES.up[++G[1]];S.did=1;event(S,{k:'upg',p:i,g});return true}return false}
 case'part':{if(!mine||st!=='gar'||!isInt(a.car,p.cars.length)||!isInt(a.s,3))return false;const g=GAR_AT.indexOf(p.pos),[o,l]=S.gar[g],c=p.cars[a.car],$=partCost(S,i,g);if(c[a.s+1]>=l||p.cash<$)return false;p.cash-=$;if(o>=0&&o!==i)give(S,o,$);c[a.s+1]=l;event(S,{k:'part',p:i,s:a.s,l,d:c[0]});return true}
 case'scrap':{if(!mine||st!=='scrap'||!isInt(a.car,p.cars.length)||!isInt(a.s,3))return false;const c=p.cars[a.car];if(c[a.s+1]>2)return false;c[a.s+1]++;S.st='res';event(S,{k:'part',p:i,s:a.s,l:c[a.s+1],d:c[0]});return true}
 case'buy':{if(!mine||st!=='deal'||!S.offer.includes(a.d)||p.cars.length>=RULES.maxCars)return false;const $=PRICE[CARS[a.d][8]];if(p.cash<$)return false;p.cash-=$;p.cars.push([a.d,0,0,0]);S.offer=S.offer.filter(d=>d!==a.d);event(S,{k:'car',p:i,d:a.d});return true}
 case'sell':{if(!mine||st!=='deal'||p.cars.length<2||!isInt(a.car,p.cars.length))return false;const[c]=p.cars.splice(a.car,1),d=Math.round(carVal(c)/2);p.cash+=d;event(S,{k:'sold',p:i,d:c[0],a:d});return true}
 case'dare':{if(!mine||st!=='race'||!isInt(a.o,S.players.length)||a.o===i||S.players[a.o].j||!isInt(a.k,2))return false;const q=S.players[a.o],bet=a.k?0:a.bet;if(!a.k&&(![50,100,200,300].includes(bet)||bet>p.cash||bet>q.cash))return false;
  S.race={k:a.k,who:[i,a.o],bet,t:newTrack(rnd),pk:[null,null],cv:[],s:null,id:++S.eid};S.st='ask';S.ev=null;return true}
 case'yes':if(S.ph!=='turn'||st!=='ask'||S.race.who[1]!==i)return false;S.st='pick';return true;
 case'no':{if(S.ph!=='turn'||st!=='ask'||S.race.who[1]!==i)return false;const d=-give(S,i,-RULES.decline);give(S,S.cur,d);S.race=null;S.st='res';event(S,{k:'chicken',p:i,q:S.cur,a:d});return true}
 case'pick':{if(st!=='pick'||!S.race)return false;const w=S.race.who.indexOf(i);if(w<0||S.race.pk[w]||!isInt(a.car,p.cars.length))return false;S.race.pk[w]=[a.car];if(S.race.pk.every(Boolean)){resolve(S);settle(S,rnd)}return true}
 case'fin':{const R=S.race;if(st!=='run'||!R||R.fin)return false;const w=R.who.indexOf(i);if(w<0||!R.dr[w]||R.ms[w]!==-1||!Number.isFinite(a.ms))return false;R.ms[w]=Math.max(12000,Math.min(120000,Math.round(a.ms)));R.us[w]=isInt(a.u,R.bo[w]+1)?a.u:0;settle(S,rnd);return true}
 case'skip':if(!mine||!(st==='race'||(st==='pick'&&S.race.k===2)))return false;S.race=null;S.st='res';event(S,{k:'pass',p:i});return true;
 case'end':if(st==='run'&&!S.race.fin&&!(a.force&&mine))return false;if(S.ph==='gp'){if(st!=='run')return false;crown(S);return true}
  if(S.ph!=='turn')return false;if(st==='run'&&(S.race.who.includes(i)||S.race.dr.every(d=>!d))||mine&&(['res','gar','deal','scrap','run'].includes(st)||a.force)){advance(S,rnd);return true}return false}
 return false}

/* computer drivers: sensible, not perfect */
function bot(S,i,rnd=Math.random){const p=S.players[i],b=best(p);
 if(S.st==='pick'){const R=S.race,foe=R.w;let k=b,v=-1;p.cars.forEach((c,j)=>{let s=R.t.reduce((a,l)=>a+stat(c,l),0)+(foe?edge(c,foe)*3-edge(foe,c)*3:0)-(R.k===1?carVal(c)/500:0);if(s>v){v=s;k=j}});
  return{t:'pick',car:k}}
 if(S.st==='ask'){const a=power(S.players[S.race.who[0]].cars[best(S.players[S.race.who[0]])]);return power(p.cars[b])+3>=a||rnd()<.3?{t:'yes'}:{t:'no'}}
 switch(S.st){
 case'roll':return{t:'roll'};case'jail':return p.cash>350?{t:'bail'}:{t:'break'};
 case'move':case'warp':{const val=x=>{const t=TRACK[x];if(t==='garage'){const[o,l]=S.gar[GAR_AT.indexOf(x)];return o===i?5:p.cash>=260?4.5:1}return{start:6,news:2,race:5,dealer:p.cash>300?5:1,police:p.card?0:-4,jail:0,nitro:p.nit<3?4:1,wild:6,scrap:6,tunnel:5}[t]+rnd()};
  if(S.st==='warp'){const o=range(32).filter(x=>x!==27&&x!==p.pos);return{t:'warp',to:o.reduce((a,x)=>val(x)+rnd()*2>val(a)?x:a,o[0])}}
  const m=moves(S);return{t:'move',k:m.reduce((a,k)=>val((p.pos+k)%32)>val((p.pos+a)%32)?k:a,m[0])}}
 case'gar':{const g=GAR_AT.indexOf(p.pos),[o,l]=S.gar[g];if(!S.did&&o<0&&p.cash>=RULES.garage+60)return{t:'buyg'};if(!S.did&&o===i&&l<3&&p.cash>=RULES.up[l+1]+80)return{t:'buyg'};
  const c=p.cars[b],s=[0,1,2].find(k=>c[k+1]<l);return s!==undefined&&p.cash>=partCost(S,i,g)+100?{t:'part',car:b,s}:{t:'end'}}
 case'deal':{const d=S.offer.filter(d=>PRICE[CARS[d][8]]+80<=p.cash&&p.cars.length<5).sort((x,y)=>CARS[y][8]-CARS[x][8])[0];return d!==undefined&&(p.cars.length<3||CARS[d][8]>1)?{t:'buy',d}:{t:'end'}}
 case'scrap':{let c=p.cars[b],k=b;if(c[1]+c[2]+c[3]===9){k=p.cars.findIndex(c=>c[1]+c[2]+c[3]<9);c=p.cars[k]}return{t:'scrap',car:k,s:[0,1,2].reduce((a,q)=>c[q+1]<c[a+1]?q:a,0)}}
 case'race':{const o=range(S.players.length).filter(j=>j!==i&&!S.players[j].j);if(!o.length)return{t:'skip'};const q=pick(rnd,o),bets=[300,200,100,50].filter(x=>x<=S.players[q].cash&&x<=p.cash-60);return bets.length&&rnd()<.6?{t:'dare',o:q,k:0,bet:pick(rnd,bets)}:{t:'dare',o:q,k:1}}}
 return{t:'end'}}
