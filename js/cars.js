/* Car art. One set of outlines makes both the 2D cards and the 3D board pieces. Cars face right. */
const INK='#0a0b1f';
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SHAPES=[ // o outline, g glass, w wheel centers
 {o:[[16,94],[24,70],[92,56],[134,30],[196,31],[238,58],[282,76],[292,94]],g:[[112,55],[141,37],[188,38],[214,56]]},
 {o:[[14,95],[14,62],[60,54],[100,52],[126,28],[188,28],[214,53],[276,60],[290,78],[290,95]],g:[[116,52],[134,35],[182,35],[200,52]]},
 {o:[[16,92],[24,66],[92,52],[128,30],[170,24],[210,40],[222,60],[286,80],[292,94]],g:[[116,50],[138,36],[170,32],[200,44],[206,56]]},
 {o:[[14,92],[18,40],[42,38],[54,70],[116,66],[138,40],[178,40],[200,68],[290,86],[292,95]],g:[[134,63],[148,47],[174,47],[186,63]]},
 {o:[[14,90],[14,50],[70,46],[88,20],[162,20],[194,47],[272,50],[290,70],[290,92]],g:[[86,45],[99,27],[156,27],[176,45]]},
 {o:[[8,84],[44,62],[108,54],[128,30],[170,22],[212,34],[230,56],[272,68],[294,86],[240,97],[60,97]],g:[[122,53],[138,36],[170,30],[202,40],[212,55]]},
 {o:[[10,92],[16,64],[70,54],[106,28],[168,26],[206,52],[284,63],[297,79],[294,94]],g:[[90,53],[114,34],[164,33],[190,53]]},
 {o:[[2,46],[38,58],[88,52],[130,24],[188,28],[224,56],[262,57],[299,83],[290,95],[14,95],[24,74]],g:[[108,52],[136,32],[182,34],[206,55]]},
 {o:[[8,90],[28,60],[102,50],[150,26],[208,42],[242,62],[299,87],[290,96]],g:[[122,50],[152,34],[198,45],[216,58]]},
 {o:[[12,90],[14,64],[36,44],[84,34],[120,20],[178,20],[216,40],[264,54],[291,74],[293,94]],g:[[100,42],[126,27],[172,27],[200,45]]},
 {o:[[12,92],[9,32],[24,22],[150,20],[196,50],[272,60],[293,78],[293,94]],g:[[112,48],[112,29],[146,29],[176,50]]}];
