// ===== Spiel: Steuerung, Menü, Ranked, Kosmetik, Ton =====
{
const $=s=>document.querySelector(s),ls={get(){try{return JSON.parse(localStorage.getItem('netzkante')||'{}')}catch{return{}}},set(v){try{localStorage.setItem('netzkante',JSON.stringify(v))}catch{}}};
const P=Object.assign({elo1:250,elo2:250,games1:0,games2:0,coins:0,own:['r_klassik','r_blau','b_weiss','b_orange','e_funken'],racket:'r_klassik',ball:'b_weiss',fx:'e_funken',tab:'t_map',net:'n_std',win:'w_regen',map:'halle',mode:'1',q:1,lvl:1,sets:3,help:1,speed:82,vol:70,hand:'r',seen:0,best:0},ls.get());
const altStand=P.R&&P.v!=3;if(!(P.v>=2)){P.v=2;P.speed=82;P.help=1;P.seen=0;P.mode=P.mode[0]}for(const k of['t_map','n_std','w_regen','t_blau','t_gruen','n_weiss'])if(!P.own.includes(k))P.own.push(k);
P.R??={1:{mmr:P.elo1,n:0,w:0,streak:0,peak:0,log:[]},2:{mmr:P.elo2,n:0,w:0,streak:0,peak:0,log:[]}};
// Ranggrenzen: Bronze bis Gold verteilen sich auf 0 bis BOTMAX (gegen Bots), ab Platin zählt nur noch online
const BOTMAX=1150,TH=[0,130,260,380,510,640,770,900,1020,...Array.from({length:12},(_,i)=>1150+i*50)],botLvl=m=>.03+.97*clamp(m/BOTMAX,0,1);
if(altStand){const f=m=>{if(m>=BOTMAX)return m;const x=Math.max(0,m-700)/50,i=Math.floor(x);return Math.round(TH[i]+(TH[i+1]-TH[i])*(x-i))};
  for(const q of[1,2]){const r=P.R[q];for(const l of r.log){const v=f(l.m-l.d);l.m=f(l.m);l.d=l.m-v}r.mmr=r.n?f(r.mmr):250;if(r.peak)r.peak=f(r.peak)}if(P.live)P.live.opp=f(P.live.opp)}
P.v=3;P.name||='Spieler '+(100+Math.floor(Math.random()*900));const zu=q=>P.R[q].mmr>=BOTMAX;
const save=()=>ls.set(P);if(!MAPS[P.map])P.map='halle';
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const LV=[['Einsteiger',0],['Hobby',290],['Verein',575],['Profi',860],['Weltklasse',1150]];
const NAMES=['Noppen-Nico','Rückhand-Rudi','Topsi','Schupf-Suse','Kantenkalle','Konter-Kim','Block-Bea','Flip-Finn','Netzroller','Schmetter-Mia','Spin-Doktor','Ballonabwehr'];
// Ränge: je 150 MMR, drei Divisionen zu 50
const PLACE=5,TI=[['Bronze','#eab083','#b06a38','#6e3d1c'],['Silber','#f4f7fa','#aab6c4','#66727f'],['Gold','#ffe28a','#e9ae2c','#94650e'],['Platin','#b9fff2','#45bfb0','#1b6e6a'],['Diamant','#cfe6ff','#5b9dff','#2450a8'],['Meister','#ffc1d3','#df3f74','#7d1740'],['Großmeister','#ffe0a8','#ff6a2b','#a51e1e']];
const rankOf=m=>{let j=TH.length-1;while(j&&m<TH[j])j--;const t=Math.floor(j/3),i=j%3,next=TH[j+1]??null;return{t,i,n:TI[t][0]+' '+['III','II','I'][i],p:next?clamp((m-TH[j])/(next-TH[j]),0,1):1,next}};
const peakTier=()=>Math.max(-1,...[1,2].map(q=>P.R[q].n>=PLACE?rankOf(P.R[q].peak).t:-1));
// Abzeichen: in Blender gerenderte Medaillen, je Rang eigene Form, je Stufe eigene Ziffer und Flügel. n = 1 (III) bis 3 (I)
function badge(t,n,s=96){const e=document.createElement('span'),i=new Image;e.className='bdg';i.src='./'+(t<0?'rang_ohne':'rang_'+t+'_'+(n||1))+'.webp';i.width=i.height=s;i.alt=t<0?'Noch ohne Rang':TI[t][0]+' '+['III','II','I'][(n||1)-1];e.append(i);return e}
const myBadge=(q,s)=>{const r=P.R[q],k=rankOf(r.mmr);return r.n<PLACE?badge(-1,0,s):badge(k.t,k.i+1,s)},rankName=q=>P.R[q].n<PLACE?'Platzierung '+P.R[q].n+'/'+PLACE:rankOf(P.R[q].mmr).n;

// ---- Kosmetik: verändert nur das Aussehen, nie die Physik ----
// Farben je Teil, dazu optional [Rauheit, Metall, Muster, Leuchten]
const RK={
 r_klassik:{n:'Klassik',c:0,s:'classic',rubF:'#b81420',rubB:'#0e0f11',hA:'#7a3b1e',hB:'#e6d3ae'},
 r_blau:{n:'Tiefblau',c:0,s:'classic',rubF:'#0f4fc0',rubB:'#0e0f11',hA:'#15233f',hB:'#d8dde6',edge:'#0f4fc0'},
 r_kirsche:{n:'Kirschholz',c:150,s:'classic',rubF:'#c2255c',rubB:'#0e0f11',wood:'#8c4a2f',hA:'#5a1f18',hB:'#a8573c'},
 r_hex:{n:'Sechseck',c:250,s:'hex',rubF:'#0d8f6f',rubB:'#0e0f11',hA:'#1c1e22',hB:'#0d8f6f',edge:'#0d8f6f'},
 r_brett:{n:'Kellerbrett',c:250,s:'round',rubF:'#c79f66',rubB:'#b98c52',sponge:'#8a6338',wood:'#c79f66',hA:'#a87440',hB:'#a87440',x:{rubF:[.95,0,23,0],rubB:[.95,0,23,0]}},
 r_karbon:{n:'Karbon',c:400,s:'classic',rubF:'#d81e2c',rubB:'#0e0f11',wood:'#22252b',edge:'#22252b',hA:'#2a2d34',hB:'#d81e2c',x:{wood:[.3,.5,22,0],hA:[.28,.4,22,0]}},
 r_eis:{n:'Gletscher',c:550,s:'hex',rubF:'#7fd6f0',rubB:'#123047',sponge:'#ffffff',wood:'#dff3fa',edge:'#ffffff',hA:'#bfe9f7',hB:'#ffffff',x:{hA:[.12,.1,0,0],wood:[.15,0,0,0]}},
 r_neon:{n:'Neonrand',c:700,s:'classic',rubF:'#17181d',rubB:'#17181d',sponge:'#ff5a1f',edge:'#ff5a1f',wood:'#1b1d22',hA:'#17181d',hB:'#ff5a1f',x:{edge:[.4,0,0,6],sponge:[.4,0,0,5],hB:[.4,0,0,4]}},
 r_gold:{n:'Goldjunge',c:1200,s:'round',rubF:'#7d0f1a',rubB:'#0e0f11',sponge:'#e8c25a',wood:'#e3b341',edge:'#e3b341',hA:'#e3b341',hB:'#f4dc92',x:{wood:[.22,1,0,0],edge:[.2,1,0,0],hA:[.24,1,0,0],hB:[.2,1,0,0]}}};
Object.assign(RK,{
 r_streif:{n:'Zebra',c:200,s:'classic',rubF:'#f2f2ee',rubB:'#0e0f11',p2:'#15161a',hA:'#15161a',hB:'#f2f2ee',x:{rubF:[.5,0,24,0]}},
 r_punkt:{n:'Punktlandung',c:200,s:'round',rubF:'#1c7f8c',rubB:'#0e0f11',p2:'#f6d55c',hA:'#f6d55c',hB:'#1c7f8c',edge:'#f6d55c',x:{rubF:[.5,0,31,0]}},
 r_camo:{n:'Tarnung',c:300,s:'classic',rubF:'#5d6b3a',rubB:'#2b2f22',p2:'#2b321c',hA:'#4a4a34',hB:'#8a8a5c',x:{rubF:[.6,0,28,0],rubB:[.6,0,28,0]}},
 r_welle:{n:'Brandung',c:350,s:'round',rubF:'#0b4f8a',rubB:'#0e0f11',p2:'#bfe9f5',wood:'#e9d6b0',hA:'#0b4f8a',hB:'#e9d6b0',x:{rubF:[.5,0,32,0]}},
 r_ziel:{n:'Volltreffer',c:400,s:'round',rubF:'#f3efe4',rubB:'#0e0f11',p2:'#c8232e',edge:'#c8232e',hA:'#c8232e',hB:'#f3efe4',x:{rubF:[.5,0,29,0]}},
 r_halb:{n:'Zwei Seelen',c:450,s:'hex',rubF:'#ff6a2b',rubB:'#0e0f11',p2:'#14b8d4',edge:'#15161a',hA:'#15161a',hB:'#ff6a2b',x:{rubF:[.45,0,30,0]}},
 r_pfanne:{n:'Spiegelei',c:500,s:'pan',rubF:'#1b1d21',rubB:'#24272c',p2:'#f6f3ea',edge:'#2b2e34',wood:'#2b2e34',sponge:'#1b1d21',hA:'#6a3f22',hB:'#8a5630',lens:'#c9ccd0',x:{rubF:[.35,.2,33,0],rubB:[.3,.7,0,0],edge:[.35,.8,0,0],wood:[.35,.8,0,0]}},
 r_wabe:{n:'Wabenbau',c:600,s:'hex',rubF:'#f0a91c',rubB:'#0e0f11',p2:'#5a3205',wood:'#5a3205',hA:'#5a3205',hB:'#f0a91c',x:{rubF:[.4,0,27,0],hB:[.3,.6,0,0]}},
 r_wolke:{n:'Wolke sieben',c:650,s:'cloud',rubF:'#f4f8fc',rubB:'#9cc6ea',p2:'#cfe4f7',sponge:'#ffffff',wood:'#ffffff',edge:'#ffffff',hA:'#6fb1e6',hB:'#f4f8fc',x:{rubF:[.7,0,28,.12]}},
 r_herz:{n:'Herzblut',c:700,s:'heart',rubF:'#d3123a',rubB:'#7a0a22',p2:'#ff8aa5',sponge:'#ffd0da',wood:'#ffd0da',edge:'#d3123a',hA:'#7a0a22',hB:'#ffd0da',x:{rubF:[.3,0,0,0]}},
 r_schild:{n:'Bollwerk',c:750,s:'shield',rubF:'#24427a',rubB:'#0e0f11',p2:'#e3b341',wood:'#b9c0c9',edge:'#e3b341',hA:'#3a2417',hB:'#e3b341',x:{rubF:[.45,0,30,0],wood:[.3,1,0,0],edge:[.25,1,0,0],hB:[.25,1,0,0]}},
 r_flamme:{n:'Lauffeuer',c:900,s:'classic',rubF:'#1a0d0a',rubB:'#1a0d0a',p2:'#ff6a12',sponge:'#ff8a2b',edge:'#2a0f08',hA:'#1a0d0a',hB:'#ff6a12',x:{rubF:[.5,0,25,1.1],rubB:[.5,0,25,1.1],sponge:[.4,0,0,3]}},
 r_galaxie:{n:'Sternenstaub',c:1100,s:'round',rubF:'#1a1140',rubB:'#0b1a3c',p2:'#c65bd8',wood:'#15132a',edge:'#7a5cff',hA:'#15132a',hB:'#7a5cff',x:{rubF:[.35,0,26,.8],rubB:[.35,0,26,.8],edge:[.3,0,0,2]}},
 r_stern:{n:'Fünfzack',c:1300,s:'star',rubF:'#f2b01e',rubB:'#0e0f11',p2:'#fff3c4',sponge:'#fff3c4',wood:'#fff3c4',edge:'#ffcf5a',hA:'#1b1b1f',hB:'#f2b01e',x:{rubF:[.3,.5,29,.15],edge:[.2,1,0,.4],hB:[.2,1,0,0]}},
 r_silber:{n:'Silberklinge',rk:1,s:'classic',rubF:'#39424f',rubB:'#0e0f11',wood:'#dfe5ec',edge:'#dfe5ec',hA:'#dfe5ec',hB:'#8794a3',x:{wood:[.2,1,0,0],edge:[.2,1,0,0],hA:[.22,1,0,0],hB:[.3,1,0,0]}},
 r_ranggold:{n:'Goldene Ära',rk:2,s:'hex',rubF:'#1b1b1f',rubB:'#1b1b1f',p2:'#f0b32c',wood:'#e9ae2c',edge:'#ffd766',hA:'#1b1b1f',hB:'#e9ae2c',x:{rubF:[.4,.4,27,0],wood:[.2,1,0,0],edge:[.2,1,0,0],hB:[.2,1,0,0]}},
 r_platin:{n:'Platinkern',rk:3,s:'shield',rubF:'#0d4f50',rubB:'#0e0f11',p2:'#7ff5e4',wood:'#cfeeea',edge:'#7ff5e4',hA:'#cfeeea',hB:'#1b6e6a',x:{rubF:[.35,0,32,.5],wood:[.15,.9,0,0],edge:[.3,0,0,2.4],hA:[.18,1,0,0]}},
 r_diamant:{n:'Diamantschliff',rk:4,s:'gem',rubF:'#2a6be0',rubB:'#123a8c',p2:'#d8ecff',wood:'#d8ecff',edge:'#9cc8ff',hA:'#d8ecff',hB:'#5b9dff',x:{rubF:[.12,.35,27,.5],rubB:[.12,.35,27,.4],wood:[.06,.9,0,0],edge:[.1,0,0,3],hA:[.08,.9,0,0]}},
 r_meister:{n:'Meisterstück',rk:5,s:'star',rubF:'#3a0a1c',rubB:'#3a0a1c',p2:'#ff4d8a',sponge:'#ff4d8a',wood:'#2a0a16',edge:'#ff4d8a',hA:'#2a0a16',hB:'#e9ae2c',x:{rubF:[.35,0,26,1.2],rubB:[.35,0,26,1.2],edge:[.3,0,0,5],sponge:[.3,0,0,4],hB:[.2,1,0,0]}},
 r_gross:{n:'Sonnenkrone',rk:6,s:'crown',rubF:'#5a0d0a',rubB:'#5a0d0a',p2:'#ffb02e',sponge:'#ffd766',wood:'#f0b32c',edge:'#ffd766',hA:'#5a0d0a',hB:'#f0b32c',x:{rubF:[.35,.2,25,1.3],rubB:[.35,.2,25,1.3],wood:[.18,1,0,0],edge:[.18,1,0,.8],hB:[.18,1,0,0]}}});
const BL={
 b_weiss:{n:'Weiß',c:0,a:'#f4f4ef',m:'#1a3f94',t:[1,1,1]},b_orange:{n:'Orange',c:0,a:'#ff7a12',m:'#ffffff',t:[1,.6,.2]},
 b_duo:{n:'Zweifarbig',c:200,a:'#f4f4ef',b:'#ff6a10',m:'#101010',t:[1,.75,.5]},b_glut:{n:'Glut',c:500,a:'#ff5a1f',m:'#ffe0a0',t:[1.6,.5,.12],e:3},
 b_neon:{n:'Polarlicht',c:500,a:'#30e0c0',m:'#ffffff',t:[.2,1.5,1.1],e:2.4},b_gold:{n:'Gold',c:900,a:'#e8b53c',m:'#6a3a05',t:[1.4,1,.3],met:1},
 b_schach:{n:'Schachbrett',c:150,a:'#f4f4ef',b:'#17181d',k:3,m:'#c8232e',t:[1,1,1]},b_strudel:{n:'Strudel',c:200,a:'#f4f4ef',b:'#c8232e',k:4,m:'#c8232e',t:[1.2,.4,.4]},b_punkte:{n:'Marienkäfer',c:250,a:'#d9202b',b:'#141416',k:6,m:'#141416',t:[1.2,.3,.3]},
 b_wasser:{n:'Wassermelone',c:300,a:'#2f8a3c',b:'#0f4a22',k:4,m:'#ff5a6a',t:[1.3,.4,.5]},b_all:{n:'Kleiner Planet',c:650,a:'#1d4f9e',b:'#3fae6a',k:5,m:'#ffffff',t:[.4,1,1.5],e:.25},b_regen:{n:'Regenbogenspur',c:800,a:'#ffffff',m:'#8a4dff',t:'rb',e:.7}};
const TB={t_map:{n:'Map-Standard',c:0,d:['#0d3b7c','#17603f']},t_blau:{n:'Turnierblau',c:0,A:'#0b3f96',k:0},t_gruen:{n:'Klassikgrün',c:0,A:'#11573a',k:0},t_schwarz:{n:'Nachtschwarz',c:100,A:'#14161b',k:0},t_rot:{n:'Ziegelrot',c:100,A:'#7c1a1f',k:0},
 t_duell:{n:'Duell',c:250,A:'#8c1c22',B:'#0d3f96',k:1},t_abend:{n:'Abendrot',c:300,A:'#0b2350',B:'#c2472a',k:2},t_streif:{n:'Rallye',c:300,A:'#0e3b46',B:'#125a68',k:12},t_holz:{n:'Werkbank',c:350,A:'#54300f',k:7},t_welle:{n:'Höhenlinien',c:400,A:'#123a34',B:'#3f9c86',k:3},t_pixel:{n:'Pixelwald',c:400,A:'#173a22',B:'#4c8f3c',k:9},
 t_wabe:{n:'Wabe',c:500,A:'#17223c',B:'#e0912a',k:4},t_karbon:{n:'Karbon',c:550,A:'#24272e',k:8,L:'#ff5a1f'},t_marmor:{n:'Marmor',c:700,A:'#14211f',B:'#7d7357',k:5,L:'#e9c76a'},t_puls:{n:'Pulsringe',c:700,A:'#12163a',B:'#3d5be0',k:13},
 t_gitter:{n:'Neongitter',c:900,A:'#0a0d18',B:'#19c8ff',k:10,g:1.6,L:'#bff2ff'},t_all:{n:'Milchstraße',c:1100,A:'#0c1034',B:'#7a2f9c',k:6,g:1.5},t_lava:{n:'Lavabruch',c:1300,A:'#1b1312',B:'#ff5a12',k:11,g:3,L:'#ffd9a0'},t_eis:{n:'Gletscherspalte',c:1300,A:'#0d3350',B:'#7fe0ff',k:11,g:1.2}};
const NT={n_std:{n:'Standard',c:0,N:'#1a2226',T:'#f0f0f0'},n_weiss:{n:'Weißes Netz',c:0,N:'#d8dce0',T:'#f0f0f0'},n_rot:{n:'Rote Kante',c:80,N:'#1a1c20',T:'#d0202c'},n_blau:{n:'Blaues Netz',c:80,N:'#1a4fb0',T:'#f0f0f0'},n_streif:{n:'Zuckerstange',c:150,N:'#c8232e',T:'#ffffff',k:1},n_ziel:{n:'Zielflagge',c:200,N:'#1a1c20',T:'#ffffff',k:2},n_gold:{n:'Goldfaden',c:400,N:'#c8942a',T:'#ffd766'},n_neon:{n:'Lichtkante',c:600,N:'#0e2a36',T:'#19c8ff',k:4},n_glut:{n:'Glutkante',c:600,N:'#34140a',T:'#ff5a12',k:4},n_regen:{n:'Regenbogen',c:700,N:'#20222a',T:'#ff8ad8',k:3}};
const WN={w_regen:{n:'Konfettiregen',c:0,k:['#ff4d5a','#ffd23f','#2ec4b6','#3a86ff']},w_ball:{n:'Ballregen',c:250,k:['#f4f4ef','#ff7a12']},w_tanz:{n:'Schlägertanz',c:400,k:['#c8232e','#0e0f11','#e8b23c']},w_feuer:{n:'Großes Feuerwerk',c:600,k:['#ff5a4d','#ffd35c','#6ee7ff']},w_sturm:{n:'Gewitter',c:750,k:['#12203c','#9fd8ff','#ffffff']},w_pokal:{n:'Pokalübergabe',c:1000,k:['#e9ae2c','#fff0b8']},w_loch:{n:'Schwarzes Loch',c:1400,k:['#000000','#ff8a2b','#ffe0b0']}};
const FX={e_funken:{n:'Funken',c:0,k:['#ffb14a','#fff1cf']},e_konfetti:{n:'Konfetti',c:120,k:['#ff4d5a','#ffd23f','#2ec4b6','#3a86ff','#f3f6fa']},e_welle:{n:'Schockwelle',c:250,k:['#58c8ff','#ffffff']},
 e_pixel:{n:'Pixel',c:300,k:['#36e27a','#b6ff5c','#f3f6fa']},e_blitz:{n:'Blitzschlag',c:450,k:['#9fd8ff','#ffffff']},e_feuer:{n:'Feuerwerk',c:600,k:['#ff5a4d','#ffd35c','#6ee7ff','#ff8ad8']},e_gold:{n:'Goldregen',c:800,k:['#ffcc4d','#fff0b8']},
 e_blasen:{n:'Seifenblasen',c:180,k:['#bfe9ff','#ffd6f2','#d8ffe6']},e_sterne:{n:'Sternschnuppen',c:350,k:['#fff3b0','#ffffff','#9fd0ff']},e_eis:{n:'Eissplitter',c:400,k:['#dff6ff','#7fd6f0']},e_farbe:{n:'Regenbogenwelle',c:500,k:['#ff4d5a','#ffb03f','#4bd66a','#3aa0ff','#a86bff']},e_flamme:{n:'Stichflamme',c:650,k:['#ff5a12','#ffb03f','#fff0b0']},e_wirbel:{n:'Wirbelsturm',c:750,k:['#8fd0c8','#e8fffb']}};

// ---- Ton (synthetisch, ohne Dateien) ----
let ac,master,nb;const snd={
 init(){if(ac){ac.resume?.();return}try{ac=new(window.AudioContext||webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.vol()}catch{ac=null}},
 vol(){if(master)master.gain.value=(P.vol/100)**1.6},
 ping(f,t,g,pan=0,type='sine'){if(!ac)return;const o=ac.createOscillator(),a=ac.createGain(),p=ac.createStereoPanner(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f*1.25,n);o.frequency.exponentialRampToValueAtTime(f,n+.012);a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.0004,n+t);p.pan.value=clamp(pan,-1,1);o.connect(a).connect(p).connect(master);o.start(n);o.stop(n+t+.02)},
 noise(f,q,t,g,pan=0){if(!ac)return;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain(),p=ac.createStereoPanner(),n=ac.currentTime;s.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.0004,n+t);p.pan.value=clamp(pan,-1,1);s.connect(b).connect(a).connect(p).connect(master);s.start(n,Math.random()*.2);s.stop(n+t+.02)},
 hit(i,x,far){const g=clamp(.12+i*.035,.1,.7)*(far?.6:1);this.ping(1050+i*16,.055,g,x);this.ping(410,.05,g*.6,x);this.noise(2600,1.2,.028,g*.9,x)},
 table(i,x,far){const g=clamp(.1+i*.06,.08,.5)*(far?.6:1);this.ping(1480,.045,g,x);this.ping(760,.05,g*.5,x);this.noise(4200,1,.012,g*.5,x)},
 floor(i,x){this.ping(620,.05,clamp(i*.06,.02,.25),x);this.noise(900,.8,.04,clamp(i*.04,.01,.2),x)},
 net(x){this.noise(520,.7,.13,.4,x)},whoosh(v){this.noise(300+v*60,.8,.12,clamp((v-4)*.012,0,.14),0)},
 score(w){(w?[659,988]:[392,330]).forEach((f,i)=>setTimeout(()=>this.ping(f,.28,.12,0,'triangle'),i*110))},win(w){(w?[523,659,784,1047]:[440,392,330,262]).forEach((f,i)=>setTimeout(()=>this.ping(f,.5,.16,0,'triangle'),i*140))}};

