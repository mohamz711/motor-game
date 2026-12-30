// MO//TOR game server. Needs only Node.js: "node server.js".
// At home, phones on the same wifi scan the code on the TV. On a web host, phones can join from anywhere.
// Nothing is stored: each game lives in the host's browser, and messages only reach screens in the same game.
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const PORT=+process.env.PORT||4085,ROOT=__dirname,OK=new Set(['.html','.js','.css']);
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const ips=Object.values(os.networkInterfaces()).flat().filter(i=>i&&i.family==='IPv4'&&!i.internal).map(i=>i.address);
const lan=ips.find(a=>a.startsWith('192.168.'))||ips.find(a=>a.startsWith('10.'))||ips[0]||'localhost';
const peers=new Map();
const tell=g=>{if(!g)return;const room=[...peers.values()].filter(p=>p.g===g),m='data: '+JSON.stringify(room.map(p=>({p:p.p,at:p.at})))+'\n\n';for(const p of room)p.res?.write(m)};
/* live race positions: small, frequent, and sent out in one batch per game */
const hot=new Map();
const flash=g=>{const m='event: r\ndata: ['+[...(hot.get(g)||new Map()).values()].join(',')+']\n\n';hot.delete(g);for(const p of peers.values())if(p.g===g)p.res?.write(m)};
const okR=r=>Array.isArray(r)&&r.length<=10&&r.every(a=>Array.isArray(a)&&a.length===7&&a.every(Number.isFinite));
setInterval(()=>{for(const p of peers.values())p.res?.write(': still here\n\n')},20000);
http.createServer((q,s)=>{
  const u=new URL(q.url,'http://x');
  if(u.pathname==='/live'&&q.method==='GET'){
    const id=u.searchParams.get('id')||'';if(!id||(peers.size>2000&&!peers.has(id))){s.writeHead(429);return s.end()}
    s.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store','X-Accel-Buffering':'no'});s.write(': hi\n\n');
    const me=peers.get(id)||{};me.res=s;me.at=Date.now();peers.set(id,me);tell(me.g);
    q.on('close',()=>{if(me.res===s){me.res=null;setTimeout(()=>{if(!me.res){peers.delete(id);tell(me.g)}},4000)}});return}
  if(u.pathname==='/live'&&q.method==='POST'){
    let b='';q.on('data',d=>{b+=d;if(b.length>2e4)q.destroy()});
    q.on('end',()=>{try{const{id,p,r}=JSON.parse(b),me=peers.get(id);if(me?.g&&okR(r)&&r.length){if(!hot.has(me.g)){hot.set(me.g,new Map());setTimeout(flash,90,me.g)}hot.get(me.g).set(id,JSON.stringify(r).slice(1,-1))}if(me&&p&&typeof p==='object'){const n=JSON.stringify(p);if(n!==me.n){const old=me.g;me.n=n;me.p=p;me.g=/^[B-Z]{5}$/.test(p.g)?p.g:'';me.at=Date.now();if(old!==me.g)tell(old);tell(me.g)}}s.writeHead(204)}catch{s.writeHead(400)}s.end()});return}
  let f=path.normalize(path.join(ROOT,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname)));
  const ext=path.extname(f);if(!f.startsWith(ROOT+path.sep)||!OK.has(ext)||!fs.existsSync(f)){s.writeHead(404);return s.end('Not found')}
  let b=fs.readFileSync(f);const host=/^[\w.-]+(:\d+)?$/.test(q.headers.host||'')?q.headers.host:'localhost',home=/^(localhost|127\.)/.test(host),secure=(q.headers['x-forwarded-proto']||'').startsWith('https');
  const url=home?`http://${lan}:${PORT}/`:`http${secure?'s':''}://${host}/`;if(ext==='.html')b=b.toString().replace('<head>',`<head><script>window.PARTY="${url}"</script>`);
  s.writeHead(200,{'Content-Type':T[ext],'Cache-Control':'no-cache'});s.end(b);
}).listen(PORT,()=>console.log(`\n  MO//TOR is running.\n\n  On the TV computer, open:  http://localhost:${PORT}\n  Phones on the same wifi:   http://${lan}:${PORT}\n\n  Press Ctrl+C to stop.\n`));