const poly=p=>'M'+p.map(q=>q.join(' ')).join('L')+'z';
let cid=0;
/* c is [catalog number, engine, tires, jets]. o.fire lights the exhaust, o.still hides it */
function carArt(c,o={}){const[,ty,,,,b,m,a]=CARS[c[0]],S=SHAPES[b],own=c[0]<10,T=own?(c[0]===3?'#ffd45e':a):TYPES[ty].c,pn=own?PANEL[c[0]]:0,id='k'+ ++cid,[e,t,j]=[c[1],c[2],c[3]],L=mk(c),big=b===4,wr=big?30:25,wy=big?104:100,P=['#b98a5a','#dfe6f5','#ffd21f'],back=S.o[1][1];
 const wheel=x=>`<g transform="translate(${x} ${wy})"><circle r="${wr+4}" fill="${INK}"/><circle r="${wr-3}" fill="${t?P[t-1]:'#5a6296'}"/><circle r="${wr-9}" fill="${INK}"/><circle r="${wr-10}" fill="none" stroke="${T}" stroke-width="5"/><g class="spin"><path d="M${-wr+10} 0a${wr-10} ${wr-10} 0 0 1 ${wr-10} ${-wr+10}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g></g>`;
 const wing=L>1||j?`<path d="M22 ${back-4}L14 ${back-24-L*4}H${54+L*4}L46 ${back+2}z" fill="${a}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`:'';
 const jets=j?range(j).map(i=>`<path d="M${48-i*3} ${back-2-i*12}h-34l-8 5 8 6h34z" fill="${P[j-1]}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`).join(''):'';
 const fl=(x,y,s)=>`<g class="fire"><path d="M${x} ${y-7*s}L${x-42*s} ${y}L${x} ${y+7*s}z" fill="${T}"/><path d="M${x} ${y-4*s}L${x-22*s} ${y}L${x} ${y+4*s}z" fill="#fff"/></g>`;
 return`<svg viewBox="-46 -4 352 142" class="car" aria-hidden="true"><defs><clipPath id="${id}"><path d="${poly(S.o)}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8fbff"/><stop offset=".4" stop-color="#4ad6ff"/><stop offset="1" stop-color="#173a7a"/></linearGradient></defs>
 <ellipse cx="152" cy="129" rx="150" ry="9" fill="${T}" opacity=".3"/><path d="M96 101H208l-14 9H110z" fill="${T}"/>${o.still?'':fl(16,86,o.fire?2:.8+e*.3)}${wing}${jets}
 <path d="${poly(S.o)}" fill="${m}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><g clip-path="url(#${id})">${own?`<path d="M0 0H52L86 62 74 110H0zM224 0l26 62-14 48h70V0z" fill="${pn}"/><path d="M52 0L86 62 74 110M224 0l26 62-14 48" fill="none" stroke="${a}" stroke-width="5"/><path d="M98 110l10-42h84l10 42" fill="none" stroke="${INK}" stroke-width="3" opacity=".5"/>`:''}<path d="M0 78H300v30H0z" fill="${INK}" opacity=".42"/><path d="M0 ${78}Q150 ${60} 300 84v8Q150 70 0 88z" fill="${a}"/>${L>1?`<path d="M60 100L110 40h20L84 100zM100 100L150 40h10l-44 60z" fill="${a}" opacity=".9"/>`:''}${L>2?`<path d="M210 100l24-60h18l-24 60z" fill="#fff" opacity=".85"/>`:''}<path d="M10 ${back+4}L130 30H200" fill="none" stroke="#fff" stroke-width="5" opacity=".55"/></g>
 ${own?`<circle cx="152" cy="77" r="19" fill="#fff" stroke="${INK}" stroke-width="4"/><text x="152" y="86" text-anchor="middle" font-family="Oxanium" font-weight="800" font-size="25" fill="${INK}">${DRIVERS[c[0]].num}</text>`:''}<path d="${poly(S.g)}" fill="url(#${id}g)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${S.g[1][0]+10} ${S.g[1][1]+4}l-12 14h14l10-14z" fill="#fff" opacity=".7"/>
 ${e?`<path d="M216 ${b===4?46:55}l8-${8+e*5}h26l10 ${12+e*4}z" fill="${P[e-1]}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${230} ${b===4?44:52}v-${4+e*4}M240 ${b===4?44:52}v-${4+e*4}" stroke="${INK}" stroke-width="4"/>`:''}
 <path d="M274 78l16 5v7l-18-3z" fill="#fff" stroke="${INK}" stroke-width="3"/>${wheel(72)}${wheel(232)}</svg>`}
const typeTag=i=>`<span class="ty" style="--t:${TYPES[i].c}">${TYPES[i].n}</span>`;
/* a collectible card: art, type and three stats */
function carCard(c,o={}){const d=CARS[c[0]],L=mk(c);return`<div class="cc ${o.on?'on':''} t${d[8]}" style="--t:${TYPES[d[1]].c}"><div class="ch"><b>${d[0]}${L>1?' MK'+L:''}</b>${typeTag(d[1])}</div><div class="ca">${carArt(c,{still:1})}</div><div class="cs">${range(3).map(i=>`<div class="${o.leg&&o.leg.includes(i)?'hot':''}"><span>${STATS[i]}</span><i><u style="width:${Math.min(100,stat(c,i)*8.4)}%"></u></i><b>${stat(c,i)}</b></div>`).join('')}</div>${o.foot?`<div class="cf">${o.foot}</div>`:''}</div>`}