// ---- Grafik-Aufbau ----
let R3;try{R3=new Renderer($('#c'))}catch(e){console.error(e);$('#lt').textContent='Dieses Gerät oder dieser Browser unterstützt kein WebGL 2. Bitte einen aktuellen Browser verwenden.';throw e}
const shapes={},SHAPES=['classic','hex','round','pan','cloud','heart','shield','star','gem','crown'];let trophy;let loadP=(async()=>{await Promise.all(SHAPES.map(async s=>shapes[s]=R3.parse(await getBin('racket_'+s))));trophy=R3.parse(await getBin('trophy'));{const A=new Float32Array(40),B=new Float32Array(40);trophy.mats.forEach((x,i)=>{A.set([...x[1],x[2]],i*4);B.set([x[3],x[4],x[5],0],i*4)});trophy={mesh:trophy,A,B}}})();
const mkR=id=>{const r=RK[id],m=shapes[r.s],A=new Float32Array(40),B=new Float32Array(40);m.mats.forEach((x,i)=>{const c=r[x[0]]?lin(r[x[0]]):x[1],e=r.x?.[x[0]];A.set([...c,e?e[0]:x[2]],i*4);B.set([e?e[1]:x[3],e?e[2]:x[4],e?e[3]:0,0],i*4)});return{mesh:m,A,B,mark:lin(r.p2||'#ffffff')}};
const rc={},rk=id=>rc[id]??=mkR(id);
const ballObj=id=>{const b=BL[id],A=new Float32Array(40),B=new Float32Array(40);A.set([...lin(b.a),.38]);if(b.b)A.set([...lin(b.b),.38],4);B.set([b.met||0,0,b.e||0,0]);if(b.met)A[3]=.22;return{mesh:R3.ball,A,B,ball:b.k||(b.b?2:1),mark:lin(b.m)}};
let bobj=ballObj(P.ball);
function dress(t=P.tab,n=P.net){const a=TB[t],b=NT[n];R3.tA=a.A?[...lin(a.A),a.k]:[0,0,0,-1];R3.tB=[...lin(a.B||'#000000'),a.g||0];R3.tL=a.L?lin(a.L):[.86,.86,.86];R3.netC=[...lin(b.N).map(x=>x*.8),0];R3.netT=[...lin(b.T),b.k||0]}dress();
function racketM(pl,s=1){ // Blatt senkrecht zur Normalen, Griff zeigt zum gedachten Arm
  const d=pl.team?1:-1,n=nrm(pl.pitch,pl.yaw,d),up=norm(sub([0,1,0],n.map(x=>x*n[1]))),r0=cross(up,n);
  const c=Math.cos(pl.roll||0),q=Math.sin(pl.roll||0);let y=[0,1,2].map(i=>up[i]*c+r0[i]*q),x=cross(y,n);
  const f=pl.flip||0,cf=Math.cos(f),sf=Math.sin(f),x2=[0,1,2].map(i=>x[i]*cf+n[i]*sf),z2=[0,1,2].map(i=>n[i]*cf-x[i]*sf);
  // Mitte leicht hinter den Treffpunkt setzen
  return mat4.basis(x2,y,z2,[0,1,2].map(i=>pl.vis[i]-n[i]*.012),s)}

