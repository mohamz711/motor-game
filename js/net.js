/* Links screens together. Every device shares one small object; the host reads everyone's and publishes the game. */
const Net={kind:'none',cb:null,peers:[],mine:{},
 async open(){if(this._o)return this._o;return this._o=(async()=>{
  if(window.PARTY){this.kind='party';this.id=Math.random().toString(36).slice(2,12);
   const go=()=>{const es=new EventSource('/live?id='+this.id);es.onmessage=e=>{this.peers=JSON.parse(e.data);this.cb?.(this.peers)};es.addEventListener('r',e=>this.live?.(JSON.parse(e.data)));es.onopen=()=>this.push()};go();
   setInterval(()=>this.push(),8000);return this.kind}
  if(!window.claude?.use)return this.kind;
  const ask=claude.use('room').catch(()=>null),r=await Promise.race([ask,new Promise(s=>setTimeout(()=>s(null),12000))]);
  if(!r){ask.then(l=>{if(l&&!this.room){this.link(l);render()}});return this.kind}
  return this.link(r)})()},
 link(r){this.room=r;this.kind='room';
  const gone=()=>{this.kind='none';this.cb?.([]);render()};
  r.onPeers(c=>{this.peers=c.peers.filter(p=>p.kind==='viewer').map(p=>({p:p.presence,at:p.updatedAt}));for(const{p}of this.peers)if(Array.isArray(p?.r))this.live?.(p.r);this.cb?.(this.peers)},gone);
  if(Object.keys(this.mine).length)r.presence(this.mine).catch(()=>{});
  return this.kind},
 /* race positions skip the queue: only the newest one matters */
 race(r){if(this.kind==='party'){if(this.rb)return;this.rb=1;fetch('/live',{method:'POST',body:JSON.stringify({id:this.id,r})}).catch(()=>{}).then(()=>{this.rb=0})}
  else if(this.kind==='room'&&Date.now()-(this.rt||0)>450){this.rt=Date.now();this.mine.r=r;this.push()}},
 set(o){for(const k in this.mine)if(!(k in o))o[k]=null;this.mine=o;this.push()},
 push(){if(this.kind==='party'){if(this.busy)return this.again=1;this.busy=1;fetch('/live',{method:'POST',body:JSON.stringify({id:this.id,p:this.mine})}).catch(()=>{}).then(()=>{this.busy=0;if(this.again){this.again=0;this.push()}})}
  else if(this.kind==='room')this.room.presence(JSON.parse(JSON.stringify(this.mine))).catch(e=>console.warn(e.code||e))}};
