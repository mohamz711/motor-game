/* Original synth score for MO//TOR. Every note is made by the browser: each tune is rendered once into a loop, then played,
   so the music never stutters while a race is running. */
const Music=(()=>{
const hz=m=>440*2**((m-69)/12);
const CH={Dm:[38,[50,57,62,64,69]],Bb:[34,[53,58,62,65,69]],Gm:[31,[55,58,62,65,70]],As:[33,[52,57,62,64,69]],A:[33,[52,57,61,64,69]],F:[29,[53,57,60,65,67]],C:[36,[52,55,60,64,67]]};
const T={
 title:{bpm:92,prog:['Dm','Dm','Bb','Bb','Gm','Gm','As','A','Dm','Dm','F','F','Bb','Gm','As','A'],pat:[0,2,1,4,0,3,1,2,0,4,1,3,2,1,4,3],cut:[620,3600],drums:'heart',bass:'pulse',pad:.05,
  lead:[[8,0,3,69],[8,3,1,72],[9,0,4,74],[10,0,3,72],[10,3,1,69],[11,0,4,67],[12,0,2,65],[12,2,2,69],[13,0,4,70],[14,0,3,69],[14,3,1,67],[15,0,4,64]]},
 drive:{bpm:92,prog:['Dm','Dm','Gm','Gm','Bb','Bb','C','As'],pat:[0,-1,2,-1,1,-1,4,2,0,-1,3,-1,1,2,-1,3],cut:[600,1900],drums:'soft',bass:'pulse',pad:.045,lead:[]},
 race:{bpm:126,prog:['Dm','Dm','Bb','C','Dm','Dm','Gm','A'],pat:[4,1,3,0,2,4,1,3,0,2,4,1,3,2,0,1],cut:[900,4200],drums:'full',bass:'run',pad:.035,lead:[[4,0,1.5,74],[4,1.5,1.5,77],[4,3,1,76],[5,0,4,74],[6,0,1.5,70],[6,1.5,1.5,74],[6,3,1,77],[7,0,2,76],[7,2,2,73]]},
 gp:{bpm:138,up:2,prog:['Dm','Bb','Gm','A','Dm','F','Bb','A'],pat:[0,4,2,3,1,4,2,0,3,1,4,2,3,0,1,4],cut:[1100,5200],drums:'full',bass:'run',pad:.04,lead:[[0,0,3,74],[0,3,1,76],[1,0,4,77],[2,0,3,79],[2,3,1,77],[3,0,4,76],[4,0,3,81],[4,3,1,79],[5,0,4,77],[6,0,2,77],[6,2,2,74],[7,0,4,73]]}};
async function make(k){const t=T[k],beat=60/t.bpm,bar=beat*4,len=bar*t.prog.length,tail=3,sr=44100,N=Math.round(len*sr),X=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,N+tail*sr,sr),up=t.up||0;
 const out=X.createGain();out.connect(X.destination);
 /* a big dark hall, and an echo on the dotted eighth */
 const ir=X.createBuffer(2,sr*2.4,sr);for(const c of[0,1]){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){l+=((Math.random()*2-1)-l)*.35;d[i]=l*(1-i/d.length)**3}}
 const hall=X.createConvolver();hall.buffer=ir;const hg=X.createGain();hg.gain.value=.55;hall.connect(hg).connect(out);
 const ec=X.createGain(),dl=X.createDelay(2),fb=X.createGain(),ef=X.createBiquadFilter();dl.delayTime.value=beat*.75;fb.gain.value=.38;ef.type='lowpass';ef.frequency.value=2200;ec.connect(dl);dl.connect(ef);ef.connect(fb).connect(dl);ef.connect(out);ef.connect(hall);
 const env=(g,n,a,d,v,s=.0001)=>{g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+a);g.gain.exponentialRampToValueAtTime(s,n+a+d)};
 const saw=(m,n,d,det,type='sawtooth')=>{const o=X.createOscillator();o.type=type;o.frequency.value=hz(m+up);o.detune.value=det;o.start(n);o.stop(n+d);return o};
 const nb=X.createBuffer(1,sr,sr),nd=nb.getChannelData(0);for(let i=0;i<sr;i++)nd[i]=Math.random()*2-1;
 const noise=(n,d,type,f,v,wet)=>{const s=X.createBufferSource(),q=X.createBiquadFilter(),g=X.createGain();s.buffer=nb;q.type=type;q.frequency.value=f;env(g,n,.001,d,v);s.connect(q).connect(g).connect(out);if(wet)g.connect(hall);s.start(n,Math.random()*.4);s.stop(n+d+.05)};
 const kick=(n,v)=>{const o=X.createOscillator(),g=X.createGain();o.frequency.setValueAtTime(130,n);o.frequency.exponentialRampToValueAtTime(42,n+.11);env(g,n,.002,.32,v);o.connect(g).connect(out);o.start(n);o.stop(n+.4)};
 /* the arpeggio and bass share slowly opening filters: that is the analog movement */
 const af=X.createBiquadFilter();af.type='lowpass';af.Q.value=7;const ag=X.createGain();af.connect(ag).connect(out);ag.connect(ec);const eg=ec;eg.gain.value=.4;const bf=X.createBiquadFilter();bf.type='lowpass';bf.Q.value=4;bf.connect(out);
 for(let i=0;i<=32;i++){const u=.5-.5*Math.cos(i/32*Math.PI*2*(len>30?2:1)),f=t.cut[0]*(t.cut[1]/t.cut[0])**u,n=i/32*len;i?af.frequency.linearRampToValueAtTime(f,n):af.frequency.setValueAtTime(f,0);i?bf.frequency.linearRampToValueAtTime(260+f*.2,n):bf.frequency.setValueAtTime(260+f*.2,0)}
 t.prog.forEach((c,b)=>{const[root,ch]=CH[c],n0=b*bar,s=beat/4;
  t.pat.forEach((p,i)=>{if(p<0)return;const n=n0+i*s,g=X.createGain(),pn=X.createStereoPanner();pn.pan.value=i%2?.35:-.35;env(g,n,.004,s*1.5,i%4?.17:.23);for(const d of[-7,7])saw(ch[p],n,s*1.7,d).connect(g);g.connect(pn).connect(af)});
  for(let i=0;i<(t.bass==='run'?16:8);i++){const st=t.bass==='run'?s:s*2,n=n0+i*st;if(t.bass==='run'&&i%4===0)continue;const g=X.createGain(),m=root+(t.bass==='run'&&i%4===3?12:0);env(g,n,.006,st*.95,t.bass==='run'?.19:i%4?.15:.2);saw(m,n,st*1.1,-6).connect(g);saw(m,n,st*1.1,6).connect(g);saw(m,n,st*1.1,0,'square').connect(g);g.connect(bf)}
  const pf=X.createBiquadFilter(),pg=X.createGain();pf.type='lowpass';pf.frequency.value=900;pg.gain.setValueAtTime(.0001,n0);pg.gain.linearRampToValueAtTime(t.pad,n0+bar*.35);pg.gain.setValueAtTime(t.pad,n0+bar*.85);pg.gain.linearRampToValueAtTime(.0001,n0+bar*1.12);for(const m of ch.slice(0,4))for(const d of[-11,9])saw(m,n0,bar*1.13,d).connect(pf);pf.connect(pg);pg.connect(out);pg.connect(hall);
  if(t.drums==='heart'){kick(n0,.55);kick(n0+beat*.5,.36);if(b%4===3)noise(n0+beat*3,.5,'bandpass',900,.09,1)}
  if(t.drums==='soft'){kick(n0,.42);kick(n0+beat*2.5,.3);noise(n0+beat,.16,'bandpass',1500,.08,1);noise(n0+beat*3,.16,'bandpass',1500,.08,1)}
  if(t.drums==='full'){for(let i=0;i<4;i++){kick(n0+i*beat,.62);noise(n0+(i+.5)*beat,.06,'highpass',8000,.11);noise(n0+(i+.25)*beat,.03,'highpass',9000,.05);noise(n0+(i+.75)*beat,.03,'highpass',9000,.05)}for(const q of[1,3]){noise(n0+q*beat,.2,'bandpass',1700,.42,1);noise(n0+q*beat,.09,'highpass',3000,.12)}if(b%4===3)[3.25,3.5,3.75].forEach((q,i)=>noise(n0+q*beat,.12,'bandpass',1300-i*250,.3,1))}});
 for(const[b,q,l,m]of t.lead){const n=b*bar+q*beat,d=l*beat,g=X.createGain(),f=X.createBiquadFilter();f.type='lowpass';f.frequency.value=2400;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(.12,n+.05);g.gain.setValueAtTime(.105,n+d*.75);g.gain.linearRampToValueAtTime(.0001,n+d);for(const x of[-9,8]){const o=saw(m,n,d,x),v=X.createOscillator(),vg=X.createGain();v.frequency.value=5.2;vg.gain.setValueAtTime(0,n);vg.gain.linearRampToValueAtTime(9,n+Math.min(d,.8));v.connect(vg).connect(o.detune);v.start(n);v.stop(n+d);o.connect(f)}f.connect(g);g.connect(out);g.connect(hall);g.connect(ec)}
 const r=await X.startRendering(),B=X.createBuffer(2,N,sr);let pk=0;
 /* fold the ringing tail back onto the start, so the loop has no seam */
 for(const c of[0,1]){const a=r.getChannelData(c),z=B.getChannelData(c);z.set(a.subarray(0,N));for(let i=N;i<a.length;i++)z[i-N]+=a[i];for(let i=0;i<N;i++){z[i]=Math.tanh(z[i]*1.15);pk=Math.max(pk,Math.abs(z[i]))}}
 for(const c of[0,1]){const z=B.getChannelData(c);for(let i=0;i<N;i++)z[i]*=.85/pk}return B}