// ---- Zustand ----
let M=null,mode='load',me=null,paused=false,ranked=0,T=0,ctrl={tx:0,ty:-.4,btn:null,tog:null,touch},bm=[1,0,0,0,1,0,0,0,1],trail=[],pts=[],rings=[],bolts=[],shake=0,cam={eye:[0,1.7,4],at:[0,.8,-.6],fov:.74,ox:0,oy:0},shopView=0,acc=0,lastHit=0,slow=1;
const pick=a=>a[Math.random()*a.length|0];
const rnd=(a,b)=>a+Math.random()*(b-a);

function setup(kind,o){ // kind: 'demo' oder 'game'
  const dbl=o.dbl,names=[...NAMES].sort(()=>Math.random()-.5),skins=Object.keys(RK),pl=[];
  for(let i=0;i<(dbl?4:2);i++){const mine=dbl?i<2:i<1,human=kind=='game'&&i==0;pl.push({bot:!human,level:clamp((human?0:mine?o.lvl:o.lvl)+(human?0:rnd(-.04,.04)),0,1),name:human?'Du':names[i],skin:human?P.racket:pick(skins),mode:'drive'})}
  M=null;const nm=new Match({doubles:dbl,bestOf:o.sets,players:pl,assist:o.help,room:MAPS[P.map].room,on:ev});M=nm;M.kind=kind;
  me=kind=='game'?M.pl[0]:null;for(const p of M.pl){p.vis=p.pos.slice();p.roll=0;p.flip=0}trail=[];pts=[];rings=[];bolts=[]}

// Unten links: Schläger als graue Skizze, wie er im Moment des Treffers steht, grüner Punkt = Treffpunkt
function schlagbild(e,top){const o=$('#shot'),t=me.tp||[0,0],l=Math.hypot(...t),f=l>1?1/l:1,off=Math.min(1,l),m=racketM(me),w=Math.atan2(m[4],m[5])*180/Math.PI;
  $('#skz g').setAttribute('transform','rotate('+w.toFixed(1)+')');const p=$('#skz .pt');p.setAttribute('cx',(t[0]*f*27).toFixed(1));p.setAttribute('cy',(-t[1]*f*27).toFixed(1));
  o.querySelector('b').textContent=Math.round(e.speed)+' km/h';const s=o.querySelectorAll('span');s[0].textContent=e.rps<4?'Kaum Spin':(top>.35?'Topspin ':top<-.35?'Unterschnitt ':'Seitschnitt ')+Math.round(e.rps)+' U/s';s[1].textContent=off<.25?'Sweet Spot':off>.8?'Schlägerrand':'';
  o.style.opacity=1;p.style.animation='none';void o.offsetWidth;p.style.animation=''}
function ev(k,e){if(!M)return;if(M.net)netzEv(k,e);
  const x=M.b.p[0]*.6,far=M.b.p[2]<0,dm=M.kind=='demo'?0:1;
  if(k=='hit'){const h=e.pl;if(dm)snd.hit(e.imp,x,far);h.kick=.12;lastHit=T;trail.length=0;const top=topspin(h.team);
    burst(M.b.p,e.speed>62?14:4,.9+e.speed*.012,['#ffffff'],{s:.012,l:.16,add:1,g:0});
    if(h==me){schlagbild(e,top);if(e.speed>60)shake=.6;if(touch)navigator.vibrate?.(8)}
    turn()}
  if(k=='table'){if(dm)snd.table(e.sp,x,far);rings.push({p:[e.p[0],TY+.002,e.p[2]],t:0,l:.35,r:.07,c:[.8,.9,1],a:.5});}
  if(k=='floor'&&e.sp>.4&&dm)snd.floor(e.sp,x);if(k=='net'){if(dm)snd.net(x);R3.hit=[e.p[0],e.p[1],(M.b.v[2]>0?1:-1)*.05,0]}
  if(k=='ready'){hud();if(e==me)hint(touch?'Tippen wirft den Ball hoch, dann durch ihn hindurchwischen':'Klicken wirft den Ball hoch, dann durch ihn hindurchschwingen');else hint('')}
  if(k=='retoss'&&e==me)hint(touch?'Noch einmal: tippen, dann durch den Ball wischen':'Noch einmal: klicken, dann durch den Ball schwingen');
  if(k=='toss'&&e==me)hint('');if(k=='let')say('Netz','Aufschlag wird wiederholt');
  if(k=='point'&&dm){if(M.tot)M.tot[e.team]++;const w=e.team==0;hud(e.team);snd.score(w);if(w){R3.pulse=1;effect(P.fx,winP())}
    if(e.setWon>=0&&!e.done)say(w?'Satz für dich':'Satz verloren',M.lastSet.join(' : '));else if(!e.done)say(w?'Punkt':'Punkt Gegner',e.why+(e.rally>7?' · '+e.rally+' Ballwechsel':''))}
  if(k=='match'){if(dm){if(M.net&&!NZ.fr)nstop();finish(e.team==0)}else setup('demo',{dbl:P.mode.startsWith('2'),lvl:.85,sets:1,help:2})}
}
// Anteil Vorwärtsdrall aus Sicht des Schlagenden
function topspin(team){const d=team?1:-1,w=M.b.w;return w[0]*d/(len(w)||1)}
const winP=()=>{const p=M.b.p;return[clamp(p[0],-1.2,1.2),Math.max(.95,Math.min(1.4,p[1])),clamp(p[2],-2.2,.4)]};
function burst(p,n,v,cols,o={}){for(let i=0;i<n&&pts.length<2600;i++){const a=Math.random()*6.283,u=rnd(o.up??-1,1),s=Math.sqrt(1-u*u),q=v*rnd(.35,1);pts.push({p:p.slice(),v:[Math.cos(a)*s*q,u*q+(o.lift||0),Math.sin(a)*s*q],c:lin(pick(cols)),s:(o.s||.02)*rnd(.6,1.3),l:(o.l||.8)*rnd(.6,1.2),t:0,k:o.k||0,g:o.g??4,dr:o.dr??1.2,add:o.add,gain:o.gain||1,d:o.d?rnd(0,o.d):0})}}
function effect(id,p){if(calm){rings.push({p,t:0,l:.5,r:.3,c:[1,1,1],a:.6});return}const k=FX[id].k;
  if(id=='e_funken'){burst(p,130,3.2,k,{s:.018,l:.7,add:1,gain:5})}
  if(id=='e_konfetti'){for(const x of[-.9,.9])burst([x,.8,-.2],110,3.4,k,{s:.03,l:2.6,k:1,g:2.2,dr:2.4,up:.35,lift:1.2})}
  if(id=='e_welle'){for(let i=0;i<4;i++)rings.push({p:[p[0],TY+.01+i*.05,p[2]],t:-i*.09,l:.75,r:1.5,c:lin(k[0]).map(x=>x*4),a:1});burst(p,60,2.4,k,{s:.014,l:.6,add:1,g:0,gain:4})}
  if(id=='e_pixel')burst(p,120,2.8,k,{s:.036,l:1.1,k:2,g:5,dr:.8,lift:1});
  if(id=='e_blitz'){for(let j=0;j<4;j++){let q=[p[0]+rnd(-.5,.5),4.2,p[2]+rnd(-.4,.4)];const a=[q];while(q[1]>p[1]+.1){q=[lerp(q[0],p[0],.22)+rnd(-.16,.16),q[1]-rnd(.18,.36),lerp(q[2],p[2],.22)+rnd(-.16,.16)];a.push(q)}a.push(p);bolts.push({a,t:-j*.09,l:.22,c:lin(k[0]).map(x=>x*9)})}burst(p,90,3,k,{s:.014,l:.5,add:1,gain:6});shake=.8}
  if(id=='e_feuer')for(let j=0;j<5;j++)setTimeout(()=>{const q=[rnd(-1.5,1.5),rnd(1.7,2.3),rnd(-3.2,-1.2)],c=[k[j%4],'#ffffff'];burst(q,110,2.6,c,{s:.018,l:1.1,add:1,g:1.4,dr:1.8,gain:6})},j*190);
  if(id=='e_blasen')burst(p,46,1.1,k,{s:.055,l:2.2,k:4,g:-.7,dr:1.4,up:-.2});
  if(id=='e_sterne'){burst(p,60,2.6,k,{s:.05,l:1.2,k:3,add:1,g:.6,gain:3});burst(p,60,2,k,{s:.014,l:1,add:1,g:.6,gain:4})}
  if(id=='e_eis'){burst(p,130,3.6,k,{s:.034,l:.9,k:2,g:5.5,dr:1});rings.push({p:[p[0],TY+.012,p[2]],t:0,l:.9,r:1.1,c:[1.2,3.4,4.6],a:1})}
  if(id=='e_farbe')k.forEach((c,i)=>rings.push({p:[p[0],TY+.012+i*.02,p[2]],t:-i*.08,l:1,r:1.7,c:lin(c).map(x=>x*4),a:1}));
  if(id=='e_flamme')for(let i=0;i<260;i++){const a=rnd(0,6.28),r=rnd(0,.14);pts.push({p:[p[0]+Math.cos(a)*r,TY+.02,p[2]+Math.sin(a)*r],v:[0,rnd(1.6,3.6)*(1-r*4),0],c:lin(k[i%3]),s:rnd(.03,.07),l:rnd(.35,.8),t:0,k:0,g:-1,dr:1.6,add:1,gain:2.4,d:rnd(0,.55)})}
  if(id=='e_wirbel')for(let i=0;i<260;i++)pts.push({p:[0,-9,0],o:p.slice(),w:[rnd(0,6.28),i/260],v:[0,0,0],c:lin(pick(k)),s:rnd(.012,.03),l:rnd(1.2,1.8),t:0,k:i%4?0:2,g:0,dr:0,add:1,gain:2,d:rnd(0,.35)});
  if(id=='e_gold')for(let i=0;i<220;i++)pts.push({p:[rnd(-1.3,1.3),rnd(1.9,2.4),rnd(-1.8,.8)],v:[0,rnd(-.5,0),0],c:lin(pick(k)),s:rnd(.012,.03),l:rnd(1,2),t:0,k:i%3?0:3,g:1.6,dr:.6,add:1,gain:4,d:rnd(0,.9)})}

