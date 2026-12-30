/* MO//TOR: every driver, car, garage, news flash and track. Add to any list to grow the game. */
const TYPES=[{n:'Plasma',c:'#ff4a3d',beats:1,why:'Plasma melts Cryo'},{n:'Cryo',c:'#3fd6ff',beats:2,why:'Cryo freezes Volt'},{n:'Volt',c:'#ffe12b',beats:0,why:'Volt zaps Plasma'}];
const STATS=['Speed','Grip','Jump'],PARTS=['Engine','Tires','Jets'],LEGS=['Sprint','Curves','Mega jump'],PLV=['None','Bronze','Silver','Gold'];
const DRIVERS=[
 {n:'Raven Cipher',job:'night racer',m:'#1f5fe0',a:'#25c4f5',num:9,bio:'Wins races with the headlights off.'},
 {n:'Iron Vesper',job:'old-school legend',m:'#c2202f',a:'#8c97b5',num:88,bio:'Forty years on the track. Still brakes for nobody.'},
 {n:'Nyx Solder',job:'genius mechanic',m:'#7a35d6',a:'#ec2f9e',num:42,bio:'Built her first engine out of a toaster.'},
 {n:'Sable Vantage',job:'team owner',m:'#d9a02e',a:'#f3e6c4',num:1,bio:'Owns the team, the track and the parking lot.'},
 {n:'Dex Nomad',job:'delivery ace',m:'#1497ad',a:'#d0743c',num:27,bio:'Your package arrives before you order it.'},
 {n:'Echo Nine',job:'drone spotter',m:'#f0631e',a:'#57c4e6',num:19,bio:'Her drone Kevin calls every corner.'},
 {n:'Jax Static',job:'showboat',m:'#f0286f',a:'#39406b',num:66,bio:'Broadcasts live while racing. Never uses mirrors.'},
 {n:'Zero Glitch',job:'cyber racer',m:'#8fdc1c',a:'#2c3a30',num:0,bio:'Practised on a simulator for nine thousand hours.'},
 {n:'Ruby Suture',job:'rescue driver',m:'#eef3fa',a:'#6fa3c7',num:5,bio:'Used to drive an ambulance. It was very fast.'},
 {n:'Tank Mercer',job:'demolition champ',m:'#fbc012',a:'#e8721a',num:77,bio:'If he cannot go around it, he goes through it.'}
];
/* name, type, speed, grip, jump, body shape, color, trim, tier (0 starter, 1 street, 2 pro, 3 legend) */
const CARS=[
 ['Night Raven',2,2,2,2,0,'#1f5fe0','#25c4f5',0],['Old Thunder',0,2,2,2,1,'#c2202f','#ff5a4a',0],['Patchwork',2,2,2,2,3,'#6a2fc0','#ff8ad0',0],['Gold Standard',1,2,2,2,6,'#d9a02e','#1c2236',0],['Rush Order',0,2,2,2,10,'#1497ad','#d0743c',0],
 ['Kevin Two',1,2,2,2,5,'#f0631e','#57c4e6',0],['Pink Noise',2,2,2,2,7,'#f0286f','#ff8df0',0],['Lag Spike',1,2,2,2,8,'#8fdc1c','#eaff9a',0],['First Response',0,2,2,2,9,'#eef3fa','#e8402f',0],['Brick House',2,2,2,2,4,'#fbc012','#3f8fd0',0],
 ['Hot Sauce',0,4,2,2,1,'#ff4a3d','#ffd21f',1],['Ember Fox',0,2,4,2,0,'#ff8a3d','#3a1030',1],['Lava Hopper',0,2,2,4,4,'#c81e4a','#ffb03a',1],
 ['Snow Cone',1,4,2,2,2,'#9ae9ff','#ff5fa8',1],['Ice Skater',1,2,4,2,3,'#4fc3ff','#ffffff',1],['Yeti Yard',1,2,2,4,4,'#e8f6ff','#2f8bff',1],
 ['Static Shock',2,4,2,2,3,'#ffe12b','#22124f',1],['Zip Tie',2,2,4,2,1,'#a4f02b','#7b3dff',1],['Pogo Volt',2,2,2,4,5,'#ffd21f','#ff2f9e',1],
 ['Dragon Drift',0,3,5,3,0,'#ff2a2a','#ffd21f',2],['Meteor Mash',0,3,3,5,5,'#ff6a1a','#4a1030',2],['Blizzard GT',1,5,3,3,1,'#2fc0ff','#0d2a6b',2],
 ['Glacier Ghost',1,3,5,3,2,'#d9fbff','#19b5c9',2],['Thunder Llama',2,3,3,5,4,'#fff04a','#8b3dff',2],['Neon Cobra',2,5,3,3,0,'#c6ff2b','#101a2a',2],
 ['Phoenix Zero',0,6,4,4,5,'#ff3d1f','#ffe45c',3],['Absolute Zero',1,4,6,4,2,'#7ff0ff','#6a3dff',3],['Storm Emperor',2,4,4,6,3,'#ffe600','#ff2a6d',3]
];
/* second panel color for each driver's own car, taken from their race suit */
const PANEL=['#4b4c55','#2f3850','#ec2f9e','#f3e6c4','#14283c','#22262e','#161b2e','#1d2328','#6fa3c7','#e8721a'];
const TIER=['Starter','Street','Pro','Legend'],PRICE=[100,200,400,700];
/* tile kinds, in the order you drive over them */
const TRACK=['start','garage','news','garage','race','dealer','police','garage','jail','garage','race','nitro','dealer','garage','wild','garage','scrap','police','garage','news','wild','garage','dealer','race','police','garage','wild','tunnel','garage','race','dealer','news'];
const GAR_AT=TRACK.map((t,i)=>t==='garage'?i:-1).filter(i=>i>=0);
const TI={start:{n:'Payday',x:'Collect 200',c:'#7be32b'},garage:{n:'Garage',x:'buy it, or buy car parts',c:'#dfe6ff'},news:{n:'News flash',x:'anything can happen',c:'#8b9bff'},race:{n:'Race track',x:'race a rival for cash or cars',c:'#ff2a6d'},dealer:{n:'Car dealer',x:'buy or sell a car',c:'#00e5ff'},police:{n:'Police',x:'busted! Go to jail',c:'#3a6bff'},jail:{n:'Jail',x:'just visiting',c:'#9aa3c7'},nitro:{n:'Nitro station',x:'free nitro',c:'#ff7a1a'},wild:{n:'Wild car',x:'beat it and keep it',c:'#f7f01a'},scrap:{n:'Scrapyard',x:'free part upgrade',c:'#c98a4b'},tunnel:{n:'Turbo tunnel',x:'drive to any space',c:'#b06bff'}};
const GNAMES=['Rusty Bolt','Neon Wrench','Midnight Motors','Gearhead Alley','Chrome Corner','The Pit Boss','Sparkplug Sam','Turbo Town','Oil Slick','Hyper Shop','Lug Nut Larry','Clutch City','Zoom Room','Burnout Bay','Torque Time','Gasket Grove','Piston Palace','Nitro Nest','Axle Island','Dyno Den'];
/* text, effect, amount */
const NEWS=[
 ['Your victory dance goes viral.','cash',100],['A speed camera catches you doing 900 in a 200 zone.','cash',-60],['A sponsor puts a giant sticker on your helmet.','cash',150],['A robot pigeon hits your windshield.','cash',-50],['Your car wins a beauty contest. The judge was also a car.','cash',120],['You drop your phone in the engine.','cash',-40],
 ['Fan day! Every rival pays 25 for your autograph.','each',25],['You lose a dance-off and buy everyone milkshakes. Pay each rival 20.','each',-20],
 ['A crate of nitro falls off a truck. Finders keepers.','nitro',2],['A police drone spots your illegal rocket horn.','jail',0],['You park on a police hover-bike. Whoops.','jail',0],['You help an officer fix a flat tire. She owes you one.','card',0],
 ['Your best car gets a mystery upgrade.','part',0],['City tax. Pay 30 for every garage you own.','tax',30],['Garage of the week! Collect 50 for every garage you own.','tax',-50],['Free nitro day for everybody.','allnitro',1],['Secret text: head to the next race track.','torace',0]
];
/* the city the season takes place in */
const WORLDS=[
 {n:'Blackmoon Arcology',d:'a sealed city tower on the dark side of the Moon, where it is always night and the shops never close',arr:'The shuttle drops through a crack in the crust. Ten thousand neon signs flicker on across the craters.',sky:['#04030f','#1d0f5c','#b3127a'],sun:'#fff1b8',far:'#2c1a78',near:'#0d0830',floor:'#ff2a6d',body:'earth',line:'domes'},
 {n:'The Chrome Halo',d:'a luxury hotel floating above the smog of Neo Miami, held up by eight enormous turbines and good luck',arr:'The glass elevator climbs out of the smog and keeps going. At the top, a doorman made of light takes your coat.',sky:['#07041a','#5a0f7a','#ff3d6e'],sun:'#ffe45c',far:'#5b1670',near:'#160933',floor:'#00e5ff',body:'sun',line:'towers'},
 {n:'Deepgrid Nine',d:'an undersea server city, where the ocean keeps the machines cool and the secrets cold',arr:'The hatch closes with a hiss and the sea turns from blue to black. Jellyfish the size of buses light the way down.',sky:['#01040f','#052a66','#049fb8'],sun:'#b8fff4',far:'#0a4a96',near:'#031236',floor:'#ff7a1a',body:'jelly',line:'coral'},
 {n:'Saturn Circuit',d:'an outlaw hover-race arena, bolted to a stolen space station in the rings of Saturn',arr:'The station spins up and the track starts to glow. Saturn rolls past the window right on the beat.',sky:['#05021a','#2a0f6b','#a81f8a'],sun:'#ffcf6b',far:'#351a85',near:'#0e0630',floor:'#f7f01a',body:'saturn',line:'station'},
 {n:'Dreamforge Studios',d:'a sim-movie factory on an asteroid, where the actors are holograms and the explosions are real',arr:'A blast door the size of a building swings open to let your ship in. Somewhere a director shouts for more smoke, and gets it.',sky:['#0c0318','#7a1048','#ff5a2a'],sun:'#fff0c2',far:'#5e1246',near:'#1a0726',floor:'#00e5ff',body:'moon2',line:'studio'},
 {n:'The Midnight Maglev',d:'an armored bullet train that circles the megacity all night and never stops',arr:'The train is moving before you sit down. Outside, whole districts smear into ribbons of light.',sky:['#030212','#2c1a8a','#e0278a'],sun:'#ffe9f5',far:'#3f1f94',near:'#0f0a38',floor:'#ff2a6d',body:'sun',line:'rail'},
 {n:'Magma District',d:'a black-market resort carved into the side of a live volcano',arr:'An armored cable car carries you over the lava. Steam curls up in perfect pink rings.',sky:['#100414','#8a1230','#ff7a1a'],sun:'#fff3b0',far:'#5c1236',near:'#1c0618',floor:'#f7f01a',body:'volcano',line:'peaks'},
 {n:'Ghostcode Island',d:'an abandoned theme park run by a rogue AI with a strange sense of humor',arr:'The ferry docks beside a roller coaster that is also the bridge. A cheerful voice welcomes you by the wrong name.',sky:['#020a1c','#0a4d7a','#12d6a5'],sun:'#eafff6',far:'#0f5a86',near:'#062036',floor:'#ff2a6d',body:'coaster',line:'park'}
];