const got={},LV={title:.42,drive:.24,race:.36,gp:.38};let want=null,cur=null,node=null,gain=null,quiet=false,x=null;
const load=k=>got[k]??=make(k).catch(e=>{console.warn('music',e);return null});
async function go(){if(!x||x.state==='closed')return;const k=want;if(k===cur)return;if(!k){fade();cur=null;return}const b=await load(k);if(want!==k||cur===k||!b)return;fade();cur=k;node=x.createBufferSource();node.buffer=b;node.loop=true;gain=x.createGain();gain.gain.setValueAtTime(.0001,x.currentTime);gain.gain.linearRampToValueAtTime(vol(),x.currentTime+(k==='race'||k==='gp'?.25:1.2));node.connect(gain).connect(x.destination);node.start();if(k==='drive'){load('race').then(()=>load('gp'))}}
const vol=()=>LV[cur]*(quiet?.3:1);
function fade(){if(!node)return;const n=node,g=gain,t=x.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(.0001,t+.7);n.stop(t+.75);node=gain=null}
return{make,T,set(k){if(k===want)return;want=k;if(k)load(k);go()},on(ctx){x=ctx;go()},hush(q){if(q===quiet)return;quiet=q;if(gain){const t=x.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);gain.gain.linearRampToValueAtTime(vol(),t+.4)}},get cur(){return cur}}})();