// ---- Sieg-Animationen ----
let show=null;const sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function win(id){show={id,t:0,d:calm?.8:id=='w_loch'?4.4:id=='w_regen'?3.4:4.2,balls:[]};
  if(id=='w_ball')for(let i=0;i<70;i++)show.balls.push({p:[rnd(-.9,.9),rnd(2.2,6.2),rnd(-1.7,1.5)],v:[rnd(-.4,.4),0,rnd(-.4,.4)],w:[rnd(-90,90),0,rnd(-90,90)],o:ballObj(['b_weiss','b_orange',P.ball][i%3])})}
function showTick(dt){if(!show)return;const s=show,o=s.t,t=s.t+=dt,at=x=>o<x&&t>=x,loud=mode=='end';
  if(s.id=='w_regen'&&t<2.4)for(let i=0;i<9;i++)pts.push({p:[rnd(-2.2,2.2),rnd(2.4,3),rnd(-3,1.6)],v:[rnd(-.4,.4),rnd(-1,0),rnd(-.4,.4)],c:lin(pick(['#ff4d5a','#ffd23f','#2ec4b6','#3a86ff','#f3f6fa'])),s:rnd(.02,.036),l:3,t:0,k:1,g:1.5,dr:1.7});
  if(s.id=='w_ball')for(const b of s.balls)for(let i=0;i<2;i++)step(b,dt/2,M.room,(k,_,v)=>{if(k!='wall'&&v>1.2&&loud&&Math.random()<.12)snd.table(v*.4,b.p[0],1)});
  if(s.id=='w_feuer')for(let j=0;j<13;j++)if(at(.1+j*.24)){const q=[rnd(-2,2),rnd(1.5,2.2),rnd(-3.6,-1)];burst(q,120,rnd(2,3.4),[pick(FX.e_feuer.k),'#ffffff'],{s:.02,l:1.2,add:1,g:1.4,dr:1.8,gain:6,k:j%4==3?3:0});R3.pulse=.7;loud&&snd.noise(180,.6,.35,.22,q[0]*.5)}
  if(s.id=='w_sturm')for(let j=0;j<12;j++)if(at(.15+j*.27)){const a=j*2.4,q=[Math.cos(a)*(.4+j*.07),TY+.02,Math.sin(a)*(.6+j*.1)-.3];let c=[q[0]+rnd(-.5,.5),4.4,q[2]+rnd(-.5,.5)];const k=[c];while(c[1]>q[1]+.1){c=[lerp(c[0],q[0],.2)+rnd(-.2,.2),c[1]-rnd(.2,.4),lerp(c[2],q[2],.2)+rnd(-.2,.2)];k.push(c)}k.push(q);bolts.push({a:k,t:0,l:.3,c:[3,6,10]});burst(q,50,3,['#9fd8ff','#ffffff'],{s:.014,l:.5,add:1,gain:6});rings.push({p:q,t:0,l:.5,r:.8,c:[1,3,5],a:.9});if(loud){shake=.7;snd.noise(120,.5,.5,.3,q[0])}R3.pulse=.8}
  if(s.id=='w_pokal'){if(at(.9)||at(1.7)||at(2.5))burst([0,1.45,-.3],90,2.2,['#ffcc4d','#fff0b8'],{s:.02,l:1.4,add:1,g:1.2,gain:4,k:3});if(t>.4&&Math.random()<.6)burst([0,1.4,-.3],2,.7,['#ffe9a8'],{s:.02,l:.8,k:3,add:1,g:-.2,gain:4})}
  if(s.id=='w_tanz'&&t<3.6&&Math.random()<.5)burst([Math.cos(t*2.2)*.8,1.5,Math.sin(t*2.2)*.8-.3],3,.8,['#ffb14a','#ffffff'],{s:.014,l:.6,add:1,g:1,gain:5});
  if(s.id=='w_loch'){if(t<3)for(let i=0;i<8;i++)pts.push({p:[9,-9,0],hole:[rnd(0,6.28),rnd(1,2.6),rnd(-.25,.25)],v:[0,0,0],c:lin(pick(['#ff8a2b','#ffe0b0','#ff5a4d'])),s:rnd(.012,.03),l:rnd(.7,1.3),t:0,k:0,add:1,gain:4});if(at(3.4)){burst([0,1.35,-.3],300,5,['#ffb14a','#ffffff','#ff5a4d'],{s:.024,l:1,add:1,g:0,gain:7});for(let i=0;i<3;i++)rings.push({p:[0,1.35,-.3],t:-i*.08,l:.9,r:3,c:[6,3,1],a:1});if(loud){shake=1.2;snd.noise(90,.4,.9,.5)}R3.pulse=1}}
  if(t>s.d)show=null}
const hideM=new Set;function showDyn(dyn){hideM.clear();if(!show)return;const t=show.t,s=show;
  if(s.id=='w_ball')for(const b of s.balls){const a=t*6+b.w[0];dyn.push({...b.o,M:mat4.basis([Math.cos(a),Math.sin(a),0],[-Math.sin(a),Math.cos(a),0],[0,0,1],b.p)})}
  if(s.id=='w_pokal'){const k=sm(t/.8)*(1-sm((t-s.d+.4)/.4)),a=t*1.6;dyn.push({...trophy,M:mat4.basis([Math.cos(a),0,Math.sin(a)],[0,1,0],[-Math.sin(a),0,Math.cos(a)],[0,TY+.12+.12*k,-.3],.01+1.5*k)})}
  if(s.id=='w_tanz'){const N=8,k=sm(t/.7)*(1-sm((t-s.d+.5)/.5));for(let i=0;i<N;i++){const a=i/N*6.283+t*2.2,r=.25+.65*k,b=t*7+i,p=[Math.cos(a)*r,1.15+.28*Math.sin(t*3+i*1.57)+.2*k,Math.sin(a)*r-.3],x=[Math.cos(b),0,Math.sin(b)],z=[-Math.sin(b),0,Math.cos(b)];dyn.push({...rk(P.racket),M:mat4.basis(x,[0,1,0],z,p,.01+1.15*k)})}}
  if(s.id=='w_loch'&&t<3.4){const k=sm(t/.9)*(1-sm((t-3.1)/.3)),A=new Float32Array(40),B=new Float32Array(40);A[3]=.9;dyn.push({mesh:R3.ball,A,B,ball:1,mark:[0,0,0],M:mat4.basis([1,0,0],[0,1,0],[0,0,1],[0,1.35,-.3],.01+9*k)});const o=M.pl.find(p=>p.team);if(o){hideM.add(o);const f=sm((t-.6)/1.9),a=f*9;if(f<1)dyn.push({...rk(o.skin),M:mat4.basis([Math.cos(a),Math.sin(a),0],[-Math.sin(a),Math.cos(a),0],[0,0,1],[lerp(o.vis[0],0,f)+Math.sin(a)*.6*(1-f),lerp(o.vis[1],1.35,f),lerp(o.vis[2],-.3,f)],1.1*(1-f)+.01)})}}}
// Akkretionsscheibe
function showTri(tri){if(show?.id!='w_loch'||show.t>3.4)return;const k=sm(show.t/.9)*(1-sm((show.t-3.1)/.3));for(let i=0;i<5;i++)ring(tri,{p:[0,1.35+Math.sin(show.t*3+i)*.01,-.3],t:.5,l:1,r:(.30+i*.09)*k,c:[[7,4,1.6],[5,2,.6],[4,1.3,.4],[2,.6,.2],[1,.3,.1]][i],a:1.6})}

// ---- Anzeige ----
let mt;function say(a,b){const m=$('#msg');m.textContent=a;const s=document.createElement('small');s.textContent=b||'';m.append(s);m.classList.add('on');clearTimeout(mt);mt=setTimeout(()=>m.classList.remove('on'),1500)}
function hint(t){if(t)$('#shot').style.opacity=0;const h=$('#hint');if(t)h.textContent=t;h.classList.toggle('on',!!t)}
function hud(b=-1){if(!M||M.kind!='game')return;const el=$('#sb');el.textContent='';for(let t=0;t<2;t++){const n=document.createElement('div');n.className='n';const i=document.createElement('i');if(M.sv.team==t)i.className='on';n.append(i,M.pl.filter(p=>p.team==t).map(p=>p.name).join(' / '));const s=document.createElement('div');s.className='s';s.textContent=M.sets[t];const p=document.createElement('div');p.className='p'+(b==t?' bump':'');p.textContent=M.score[t];el.append(n,s,p)}turn()}
function turn(){const t=$('#turn');if(!M?.doubles||M.kind!='game'){t.hidden=true;return}t.hidden=false;const on=M.hitter==me&&M.phase!='dead';t.style.opacity=on?1:0;t.textContent='Dein Ball'}
function dlg(h,body,btns){const d=$('#dlg'),b=d.firstElementChild;b.textContent='';const t=document.createElement('h2');t.textContent=h;b.append(t);body&&b.append(...body);btns.forEach(([n,f,m])=>{const x=document.createElement('button');x.textContent=n;if(m)x.className='main';x.onclick=()=>{d.hidden=true;f()};b.append(x)});d.hidden=false;b.querySelector('button').focus()}
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};

function mmrChange(won,pt=[0,0]){const r=P.R[ranked],o=r.mmr,exp=1/(1+10**((M.oppElo-o)/400)),pl=r.n<PLACE;r.streak=won?Math.max(1,r.streak+1):Math.min(-1,r.streak-1);
  let d=(pl?160:o<BOTMAX?64:32)*((won?1:0)-exp)*clamp(1+Math.abs(pt[0]-pt[1])/60,1,1.25);if(won&&r.streak>=3)d*=1.2;d=Math.round(d)||(won?1:-1);r.mmr=Math.max(0,o+d);r.n++;if(won)r.w++;if(r.n>=PLACE)r.peak=Math.max(r.peak,r.mmr);
  r.log.unshift({w:won?1:0,d:r.mmr-o,m:r.mmr,o:M.oppName,s:M.sets.join(':')});r.log.length=Math.min(30,r.log.length);delete P.live;return[o,r.mmr,pl]}
let endT=0;
function finish(won){mode='end';endT=T;snd.win(won);hint('');if(won)win(P.win);
  const wait=won?show.d*1000+300:900,s=M.stats,dl=el('dl'),top=[],add=(a,b)=>dl.append(el('dt',a),el('dd',b));let c=(won?70:25)+M.sets[0]*10,head=won?'Gewonnen':'Verloren',anim=null;if(ranked)c=Math.round(c*1.5);P.best=Math.max(P.best,s.fast);
  if(ranked){const pt=peakTier(),was=P.R[ranked].n<PLACE?null:rankOf(P.R[ranked].mmr),[a,b,pl]=mmrChange(won,M.tot),r=P.R[ranked],now=rankOf(b),box=el('div',null,'rk'),i=el('div'),m=el('span',a+' MMR','mm');
    box.append(myBadge(ranked,136),i);i.append(el('b',rankName(ranked)),m,el('span',(b>=a?'+':'−')+Math.abs(b-a),b>=a?'up':'dn'));const br=el('div',null,'bar'),f=el('i'),in_=r.n>=PLACE;br.append(f);i.append(br);f.style.width=(was?was.p:in_?0:(r.n-1)/PLACE)*100+'%';top.push(box);
    anim=()=>{const t0=performance.now()+350;f.style.transitionDelay='.35s';f.style.width=(in_?now.p:r.n/PLACE)*100+'%';const cnt=()=>{const q=clamp((performance.now()-t0)/900,0,1);m.textContent=Math.round(lerp(a,b,q))+' MMR';if(q<1)requestAnimationFrame(cnt)};cnt()};
    if(pl&&in_)head='Eingestuft: '+now.n;else if(was&&now.t>was.t){head='Aufstieg: '+now.n;c+=100}else if(was&&now.t<was.t)head='Abstieg: '+now.n;else if(was&&now.n!=was.n&&won)head='Neue Division: '+now.n;
    const p2=peakTier();for(const k in RK)if(RK[k].rk<=p2&&!P.own.includes(k)){P.own.push(k);top.push(el('p','Freigeschaltet: Schläger „'+RK[k].n+'“'))}
    if(a<BOTMAX&&b>=BOTMAX)top.push(el('p','Du hast alle Bots hinter dir. Ab '+BOTMAX+' MMR geht es nur noch gegen echte Spieler weiter.'));if(r.streak>=3)add('Siegesserie',r.streak+' in Folge')}
  if(M.vorzeitig)top.push(el('p',M.vorzeitig));add('Sätze',M.sets.join(' : '));add('Schnellster Schlag',Math.round(s.fast)+' km/h');add('Stärkster Spin',Math.round(s.spin)+' U/s');add('Längster Ballwechsel',s.longest+' Schläge');add('Münzen','+'+c);P.coins+=c;save();
  const m0=M;setTimeout(()=>{if(mode=='end'&&M==m0){dlg(head,[...top,dl],M.net&&M.fr?[['Revanche',nochmal,1],['Zum Menü',menu]]:[[ranked?'Nächstes Match':M.net?'Nächster Gegner':'Nochmal',start,1],['Zum Menü',menu]]);anim?.()}},wait)}
