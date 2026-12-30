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
const newState=code=>({code,ph:'lobby',len:1,players:[],gar:range(10).map(()=>[-1,1]),round:0,max:8,cur:0,st:'',roll:[0,0],did:0,path:null,ev:null,offer:[],race:null,sk:'',si:0,ack:{},win:null,eid:0,tv:0});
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
function resolve(S,rnd){const R=S.race,cars=R.who.map((w,i)=>w<0?R.w:S.players[w].cars[R.pk[i][0]].slice());R.cv=cars;
 R.who.forEach((w,i)=>{if(w>=0)S.players[w].nit-=R.pk[i][1]+R.pk[i][2]+R.pk[i][3]});
 const duel=R.who.length===2&&R.k!==3;
 R.s=cars.map((c,i)=>R.t.map((leg,k)=>stat(c,leg)+1+Math.floor(rnd()*6)+(R.pk[i][k+1]?3:0)+(duel?edge(c,cars[1-i]):0)));
 /* furthest down the road wins; a photo finish is settled by one extra point */
 const tot=a=>a[0]+a[1]+a[2];if(duel&&tot(R.s[0])===tot(R.s[1]))R.s[rnd()<.5?0:1][2]++;const sum=R.s.map(tot);
 if(duel){R.win=sum[0]>sum[1]?0:1;
  const a=R.who[R.win],b=R.who[1-R.win];if(a>=0)S.players[a].w++;
  if(R.k===0){const d=-give(S,b,-R.bet);give(S,a,d+RULES.purse);R.got=d+RULES.purse}
  if(R.k===1){const bi=R.pk[1-R.win][0],[car]=S.players[b].cars.splice(bi,1);if(!S.players[b].cars.length)S.players[b].cars.push([S.players[b].c,0,0,0]);gain(S,a,car)}
  if(R.k===2&&a>=0)gain(S,a,R.w);
  R.cop=0;if(R.k<2&&rnd()<.17){if(S.players[a].card){S.players[a].card=0;R.cop=2}else{toJail(S,a);R.cop=1}}}
 else{const ord=range(cars.length).sort((x,y)=>sum[y]-sum[x]||x-y);R.ord=ord;R.win=ord[0];ord.slice(0,3).forEach((o,k)=>give(S,R.who[o],RULES.gp[k]));S.players[R.who[ord[0]]].w++}
 S.st='run'}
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
 case'pick':{if(st!=='pick'||!S.race)return false;const w=S.race.who.indexOf(i);if(w<0||S.race.pk[w]||!isInt(a.car,p.cars.length)||!Array.isArray(a.nit)||a.nit.length!==3)return false;const n=a.nit.map(x=>x?1:0);if(n[0]+n[1]+n[2]>p.nit)return false;S.race.pk[w]=[a.car,...n];if(S.race.pk.every(Boolean))resolve(S,rnd);return true}
 case'skip':if(!mine||!(st==='race'||(st==='pick'&&S.race.k===2)))return false;S.race=null;S.st='res';event(S,{k:'pass',p:i});return true;
 case'end':if(S.ph==='gp'){if(st!=='run')return false;const w=S.players.map((_,j)=>worth(S,j)),m=Math.max(...w);S.win=range(w.length).filter(j=>w[j]===m);S.ph='over';return true}
  if(S.ph!=='turn')return false;if(st==='run'&&S.race.who.includes(i)||mine&&(['res','gar','deal','scrap','run'].includes(st)||a.force)){advance(S,rnd);return true}return false}
 return false}

/* computer drivers: sensible, not perfect */
function bot(S,i,rnd=Math.random){const p=S.players[i],b=best(p);
 if(S.st==='pick'){const R=S.race,foe=R.w;let k=b,v=-1;p.cars.forEach((c,j)=>{let s=R.t.reduce((a,l)=>a+stat(c,l),0)+(foe?edge(c,foe)*3-edge(foe,c)*3:0)-(R.k===1?carVal(c)/500:0);if(s>v){v=s;k=j}});
  let left=Math.min(p.nit,R.k===3?3:1+Math.floor(rnd()*2));const n=[0,0,0];shuf(rnd,[0,1,2]).forEach(q=>{if(left>0){n[q]=1;left--}});return{t:'pick',car:k,nit:n}}
 if(S.st==='ask'){const a=power(S.players[S.race.who[0]].cars[best(S.players[S.race.who[0]])]);return power(p.cars[b])+3>=a||rnd()<.3?{t:'yes'}:{t:'no'}}
 switch(S.st){
 case'roll':return{t:'roll'};case'jail':return p.cash>350?{t:'bail'}:{t:'break'};
 case'move':case'warp':{const val=x=>{const t=TRACK[x];if(t==='garage'){const[o,l]=S.gar[GAR_AT.indexOf(x)];return o<0?(p.cash>=260?7:2):o===i?5:-l}return{start:6,news:2,race:5,dealer:p.cash>300?5:1,police:p.card?0:-4,jail:0,nitro:p.nit<3?4:1,wild:6,scrap:6,tunnel:5}[t]+rnd()};
  if(S.st==='warp'){const o=range(32).filter(x=>x!==27&&x!==p.pos);return{t:'warp',to:o.reduce((a,x)=>val(x)+rnd()*2>val(a)?x:a,o[0])}}
  const m=moves(S);return{t:'move',k:m.reduce((a,k)=>val((p.pos+k)%32)>val((p.pos+a)%32)?k:a,m[0])}}
 case'gar':{const g=GAR_AT.indexOf(p.pos),[o,l]=S.gar[g];if(!S.did&&o<0&&p.cash>=RULES.garage+60)return{t:'buyg'};if(!S.did&&o===i&&l<3&&p.cash>=RULES.up[l+1]+80)return{t:'buyg'};
  const c=p.cars[b],s=[0,1,2].find(k=>c[k+1]<l);return s!==undefined&&p.cash>=partCost(S,i,g)+100?{t:'part',car:b,s}:{t:'end'}}
 case'deal':{const d=S.offer.filter(d=>PRICE[CARS[d][8]]+80<=p.cash&&p.cars.length<5).sort((x,y)=>CARS[y][8]-CARS[x][8])[0];return d!==undefined&&(p.cars.length<3||CARS[d][8]>1)?{t:'buy',d}:{t:'end'}}
 case'scrap':{let c=p.cars[b],k=b;if(c[1]+c[2]+c[3]===9){k=p.cars.findIndex(c=>c[1]+c[2]+c[3]<9);c=p.cars[k]}return{t:'scrap',car:k,s:[0,1,2].reduce((a,q)=>c[q+1]<c[a+1]?q:a,0)}}
 case'race':{const o=range(S.players.length).filter(j=>j!==i&&!S.players[j].j),q=pick(rnd,o),bets=[300,200,100,50].filter(x=>x<=S.players[q].cash&&x<=p.cash-60);return bets.length&&rnd()<.6?{t:'dare',o:q,k:0,bet:pick(rnd,bets)}:{t:'dare',o:q,k:1}}}
 return{t:'end'}}