function start(){snd.init();if(page=='rank')return suche(P.q,1);if(P.art=='online')return suche(+P.mode[0],0);if(P.art=='freunde')return raumNeu();startBot()}
function startBot(){if(page=='rank'&&zu(P.q))return menu();nstop();show=null;const q=page=='rank'?P.q:+P.mode[0],dbl=q==2;ranked=page=='rank'?q:0;let lvl=botLvl(LV[P.lvl][1]),opp=0;if(ranked){opp=clamp(Math.round(P.R[q].mmr+rnd(-55,60)),0,BOTMAX-1);lvl=botLvl(opp)}
  setup('game',{dbl,lvl,sets:ranked?3:P.sets,help:ranked?1:P.help});M.oppElo=opp;M.tot=[0,0];const op=M.pl.filter(p=>p.team);M.oppName=op.map(p=>p.name).join(' / ');dress();
  mode='game';paused=false;$('#menu').hidden=true;$('#hud').hidden=false;$('#tb').hidden=!touch;ctrl.tog=null;tbs();hud();document.body.classList.add('play');
  const go=()=>{paused=false;if(!P.seen){P.seen=1;save();help(()=>{})}else if(M.server==me)ev('ready',me);else hint('')};
  if(ranked){P.live={q,opp};save();paused=true;versus(op,go)}else go()}
// Gegnervorstellung vor Ranked-Matches
function versus(op,go){const v=$('#vs'),m0=M;v.textContent='';const side=(b,n,r,m)=>{const d=el('div');d.append(b,el('b',n),el('span',r),el('span',m,'num'));return d},k=rankOf(M.oppElo),vq=ranked||M.q;
  v.append(side(myBadge(vq,190),M.pl.filter(p=>!p.team).sort((a,b)=>(b==me)-(a==me)).map(p=>p.name).join(' / '),rankName(vq),P.R[vq].mmr+' MMR'),el('i','gegen'),side(badge(k.t,k.i+1,190),M.oppName,k.n,M.oppElo+' MMR'));v.hidden=false;let ok=0;const done=()=>{if(ok)return;ok=1;v.hidden=true;if(M==m0)go()};v.onclick=m0.net?null:done;if(!m0.net)setTimeout(done,2600)}
function menu(){nstop();if(curMap&&curMap!=P.map)toMap(P.map);mode='menu';ranked=0;show=null;paused=false;dress();document.body.classList.remove('play');shopView=page=='shop'?1:0;$('#hud').hidden=true;$('#menu').hidden=false;setup('demo',{dbl:P.mode[0]=='2',lvl:.85,sets:1,help:2});draw()}
function pauseDlg(){if(mode!='game'||paused)return;
  if(M.net){if(!$('#dlg').hidden)return;return dlg('Match läuft weiter',[el('p',ranked?'Aufgeben zählt als Niederlage und kostet MMR.':'Online gibt es keine Pause.')],[['Weiterspielen',()=>{},1],['Aufgeben',()=>{nsend({t:'aufgeben'});if(ranked){mmrChange(false,M.tot);save()}menu()}]])}
  paused=true;dlg('Pause',ranked?[el('p','Aufgeben zählt als Niederlage und kostet MMR.')]:[],[['Weiterspielen',()=>paused=false,1],['Steuerung ansehen',()=>help(()=>{})],[ranked?'Aufgeben':'Zum Menü',()=>{paused=false;if(ranked){mmrChange(false);save()}menu()}]])}
function help(f){paused=true;const u=el('ul');(touch?['Der Schläger ist immer an deinem Finger, über den ganzen Bildschirm.','Wische durch den Ball, sobald der Ring um ihn erscheint. Um die Tiefe musst du dich nicht kümmern.','Es zählt dein Tempo im Moment des Treffers: ruhig hinhalten oder langsam wischen = sanfter, kurzer Ball. Schnell durchwischen = hart.','Nach oben wischen gibt Topspin, nach unten Schnitt. Zur Seite wischen lenkt den Ball dorthin.','Je genauer du durch die Mitte des Balls wischst, desto sauberer der Schlag.','Aufschlag: tippen wirft den Ball hoch, dann hindurchwischen.']:['Der Schläger ist immer genau an deiner Maus, über den ganzen Bildschirm.','Schwinge durch den Ball, sobald der Ring um ihn erscheint. Um die Tiefe musst du dich nicht kümmern.','Es zählt dein Tempo im Moment des Treffers: ruhig hinhalten oder langsam schwingen = sanfter, kurzer Ball. Schnell durchziehen = hart.','Nach oben schwingen gibt Topspin, nach unten Schnitt. Zur Seite schwingen lenkt den Ball dorthin.','Je genauer du durch die Mitte des Balls schwingst, desto sauberer der Schlag.','Aufschlag: klicken oder Leertaste wirft den Ball hoch, dann hindurchschwingen.']).forEach(t=>u.append(el('li',t)));u.style.cssText='margin:0;padding-left:18px;display:grid;gap:8px';dlg('So schlägst du',[u],[['Los geht’s',()=>{paused=false;if(M?.server==me&&M.phase=='ready')ev('ready',me);f()},1]])}

// ---- Menüseiten ----
let page='play';
const opt=(n,sm,on,f)=>{const b=el('button',n,'opt');if(sm)b.append(el('small',sm));b.setAttribute('aria-pressed',!!on);b.onclick=()=>{snd.init();f();draw()};return b};
function draw(){
  $('#coins').textContent=P.coins;document.querySelectorAll('#menu nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.p==page));const pg=$('#page'),sc=pg.dataset.p==page?pg.scrollTop:0;pg.dataset.p=page;pg.textContent='';const h=t=>pg.append(el('h2',t)),grid=(c='grid')=>{const g=el('div',null,c);pg.append(g);return g},maps=()=>{h('Map');const g=grid();for(const k in MAPS)g.append(opt(MAPS[k].name,null,P.map==k,()=>toMap(k)))};
  const gb=$('#go');gb.hidden=page=='shop'||page=='set';gb.textContent=page=='rank'?'Ranked-Match suchen':P.art=='online'?'Gegner suchen':P.art=='freunde'?'Raum erstellen':'Spiel starten';
  if(page=='play'){
    h('Modus');let g=grid();for(const[k,n,s]of[['1','1 gegen 1','Einzel'],['2','2 gegen 2','Doppel mit Partner']])g.append(opt(n,s,P.mode==k,()=>{const d=P.mode!=k;P.mode=k;save();if(d)setup('demo',{dbl:k=='2',lvl:.85,sets:1,help:2})}));
    h('Gegner');g=grid('row');[['bot','Bots'],['online','Online'],['freunde','Freunde']].forEach(([k,n])=>g.append(opt(n,null,(P.art||'bot')==k,()=>{P.art=k;save()})));
    if(P.art=='online'||P.art=='freunde'){const f=el('label','Dein Name','fld'),i=el('input');i.id='name';i.maxLength=14;i.value=P.name;i.autocomplete='off';i.oninput=()=>{P.name=i.value.trim()||P.name;save()};f.append(i);pg.append(f)}
    if(P.art=='online'){pg.append(Object.assign(el('p','Du spielst Best of 3 gegen echte Spieler, ohne MMR. Map und Gegner werden zugelost.'),{style:'margin:10px 0 0'}));pg.scrollTop=sc;return}
    if(P.art=='freunde'){const f=el('form',null,'join'),l=el('label','Code eines Freundes','fld'),i=el('input'),b=el('button','Beitreten','opt');i.id='code';i.maxLength=4;i.autocomplete='off';i.autocapitalize='characters';i.spellcheck=false;i.placeholder='ABCD';l.append(i);f.append(l,b);f.onsubmit=e=>{e.preventDefault();snd.init();raumRein(i.value)};pg.append(f);
      h('Dein Raum');maps();h('Länge');g=grid('row');[[1,'1 Satz'],[3,'Best of 3'],[5,'Best of 5']].forEach(([i,n])=>g.append(opt(n,null,P.sets==i,()=>{P.sets=i;save()})));pg.scrollTop=sc;return}
    h('Stärke');g=grid('row');LV.forEach(([n,m],i)=>g.append(opt(n,m+' MMR',P.lvl==i,()=>{P.lvl=i;save()})));maps();
    h('Schlaghilfe');g=grid('row');[['Viel',2],['Mittel',1],['Wenig',0]].forEach(([n,i])=>g.append(opt(n,null,P.help==i,()=>{P.help=i;save()})));pg.append(Object.assign(el('p',['Kleine Trefferfläche, und fremden Spin musst du mit dem Mausrad mit ausgleichen.','Saubere Schwünge landen meist auf dem Tisch, unsaubere oft nicht. So wird auch Ranked gespielt.','Große Trefferfläche, zu harte Schwünge werden abgefedert.'][P.help]),{style:'margin:8px 0 0'}));
    h('Länge');g=grid('row');[[1,'1 Satz'],[3,'Best of 3'],[5,'Best of 5']].forEach(([i,n])=>g.append(opt(n,null,P.sets==i,()=>{P.sets=i;save()})));
    h('Spieltempo');g=grid('row');[[65,'Langsam'],[82,'Normal'],[100,'Echt']].forEach(([i,n])=>g.append(opt(n,null,P.speed==i,()=>{P.speed=i;save()})))
  }else if(page=='rank'){
    const r=P.R[P.q],k=rankOf(r.mmr),in_=r.n>=PLACE;let g=grid();for(const q of[1,2])g.append(opt(q+' gegen '+q,rankName(q)+' · '+P.R[q].mmr+' MMR',P.q==q,()=>{P.q=q;save();setup('demo',{dbl:q==2,lvl:.85,sets:1,help:2})}));
    const b=el('div',null,'rk big');b.append(myBadge(P.q,168));const i=el('div');i.append(el('b',in_?k.n:'Noch ohne Rang'),el('span',r.mmr+' MMR','mm'));const br=el('div',null,'bar'),f=el('i');f.style.width=(in_?k.p:r.n/PLACE)*100+'%';br.append(f);i.append(br,el('small',in_?(k.next?'Noch '+(k.next-r.mmr)+' MMR bis '+rankOf(k.next).n:'Höchster Rang erreicht'):'Noch '+(PLACE-r.n)+' Platzierungsspiele bis zum Abzeichen'));b.append(i);pg.append(b);if(zu(P.q))pg.append(Object.assign(el('p','Ab '+BOTMAX+' MMR spielst du Ranked nur noch gegen echte Spieler. Freie Spiele gegen Bots gehen weiter.'),{className:'lkd'}));
    if(r.n){const st=el('div',null,'st');for(const[a,c]of[['Siege',r.w+' von '+r.n],['Siegquote',Math.round(r.w/r.n*100)+' %'],[r.streak<0?'Niederlagen in Folge':'Siege in Folge',Math.abs(r.streak)],['Bestwert',in_?r.peak:'–']]){const d=el('div');d.append(el('b',c),el('small',a));st.append(d)}pg.append(st)}
    if(r.log.length>1){h('MMR-Verlauf');const v=[...r.log].reverse(),y=[v[0].m-v[0].d,...v.map(x=>x.m)],lo=Math.min(...y)-8,hi=Math.max(...y)+8,X=i=>i/(y.length-1)*350+6,Y=m=>94-(m-lo)/(hi-lo)*88,s=el('div',null,'crv');let l='';const sw=hi-lo>700?200:hi-lo>300?100:50;for(let m=Math.ceil(lo/sw)*sw;m<hi;m+=sw)l+=`<path d="M0 ${Y(m)}H362" stroke="#fff" stroke-opacity=".22"/><text x="400" y="${Y(m)+4}" text-anchor="end" font-size="13" fill="#b5c6de">${m}</text>`;s.innerHTML=`<svg viewBox="0 0 400 98" width="100%" role="img" aria-label="MMR-Verlauf">${l}<path d="${y.map((m,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(m).toFixed(1)).join('')}" fill="none" stroke="#ff8a2b" stroke-width="3" stroke-linejoin="round"/><circle cx="${X(y.length-1)}" cy="${Y(y.at(-1))}" r="5" fill="#ff8a2b"/></svg>`;pg.append(s)}
    maps();h('Abzeichen');const L=el('div',null,'ldr');TI.forEach((t,j)=>{const w=el('div',null,'lr');w.append(el('b',t[0]));for(let i=0;i<3;i++){const d=el('div',null,in_&&k.t==j&&k.i==i?'on':'');d.append(badge(j,i+1,84),el('span',['III','II','I'][i]),el('small',j+i?'ab '+TH[j*3+i]:'Start'));w.append(d)}L.append(w)});pg.append(L);
    pg.append(Object.assign(el('p','Jeder Rang ab Silber schaltet einen eigenen Schläger frei. Ab drei Siegen in Folge gibt es 20 % mehr MMR.'),{style:'margin:10px 0 0'}));
    if(r.log.length){h('Letzte Matches');const u=el('div',null,'log');r.log.slice(0,8).forEach(x=>{const d=el('div');d.append(el('b',x.w?'Sieg':'Niederlage'),el('span',x.o||'Bot'),el('span',x.s||'','num'),el('span',(x.d>=0?'+':'−')+Math.abs(x.d),(x.d>=0?'up':'dn')+' num'));u.append(d)});pg.append(u)}
    pg.append(Object.assign(el('p','Gespielt wird Best of 3. Zuerst wird ein echter Gegner gesucht. Ist nach 10 Sekunden keiner da, springt bis 1150 MMR ein Bot nahe deiner MMR ein. Wer ein Match verlässt, verliert es.'),{style:'margin:16px 0 0'}));
  }else if(page=='shop'){
    const CT={racket:['Schläger',RK],ball:['Bälle',BL],tab:['Tische',TB],net:['Netze',NT],fx:['Punkt-Effekte',FX],win:['Siege',WN]};const tb=grid('row');for(const k in CT)tb.append(opt(CT[k][0],null,cat==k,()=>{cat=k;view=null;buy=null;show=null;dress()}));
    const L=CT[cat][1],st=a=>'linear-gradient(90deg,'+a.map((c,i)=>c+' '+i/a.length*100+'% '+(i+1)/a.length*100+'%').join(',')+')',sw={racket:o=>st([o.rubF,o.rubF,o.p2||o.rubF,o.edge||'#15161a',o.hA,o.hB]),ball:o=>st(o.t=='rb'?['#ff4d5a','#ffb03f','#4bd66a','#3aa0ff','#a86bff']:o.b?[o.a,o.b]:[o.a,o.a,o.m]),tab:o=>o.d?st(o.d):o.k==2?'linear-gradient(90deg,'+o.A+','+o.B+')':st([o.A,o.A,o.B||o.A,o.L||'#ffffff']),net:o=>st([o.T,o.N,o.N]),fx:o=>st(o.k),win:o=>st(o.k)}[cat];
    pg.append(Object.assign(el('p',{racket:'Nur Optik, alle Schläger spielen sich gleich.',ball:'Muster machen den Spin besser sichtbar.',tab:'Gilt auf jeder Map.',net:'Netz und Netzkante.',fx:'Startet, wenn du einen Punkt machst. Antippen zeigt den Effekt.',win:'Läuft, wenn du ein Match gewinnst. Antippen zeigt die Animation.'}[cat]),{style:'margin:12px 0'}));const g=grid();
    for(const k in L){const o=L[k],own=P.own.includes(k),sel=P[cat]==k,b=opt(o.n,null,sel,()=>{view=k;if(!own&&!o.rk&&buy==k&&P.coins>=o.c){P.coins-=o.c;P.own.push(k);P[cat]=k;buy=null;snd.score(1)}else if(own){P[cat]=k;buy=null}else buy=k;save();if(cat=='ball')bobj=ballObj(P.ball);if(cat=='tab')dress(k,P.net);if(cat=='net')dress(P.tab,k);if(cat=='fx')effect(k,[.35,1.15,.4]);if(cat=='win'){pts.length=0;win(k)}});
      const s=el('span',null,'sw');s.style.background=sw(o);b.prepend(s);if(view==k&&!sel)b.classList.add('pv');b.append(el('small',own?(sel?'Ausgewählt':'Gehört dir'):o.rk?'Belohnung für '+TI[o.rk][0]:buy==k?(P.coins>=o.c?'Nochmal tippen: für '+o.c+' kaufen':'Dir fehlen '+(o.c-P.coins)+' Münzen'):o.c+' Münzen',own?'':'lock'));g.append(b)}
  }else{
    const sl=(n,k,a,b,u,f)=>{const l=el('label',n,'sl'),v=el('span',P[k]+u),i=el('input');i.type='range';i.id='s_'+k;i.min=a;i.max=b;i.step=5;i.value=P[k];i.oninput=()=>{P[k]=+i.value;v.textContent=P[k]+u;save();f?.()};l.append(v,i);pg.append(l)};
    h('Schlaghand');const g=grid('row');[['r','Rechtshänder'],['l','Linkshänder']].forEach(([k,n])=>g.append(opt(n,null,P.hand==k,()=>{P.hand=k;save()})));
    h('Ton');sl('Lautstärke','vol',0,100,' %',()=>{snd.init();snd.vol()});
    h('Grafik');const g2=grid('row');[['auto','Automatisch'],['hi','Hoch'],['lo','Sparsam']].forEach(([k,n])=>g2.append(opt(n,null,(P.gfx||'auto')==k,()=>{P.gfx=k;save();R3.scale=k=='lo'?.6:1})));
    h('Spielstand');const lb=opt('Spielstand-Code',null,0,()=>window.LGH?.oeffnen());lb.style.width='100%';pg.append(lb);h('Steuerung erklärt');const b=opt('Anleitung öffnen',null,0,()=>help(()=>{}));b.style.width='100%';pg.append(b);
    h('Deine Werte');pg.append(el('p','Schnellster Schlag: '+Math.round(P.best)+' km/h. Ranked-Spiele: '+(P.R[1].n+P.R[2].n)+'. Im Hub wird dein Fortschritt mitgesichert.'));
  }
  pg.scrollTop=sc}
let view=null,cat='racket',buy=null;document.querySelectorAll('#menu nav button').forEach(b=>b.onclick=()=>{snd.init();page=b.dataset.p;shopView=page=='shop'?1:0;view=null;buy=null;show=null;dress();draw()});
$('#go').onclick=start;$('#pause').onclick=e=>{e.stopPropagation();pauseDlg()};
async function toMap(k){P.map=k;save();const l=$('#load'),done=R3.maps[k];if(!done){l.style.opacity=1;l.hidden=false;$('#lt').textContent=MAPS[k].name+' wird aufgebaut'}
  try{await R3.loadMap(k,f=>l.querySelector('i').style.width=f*100+'%');if(P.map!=k)return;curMap=k;if(M)M.room=MAPS[k].room;}catch(e){console.error(e);$('#lt').textContent='Die Map konnte nicht geladen werden. Bitte die Seite neu laden.';return}
  l.style.opacity=0;setTimeout(()=>l.hidden=true,400)}
let curMap=null;

// ---- Eingabe ----
const cv=$('#c');
const setP=e=>{const w=innerWidth,h=innerHeight;ctrl.tx=e.clientX/w*2-1;ctrl.ty=1-(e.clientY-(e.pointerType=='touch'?56:0))/h*2};
let tid=null;
cv.addEventListener('pointerdown',e=>{snd.init();if(mode!='game'||paused)return;if(e.pointerType=='touch'){if(tid!=null)return;tid=e.pointerId}cv.setPointerCapture?.(e.pointerId);setP(e);
  const serve=M.phase=='ready'&&M.server==me;if(serve&&M.time-M.t0>.25){ctrl.px=ctrl.tx;ctrl.py=ctrl.ty;me.qx=null;me.z=null;me.pk=null;M.aim(me,cam.eye.slice(),rayOf(ctrl.tx,ctrl.ty),.01);M.hold();M.toss();return}if(e.pointerType!='touch')ctrl.btn=e.button==2?'cut':e.button==0?'top':ctrl.btn});
addEventListener('pointermove',e=>{if(e.pointerType=='touch'&&e.pointerId!=tid)return;const L=e.getCoalescedEvents?.();setP(L?.length?L[L.length-1]:e)});
const up=e=>{if(e.pointerType=='touch'){if(e.pointerId==tid)tid=null}else ctrl.btn=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(me&&mode=='game'&&M.assist==0){me.trim=clamp((me.trim||0)-Math.sign(e.deltaY)*.035,-.6,.6);hint('Blattwinkel '+(me.trim>0?'+':'')+Math.round(me.trim*57)+'°');clearTimeout(ctrl.ht);ctrl.ht=setTimeout(()=>hint(''),900)}},{passive:true});
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(mode=='game'&&!paused){if(e.code=='Space'){e.preventDefault();snd.init();if(M.server==me)M.toss()}if(e.code=='Escape'||e.code=='KeyP')pauseDlg()}});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;ctrl.btn=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode=='game'&&!M?.net)pauseDlg()});
const tbs=()=>document.querySelectorAll('#tb button').forEach(b=>b.classList.toggle('on',ctrl.tog==b.dataset.m));
document.querySelectorAll('#tb button').forEach(b=>b.addEventListener('pointerdown',e=>{e.stopPropagation();ctrl.tog=ctrl.tog==b.dataset.m?null:b.dataset.m;tbs()}));

// ---- Online: Verbindung zum Hub-Server, Gegnersuche, Räume ----
// Jeder sieht sich selbst vorn. Der Server zählt Team 0 vorn, für Team 1 wird alles um 180 Grad gedreht (dreh).
const NZ={ws:null,phase:'',fl:0,ich:0,rtt:80,rs:[],tok:'',code:'',fr:0,zuletzt:0,off:[0,0,0]};
const gier=y=>NZ.fl?-y:y,dreh=v=>NZ.fl?[-v[0],v[1],-v[2]]:v,rund=v=>v.map(x=>Math.round(x*1e5)/1e5);
// Spieler-Nummer auf dem Server <-> Platz im eigenen Match
const platz=i=>{const q=M.doubles?2:1;return M.pl[(Math.floor(i/q)^NZ.fl)*q+i%q]};
const nsend=d=>{if(NZ.ws?.readyState==1)NZ.ws.send(JSON.stringify(d))};
function nstop(){const w=NZ.ws;NZ.ws=null;NZ.phase='';clearTimeout(NZ.uhr);clearInterval(NZ.ping);clearTimeout(NZ.neu);clearInterval(NZ.zaehl);if(w){w.onclose=w.onmessage=w.onerror=null;try{w.close(1000)}catch{}}}
function verbinde(pfad,q,wieder){
  const alt=NZ.ws;if(alt){alt.onclose=alt.onmessage=alt.onerror=null;try{alt.close(1000)}catch{}}clearInterval(NZ.ping);
  const u=new URL('/api/netzkante/'+pfad,location.href);u.protocol=u.protocol=='https:'?'wss:':'ws:';u.hash='';for(const k in q)u.searchParams.set(k,q[k]);
  let w;try{w=new WebSocket(u)}catch{return ohneNetz()}NZ.ws=w;let da=0;
  w.onopen=()=>{da=1;nsend({t:'hi',n:P.name,s:P.racket,m:P.R[q.q==2?2:1].mmr,k:NZ.tok});const p=()=>nsend({t:'p',c:Math.round(performance.now()),r:Math.round(NZ.rtt)});p();NZ.ping=setInterval(p,2000)};
  w.onmessage=e=>{if(NZ.ws==w)empfang(JSON.parse(e.data))};
  w.onclose=()=>{if(NZ.ws!=w)return;clearInterval(NZ.ping);NZ.ws=null;if(NZ.phase=='match')wiederholen();else if(!wieder)ohneNetz(da)}}
function ohneNetz(){nstop();dlg('Keine Verbindung',[el('p','Der Online-Server ist gerade nicht erreichbar. Prüfe deine Verbindung und versuch es noch einmal.')],[['Zum Menü',menu,1]])}
// Mitten im Match abgerissen: 15 Sekunden lang neu verbinden, danach zählt es als verlassen
function wiederholen(){if(!NZ.ab){NZ.ab=performance.now();hint('Verbindung verloren, verbinde neu …')}
  if(performance.now()-NZ.ab>15500){NZ.ab=0;return netzEnde(1,'selbst')}
  NZ.neu=setTimeout(()=>{if(NZ.phase=='match'){verbinde('raum',{c:NZ.code},1)}},NZ.ab&&performance.now()-NZ.ab<300?200:1500)}

function suche(q,rk){nstop();ranked=0;NZ.phase='suche';NZ.tok='';const t0=performance.now(),z=el('p','Suche Gegner … 0 s'),n=el('p',''),bot=rk&&!zu(q);
  const b=[];if(bot)b.push(['Sofort gegen Bot',()=>{nstop();startBot()},1]);b.push(['Abbrechen',()=>{nstop();menu()},!bot]);
  dlg(rk?'Ranked '+q+' gegen '+q:q+' gegen '+q+' online',[z,n],b);NZ.info=n;
  NZ.zaehl=setInterval(()=>{const s=Math.floor((performance.now()-t0)/1000);z.textContent='Suche Gegner … '+s+' s';if(bot&&s>=10&&NZ.phase=='suche'){$('#dlg').hidden=true;nstop();startBot()}},500);
  verbinde('suche',{q,r:rk?1:0})}
const neuTok=()=>NZ.tok=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(36).padStart(2,'0')).join('');
function raumNeu(){nstop();ranked=0;NZ.phase='raum';neuTok();dlg('Raum',[el('p','Raum wird erstellt …')],[['Abbrechen',()=>{nstop();menu()},1]]);verbinde('neu',{q:P.mode[0],z:P.sets,k:P.map})}
function raumRein(c){c=String(c).toUpperCase().replace(/[^A-Z]/g,'');if(c.length!=4){hinweis('Der Code hat vier Buchstaben.');return}nstop();ranked=0;NZ.phase='raum';neuTok();dlg('Raum '+c,[el('p','Verbinde …')],[['Abbrechen',()=>{nstop();menu()},1]]);verbinde('raum',{c})}
const hinweis=t=>dlg('Raum',[el('p',t)],[['Okay',()=>{},1]]);

const GRUND={weg:'Diesen Raum gibt es nicht (mehr).',voll:'Der Raum ist voll oder das Spiel läuft schon.',code:'Der Code stimmt nicht.',fremd:'Dieses Match gehört anderen Spielern.'};
function empfang(m){
  if(m.t=='po'){const r=performance.now()-m.c;NZ.rtt=NZ.rtt*.7+clamp(r,5,500)*.3;if(m.r)NZ.rs=m.r;return}
  if(m.t=='fehler'){const im=NZ.phase=='match';nstop();if(im)return abbruch();return dlg('Das hat nicht geklappt',[el('p',GRUND[m.g]||'Gerade ist kein Platz frei. Versuch es gleich noch einmal.')],[['Zum Menü',menu,1]])}
  if(m.t=='q'){if(NZ.info)NZ.info.textContent=m.n>1?m.n+' Spieler suchen gerade.':'Sonst sucht gerade niemand.';return}
  if(m.t=='raum'){clearInterval(NZ.zaehl);NZ.phase='raum';NZ.tok=m.k;NZ.code=m.c;return verbinde('raum',{c:m.c})}
  if(m.t=='liste')return raumListe(m);
  if(m.t=='start')return netzStart(m);
  if(!M?.net)return;
  if(m.t=='nx')return naechster(m);
  if(m.t=='w'){const p=platz(m.i);if(p==me||M.phase=='rally')return;M.phase='toss';M.fx=0;M.b.p=dreh(m.p).slice();M.b.v=[0,2.85,0];M.b.w=[0,0,0];return}
  if(m.t=='r'){const p=platz(m.i);if(p!=me)p.tp=[dreh(m.p),[m.a[0],gier(m.a[1])]];return}
  if(m.t=='h'){const p=platz(m.i);if(p==me||mode!='game')return;const a=ballPos(),q=dreh(m.p);NZ.off=len(sub(a,q))<1.2&&M.phase!='ready'?sub(a,q):[0,0,0];
    p.pos=dreh(m.q).slice();p.tp=[p.pos.slice(),[m.a[0],gier(m.a[1])]];p.pitch=m.a[0];p.yaw=gier(m.a[1]);p.mode=m.m;p.show=.13;
    M.remoteHit(p,{p:q,v:dreh(m.v),w:dreh(m.w),k:m.k,im:m.im,sv:m.sv});return bremse()}
  if(m.t=='pt'){if(M.phase=='dead')return;M.slow=1;M.rally=m.ra;M.score=NZ.fl?[m.s[1],m.s[0]]:m.s.slice();const w=m.w^NZ.fl;M.score[w]--;return M.point(w,m.g,true)}
  if(m.t=='let'){if(M.phase!='let'){M.phase='let';ev('let',{})}return}
  if(m.t=='weg'){const p=platz(m.i);return say(p.name+' ist weg','Wartet bis zu 15 Sekunden')}
  if(m.t=='da')return say(platz(m.i).name+' ist zurück','');
  if(m.t=='end')return netzEnde(m.w<0?-1:m.w^NZ.fl,m.g);
  if(m.t=='noch'){if(NZ.noch)NZ.noch.textContent=m.n+' von '+M.pl.length+' wollen noch einmal.';return}
  if(m.t=='solo'){if(NZ.noch)NZ.noch.textContent='Ein Spieler ist gegangen.';NZ.solo=1}}

function raumListe(m){NZ.code=m.c;NZ.solo=0;const n=m.q*2,c=el('div',m.c,'code'),u=el('div',null,'rl');
  for(let i=0;i<n;i++){const d=el('div',null,m.sp[i]?'':'frei');d.append(el('small',m.q==2?'Team '+(i<2?1:2):'Spieler '+(i+1)),el('b',m.sp[i]?m.sp[i]+(i==m.i?' (du)':''):'Noch frei'));u.append(d)}
  const voll=m.sp.length==n,b=[];if(m.i==0&&m.q==2&&voll)b.push(['Spiel starten',()=>nsend({t:'start'}),1],['Teams mischen',()=>nsend({t:'mischen'})]);b.push(['Raum verlassen',()=>{nstop();menu()},!b.length]);
  dlg('Raum',[el('p','Diesen Code an deine Mitspieler geben:'),c,u,el('p',(MAPS[m.map]?.name||'')+' · '+(m.z==1?'1 Satz':'Best of '+m.z)+(voll&&m.i&&m.q==2?' · Der Gastgeber startet das Spiel.':''))],b)}

async function netzStart(m){
  NZ.phase='match';NZ.ab=0;NZ.solo=0;NZ.noch=null;NZ.code=m.c;NZ.tok=m.k;NZ.fr=m.fr;NZ.off=[0,0,0];const q=m.q;NZ.fl=Math.floor(m.i/q);NZ.ich=m.i;$('#dlg').hidden=true;$('#vs').hidden=true;clearInterval(NZ.zaehl);
  M=null;show=null;pts=[];rings=[];bolts=[];trail=[];const pl=[];for(let t=0;t<2;t++)for(let i=0;i<q;i++){const j=(t^NZ.fl)*q+i,s=m.sp[j];pl.push({bot:false,level:.5,name:j==m.i?'Du':s.n,skin:j==m.i?P.racket:RK[s.s]?s.s:'r_klassik',mm:s.m,mode:'drive'})}
  const R=MAPS[m.map].room,z=Math.min(R.z0,R.z1),nm=new Match({net:1,doubles:q==2,bestOf:m.z,players:pl,assist:1,room:{x:R.x,z0:z,z1:z},on:ev});nm.firstServer=m.f^NZ.fl;nm.newPoint();
  M=nm;M.kind='game';M.fr=m.fr;M.q=q;M.tot=[0,0];M.slow=1;me=M.P(0,m.i%q);for(const p of M.pl){p.vis=p.pos.slice();p.roll=0;p.flip=0}
  const op=M.pl.filter(p=>p.team);M.oppElo=Math.round(op.reduce((a,p)=>a+p.mm,0)/op.length);M.oppName=op.map(p=>p.name).join(' / ');ranked=m.r?q:0;
  dress();mode='game';paused=true;NZ.warte=1;$('#menu').hidden=true;$('#hud').hidden=false;$('#tb').hidden=!touch;ctrl.tog=null;tbs();hud();document.body.classList.add('play');
  if(ranked){P.live={q,opp:M.oppElo};save()}
  versus(op,()=>{});const eig=P.map;await toMap(m.map);P.map=eig;save();if(M==nm)M.room={x:R.x,z0:z,z1:z};nsend({t:'bereit'})}

// Neuer Punkt laut Server, gleicht nebenbei den ganzen Stand ab
function naechster(m){if(NZ.warte){NZ.warte=0;$('#vs').hidden=true;paused=false;if(!P.seen){P.seen=1;save()}}NZ.ab=0;M.slow=1;NZ.off=[0,0,0];hint('');
  if(!m.s){if(M.phase!='dead')M.pending={done:true,setWon:M.sets[0]>M.sets[1]?0:1};M.next();return}
  const f=a=>NZ.fl?[a[1],a[0]]:a.slice();M.score=f(m.s);M.sets=f(m.z);M.setNo=m.n;M.firstServer=m.f^NZ.fl;M.newPoint();hud()}

// Der wegfliegende Ball läuft etwas langsamer, damit er drüben ankommt, wenn auch der Schlag des Gegners hier ankommt
function bremse(){const h=M.hitter;M.slow=1;if(h==me)return;const nr=p=>{const q=M.doubles?2:1;return(p.team^NZ.fl)*q+p.i},r=p=>NZ.rs[nr(p)]??80,D=(r(h)+(M.last==me?NZ.rtt:0))/1000*NTS;
  const pa=path(M.b,1.8,.008,M.room),s=h.team?-1:1,e=pa.bn.find(e=>e.s==s);if(!e)return;const T=e.i*pa.dt+.2;M.slow=clamp(T/(T+D),.5,1)}
const ballPos=()=>{const b=M.b;if(!M.net)return b.p;const f=M.phase=='ready'?0:(M.fx||0);return[0,1,2].map(i=>b.p[i]+b.v[i]*f+NZ.off[i])};
function netzTick(dt){ // Schläger der anderen nachführen, eigenen melden
  const k=1-Math.exp(-dt*18),o=Math.exp(-dt/.06);NZ.off=NZ.off.map(v=>v*o);
  for(const p of M.pl)if(p!=me){p.show=Math.max(0,(p.show||0)-dt);if(p.tp&&!p.show){p.pos=p.pos.map((v,i)=>lerp(v,p.tp[0][i],k));p.pitch=lerp(p.pitch,p.tp[1][0],k);p.yaw=lerp(p.yaw,p.tp[1][1],k)}}
  if(T-NZ.zuletzt>.066&&mode=='game'&&!paused){NZ.zuletzt=T;nsend({t:'r',p:dreh(me.pos).map(x=>+x.toFixed(3)),a:[+me.pitch.toFixed(2),+gier(me.yaw).toFixed(2)]})}}
function netzEv(k,e){ // eigene Aktionen melden
  if(k=='toss'&&e==me)nsend({t:'w',p:rund(dreh(M.b.p))});
  if(k=='hit'&&e.pl==me){const b=M.b,h=me.pos.map((v,i)=>v+(me.snap?.[i]||0));b.p=rund(b.p);b.v=rund(b.v);b.w=rund(b.w);M.fx=0;nsend({t:'h',p:dreh(b.p),v:dreh(b.v),w:dreh(b.w),q:rund(dreh(h)),a:[+me.pitch.toFixed(3),+gier(me.yaw).toFixed(3)],m:me.mode,im:+e.imp.toFixed(1)});bremse()}}

// Ende ohne letzten Punkt: jemand ist gegangen, oder es kam nie zustande (-1)
function abbruch(){const im=M?.net;delete P.live;save();nstop();ranked=0;$('#vs').hidden=true;paused=false;if(im)menu();dlg('Match abgebrochen',[el('p','Das Match kam nicht zustande oder der Server wurde neu gestartet. Es zählt nicht.')],[['Zum Menü',menu,1]])}
function netzEnde(w,g){if(!M?.net||mode=='end')return;if(w<0)return abbruch();$('#dlg').hidden=true;$('#vs').hidden=true;paused=false;NZ.warte=0;M.over=true;M.vorzeitig=g=='selbst'?'Deine Verbindung war zu lange weg.':w==0?'Der Gegner hat das Match verlassen.':'Dein Partner hat das Match verlassen.';if(g=='selbst'||!NZ.fr)nstop();finish(w==0)}
function nochmal(){if(NZ.solo||NZ.ws?.readyState!=1){nstop();menu();return hinweis('Der Raum ist nicht mehr vollständig. Erstelle einen neuen.')}
  NZ.noch=el('p','Warte auf die anderen …');dlg('Revanche',[NZ.noch],[['Raum verlassen',menu,1]]);nsend({t:'nochmal'})}

// ---- Schleife ----
function spinBall(w,dt){const a=len(w)*dt;if(a<1e-5)return;const k=norm(w),c=Math.cos(a),s=Math.sin(a),t=1-c,[x,y,z]=k,r=[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c],o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*3+j]=r[i*3]*bm[j]+r[i*3+1]*bm[3+j]+r[i*3+2]*bm[6+j];bm=o}
const rayOf=(x,y)=>{const f=norm(sub(cam.at,cam.eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f),k=Math.tan(cam.fov/2),q=innerWidth/innerHeight;return[0,1,2].map(i=>f[i]+r[i]*x*k*q+u[i]*y*k)};
function tick(dt){
  T+=dt;R3.T=T;R3.pulse=Math.max(0,R3.pulse-dt*.9);R3.hit[3]+=dt;shake=Math.max(0,shake-dt*3);
  if(M&&!paused&&mode!='end'||M&&mode=='end'){
    const ts=ranked||M.net||M.kind!='game'?.82:P.speed/100,d=dt*ts,n=Math.max(1,Math.ceil(d/.009)),h=d/n;
    if(me&&mode=='game'){me.force=keys.KeyW||keys.ArrowUp?'top':keys.KeyS||keys.ArrowDown?'cut':ctrl.btn||ctrl.tog||null;}
    const x0=ctrl.px??ctrl.tx,y0=ctrl.py??ctrl.ty,ce=cam.eye.slice();
    for(let i=1;i<=n&&mode!='end';i++){if(me){const f=i/n;M.aim(me,ce,rayOf(lerp(x0,ctrl.tx,f),lerp(y0,ctrl.ty,f)),h);if(M.server==me&&M.phase=='ready')M.hold()}M.tick(h);if(!M||mode=='menu'&&M.over)break}
    if(me){ctrl.px=ctrl.tx;ctrl.py=ctrl.ty;const v=Math.hypot(...(me.sv||[0,0]));if(v>4.5&&!ctrl.wh&&mode=='game'){ctrl.wh=1;snd.whoosh(v)}if(v<1.5)ctrl.wh=0}
    if(M.net)netzTick(dt);if(mode=='end'){step(M.b,dt,M.room,null)}
    spinBall(M.b.w,Math.min(dt,.02));
    if(M.phase!='ready'&&len(M.b.v)>1){trail.push([...ballPos()]);if(trail.length>16)trail.shift()}else trail.length=0;
    for(const p of M.pl){const bot=p.bot,k=bot?1-Math.exp(-dt*(M.hitter==p?26:10)):1;if(p==me)p.vis=p.pos.map((v,i)=>v+(p.snap?.[i]||0));else p.vis=p.vis.map((v,i)=>lerp(v,p.pos[i]+(bot&&i==1?Math.sin(T*1.7+p.i+p.team*2)*.012:0),k));
      const d=p.team?-1:1,hs=p==me&&P.hand=='l'?-1:1,side=clamp((p.pos[0]-(p==me?cam.eye[0]:(M.doubles?(p.i?-.45:.45)*d:0)))*d*hs*2.4+.25,-1,1);
      p.bh=p.bh?side<.12:side<-.16;p.roll=lerp(p.roll,-(p.bh?-1:1)*d*hs*1.05,1-Math.exp(-dt*11));p.flip=lerp(p.flip,p.bh?Math.PI:0,1-Math.exp(-dt*12));p.kick=Math.max(0,(p.kick||0)-dt)}
    if(M.doubles)turn();if(T-lastHit>2.5)$('#shot').style.opacity=0}
  if(!paused)showTick(dt);
  for(const a of[pts,rings,bolts])for(let i=a.length-1;i>=0;i--){const q=a[i];if(q.d>0){q.d-=dt;continue}q.t+=dt;if(q.t>q.l){a.splice(i,1);continue}if(q.w){const h=q.w[1],r=.08+h*.55,t=q.w[0]+q.t*(9-h*4);q.p=[q.o[0]+Math.cos(t)*r,TY+h*1.5*Math.min(1,q.t*2),q.o[2]+Math.sin(t)*r];continue}if(q.hole){const f=q.t/q.l,t=q.hole[0]+f*f*9,r=q.hole[1]*(1-f);q.p=[Math.cos(t)*r,1.35+q.hole[2]*(1-f),-.3+Math.sin(t)*r];continue}if(q.v){const k=Math.exp(-q.dr*dt);q.v[0]*=k;q.v[1]=q.v[1]*k-q.g*dt;q.v[2]*=k;q.p=addS(q.p,q.v,dt);if(q.p[1]<TY+.01&&q.v[1]<0&&onTable(q.p)&&q.p[1]>TY-.06){q.p[1]=TY+.01;q.v[1]*=-.35;q.v[0]*=.6;q.v[2]*=.6}}}
  // Kamera
  const pt=innerWidth<innerHeight*.9;let e,a;
  if(mode=='game'||mode=='end'){const sx=clamp(me.pos[0],-1.6,1.6)*.24;cam.fov=pt?1.06:.76;e=[lerp(cam.eye[0],sx,1-Math.exp(-dt*3.5)),pt?1.82:1.62,pt?4.15:3.78];a=[e[0]*.45,pt?.62:.74,-.55];if(mode=='end'){const t=T-endT,k=sm(t/1.4),q=calm?0:t*.16,o=[Math.sin(q)*3.6,1.9,Math.cos(q)*3.6];e=e.map((v,i)=>lerp(v,o[i],k));a=[lerp(a[0],0,k),lerp(a[1],1.05,k),lerp(a[2],-.3,k)]}if(shake>0){e[0]+=Math.sin(T*70)*.006*shake;e[1]+=Math.cos(T*83)*.006*shake}cam.ox=0;cam.oy=0}
  else{cam.fov=pt?1.0:.74;const s=calm?0:Math.sin(T*.13);e=[1.75*s+.4,1.62+.12*Math.sin(T*.21),3.7-.25*Math.abs(s)];a=[0,.82,-.35];const wide=innerWidth>900;cam.ox=wide?.30:0;cam.oy=pt?.55:0}
  cam.eye=e;cam.at=a}
function strip(out,pts,w,col){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],d=sub(b,a);if(len(d)<1e-4)continue;const s=norm(cross(d,sub(cam.eye,b))),f0=(i-1)/pts.length,f1=i/pts.length,p=(q,k,f)=>{const o=addS(q,s,k*w*f);out.push(o[0],o[1],o[2],col[0],col[1],col[2],f*f*.55,0,0)};p(a,-1,f0);p(a,1,f0);p(b,-1,f1);p(b,-1,f1);p(a,1,f0);p(b,1,f1)}}
function ring(out,r){if(r.t<0)return;const f=r.t/r.l,R=r.r*(1-(1-f)**2),w=r.r*.10*(1-f)+.004,a=r.a*(1-f),N=40;for(let i=0;i<N;i++){const p=(j,k)=>{const t=j/N*6.2832,q=R+k*w;out.push(r.p[0]+Math.cos(t)*q,r.p[1],r.p[2]+Math.sin(t)*q,...r.c,k?0:a,0,0)};for(const s of[-1,1]){p(i,0);p(i+1,0);p(i,s);p(i,s);p(i+1,0);p(i+1,s)}}}
function frame(){
  if(!curMap||!M||!trophy)return;const dyn=[],triA=[],pt=[],ptA=[],shop=mode=='menu'&&shopView&&(cat=='racket'||cat=='ball'),bare=mode=='menu'&&shopView&&!shop;
  showDyn(dyn);if(!shop&&!bare)for(const p of M.pl){if(hideM.has(p))continue;const o=rk(p.skin),s=p.bot?1.12:1.08;dyn.push({...o,M:racketM(p,s)})}
  const b=M.b;
  if(shop){const f=norm(sub(cam.at,cam.eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f),wide=innerWidth>900,c=addS(addS(cam.eye,f,.62),u,.012),id=RK[view]?view:P.racket;const a=T*.7,x=[0,1,2].map(i=>r[i]*Math.cos(a)+f[i]*Math.sin(a)),z=cross(x,u);dyn.push({...rk(id),M:mat4.basis(x,u,z,c),noShadow:1});const bo=ballObj(BL[view]?view:P.ball),bp=addS(addS(c,r,.115),u,-.075+Math.abs(Math.sin(T*2.4))*.03);dyn.push({...bo,M:mat4.basis([Math.cos(T),0,Math.sin(T)],[0,1,0],[-Math.sin(T),0,Math.cos(T)],bp),noShadow:1})}
  else if(!bare&&mode!='end'){dyn.push({...bobj,M:new Float32Array([bm[0],bm[3],bm[6],0,bm[1],bm[4],bm[7],0,bm[2],bm[5],bm[8],0,...ballPos(),1])});
    const t=trail.length>2?topspin(M.last?.team||0):0,c=BL[P.ball].t=='rb'?[0,1,2].map(i=>.7+.7*Math.cos(6.283*(T*.9+i/3))):BL[P.ball].t,q=Math.min(1,len(b.v)/14);strip(triA,trail,.017,c.map((x,i)=>x*q*(BL[P.ball].e?1.6:.8)));
    // Zielhilfe: wo springt der Ball auf deiner Seite auf
    if(me&&mode=='game'&&M.assist==2&&M.hitter==me&&M.bn==0&&(M.phase=='rally'||M.phase=='serve')&&me.path){const e=me.path.bn.find(e=>e.s==1);if(e){const q=me.path.pts[e.i];ring(triA,{p:[q[0],TY+.004,q[2]],t:.5,l:1,r:.075,c:[1.4,.75,.25],a:1.3})}}}
  // Ring um den Ball, sobald du ihn schlagen kannst
  if(me&&mode=='game'&&M.assist&&M.hitter==me&&(M.phase=='rally'&&M.bn==1||M.phase=='toss'&&b.v[1]<.9))ptA.push(...ballPos(),1.6,.85,.3,.9,.17,4);
  showTri(triA);for(const r of rings)ring(triA,r);
  for(const l of bolts){if(l.t<0)continue;const k=1-l.t/l.l,c=l.c.map(x=>x*k);for(let i=1;i<l.a.length;i++){const s=[];strip(s,[l.a[i-1],l.a[i],l.a[i]],.02,c);const d=norm(cross(sub(l.a[i],l.a[i-1]),sub(cam.eye,l.a[i])));for(const w of[.014]){const v=(p,j)=>{const o=addS(p,d,j*w);triA.push(...o,...c,1,0,0)};v(l.a[i-1],-1);v(l.a[i-1],1);v(l.a[i],-1);v(l.a[i],-1);v(l.a[i-1],1);v(l.a[i],1)}}}
  for(const p of pts){if(p.d>0)continue;const f=1-p.t/p.l,g=p.add?p.gain:1;(p.add?ptA:pt).push(p.p[0],p.p[1],p.p[2],p.c[0]*g,p.c[1]*g,p.c[2]*g,p.add?f:Math.min(1,f*3),p.s*2,p.k)}
  R3.render({map:curMap,eye:cam.eye,at:cam.at,fov:cam.fov,ox:cam.ox,oy:cam.oy,dyn,triA,pt,ptA})}
let last=0,lastR=0,ft=16,fc=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;
  if(!document.hidden&&(P.gfx||'auto')=='auto'){ft=lerp(ft,dt*1000,.04);if(++fc>90){fc=0;if(ft>21&&R3.scale>.5)R3.scale=Math.max(.5,R3.scale-.12);else if(ft<15&&R3.scale<1)R3.scale=Math.min(1,R3.scale+.06)}}
  tick(M?.net?Math.min(.25,(t-lastR)/1000||dt):dt);lastR=t;frame()}
window.NK={P,get M(){return M},get mode(){return mode},ctrl,tick,frame,start,menu,toMap,R3,effect,setPage(p,c,v){page=p;if(c)cat=c;view=v||null;shopView=p=='shop'?1:0;draw()},NZ,ev,empfang,cam,win,dress,rayOf,get touch(){return touch},setup,pts};
if(P.gfx=='lo')R3.scale=.6;
// Während eines Ranked-Matches geschlossen: zählt als Niederlage
if(P.live){const l=P.live;ranked=l.q;M={oppElo:l.opp,oppName:'Abgebrochen',sets:[0,0]};mmrChange(false);M=null;ranked=0;save()}
loadP.then(()=>toMap(P.map)).then(()=>{if(!curMap)return;menu();if(!location.hash.includes('test'))requestAnimationFrame(loop)}).catch(e=>{console.error(e);$('#lt').textContent='Laden fehlgeschlagen. Bitte die Seite neu laden.'});
}
