// ===== Spiel: Steuerung, Menü, Ranked, Kosmetik, Ton (Grundgerüst aus Netzkante) =====
{
const $=s=>document.querySelector(s),ls={get(){try{return JSON.parse(localStorage.getItem('federleicht')||'{}')}catch{return{}}},set(v){try{localStorage.setItem('federleicht',JSON.stringify(v))}catch{}}};
const P=Object.assign({coins:0,own:['r_klassik','r_blau','b_weiss','b_nylon','e_federn','s_std','t_map','t_gruen','t_blau','n_std','n_weiss','w_regen','o_rot','o_blau'],racket:'r_klassik',ball:'b_weiss',fx:'e_federn',tab:'t_map',net:'n_std',win:'w_regen',spur:'s_std',out:'o_rot',map:'halle',mode:'1',q:1,lvl:1,sets:3,pkt:11,help:1,speed:82,vol:70,hand:'r',haut:2,fris:0,haarf:1,nr:1+Math.floor(Math.random()*99),seen:0,best:0},ls.get());
P.R??={1:{mmr:250,n:0,w:0,streak:0,peak:0,log:[]},2:{mmr:250,n:0,w:0,streak:0,peak:0,log:[]}};
// Ranggrenzen: Bronze bis Gold verteilen sich auf 0 bis BOTMAX (hier füllen Bots die Suche auf), ab Platin zählt nur noch online
const BOTMAX=1150,TH=[0,130,260,380,510,640,770,900,1020,...Array.from({length:12},(_,i)=>1150+i*50)],botLvl=m=>.03+.97*clamp(m/BOTMAX,0,1);
P.v=1;P.name||='Spieler '+(100+Math.floor(Math.random()*900));const zu=q=>P.R[q].mmr>=BOTMAX;
const save=()=>ls.set(P);if(!MAPS[P.map])P.map='halle';
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const LV=[['Einsteiger',0],['Hobby',290],['Verein',575],['Profi',860],['Weltklasse',1150]];
const NAMES='Ehren,Simsel,Atash,Yardi1909,CJMCDO1,iSheep,Cherios,Nilsssss,Moxie1234,M1CA,L1_Kui,Magico,xLeno,Tobinho,Kryptic7,zAyn,Pommes44,JannikHD,SmashLord,Velo,Rayo,ItzMilo,Kekz,Dario2k,Ghosty,Lenny_L,Smashii,ayoFinn,Brezel09,Nova,luk4s,Zyro,Keanu_x,Waffel,Mr_Dropshot,Eneskaan,oJuli,Flippy,Sn4ck,Vexo,Lumi,Jxnas,Panda3000,Rico187,Sushi,qTim,Blitzo,Marlo.exe,Ozan53,FederPeter,Nico_tt,Fynnnn,Banane7,Kiyo,Taro,Skylar,Clara_C,Mango,xXPauliXx,Aresss,yLuca,Toastbrot,Drizzy04,Emre61,Lxna,Knusper,Zeph,Hannes_H,Tschako,Maxxi99,Eule,vLarry,Nudel,Domi1k,Capri_Jonas,Leviii,Kobra11,Pixelpaul,Netzroller,Raven,Schnitzl,S4mu,Oskarrr,Blobbi,Finessa,Ilyas10,Ketchup,Joker_07,Miraaa'.split(',');
// Ränge: je 150 MMR, drei Divisionen zu 50
const PLACE=5,TI=[['Bronze','#eab083','#b06a38','#6e3d1c'],['Silber','#f4f7fa','#aab6c4','#66727f'],['Gold','#ffe28a','#e9ae2c','#94650e'],['Platin','#b9fff2','#45bfb0','#1b6e6a'],['Diamant','#cfe6ff','#5b9dff','#2450a8'],['Meister','#ffc1d3','#df3f74','#7d1740'],['Großmeister','#ffe0a8','#ff6a2b','#a51e1e']];
const rankOf=m=>{let j=TH.length-1;while(j&&m<TH[j])j--;const t=Math.floor(j/3),i=j%3,next=TH[j+1]??null;return{t,i,n:TI[t][0]+' '+['III','II','I'][i],p:next?clamp((m-TH[j])/(next-TH[j]),0,1):1,next}};
const peakTier=()=>Math.max(-1,...[1,2].map(q=>P.R[q].n>=PLACE?rankOf(P.R[q].peak).t:-1));
// Abzeichen: in Blender gerenderte Medaillen, je Rang eigene Form, je Stufe eigene Ziffer und Flügel. n = 1 (III) bis 3 (I)
function badge(t,n,s=96){const e=document.createElement('span'),i=new Image;e.className='bdg';i.src='./'+(t<0?'rang_ohne':'rang_'+t+'_'+(n||1))+'.webp';i.width=i.height=s;i.alt=t<0?'Noch ohne Rang':TI[t][0]+' '+['III','II','I'][(n||1)-1];e.append(i);return e}
const myBadge=(q,s)=>{const r=P.R[q],k=rankOf(r.mmr);return r.n<PLACE?badge(-1,0,s):badge(k.t,k.i+1,s)},rankName=q=>P.R[q].n<PLACE?'Platzierung '+P.R[q].n+'/'+PLACE:rankOf(P.R[q].mmr).n;

// ---- Kosmetik: verändert nur das Aussehen, nie die Physik ----
// Schläger: Farben je Teil (rahmen, rahmenB, schaft, griff, kappe, saiten, zier, zierB), s Form, m Muster der Bespannung, p2 zweite Farbe, g Leuchten der Bespannung,
// x = {Teil:[Rauheit, Metall, Muster, Leuchten]}. c legt die Seltenheit fest: bis 200 gewöhnlich, bis 400 selten, bis 700 episch, bis 1200 legendär, darüber mythisch
const metall=[.2,1,0,0],glanz=[.14,.35,0,0],leucht=g=>[.35,0,0,g];
const RK={
 r_klassik:{n:'Klassik',c:0,s:'iso',rahmen:'#d6202c',rahmenB:'#ffffff',schaft:'#23262d',griff:'#1b1d22',kappe:'#d6202c',saiten:'#f2f4f0'},
 r_blau:{n:'Tiefblau',c:0,s:'iso',rahmen:'#1a56c4',rahmenB:'#e8edf4',schaft:'#1b1f2b',griff:'#f0f2f4',kappe:'#1a56c4',saiten:'#eef2f7'},
 r_gruen:{n:'Hallengrün',c:100,s:'iso',rahmen:'#128a5a',rahmenB:'#0b0d10',schaft:'#0b0d10',griff:'#0b0d10',kappe:'#128a5a',saiten:'#d8ffe9'},
 r_gelb:{n:'Zitrone',c:100,s:'iso',rahmen:'#f4d21c',rahmenB:'#1b1d22',schaft:'#1b1d22',griff:'#1b1d22',kappe:'#f4d21c',saiten:'#ffffff'},
 r_lila:{n:'Flieder',c:100,s:'oval',rahmen:'#8a5ad8',rahmenB:'#e6d8ff',schaft:'#2b1f45',griff:'#e6d8ff',kappe:'#8a5ad8',saiten:'#f4eeff'},
 r_rosa:{n:'Himbeere',c:100,s:'iso',rahmen:'#e83a7a',rahmenB:'#ffd0e0',schaft:'#ffffff',griff:'#ffffff',kappe:'#e83a7a',saiten:'#ffe6ef'},
 r_minze:{n:'Pfefferminz',c:120,s:'oval',rahmen:'#5fd4b0',rahmenB:'#ffffff',schaft:'#ffffff',griff:'#3c4650',kappe:'#5fd4b0',saiten:'#ffffff'},
 r_nacht:{n:'Mattschwarz',c:150,s:'iso',rahmen:'#17181c',rahmenB:'#3a3e46',schaft:'#17181c',griff:'#17181c',kappe:'#3a3e46',saiten:'#2a2d33',x:{rahmen:[.75,0,0,0]}},
 r_orange:{n:'Abendsonne',c:150,s:'iso',rahmen:'#ff7a1c',rahmenB:'#ffd23f',schaft:'#5a1f10',griff:'#f4e8d8',kappe:'#ff7a1c',saiten:'#fff2dc'},
 r_holz:{n:'Dachbodenfund',c:200,s:'oval',rahmen:'#b8824a',rahmenB:'#7a4a22',schaft:'#a8743c',griff:'#6b3a20',kappe:'#7a4a22',saiten:'#efe2c0',x:{rahmen:[.55,0,21,0],schaft:[.55,0,21,0]}},
 r_hex:{n:'Sechskant',c:250,s:'hex',rahmen:'#0f9c8a',rahmenB:'#f4d21c',schaft:'#14212a',griff:'#14212a',kappe:'#f4d21c',saiten:'#eafffb'},
 r_schild:{n:'Bollwerk',c:250,s:'schild',rahmen:'#24427a',rahmenB:'#e3b341',schaft:'#1a2540',griff:'#3a2417',kappe:'#e3b341',saiten:'#e8edf4',x:{rahmenB:metall,kappe:metall}},
 r_logo:{n:'Volltreffer',c:300,s:'iso',rahmen:'#f3efe4',rahmenB:'#c8232e',schaft:'#c8232e',griff:'#f3efe4',kappe:'#c8232e',saiten:'#ffffff',m:1,p2:'#e8202c'},
 r_herz:{n:'Herzblut',c:300,s:'herz',rahmen:'#d3123a',rahmenB:'#ff8aa5',schaft:'#7a0a22',griff:'#ffd0da',kappe:'#d3123a',saiten:'#ffe0e8',m:2,p2:'#ff3a6a'},
 r_stern:{n:'Fünfzack',c:350,s:'stern',rahmen:'#f2b01e',rahmenB:'#fff3c4',schaft:'#1b1b1f',griff:'#1b1b1f',kappe:'#f2b01e',saiten:'#fff8e0',m:4,p2:'#ffcf3f',x:{rahmen:[.25,.7,0,0]}},
 r_wolke:{n:'Wolke sieben',c:350,s:'wolke',rahmen:'#f4f8fc',rahmenB:'#9cc6ea',schaft:'#6fb1e6',griff:'#f4f8fc',kappe:'#6fb1e6',saiten:'#d8ecff'},
 r_klatsche:{n:'Fliegenklatsche',c:350,s:'klatsche',rahmen:'#19b6c9',rahmenB:'#19b6c9',schaft:'#c9ccd2',griff:'#19b6c9',kappe:'#0e8896',saiten:'#19b6c9',x:{schaft:metall,rahmen:[.45,0,0,0]}},
 r_blatt:{n:'Birkenblatt',c:350,s:'blatt',rahmen:'#4f8f2e',rahmenB:'#7a5a2a',schaft:'#7a5a2a',griff:'#5a4020',kappe:'#4f8f2e',saiten:'#b8e06a',zier:'#6fb03a',x:{schaft:[.6,0,21,0]}},
 r_kescher:{n:'Kescher',c:400,s:'kescher',rahmen:'#2f8a4f',rahmenB:'#c9a24a',schaft:'#8a5a34',griff:'#1d3a28',kappe:'#2f8a4f',saiten:'#e8f2ea',x:{schaft:[.55,0,21,0],rahmenB:metall}},
 r_pfanne:{n:'Spiegelei',c:400,s:'pfanne',rahmen:'#2b2e34',rahmenB:'#3a3e46',schaft:'#2b2e34',griff:'#6a3f22',kappe:'#8a5630',saiten:'#000000',zier:'#f6f3ea',zierB:'#f2a21c',x:{rahmen:[.35,.75,0,0],schaft:metall,zierB:[.2,0,0,0],zier:[.3,0,0,0]}},
 r_karbon:{n:'Karbon',c:450,s:'iso',rahmen:'#2a2d34',rahmenB:'#d81e2c',schaft:'#2a2d34',griff:'#17181c',kappe:'#d81e2c',saiten:'#d81e2c',x:{rahmen:[.28,.5,22,0],schaft:[.28,.5,22,0]}},
 r_gem:{n:'Rohdiamant',c:500,s:'gem',rahmen:'#7fd6f0',rahmenB:'#dff3fa',schaft:'#dfe6ee',griff:'#14323f',kappe:'#7fd6f0',saiten:'#e6faff',zier:'#bfefff',x:{rahmen:[.08,.6,0,.15],zier:[.08,.6,0,.4],schaft:metall}},
 r_donut:{n:'Süßkram',c:500,s:'donut',rahmen:'#d99a55',rahmenB:'#c98544',schaft:'#ffd0e4',griff:'#7a3b5a',kappe:'#f56ba8',saiten:'#fff0f6',zier:'#f56ba8',zierB:'#ffffff',x:{rahmen:[.6,0,0,0],zier:[.16,0,0,0],zierB:[.3,0,60,0]}},
 r_katze:{n:'Miezekatze',c:550,s:'katze',rahmen:'#e08a3a',rahmenB:'#8f4212',schaft:'#e08a3a',griff:'#8f4212',kappe:'#121316',saiten:'#ffe6cc',zier:'#f2a2a8',zierB:'#7fc832',x:{rahmen:[.85,0,24,0],zierB:[.08,0,0,.15]},p2:'#a85418'},
 r_hai:{n:'Haialarm',c:600,s:'hai',rahmen:'#5a7f9c',rahmenB:'#dfe8ee',schaft:'#3c586e',griff:'#2a3f50',kappe:'#dfe8ee',saiten:'#c03040',zier:'#ffffff',zierB:'#0e1114'},
 r_blume:{n:'Kirschblüte',c:600,s:'blume',rahmen:'#ff7fb0',rahmenB:'#ffd23f',schaft:'#4f9a3a',griff:'#3c7a2c',kappe:'#ff7fb0',saiten:'#fff2a8',zier:'#ffb0d0',zierB:'#ffd23f'},
 r_gitarre:{n:'Zugabe',c:650,s:'gitarre',rahmen:'#8a3a14',rahmenB:'#f2d9a0',schaft:'#2a1a10',griff:'#2a1a10',kappe:'#2a1a10',saiten:'#e8b060',zier:'#c8682a',zierB:'#15110e',x:{rahmen:[.2,.1,21,0],rahmenB:metall}},
 r_neon:{n:'Neonrand',c:650,s:'iso',rahmen:'#ff5a1f',rahmenB:'#ffffff',schaft:'#17181d',griff:'#17181d',kappe:'#ff5a1f',saiten:'#ff8a4a',g:.5,x:{rahmen:leucht(5),kappe:leucht(3)}},
 r_krone:{n:'Kronjuwel',c:700,s:'krone',rahmen:'#f0b32c',rahmenB:'#b0122a',schaft:'#b0122a',griff:'#2a0a12',kappe:'#f0b32c',saiten:'#ffe9b0',zier:'#d6202c',zierB:'#5b9dff',x:{rahmen:metall,kappe:metall,zier:[.08,.3,0,.5],zierB:[.08,.3,0,.5]}},
 r_nachtkatze:{n:'Kater Mitternacht',c:700,s:'katze',rahmen:'#15161d',rahmenB:'#3c3f55',schaft:'#15161d',griff:'#15161d',kappe:'#ffd21f',saiten:'#3c3f66',zier:'#8a5a78',zierB:'#ffd21f',x:{zierB:leucht(3.5)}},
 r_matrix:{n:'Quellcode',c:800,s:'iso',rahmen:'#22ff6a',rahmenB:'#0a140e',schaft:'#0a140e',griff:'#0a140e',kappe:'#22ff6a',saiten:'#0c5a2a',p2:'#22ff6a',m:37,g:2.6,x:{rahmen:leucht(2.6)}},
 r_wasser:{n:'Riffwasser',c:800,s:'oval',rahmen:'#ff7a5c',rahmenB:'#ffe2b0',schaft:'#f0cf98',griff:'#0b86a8',kappe:'#ff7a5c',saiten:'#0f86b8',p2:'#19b8c8',m:38,g:1.2},
 r_eq:{n:'Bassline',c:850,s:'hex',rahmen:'#ff3370',rahmenB:'#19e0ff',schaft:'#17181f',griff:'#17181f',kappe:'#19e0ff',saiten:'#2a2f4a',p2:'#19e0ff',m:42,g:2.4,x:{rahmen:leucht(3.4)}},
 r_retro:{n:'Neonküste',c:850,s:'iso',rahmen:'#ff3d9a',rahmenB:'#28e0ff',schaft:'#1c0b38',griff:'#1c0b38',kappe:'#28e0ff',saiten:'#5a20a0',p2:'#28e0ff',m:45,g:2.2,x:{rahmen:leucht(3.6),kappe:leucht(2)}},
 r_falter:{n:'Schmetterling',c:900,s:'falter',rahmen:'#1d1a2b',rahmenB:'#1d1a2b',schaft:'#1d1a2b',griff:'#1d1a2b',kappe:'#ff8a2b',saiten:'#ffe0b0',zier:'#ff8a2b',zierB:'#ffd766'},
 r_holo:{n:'Hologramm',c:900,s:'gem',rahmen:'#dfe6f2',rahmenB:'#ffffff',schaft:'#aab6cc',griff:'#dfe6f2',kappe:'#ffffff',saiten:'#ffffff',p2:'#ffffff',zier:'#ffffff',m:39,g:1.3,x:{rahmen:[.1,1,0,.2],schaft:metall,zier:metall}},
 r_zahnrad:{n:'Uhrwerk',c:950,s:'zahnrad',rahmen:'#c99a45',rahmenB:'#8a6a3a',schaft:'#6b4a24',griff:'#4a2a16',kappe:'#c99a45',saiten:'#e8c88a',zier:'#c98f3a',zierB:'#b9c0c9',x:{rahmen:metall,rahmenB:metall,schaft:metall,kappe:metall,zier:[.25,1,0,0],zierB:[.22,1,0,0]}},
 r_aurora:{n:'Polarnacht',c:1000,s:'oval',rahmen:'#5affc0',rahmenB:'#8a6bff',schaft:'#0c1f3e',griff:'#0c1f3e',kappe:'#8a6bff',saiten:'#16406a',p2:'#28ff9a',m:40,g:2,x:{rahmen:leucht(2.6)}},
 r_strom:{n:'Hochspannung',c:1050,s:'hex',rahmen:'#9fd0ff',rahmenB:'#ffd21f',schaft:'#1a2036',griff:'#1a2036',kappe:'#ffd21f',saiten:'#2a4a90',p2:'#5aa8ff',m:36,g:2.4,x:{rahmen:[.3,0,61,4]}},
 r_saturn:{n:'Ringplanet',c:1150,s:'saturn',rahmen:'#c8924a',rahmenB:'#e6c48e',schaft:'#1a1630',griff:'#1a1630',kappe:'#c8924a',saiten:'#8a5a30',p2:'#e0a868',m:35,g:1.1,zier:'#e6c48e',zierB:'#b8c4dc',x:{zier:[.35,.4,62,.25],zierB:[.7,0,61,.15]}},
 r_sonne:{n:'Sonnengott',c:1200,s:'sonne',rahmen:'#ffb020',rahmenB:'#ff7a14',schaft:'#d98a1c',griff:'#6a2408',kappe:'#ffcf4a',saiten:'#ffb84a',p2:'#ffb428',m:43,g:1.4,zier:'#ffc23a',zierB:'#ff7a14',x:{rahmen:[.2,.9,0,.6],zier:[.2,.9,0,.55],zierB:[.25,.7,0,.8],kappe:metall}},
 r_vulkan:{n:'Vulkanherz',c:1400,s:'schild',rahmen:'#ff6a14',rahmenB:'#241a17',schaft:'#241a17',griff:'#17100e',kappe:'#ff5a12',saiten:'#5a1a08',p2:'#ff4a0a',m:34,g:1.9,x:{rahmen:[.3,0,61,4],kappe:leucht(2.4)}},
 r_kristall:{n:'Splitterherz',c:1600,s:'kristall',rahmen:'#a878ff',rahmenB:'#d8c4ff',schaft:'#2a1a5c',griff:'#1a0f3e',kappe:'#a070ff',saiten:'#6a4ac0',p2:'#b48aff',m:35,g:1.2,zier:'#b48aff',zierB:'#7ab8ff',x:{rahmen:[.1,.4,0,1.6],zier:[.05,.15,61,1.5],zierB:[.05,.15,61,.9]}},
 r_phoenix:{n:'Phönix',c:1700,s:'fluegel',rahmen:'#ff7a1c',rahmenB:'#ffd766',schaft:'#3a0606',griff:'#3a0606',kappe:'#ffd766',saiten:'#a02008',p2:'#ff7a1c',m:52,g:1.4,zier:'#ff5a12',zierB:'#ffc23a',x:{rahmen:leucht(3.4),zier:[.4,0,0,1.1],zierB:[.3,0,0,1.5]}},
 r_nachtfluegel:{n:'Nachtschwinge',c:1800,s:'fluegel',rahmen:'#8a2be8',rahmenB:'#1c1226',schaft:'#1c1226',griff:'#140a1e',kappe:'#8a2be8',saiten:'#4a1a80',p2:'#a02cff',m:36,g:1.8,zier:'#1b1622',zierB:'#5a2a92',x:{rahmen:leucht(3.2),zier:[.4,.3,0,0],zierB:[.35,.3,0,.7]}},
 r_frostdrache:{n:'Frostdrache',c:1900,s:'drache',rahmen:'#1a5f8c',rahmenB:'#dff6ff',schaft:'#0f3a5a',griff:'#0f3a5a',kappe:'#dff8ff',saiten:'#2a7ab0',p2:'#bff0ff',m:47,g:1.5,zier:'#dff6ff',zierB:'#8affff',x:{rahmen:[.2,.3,0,0],zier:[.08,.2,0,.2],zierB:leucht(4.5)}},
 r_seraph:{n:'Seraph',c:2100,s:'fluegel',rahmen:'#ffe09a',rahmenB:'#e8b23c',schaft:'#e8b23c',griff:'#ffffff',kappe:'#e8b23c',saiten:'#fff0c0',p2:'#ffe9a8',m:43,g:1,zier:'#fbfaf6',zierB:'#f3d48a',x:{rahmen:[.2,.4,0,2.4],schaft:metall,kappe:metall,zier:[.55,0,0,.10],zierB:[.3,.8,0,.25]}},
 r_drache:{n:'Drachenfürst',c:2300,s:'drache',rahmen:'#5a0f0c',rahmenB:'#e0a030',schaft:'#2a0a08',griff:'#2a0a08',kappe:'#e0a030',saiten:'#a02a10',p2:'#ff8a1c',m:47,g:2,zier:'#e0a030',zierB:'#ffd21f',x:{rahmen:[.35,.2,0,0],zier:metall,rahmenB:metall,kappe:metall,zierB:leucht(5)}},
 r_silber:{n:'Silberklinge',rk:1,s:'iso',rahmen:'#dfe5ec',rahmenB:'#8794a3',schaft:'#dfe5ec',griff:'#39424f',kappe:'#dfe5ec',saiten:'#ffffff',x:{rahmen:metall,rahmenB:metall,schaft:metall,kappe:metall}},
 r_ranggold:{n:'Goldene Ära',rk:2,s:'hex',rahmen:'#e9ae2c',rahmenB:'#fff0b8',schaft:'#e9ae2c',griff:'#1b1b1f',kappe:'#e9ae2c',saiten:'#fff0c0',x:{rahmen:metall,rahmenB:metall,schaft:metall,kappe:metall}},
 r_platin:{n:'Platinkern',rk:3,s:'schild',rahmen:'#7ff5e4',rahmenB:'#cfeeea',schaft:'#cfeeea',griff:'#1b6e6a',kappe:'#7ff5e4',saiten:'#2a9a8c',p2:'#7ff5e4',m:38,g:.9,x:{rahmen:leucht(2.4),rahmenB:metall,schaft:metall}},
 r_diamant:{n:'Diamantschliff',rk:4,s:'gem',rahmen:'#9cc8ff',rahmenB:'#d8ecff',schaft:'#d8ecff',griff:'#123a8c',kappe:'#5b9dff',saiten:'#5b9dff',p2:'#d8ecff',m:39,g:1,zier:'#ffffff',x:{rahmen:[.1,.3,0,2.4],schaft:[.08,.9,0,0],zier:[.06,.8,0,.6]}},
 r_meister:{n:'Meisterstück',rk:5,s:'stern',rahmen:'#ff4d8a',rahmenB:'#e9ae2c',schaft:'#2a0a16',griff:'#2a0a16',kappe:'#e9ae2c',saiten:'#8a1a48',p2:'#ff4d8a',m:35,g:1.6,x:{rahmen:leucht(4.4),rahmenB:metall,kappe:metall}},
 r_gross:{n:'Sonnenkrone',rk:6,s:'krone',rahmen:'#f0b32c',rahmenB:'#5a0d0a',schaft:'#f0b32c',griff:'#5a0d0a',kappe:'#ffd766',saiten:'#c02a10',p2:'#ffb02e',m:52,g:1.6,zier:'#ff4a2a',zierB:'#ffe08a',x:{rahmen:[.18,1,0,.35],schaft:metall,kappe:metall,zier:[.08,.2,0,2],zierB:[.08,.2,0,2]}}};
// Federbälle: s Form, Farben je Teil (kork, band, feder, kiel, faden, ex1, ex2), t Farbe der Flugspur
const BL={
 b_weiss:{n:'Naturfeder',c:0,s:'feder',t:[1,1,1]},b_nylon:{n:'Nylon gelb',c:0,s:'nylon',t:[1.2,1.1,.4]},
 b_blau:{n:'Blaues Band',c:100,s:'feder',band:'#1a56c4',faden:'#8ab8ff',t:[.6,.85,1.3]},b_rosa:{n:'Rosa Federn',c:100,s:'feder',feder:'#ff9cc4',kiel:'#ffd0e4',band:'#e83a7a',t:[1.3,.6,.95]},b_mint:{n:'Minzfeder',c:120,s:'feder',feder:'#9ff0d0',kiel:'#e0fff4',band:'#0f8a6a',t:[.6,1.3,1]},
 b_orange:{n:'Nylon orange',c:120,s:'nylon',feder:'#ff8a2b',kiel:'#ff7a12',faden:'#ff7a12',band:'#ffffff',t:[1.4,.7,.2]},b_rabe:{n:'Rabenfeder',c:200,s:'feder',feder:'#1c1e26',kiel:'#4a4e5c',faden:'#d6202c',kork:'#d6202c',band:'#1c1e26',t:[.8,.8,1]},
 b_papagei:{n:'Papagei',c:300,s:'feder',feder:'#28c06a',kiel:'#ffd21f',faden:'#e83a2a',kork:'#e83a2a',band:'#1a7ae0',x:{feder:[.7,0,28,0]},p2:'#ffd21f',t:[.6,1.3,.5]},b_tulpe:{n:'Tulpe',c:350,s:'tulpe',t:[1.4,.5,.7]},b_zucker:{n:'Zuckerstange',c:300,s:'nylon',feder:'#ffffff',kiel:'#d6202c',faden:'#d6202c',kork:'#d6202c',band:'#ffffff',t:[1.3,.5,.5]},
 b_schirm:{n:'Regenschirm',c:450,s:'schirm',t:[1.1,.5,.5]},b_huhn:{n:'Küken',c:500,s:'huhn',t:[1.3,1.1,.4]},b_muffin:{n:'Cupcake',c:550,s:'muffin',x:{ex2:[.4,0,0,0]},t:[1.4,.7,1]},b_rakete:{n:'Raketenstart',c:650,s:'rakete',t:[1.6,.7,.2]},b_neon:{n:'Nachtspiel',c:600,s:'nylon',feder:'#30ffc0',kiel:'#30ffc0',faden:'#ffffff',kork:'#30ffc0',band:'#0a3a2c',x:{feder:leucht(1.6),kork:leucht(1.4),faden:leucht(2)},t:[.2,1.6,1.1]},
 b_gold:{n:'Goldfeder',c:800,s:'feder',feder:'#ffd766',kiel:'#fff0b8',faden:'#fff0b8',kork:'#e9ae2c',band:'#7a1a10',x:{feder:[.25,.9,0,.12],kork:metall,kiel:metall,faden:metall},t:[1.5,1.1,.3]},b_krone:{n:'Königsball',c:900,s:'krone',t:[1.5,1,.3]},b_qualle:{n:'Leuchtqualle',c:1000,s:'qualle',t:[1.1,.6,1.6]},b_feuer:{n:'Feuerball',c:1100,s:'feder',feder:'#5a1206',kiel:'#ffb03f',faden:'#ff5a12',kork:'#ff7a1c',band:'#2a0a06',p2:'#ff5a12',x:{feder:[.6,0,52,2.4],kork:leucht(2.5),faden:leucht(3)},t:[1.9,.6,.12]},
 b_kristall:{n:'Eissplitter',c:1200,s:'kristall',t:[.6,1.1,1.8]},b_blitz:{n:'Kugelblitz',c:1500,s:'feder',feder:'#0c1a44',kiel:'#8ac8ff',faden:'#8ac8ff',kork:'#bfe4ff',band:'#1a2a5a',p2:'#6ab4ff',x:{feder:[.4,0,36,2.6],kork:leucht(4),faden:leucht(4),kiel:leucht(2)},t:[.6,1.1,2.3]},b_galaxie:{n:'Sternenfeder',c:1800,s:'feder',feder:'#160a3a',kiel:'#c8a0ff',faden:'#ff8ad8',kork:'#8a5cff',band:'#0a0620',p2:'#a86bff',x:{feder:[.4,0,35,2.4],kork:[.1,.3,0,1.6],faden:leucht(2.5)},t:'rb'}};
// Spielfelder: k Muster in render.js, A/B Farben, L Linienfarbe, g Leuchten
const TB={t_map:{n:'Map-Standard',c:0,d:['#c98f55','#0f6b52','#4f8a2f','#24418a']},t_gruen:{n:'Turniermatte',c:0,A:'#0f6b4c',k:0},t_blau:{n:'Blaue Matte',c:0,A:'#154a9c',k:0},t_rot:{n:'Rote Matte',c:100,A:'#8c1c26',k:0},t_nacht:{n:'Schwarze Matte',c:100,A:'#17191f',k:0},t_lila:{n:'Violette Matte',c:100,A:'#4a2a7c',k:0},t_grau:{n:'Asphalt',c:120,A:'#4a5058',k:0},t_koralle:{n:'Koralle',c:150,A:'#c2543c',k:0},
 t_duell:{n:'Halb und halb',c:250,A:'#8c1c22',B:'#0d3f96',k:1},t_abend:{n:'Abendrot',c:300,A:'#0b2350',B:'#c2472a',k:2},t_streif:{n:'Rasenstreifen',c:300,A:'#1c5a34',B:'#2a7a48',k:12},t_holz:{n:'Alte Dielen',c:350,A:'#5a3414',k:7},t_welle:{n:'Höhenlinien',c:400,A:'#123a34',B:'#3f9c86',k:3},t_pixel:{n:'Pixelwiese',c:400,A:'#1d4a2a',B:'#5ca048',k:9},
 t_wabe:{n:'Bienenstock',c:500,A:'#3a2408',B:'#e0912a',k:4},t_karbon:{n:'Karbon',c:550,A:'#24272e',k:8,L:'#ff5a1f'},t_marmor:{n:'Marmorhalle',c:650,A:'#14211f',B:'#7d7357',k:5,L:'#e9c76a'},t_puls:{n:'Pulsringe',c:650,A:'#12163a',B:'#3d5be0',k:13},t_zen:{n:'Zengarten',c:500,A:'#8c7a58',B:'#c9b68c',k:27,L:'#f6efdc'},t_regen:{n:'Regentag',c:600,A:'#16283a',B:'#9cc4dc',k:21,g:.8},t_gitter:{n:'Neongitter',c:700,A:'#0a0d18',B:'#19c8ff',k:10,g:1.6,L:'#bff2ff'},t_all:{n:'Milchstraße',c:700,A:'#0c1034',B:'#7a2f9c',k:6,g:1.5},
 t_lagune:{n:'Lagune',c:800,A:'#05395c',B:'#0f8f9c',k:14,g:1,L:'#eafcff'},t_platine:{n:'Schaltkreis',c:850,A:'#06281a',B:'#35ff98',k:17,g:1.8,L:'#d8c07a'},t_retro:{n:'Neonautobahn',c:900,A:'#0e0524',B:'#ff2f9a',k:24,g:1.7,L:'#7fefff'},t_matrix:{n:'Datenstrom',c:950,A:'#020a06',B:'#18e85a',k:16,g:1.7,L:'#7dffae'},t_tanz:{n:'Tanzfläche',c:1000,A:'#06060a',B:'#ffffff',k:23,g:.38,L:'#ffffff'},t_eq:{n:'Mischpult',c:1000,A:'#0c0e16',B:'#18d8ff',k:18,g:.9,L:'#c8d4e6'},t_aurora:{n:'Nordlichtnacht',c:1100,A:'#061226',B:'#22f09a',k:15,g:1.5,L:'#dffff2'},t_lava:{n:'Lavabruch',c:1100,A:'#1b1312',B:'#ff5a12',k:11,g:3,L:'#ffd9a0'},
 t_warp:{n:'Lichtsprung',c:1300,A:'#04061a',B:'#5a9cff',k:25,g:2,L:'#cfe0ff'},t_fluss:{n:'Lavastrom',c:1500,A:'#1a0f0c',B:'#ff4208',k:19,g:2.6,L:'#ffcf9a'},t_spirale:{n:'Sternenstrudel',c:1700,A:'#080a26',B:'#8a5cff',k:22,g:1.6,L:'#e6dcff'},t_koi:{n:'Koiteich',c:1900,A:'#03201f',B:'#0a4c44',k:20,g:0,L:'#f2e6c8'},t_reaktor:{n:'Reaktorkern',c:2100,A:'#071018',B:'#19e8d0',k:26,g:1.7,L:'#c8fff6'}};
const NT={n_std:{n:'Turniernetz',c:0,N:'#2a1c14',T:'#f2f2ee'},n_weiss:{n:'Weißes Netz',c:0,N:'#d8dce0',T:'#f0f0f0'},n_rot:{n:'Rotes Band',c:80,N:'#1a1c20',T:'#d0202c'},n_blau:{n:'Blaues Netz',c:80,N:'#1a4fb0',T:'#f0f0f0'},n_gruen:{n:'Grünes Netz',c:100,N:'#1d6b41',T:'#f0f0f0'},n_nacht:{n:'Mitternacht',c:100,N:'#0a0c12',T:'#22262f'},n_streif:{n:'Absperrband',c:200,N:'#1a1c20',T:'#ffd21f',k:2},n_zucker:{n:'Zuckerstange',c:200,N:'#c8232e',T:'#ffffff',k:1},n_gold:{n:'Goldfaden',c:400,N:'#c8942a',T:'#ffd766'},n_neon:{n:'Lichtkante',c:500,N:'#0e2a36',T:'#19c8ff',k:4},n_glut:{n:'Glutkante',c:500,N:'#34140a',T:'#ff5a12',k:4},n_plasma:{n:'Plasma',c:600,N:'#220c3a',T:'#c36bff',k:4},n_regen:{n:'Regenbogen',c:650,N:'#20222a',T:'#ff8ad8',k:3},
 n_lauf:{n:'Lauflicht',c:700,N:'#14161c',T:'#ffb52e',k:5},n_bogen:{n:'Farbfluss',c:750,N:'#808080',T:'#ffffff',k:8},n_eis:{n:'Eiszapfen',c:800,N:'#5c8ca8',T:'#bfe8ff',k:9},n_laser:{n:'Laserzaun',c:900,N:'#0a0c12',T:'#ff2440',k:10},n_herz:{n:'Herzschlag',c:950,N:'#0a1210',T:'#2cff7a',k:11},n_strom:{n:'Weidezaun',c:1050,N:'#0c1024',T:'#4aa0ff',k:6},n_schrift:{n:'Laufschrift',c:1150,N:'#0b0c10',T:'#ffd23f',k:12},n_feuer:{n:'Feuerwand',c:1600,N:'#160806',T:'#ff4a08',k:7}};
// Outfits: s Figur, Farben je Teil, m Muster des Trikots, b/b2 Musterfarben, g Leuchten, nn = ohne Rückennummer
const TR={
 o_rot:{n:'Vereinstrikot rot',c:0,trikot:'#d6202c',hose:'#1b1d22',m:1,b:'#ffffff'},o_blau:{n:'Vereinstrikot blau',c:0,trikot:'#1a56c4',hose:'#f0f2f4',m:1,b:'#ffffff',schuh:'#f3f4f2',sohle:'#1a56c4'},
 o_gruen:{n:'Waldlauf',c:100,trikot:'#1c7a4a',hose:'#12241b',m:5,b:'#0e3f28',sohle:'#1c7a4a'},o_gelb:{n:'Signalgelb',c:100,trikot:'#f4d21c',hose:'#1b1d22',m:0,schuh:'#1b1d22',sohle:'#f4d21c'},o_weiss:{n:'Ganz in Weiß',c:100,trikot:'#f4f5f3',hose:'#f4f5f3',m:0,sohle:'#c9ced6',band:'#f4f5f3'},o_rosa:{n:'Pink',c:120,trikot:'#f0629a',hose:'#3a1428',m:5,b:'#ffb0cc',sohle:'#f0629a'},o_schwarz:{n:'Schattenboxer',c:150,trikot:'#1b1d22',hose:'#1b1d22',m:7,b:'#4a4e58',schuh:'#1b1d22',sohle:'#d6202c',socke:'#1b1d22',band:'#d6202c'},
 o_ringel:{n:'Ringelshirt',c:250,trikot:'#f4f5f3',hose:'#1d3a6a',m:2,b:'#1d3a6a',sohle:'#1d3a6a',nn:1},o_schaerpe:{n:'Schärpe',c:250,trikot:'#f4f5f3',hose:'#c8232e',m:3,b:'#c8232e'},o_halb:{n:'Harlekin',c:300,trikot:'#e8602c',hose:'#1b1d22',m:4,b:'#19a0c8'},o_keil:{n:'Keil',c:300,trikot:'#1d2a5a',hose:'#1d2a5a',m:6,b:'#ffcf3f',b2:'#e83a2a'},o_karo:{n:'Zielflagge',c:350,trikot:'#f4f5f3',hose:'#1b1d22',m:8,b:'#1b1d22',nn:1},o_camo:{n:'Dschungel',c:350,trikot:'#4f5f34',hose:'#2c3320',m:9,b:'#262e1a',b2:'#7a7a4a',socke:'#2c3320',schuh:'#3a3020',sohle:'#1a1a14',nn:1},o_hawaii:{n:'Hawaiihemd',c:400,trikot:'#0f8fb0',hose:'#e8d8b0',m:10,b:'#ff5a7a',b2:'#ffffff',schuh:'#c98a4a',sohle:'#f0e2c0',socke:'#d9a07a',nn:1},
 o_smoking:{n:'Smoking',c:500,trikot:'#15161b',hose:'#15161b',m:11,b:'#08090b',socke:'#15161b',schuh:'#0c0d10',sohle:'#0c0d10',kragen:'#f4f5f3',band:'#f4f5f3'},o_biene:{n:'Fleißige Biene',c:500,trikot:'#f4b81c',hose:'#1b1610',m:2,b:'#1b1610',socke:'#f4b81c',schuh:'#1b1610',sohle:'#f4b81c',nn:1},o_flamme:{n:'Lauffeuer',c:600,trikot:'#17110f',hose:'#17110f',m:12,b:'#ff5a12',schuh:'#17110f',sohle:'#ff5a12',socke:'#17110f'},o_neon:{n:'Nachtläufer',c:650,trikot:'#101218',hose:'#101218',m:18,b:'#19e0ff',schuh:'#101218',sohle:'#19e0ff',socke:'#101218',band:'#19e0ff',x:{sohle:3,band:2}},o_skelett:{n:'Klapperkiste',c:700,s:'skelett'},
 o_blitz:{n:'Donnerwetter',c:800,trikot:'#0c1230',hose:'#0c1230',m:13,b:'#7ab8ff',schuh:'#ffd21f',sohle:'#0c1230',socke:'#0c1230',band:'#ffd21f'},o_matrix:{n:'Hacker',c:850,trikot:'#040c07',hose:'#040c07',m:16,b:'#22ff6a',schuh:'#040c07',sohle:'#22ff6a',socke:'#040c07',band:'#22ff6a',x:{sohle:2.4}},o_puls:{n:'Herzfrequenz',c:900,trikot:'#1a0a24',hose:'#1a0a24',m:17,b:'#ff3d9a',schuh:'#1a0a24',sohle:'#ff3d9a',socke:'#1a0a24',band:'#ff3d9a',x:{sohle:3}},o_robo:{n:'Blechkumpel',c:950,s:'robo',x:{auge:4}},o_astro:{n:'Mondfahrer',c:1050,s:'astro',x:{}},o_ritter:{n:'Edler Ritter',c:1100,s:'ritter',met:['haut','trikot','hose','socke','schuh','band','kragen']},
 o_dino:{n:'Dino-Kostüm',c:1300,s:'dino'},o_galaxie:{n:'Sternenkind',c:1500,trikot:'#120a34',hose:'#120a34',m:14,b:'#8a5cff',schuh:'#8a5cff',sohle:'#ff8ad8',socke:'#120a34',band:'#ff8ad8',x:{sohle:2.6,band:1.5}},o_holo:{n:'Hologramm',c:1700,trikot:'#dfe6f2',hose:'#c8d0e0',m:15,b:'#ffffff',schuh:'#ffffff',sohle:'#c8a0ff',band:'#ffffff',x:{sohle:1.5}},o_goldrobo:{n:'Goldener Golem',c:1900,s:'robo',haut:'#a87a1c',trikot:'#f0b32c',hose:'#6a4a10',socke:'#a87a1c',schuh:'#f0b32c',sohle:'#3a2408',band:'#2a1a06',auge:'#ff4a2a',kragen:'#c8902a',met:['haut','trikot','hose','schuh','kragen'],x:{auge:5}},o_schattendino:{n:'Schattendrache',c:2200,s:'dino',haut:'#2a1a4a',trikot:'#2a1a4a',hose:'#1e1238',socke:'#2a1a4a',schuh:'#1e1238',sohle:'#c8a0ff',band:'#5a2ab0',haar:'#ff3d9a',auge:'#ffd21f',kragen:'#120a24',x:{haar:3,auge:4}}};
const WN={w_regen:{n:'Konfettiregen',c:0,k:['#ff4d5a','#ffd23f','#2ec4b6','#3a86ff']},w_ball:{n:'Federregen',c:250,k:['#f4f4ef','#1f7a4d']},w_tanz:{n:'Schlägertanz',c:400,k:['#d6202c','#0e0f11','#e8b23c']},w_feuer:{n:'Großes Feuerwerk',c:600,k:['#ff5a4d','#ffd35c','#6ee7ff']},w_sturm:{n:'Gewitter',c:650,k:['#12203c','#9fd8ff','#ffffff']},w_amboss:{n:'Amboss',c:700,k:['#2a2d33','#8a9098']},w_eiszeit:{n:'Eiszeit',c:900,k:['#dff6ff','#7fd6f0']},w_pokal:{n:'Pokalübergabe',c:950,k:['#e9ae2c','#fff0b8']},w_disko:{n:'Diskofieber',c:1000,k:['#ff3d9a','#19e8d0','#ffd23f','#dfe6f2']},w_krone:{n:'Krönung',c:1150,k:['#e9ae2c','#b0122a','#fff0b8']},w_loch:{n:'Schwarzes Loch',c:1400,k:['#000000','#ff8a2b','#ffe0b0']},w_rakete:{n:'Mondflug',c:1600,k:['#f2f3f5','#d8202c','#ffb03f']},w_ufo:{n:'Entführung',c:1900,k:['#8a93a3','#5affc0','#101318']}};
const FX={e_federn:{n:'Federn',c:0,k:['#ffffff','#e8eef4','#cfe0d8']},e_funken:{n:'Funken',c:80,k:['#ffb14a','#fff1cf']},e_konfetti:{n:'Konfetti',c:120,k:['#ff4d5a','#ffd23f','#2ec4b6','#3a86ff','#f3f6fa']},e_blasen:{n:'Seifenblasen',c:180,k:['#bfe9ff','#ffd6f2','#d8ffe6']},e_welle:{n:'Schockwelle',c:250,k:['#58c8ff','#ffffff']},
 e_pixel:{n:'Pixel',c:300,k:['#36e27a','#b6ff5c','#f3f6fa']},e_herzen:{n:'Herzregen',c:300,k:['#ff3a6a','#ff8aa8','#ffd0da']},e_blueten:{n:'Kirschblüten',c:350,k:['#ffb8d0','#ffe0ea','#ff8ab0']},e_sterne:{n:'Sternschnuppen',c:350,k:['#fff3b0','#ffffff','#9fd0ff']},e_eis:{n:'Eissplitter',c:400,k:['#dff6ff','#7fd6f0']},e_noten:{n:'Zugabe',c:400,k:['#ffd23f','#ff5a9a','#3ac8ff','#8a5cff']},e_blitz:{n:'Blitzschlag',c:450,k:['#9fd8ff','#ffffff']},e_farbe:{n:'Regenbogenwelle',c:500,k:['#ff4d5a','#ffb03f','#4bd66a','#3aa0ff','#a86bff']},e_rauch:{n:'Rauchbombe',c:500,k:['#8a5cff','#3a2a6a','#c8b0ff']},
 e_feuer:{n:'Feuerwerk',c:600,k:['#ff5a4d','#ffd35c','#6ee7ff','#ff8ad8']},e_falter:{n:'Schmetterlinge',c:600,k:['#ff8a2b','#3ac8ff','#ffd23f','#ff5a9a']},e_flamme:{n:'Stichflamme',c:650,k:['#ff5a12','#ffb03f','#fff0b0']},e_gold:{n:'Goldregen',c:650,k:['#ffcc4d','#fff0b8']},e_wirbel:{n:'Wirbelsturm',c:700,k:['#8fd0c8','#e8fffb']},e_laser:{n:'Lasershow',c:700,k:['#ff2440','#2cff7a','#3a8cff']},
 e_jackpot:{n:'Jackpot',c:900,k:['#ffcc4d','#fff0b8']},e_portal:{n:'Portal',c:1050,k:['#8a2be8','#19e8d0','#ffffff']},e_licht:{n:'Himmelslicht',c:1100,k:['#fff0c0','#ffd766','#ffffff']},e_nova:{n:'Sternexplosion',c:1700,k:['#ffffff','#7ab8ff','#ff8a2b']}};
// Figur: Hautton, Frisur und Haarfarbe sind frei wählbar und kosten nichts
const HAUT=['#f6d3b8','#e8b48c','#d9a07a','#b87a50','#8a5534','#5a3522'],FRISUR=[['kurz','Kurz'],['zopf','Zopf'],['lang','Lang'],['locken','Locken'],['band','Stirnband'],['dutt','Dutt'],['muetze','Kappe'],['iro','Stachelig']],HAARF=['#1c1512','#3a2417','#6b4022','#a8713a','#e8c27a','#c2441c','#9aa0a8','#3a86ff','#ff5a9a','#28c06a'];
const SP={s_std:{n:'Passend zum Ball',c:0,k:['#f4f4ef','#c8ccd4']},s_kreide:{n:'Kreidestrich',c:100,k:['#ffffff','#e8e8e4']},s_signal:{n:'Signalrot',c:100,k:['#ff3040','#ff8a90']},s_gruen:{n:'Leuchtgrün',c:150,k:['#5aff5a','#c8ffb0']},
 s_blasen:{n:'Blubberspur',c:300,k:['#bfe9ff','#ffd6f2']},s_pixel:{n:'Pixelschweif',c:350,k:['#36e27a','#b6ff5c','#19a8ff']},s_herz:{n:'Herzklopfen',c:400,k:['#ff4d7a','#ffb0c4']},
 s_regen:{n:'Regenbogenband',c:500,k:['#ff4d5a','#ffb03f','#4bd66a','#3aa0ff','#a86bff']},s_rauch:{n:'Rauchfahne',c:550,k:['#8a8f98','#5a5e66']},s_noten:{n:'Ohrwurm',c:600,k:['#ffd23f','#ff5a9a','#3ac8ff']},s_schnee:{n:'Schneeschweif',c:650,k:['#ffffff','#bfe4ff']},
 s_sterne:{n:'Sternenstaub',c:850,k:['#fff3b0','#ffffff','#c9a8ff']},s_feuer:{n:'Feuerschweif',c:950,k:['#ff4a08','#ffb03f','#fff0b0']},s_blitz:{n:'Blitzspur',c:1100,k:['#7ab8ff','#ffffff']},s_doppel:{n:'Doppelhelix',c:1200,k:['#19e8d0','#ff3d9a']},s_komet:{n:'Komet',c:1700,k:['#bff1ff','#5a8cff','#ffffff']}};
// ---- Ton: Aufnahmen (CC0, Liste in der README), zusammengestellt mit grafik/federleicht/klang.py ----
const KLANG={"hit":[[0.3,0.16],[0.52,0.16],[0.74,0.16],[0.96,0.16],[1.18,0.16],[1.4,0.16],[1.62,0.16]],"hart":[[1.84,0.16],[2.06,0.16],[2.28,0.16],[2.5,0.16],[2.72,0.16],[2.94,0.16]],"boden":[[3.16,0.22],[3.44,0.22],[3.72,0.22],[4.0,0.22],[4.28,0.22]],"schritt":[[4.56,0.17],[4.79,0.17],[5.02,0.17],[5.25,0.17],[5.48,0.17],[5.71,0.17]],"quietsch":[[5.94,0.0905],[6.09048,0.1284],[6.27889,0.0979],[6.43678,0.0959],[6.59263,0.0871],[6.73975,0.1042],[6.90399,0.132]],"netz":[[7.09596,0.22],[7.39596,0.22],[7.69596,0.22]],"schwung":[[7.99596,0.1458],[8.22177,0.1537],[8.45549,0.138],[8.67349,0.0958],[8.84927,0.1969]],"tafel":[[9.12619,0.2],[9.40619,0.2],[9.68619,0.2]],"blatt":[[9.96619,0.32],[10.36619,0.32]],"klick":[[10.76619,0.09],[10.93619,0.09],[11.10619,0.0383]],"knopf":[[11.22449,0.2],[11.50449,0.2]],"wahl":[[11.78449,0.2],[12.06449,0.2]],"kauf":[[12.34449,0.7003]],"muenze":[[13.12481,0.2901]],"landen":[[13.4949,0.45]],"ruettel":[[14.0249,0.16],[14.2649,0.16],[14.5049,0.16]],"riegel":[[14.7449,0.2198]],"deckel":[[15.04469,0.3377]],"ding":[[15.46238,0.6283],[16.17068,1.8921],[18.14279,2.2]],"applaus":[[20.42279,2.6],[23.10279,2.6]],"jubel":[[25.78279,6.0]],"klatsch":[[31.86279,0.1017],[32.04449,0.1179]],"feuer":[[32.24238,1.2],[33.52238,1.1359],[34.73828,1.2]],"knister":[[36.01828,1.1107]],"donner":[[37.20898,2.6]],"eis":[[39.88898,0.3795],[40.34848,0.5566]],"blase":[[40.98508,0.2393],[41.3044,0.3954]],"flamme":[[41.77982,1.1691]],"wind":[[43.02893,1.4613]],"papier":[[44.57023,0.4598],[45.11005,0.5142]],"gong":[[45.70426,1.4114]]};
const HALL={halle:[1.7,.26,20],arena:[1.5,.24,30],garten:[.22,.05,30],dach:[.45,.09,26]}; // Nachhall in s, Anteil, Raumweite in m
let ac,master,hallN,hallG,klangB,klangT0=0,klangRoh=null;const snd={
 init(){if(ac){if(ac.state!='running')ac.resume?.();return}
  try{ac=new(window.AudioContext||webkitAudioContext)();master=ac.createGain();const c=ac.createDynamicsCompressor();c.threshold.value=-9;c.ratio.value=8;c.attack.value=.001;c.release.value=.12;c.knee.value=6;master.connect(c).connect(ac.destination);hallN=ac.createConvolver();hallG=ac.createGain();hallN.connect(hallG).connect(master);this.raum(P.map);this.vol();ac.resume?.();this.lade()}catch(e){ac=null}},
 // Datei schon vor der ersten Berührung holen und entpacken, damit gleich der erste Klick klingt
 lade(){return klangRoh??=fetch('./klang.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new O(1,1,44100);return new Promise((y,n)=>{const p=o.decodeAudioData(a,y,n);p?.catch?.(n)})}).then(b=>{
   // Marke am Anfang suchen: Browser schneiden den MP3-Vorlauf unterschiedlich ab
   const d=b.getChannelData(0),n=Math.min(d.length,Math.round(b.sampleRate*.3));let m=0,i0=0;for(let i=0;i<n;i++)if(Math.abs(d[i])>m){m=Math.abs(d[i]);i0=i}klangT0=i0/b.sampleRate-.00009;klangB=b}).catch(()=>{klangRoh=null})},
 vol(){if(master)master.gain.value=(P.vol/100)**1.6},
 raum(k){const h=HALL[k];if(!ac||!h||hallN.k==k)return;hallN.k=k;const sr=ac.sampleRate,n=Math.round(sr*h[0]),b=ac.createBuffer(2,n,sr);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/sr,dämpf=clamp(.62-t/h[0]*.5,.08,1);l+=dämpf*((Math.random()*2-1)-l);d[i]=t<h[2]/343*.5?0:l*Math.exp(-6.9*t/h[0])}
   for(let j=0;j<7;j++){const t=h[2]/343*(.45+j*.34+Math.random()*.2),i=Math.round(t*sr);if(i<n)d[i]+=(j%2?-1:1)*.9*Math.exp(-6.9*t/h[0])}}
  hallN.buffer=b;hallG.gain.value=h[1]},
 letzt:{},ui_:0,
 // n Name, g Lautstärke, pan −1…1, k Tempo/Tonhöhe, t Verzögerung, hell Grenzfrequenz in Hz, i feste Variante, nass Hallanteil
 spiel(n,g=1,{pan=0,k=1,t=0,hell=0,i,nass=1,streu=.03}={}){if(!ac||!klangB||!(P.vol>0)||g<.004)return;const L=KLANG[n];if(!L)return;let j=i;if(j==null){j=Math.floor(Math.random()*L.length);if(L.length>1&&j==this.letzt[n])j=(j+1)%L.length;this.letzt[n]=j}
  const s=ac.createBufferSource(),a=ac.createGain(),z=ac.currentTime+t,[von,d]=L[j%L.length];s.buffer=klangB;s.playbackRate.value=k*(1+(Math.random()*2-1)*streu);a.gain.value=g;let q=s;
  if(hell){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=hell;f.Q.value=.4;q.connect(f);q=f}q.connect(a);q=a;
  if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);q.connect(p);q=p}q.connect(master);if(nass){if(nass!=1){const w=ac.createGain();w.gain.value=nass;q.connect(w);q=w}q.connect(hallN)}
  s.start(z,klangT0+von,d+.01);(this.log??=[]).push(n);if(this.log.length>60)this.log.shift()},
 // Treffer: leise Tupfer am Netz, satter Schlag bei Clear und Drive, peitschender Knall beim Smash
 schlag(v,n,x,far){const s=clamp(v/300,0,1),f=far?.62:1,hell=(far?4200:7000)+s*11000,h=clamp((v-120)/140,0,1);this.spiel('hit',(.30+.55*Math.sqrt(s))*(1-.35*h)*f,{pan:x,hell,k:.94+.16*s,nass:far?1.5:.8});if(h>.04)this.spiel('hart',.95*h*f,{pan:x,hell,nass:far?1.8:1.1,k:.96+.08*h})},
 floor(i,x){const s=clamp(i/6,0,1);this.spiel('boden',.10+.34*s,{pan:x,hell:3500+s*6000,nass:1.2})},
 net(x,auf){this.spiel('netz',auf?.30:.42,{pan:x,nass:.7})},
 schritt(g,x){this.spiel('schritt',g,{pan:x,nass:.8,streu:.12})},
 quietsch(g,x){const m=curMap||P.map;if(m=='halle'||m=='arena')this.spiel('quietsch',g,{pan:x,nass:1.3,streu:.10})},
 whoosh(v){this.spiel('schwung',clamp((v-3.5)*.035,.02,.4),{k:clamp(.9+v*.03,.95,1.6),nass:.5,streu:.08})},
 leute(g,i,t=0){const m=curMap||P.map;if(m=='halle'||m=='arena')this.spiel('applaus',g*(m=='arena'?1.3:.55),{i,t,streu:.02,nass:.6})},
 punkt(w,e){this.spiel('tafel',w?.5:.3,{t:.32,k:w?1.04:.88,hell:w?0:3200});this.spiel('blatt',w?.22:.13,{t:.24,k:w?1:.9});if(e.done)return;
  if(e.setWon>=0){this.spiel('tafel',.4,{t:.5,k:.94});if(w)this.spiel('ding',.2,{i:0,t:.45,k:.94});this.leute(w?.55:.25,0,.3)}else if(e.rally>7||curMap=='arena')this.leute(clamp(.1+e.rally*.02,.14,.5),undefined,.2)},
 ende(w){const m=curMap||P.map,gr=m=='halle'||m=='arena';if(w){this.spiel('ding',.3,{i:1,t:.15});if(gr)this.spiel('jubel',m=='arena'?.75:.4,{t:.1,nass:.5,streu:0})}else{this.spiel('tafel',.4,{t:.45,k:.8,hell:2600});this.leute(.22,1,.35)}},
 muenzen(n=4,t=0){this.spiel('kauf',.3,{t});for(let i=0;i<n;i++)this.spiel('muenze',.2+.04*i,{t:t+.16+i*.09,k:.94+i*.035})},
 rang(r){if(r>0){this.spiel('ding',.42,{i:2});this.spiel('ding',.24,{i:1,t:.16,k:1.12});this.spiel('knister',.16,{t:.1});this.spiel('applaus',.45,{t:.25,i:1})}else{this.spiel('landen',.35,{k:.8,hell:1600})}},
 // Menü: jeder Knopf klickt, außer die Aktion hat gerade selbst geklungen
 ui(n,g,o){this.ui_=performance.now();this.spiel(n,g,{nass:.25,...o})},
 klick(b){const z=performance.now();setTimeout(()=>{if(this.ui_>=z)return;b.closest?.('nav')?this.spiel('knopf',.2,{nass:.25}):b.id=='go'||b.classList?.contains('main')?(this.spiel('knopf',.3,{nass:.3,k:.94}),this.spiel('klick',.16,{nass:.2})):this.spiel('klick',.24,{nass:.2})},0)},
 fx(id,x=0){const s=(n,g,o)=>this.spiel(n,g,{pan:x,...o});
  if(id=='e_federn'){s('papier',.32,{i:0,k:1.2});s('wind',.18,{k:1.5})}if(id=='e_funken')s('knister',.3,{k:1.15});if(id=='e_konfetti'){s('feuer',.22,{i:1,k:1.7,hell:4000});s('papier',.4,{t:.05,i:0});s('papier',.3,{t:.3,i:1})}
  if(id=='e_welle'){s('donner',.3,{k:1.6,hell:900});s('wind',.3,{k:1.3})}if(id=='e_pixel')for(let i=0;i<7;i++)s('ruettel',.2-.02*i,{t:.02+i*.055+Math.random()*.03,k:1.2+Math.random()*.4});
  if(id=='e_blitz'){s('eis',.12,{i:0,k:.8});s('donner',.42)}if(id=='e_feuer')for(let i=0;i<5;i++)s('feuer',.4,{t:i*.19,pan:Math.random()*1.4-.7,k:.9+Math.random()*.25});
  if(id=='e_blasen')for(let i=0;i<7;i++)s('blase',.3,{t:i*.13+Math.random()*.07,k:.9+Math.random()*.7});if(id=='e_sterne'){for(let i=0;i<4;i++)s('ding',.14,{i:0,t:i*.12,k:1.15+i*.13});s('wind',.12,{k:1.5})}
  if(id=='e_eis'){s('eis',.45,{i:0});s('eis',.3,{i:1,t:.09,k:1.1})}if(id=='e_farbe')for(let i=0;i<5;i++)s('ding',.15,{i:1,t:i*.09,k:.8+i*.1});if(id=='e_flamme')s('flamme',.6);
  if(id=='e_wirbel'){s('wind',.36);s('wind',.2,{t:.3,k:.8})}if(id=='e_gold')for(let i=0;i<9;i++)s(i%3?'muenze':'kauf',.26,{t:.1+i*.11+Math.random()*.05,k:.9+Math.random()*.25})},
 box:{fall(){snd.spiel('landen',.75);snd.spiel('ruettel',.2,{t:.05})},ruck(i){snd.spiel('ruettel',.16+.045*i,{k:.92+i*.02,pan:i%2?.2:-.2})},
  auf(r){snd.spiel('riegel',.5);snd.spiel('deckel',.55,{t:.05});snd.spiel('ding',.24+.05*r,{i:[0,0,1,2,2][r],t:.2,k:[.88,1,1,1,.94][r]});if(r>1)snd.spiel('knister',.1+.06*r,{t:.15});if(r>2){snd.spiel('ding',.28,{i:1,t:.42,k:1.19});snd.spiel('applaus',.4+.12*(r-3),{t:.3,i:0});snd.spiel('feuer',.35,{t:.12})}if(r>3){snd.spiel('gong',.4,{t:.1});snd.spiel('feuer',.35,{t:.7,pan:.5});snd.spiel('feuer',.35,{t:1.05,pan:-.5})}}}};
// Menümusik (eigene Komposition, musik.py): läuft nur außerhalb des Matches und macht da weiter, wo sie aufgehört hat
const MUS={von:.55,lang:73.846154,buf:null,roh:null,q:null,g:null,pos:0,t0:0,ziel:0,
 laden(){return this.roh??=fetch('./musik.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((y,n)=>{const p=ac.decodeAudioData(a,y,n);p?.catch?.(n)})).then(b=>{const d=b.getChannelData(0),n=Math.round(b.sampleRate*.2);let m=0,i0=0;for(let i=0;i<n;i++)if(Math.abs(d[i])>m){m=Math.abs(d[i]);i0=i}this.a=i0/b.sampleRate-.00009+this.von;this.buf=b}).catch(()=>{setTimeout(()=>this.roh=null,20000)})},
 takt(){if(!ac||ac.state!='running')return;const laut=P.mus??50,an=laut>0&&P.vol>0&&(mode=='menu'||mode=='end'&&(ERG?.b||!$('#dlg').hidden));if(an&&!this.buf){this.laden();return}
  const z=an?(laut/100)**1.6*(BX?.4:1):0;if(z==this.ziel)return;const n=ac.currentTime;
  if(z&&!this.q){const q=this.q=ac.createBufferSource(),g=this.g=ac.createGain();q.buffer=this.buf;q.loop=true;q.loopStart=this.a;q.loopEnd=this.a+this.lang;g.gain.value=0;q.connect(g).connect(master);q.start(n,this.a+this.pos);this.t0=n-this.pos}
  clearTimeout(this.aus);this.g.gain.cancelScheduledValues(n);this.g.gain.setTargetAtTime(z,n,z?.5:.22);this.ziel=z;
  if(!z)this.aus=setTimeout(()=>{if(this.ziel||!this.q)return;this.pos=(ac.currentTime-this.t0)%this.lang;try{this.q.stop()}catch{}this.q.disconnect();this.g.disconnect();this.q=null},1300)}};
document.addEventListener('click',e=>{const b=e.target.closest?.('button,summary');if(b&&!b.disabled){snd.init();snd.klick(b)}},true);
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden&&!M?.net)ac.suspend?.();else ac.resume?.()});

// ---- Grafik-Aufbau ----
let R3;try{R3=new Renderer($('#c'))}catch(e){console.error(e);$('#lt').textContent='Dieses Gerät oder dieser Browser unterstützt kein WebGL 2. Bitte einen aktuellen Browser verwenden.';throw e}
const heil=(k,L,std)=>{if(!Object.hasOwn(L,P[k])){console.warn('Federleicht: unbekannte Ausrüstung ersetzt',k,P[k]);P[k]=std}};heil('racket',RK,'r_klassik');heil('ball',BL,'b_weiss');heil('tab',TB,'t_map');heil('net',NT,'n_std');heil('win',WN,'w_regen');heil('fx',FX,'e_federn');heil('out',TR,'o_rot');
// Modelle nach Name laden, jedes nur einmal
const teile={},holen={},hol=n=>holen[n]??=getBin(n).then(b=>teile[n]=R3.parse(b)).catch(e=>{console.warn(n,e);delete holen[n]});
const stoff=(m,f,x={},met=[],g=0)=>{const A=new Float32Array(40),B=new Float32Array(40);m.mats.forEach((q,i)=>{const n=q[0],c=f[n]?lin(f[n]):q[1],e=x[n];let r=q[2],mt=q[3],t=q[4],em=q[5];if(Array.isArray(e))[r,mt,t,em]=e;else if(e){em=e;r=.4}if(met.includes(n)){mt=1;r=.26}if(n=='saiten')em=g;A.set([...c,r],i*4);B.set([mt,t,em,q[6]||0],i*4)});return{A,B}};
const mkR=id=>{const r=RK[id],m=teile['racket_'+r.s]||teile.racket_iso;return{mesh:m,...stoff(m,r,r.x,[],r.g||0),art:0,muster:r.m||0,mark:lin(r.p2||'#ffffff')}};
const cache={},ausCache=(k,n,ersatz,f)=>{if(cache[k])return cache[k];if(teile[n])return cache[k]=f();hol(n);return teile[ersatz]?f():null};
const rk=id=>ausCache('r'+id,'racket_'+RK[id].s,'racket_iso',()=>mkR(id));
const mkB=id=>{const b=BL[id]||BL.b_weiss,m=teile['ball_'+b.s]||teile.ball_feder;return{mesh:m,...stoff(m,b,b.x),art:1,muster:0,mark:lin(b.p2||'#ffffff')}};
const ballObj_=id=>{const b=BL[id]||BL.b_weiss;return ausCache('b'+id,'ball_'+b.s,'ball_feder',()=>mkB(id))};
// Figur: Outfit id, Aussehen fc = Hautton, Frisur, Haarfarbe als drei Zeichen
const figCode=()=>''+P.haut+P.fris+P.haarf,fcOk=c=>/^[0-5][0-7]\d$/.test(c)?c:'201';
const mkF=(id,fc)=>{const o=TR[id]||TR.o_rot,m=teile['figur_'+(o.s||'std')]||teile.figur_std,f={...o};if(!o.s)f.haut=HAUT[+fc[0]];f.haar=o.haar||(o.s?undefined:HAARF[+fc[2]]);const q=stoff(m,f,o.x,o.met);return{mesh:m,...q,art:2,muster:o.s?0:o.m||0,mark:lin(o.b||'#ffffff'),mark2:lin(o.b2||o.b||'#ffffff'),nr:o.s||o.nn?-1:0,std:!o.s}};
const figO=(id,fc)=>{const o=TR[id]||TR.o_rot;return ausCache('f'+id+fc,'figur_'+(o.s||'std'),'figur_std',()=>mkF(id,fc))};
const haarO=(id,fc)=>{const n='haar_'+FRISUR[+fc[1]][0],o=TR[id]||TR.o_rot;if(o.s)return null;return ausCache('h'+id+fc,n,'',()=>{const m=teile[n];return{mesh:m,...stoff(m,{haar:HAARF[+fc[2]],ex:o.trikot=='#f4f5f3'?o.b||'#d6202c':o.trikot||'#d6202c'}),art:0,muster:0}})};
let trophy;const loadP=(async()=>{await Promise.all(['racket_iso','ball_feder','figur_std','haar_'+FRISUR[P.fris][0],'racket_'+RK[P.racket].s,'ball_'+BL[P.ball].s,'figur_'+(TR[P.out].s||'std')].map(hol));if(!teile.racket_iso||!teile.ball_feder||!teile.figur_std)throw Error('Modelle');trophy=teile.racket_iso})();
// Viertel 0/1 = dein Team, 2/3 = Gegner. Ohne Angaben: im Match nach Spielern, sonst dein Feld
function dress(t,n){const L=t||n||mode=='menu'||mode=='load'||M?.kind!='game'?[0,0,0,0].map(()=>({tab:t||P.tab,net:n||P.net})):[0,1,2,3].map(i=>({tab:M.P(i>>1,i&1).tab,net:(M.server||me).net}));R3.teil=L.some(p=>p.tab!=L[0].tab)?1:0;
  L.forEach((p,i)=>{const a=TB[p.tab]||TB.t_map,b=NT[p.net]||NT.n_std;R3.tA.set(a.A?[...lin(a.A),a.k]:[0,0,0,-1],i*4);R3.tB.set([...lin(a.B||'#000000'),a.g||0],i*4);R3.tL.set(a.L?lin(a.L):[.80,.80,.80],i*3);R3.netC.set([...lin(b.N).map(x=>x*.8),0],i*4);R3.netT.set([...lin(b.T),b.k||0],i*4)})}
const amAufschlag=()=>mode!='menu'&&M?.kind=='game'?M.server||me:null,ballK=()=>{const s=amAufschlag();return s&&BL[s.ball]?s.ball:P.ball},spurK=()=>{if(mode=='menu')return P.spur;const s=M.last;return s&&SP[s.spur]?s.spur:'s_std'};dress(P.tab,P.net);
let netzV=0; // Tempo des Balls kurz vor dem Netz

// ---- Zustand ----
const GS=1.9,BO=.014,BALLGR=1.45,SCHZ=1.6; // Effektgröße, Höhe knapp über dem Boden, Ball etwas größer gezeichnet, Bühne im Menü
let M=null,mode='load',me=null,paused=false,ranked=0,T=0,ctrl={tx:0,ty:-.3,btn:null,tog:null,touch},trail=[],pts=[],rings=[],bolts=[],shake=0,cam={eye:[0,2.2,8],at:[0,1.3,0],fov:.9,ox:0,oy:0},shopView=0,lastHit=0,kipp=0;
const pick=a=>a[Math.random()*a.length|0];
const rnd=(a,b)=>a+Math.random()*(b-a);
const BA={ax:[0,1,0],w:0,dreh:0}; // Lage des Balls: Achse (Kork voraus) und Drehung
const figNeu=p=>{p.fig=new Figur;p.figc??=''+Math.floor(Math.random()*6)+Math.floor(Math.random()*8)+Math.floor(Math.random()*7);p.figc=fcOk(p.figc);p.nr??=1+Math.floor(Math.random()*99);p.out??='o_rot';const o=TR[p.out];hol('figur_'+(o.s||'std'));if(!o.s)hol('haar_'+FRISUR[+p.figc[1]][0]);if(RK[p.skin])hol('racket_'+RK[p.skin].s)};

// Was ein Bot trägt, hängt an seiner MMR: Seltenes erst weiter oben, Rangschläger nur, wenn er den Rang hat
function trägt(c,elo){const t=rankOf(elo).t,l=clamp(elo/BOTMAX,0,1),A=Object.values(TEIL).filter(x=>x.c==c),R=A.filter(x=>x.r==-1&&x.o.rk<=t);
  if(R.length&&Math.random()<.22){const h=Math.max(...R.map(x=>x.o.rk));return(Math.random()<.7?R.find(x=>x.o.rk==h):pick(R)).k}
  const F=A.filter(x=>x.r==-2);if(F.length&&Math.random()<.45-.35*l)return pick(F).k;
  const W=[50,14+22*l,3+18*l*l,1+8*l**3,.3+2.5*l**4].map((w,r)=>A.some(x=>x.r==r)?w:0);let z=Math.random()*W.reduce((a,b)=>a+b),r=0;while(r<4&&(z-=W[r])>0)r++;return pick(A.filter(x=>x.r==r)).k}
function setup(kind,o){ // kind: 'demo' oder 'game'
  const dbl=o.dbl,names=[...NAMES].sort(()=>Math.random()-.5),pl=[],elo=clamp((o.lvl-.03)/.97,0,1)*BOTMAX;
  for(let i=0;i<(dbl?4:2);i++){const human=kind=='game'&&i==0,ich=human||kind=='demo'&&i==0,w=c=>ich?P[c]:trägt(c,elo);pl.push({bot:!human,level:clamp(human?0:o.lvl+rnd(-.04,.04),0,1),name:human?'Du':names[i],hand:ich?P.hand=='l'?-1:1:Math.random()<.12?-1:1,skin:w('racket'),fx:w('fx'),win:w('win'),spur:w('spur'),ball:w('ball'),tab:w('tab'),net:w('net'),out:w('out'),figc:ich?figCode():null,nr:ich?P.nr:null})}
  if(!dbl&&pl[1].out==pl[0].out)pl[1].out=pl[0].out=='o_blau'?'o_rot':'o_blau';
  M=null;const nm=new Match({doubles:dbl,bestOf:o.sets,target:o.pkt||11,players:pl,assist:o.help,room:MAPS[P.map].room,on:ev});M=nm;M.kind=kind;
  me=kind=='game'?M.pl[0]:null;for(const p of M.pl)figNeu(p);trail=[];pts=[];rings=[];bolts=[]}

// Unten links: Schläger als Skizze, wie er im Moment des Treffers steht, grüner Punkt = Treffpunkt
function schlagbild(e){const o=$('#shot'),t=me.tp||[0,0],l=Math.hypot(...t),f=l>1?1/l:1,off=Math.min(1,l),w=clamp(-(me.sv?.[0]||0)*2.2,-50,50);
  $('#skz g').setAttribute('transform','rotate('+(-w).toFixed(1)+')');const p=$('#skz .pt');p.setAttribute('cx',(t[0]*f*23).toFixed(1));p.setAttribute('cy',(-16-t[1]*f*26).toFixed(1));
  o.querySelector('b').textContent=Math.round(e.speed)+' km/h';const s=o.querySelectorAll('span');s[0].textContent=SCHLAG[e.n]||'';s[1].textContent=off<.25?'Sweet Spot':off>.8?'Schlägerrand':'';
  o.style.opacity=1;p.style.animation='none';void o.offsetWidth;p.style.animation=''}
function ev(k,e){if(k=='ready'&&mode=='game'&&M?.kind=='game')dress();if(!M||M.kind=='demo'&&shopView)return;if(M.net)netzEv(k,e);
  const x=clamp((M.b.p[0]-(me?cam.eye[0]:0))*.22,-1,1),far=M.b.p[2]<0,dm=M.kind=='demo'?0:1;
  if(k=='hit'){const h=e.pl;if(dm){snd.schlag(e.speed,e.n,x,far);if(h!=me&&e.speed>150)snd.whoosh(10)}lastHit=T;trail.length=0;
    const p=M.b.p;burst(p,e.speed>190?16:4,.7+e.speed*.006,['#ffffff'],{s:.011,l:.16,add:1,g:0});if(e.n=='smash'&&e.speed>200)rings.push({p:p.slice(),t:0,l:.28,r:.55,c:[1.6,1.5,1.2],a:.7,auf:norm(M.b.v)});
    if(e.speed>150&&!calm)for(let i=0;i<2;i++)punktp(p.slice(),[rnd(-.6,.6),rnd(0,.8),rnd(-.6,.6)],'#ffffff',{s:.05,l:1.4,k:6,g:1.2,dr:2.4,gain:1.05});
    if(h==me){schlagbild(e);if(e.speed>220)shake=.7;if(touch)navigator.vibrate?.(e.speed>200?14:7)}turn()}
  if(k=='floor'&&e.sp>.4){if(dm)snd.floor(e.sp,x);if(M.phase!='toss')rings.push({p:[e.p[0],BO,e.p[2]],t:0,l:.4,r:.22,c:[.8,.9,.85],a:.6})}
  if(k=='net'){if(dm)snd.net(x,e.side);R3.hit=[e.p[0],e.p[1],(Math.sign(netzV)||1)*clamp(.03+Math.abs(netzV)*.005,.035,.13)*(e.side?.7:1),0]}
  if(k=='wall'&&dm)snd.floor(1.2,x);if(k=='whiff'&&dm)snd.whoosh(9);
  if(k=='ready'){hud();if(e==me)hint(touch?'Tippen lässt den Ball los, dann durch ihn hindurchwischen':'Klicken lässt den Ball los, dann durch ihn hindurchschwingen');else hint('')}
  if(k=='retoss'&&e==me)hint(touch?'Noch einmal: tippen, dann durch den Ball wischen':'Noch einmal: klicken, dann durch den Ball schwingen');
  if(k=='toss'&&e==me)hint('');
  if(k=='point'&&dm){if(M.tot)M.tot[e.team]++;if(e.setWon>=0)(M.satz||=[]).push(M.score.slice());const w=e.team==0;hud(e.team);whPlan(e);snd.punkt(w,e);R3.jubel=curMap=='arena'?1:0;{const v=M.last?.team==e.team?M.last:M.P(e.team,0);if(w)R3.pulse=1;if(FX[v.fx])effect(v.fx,winP())}
    if(e.setWon>=0&&!e.done)say(w?'Satz für dich':'Satz verloren',M.lastSet.join(' : '));else if(!e.done)say(w?'Punkt':'Punkt Gegner',(e.why=='Punkt'?w?SCHLAG[M.schlag?.n]||'Punkt':'Nicht erreicht':e.why)+(e.rally>5?' · '+e.rally+' Schläge':''))}
  if(k=='match'){if(dm){if(M.net&&!NZ.fr)nstop();finish(e.team==0)}else setup('demo',{dbl:P.mode.startsWith('2'),lvl:.85,sets:1,help:2})}
}
// Wo der Punkteffekt startet: am Aufkommen des Balls, aber nie direkt vor der Kamera
const winP=()=>{const p=M.b.p;return[clamp(p[0],-2.8,2.8),clamp(p[1]+.5,.6,1.7),clamp(p[2],-6,Math.min(3.2,(me?me.k.z:4)-1.2))]};
const punktp=(p,v,c,o)=>pts.length<2600&&pts.push({p,v,c:lin(c),s:.02,l:1,t:0,k:0,g:0,dr:1,gain:1,d:0,...o});
// Zwei Statisten für die Vorschau im Shop
const statist=(t,x,z)=>({team:t,i:0,hand:1,k:{x,z,vx:0,vz:0},plan:null,swing:null,skin:'r_blau',out:'o_blau',figc:'342',nr:7});
const SCHAU=[statist(1,-1.0,SCHZ+.3),statist(1,1.25,SCHZ-1.0)];
function burst(p,n,v,cols,o={}){for(let i=0;i<n&&pts.length<2600;i++){const a=Math.random()*6.283,u=rnd(o.up??-1,1),s=Math.sqrt(1-u*u),q=v*GS*rnd(.35,1);pts.push({p:p.slice(),v:[Math.cos(a)*s*q,u*q+(o.lift||0)*1.3,Math.sin(a)*s*q],c:lin(pick(cols)),s:(o.s||.02)*GS*rnd(.6,1.3),l:(o.l||.8)*rnd(.6,1.2),t:0,k:o.k||0,g:o.g??4,dr:o.dr??1.2,add:o.add,gain:o.gain||1,d:o.d?rnd(0,o.d):0})}}
function effect(id,p){neuKlang(id,(n,g,o)=>snd.spiel(n,g,{pan:p[0]*.25,...o}));snd.fx(id,p[0]*.25);if(calm){rings.push({p,t:0,l:.5,r:.3,c:[1,1,1],a:.6});return}const k=FX[id].k;if(id=='e_federn'){for(let i=0;i<54;i++){const a=rnd(0,6.283),q=rnd(.6,3.4);punktp([p[0],p[1],p[2]],[Math.cos(a)*q,rnd(1.2,4.2),Math.sin(a)*q],pick(k),{s:rnd(.07,.13),l:rnd(1.6,2.8),k:6,g:1.1,dr:2.1,gain:1.05,fl:1})}burst(p,40,2.6,['#ffffff'],{s:.012,l:.5,add:1,gain:3})}neuEffekt(id,p,k);
  if(id=='e_funken'){burst(p,130,3.2,k,{s:.018,l:.7,add:1,gain:5})}
  if(id=='e_konfetti'){for(const x of[-2,2])burst([p[0]+x,.5,p[2]],110,3.4,k,{s:.03,l:2.6,k:1,g:2.2,dr:2.4,up:.35,lift:1.2})}
  if(id=='e_welle'){for(let i=0;i<4;i++)rings.push({p:[p[0],BO+i*.09,p[2]],t:-i*.09,l:.75,r:1.7,c:lin(k[0]).map(x=>x*4),a:1});burst(p,60,2.4,k,{s:.014,l:.6,add:1,g:0,gain:4})}
  if(id=='e_pixel')burst(p,120,2.8,k,{s:.036,l:1.1,k:2,g:5,dr:.8,lift:1});
  if(id=='e_blitz'){for(let j=0;j<4;j++){let q=[p[0]+rnd(-.9,.9),7.5,p[2]+rnd(-.7,.7)];const a=[q];while(q[1]>p[1]+.1){q=[lerp(q[0],p[0],.22)+rnd(-.28,.28),q[1]-rnd(.32,.64),lerp(q[2],p[2],.22)+rnd(-.16,.16)];a.push(q)}a.push(p);bolts.push({a,t:-j*.09,l:.22,c:lin(k[0]).map(x=>x*9)})}burst(p,90,3,k,{s:.014,l:.5,add:1,gain:6});shake=.8}
  if(id=='e_feuer')for(let j=0;j<5;j++)setTimeout(()=>{const q=[p[0]+rnd(-2.6,2.6),rnd(2.6,4.2),p[2]+rnd(-1.6,1.2)],c=[k[j%4],'#ffffff'];burst(q,110,2.6,c,{s:.018,l:1.1,add:1,g:1.4,dr:1.8,gain:6})},j*190);
  if(id=='e_blasen')burst(p,46,1.1,k,{s:.055,l:2.2,k:4,g:-.7,dr:1.4,up:-.2});
  if(id=='e_sterne'){burst(p,60,2.6,k,{s:.05,l:1.2,k:3,add:1,g:.6,gain:3});burst(p,60,2,k,{s:.014,l:1,add:1,g:.6,gain:4})}
  if(id=='e_eis'){burst(p,130,3.6,k,{s:.034,l:.9,k:2,g:5.5,dr:1});rings.push({p:[p[0],BO,p[2]],t:0,l:.9,r:1.1,c:[1.2,3.4,4.6],a:1})}
  if(id=='e_farbe')k.forEach((c,i)=>rings.push({p:[p[0],BO+i*.02,p[2]],t:-i*.08,l:1,r:1.7,c:lin(c).map(x=>x*4),a:1}));
  if(id=='e_flamme')for(let i=0;i<260;i++){const a=rnd(0,6.28),r=rnd(0,.26);pts.push({p:[p[0]+Math.cos(a)*r,BO,p[2]+Math.sin(a)*r],v:[0,rnd(2.8,6.2)*(1-r*2.2),0],c:lin(k[i%3]),s:rnd(.06,.13),l:rnd(.35,.8),t:0,k:0,g:-1,dr:1.6,add:1,gain:2.4,d:rnd(0,.55)})}
  if(id=='e_wirbel')for(let i=0;i<260;i++)pts.push({p:[0,-9,0],o:p.slice(),w:[rnd(0,6.28),i/260],v:[0,0,0],c:lin(pick(k)),s:rnd(.022,.055),l:rnd(1.2,1.8),t:0,k:i%4?0:2,g:0,dr:0,add:1,gain:2,d:rnd(0,.35)});
  if(id=='e_gold')for(let i=0;i<220;i++)pts.push({p:[p[0]+rnd(-2.2,2.2),rnd(3.2,4.4),p[2]+rnd(-1.6,1.6)],v:[0,rnd(-.5,0),0],c:lin(pick(k)),s:rnd(.024,.055),l:rnd(1,2),t:0,k:i%3?0:3,g:1.6,dr:.6,add:1,gain:4,d:rnd(0,.9)})}

// ---- Sieg-Animationen ----
let show=null;const sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
// Wer gewonnen hat und wer verloren (für die Vorschau im Shop zwei Statisten)
const seite=s=>{let v,o;if(mode=='menu'){[v,o]=SCHAU;v.skin=P.racket;v.out=P.out;v.figc=figCode();v.nr=P.nr}else{v=s.v||M.pl[0];o=M.pl.find(p=>p.team!=v.team&&p.i==v.i)||M.pl.find(p=>p.team!=v.team)}return{v,o,vp:[v.k.x,0,v.k.z],op:[o.k.x,0,o.k.z]}};
function win(id,v){if(id=='w_regen'){snd.fx('e_konfetti',-.4);setTimeout(()=>snd.fx('e_konfetti',.4),350)}if(id=='w_pokal')snd.spiel('ding',.35,{i:2,t:.3});if(id=='w_loch'){snd.spiel('wind',.6,{k:.55});snd.spiel('wind',.7,{k:.62,t:1.5})}if(id=='w_tanz')for(let i=0;i<9;i++)snd.spiel('schwung',.24,{t:.3+i*.36,pan:Math.sin(i*2),k:1.1});
  show={v,id,t:0,d:calm?.8:DAUER[id]||(id=='w_loch'?4.6:id=='w_regen'?3.6:4.4),balls:[]};if(mode=='menu')SCHAU.forEach((p,i)=>{figNeu(p);p.fig.gest=i?'trauer':'jubel'});const{vp}=seite(show);
  if(id=='w_ball')for(let i=0;i<46;i++)show.balls.push({p:[vp[0]+rnd(-2.6,2.6),rnd(4,15),vp[2]+rnd(-2.6,1.6)],v:[0,-3,0],w:[0,0,0],a:rnd(0,6.28),o:['b_weiss','b_nylon',P.ball][i%3],lag:0})}
function showTick(dt){if(!show)return;const s=show,o=s.t,t=s.t+=dt,at=x=>o<x&&t>=x,loud=mode=='end'||shopView||BX,{vp,op}=seite(s);if(MODELL[s.id])sModell(MODELL[s.id]);if(mode=='menu')SCHAU.forEach(p=>{if(p.fig)p.fig.tick(p,{t:T,ball:null,dran:false,dt})});neuSieg(s,dt,at,t,loud,vp,op);
  if(s.id=='w_regen'&&t<2.6)for(let i=0;i<9;i++)pts.push({p:[vp[0]+rnd(-3.4,3.4),rnd(4,5),vp[2]+rnd(-3.2,2)],v:[rnd(-.7,.7),rnd(-1.6,0),rnd(-.7,.7)],c:lin(pick(['#ff4d5a','#ffd23f','#2ec4b6','#3a86ff','#f3f6fa'])),s:rnd(.04,.07),l:3.4,t:0,k:1,g:2.2,dr:1.7});
  if(s.id=='w_ball')for(const b of s.balls){if(b.lag)continue;step(b,dt,null,(k,_,v)=>{if(k=='floor'){b.lag=1;if(loud&&Math.random()<.5)snd.floor(v*.5,clamp((b.p[0]-vp[0])*.3,-1,1))}})}
  if(s.id=='w_feuer')for(let j=0;j<13;j++)if(at(.1+j*.24)){const q=[vp[0]+rnd(-3.2,3.2),rnd(2.6,4.6),vp[2]+rnd(-3.4,-.8)];burst(q,120,rnd(2,3.4),[pick(FX.e_feuer.k),'#ffffff'],{s:.02,l:1.2,add:1,g:1.4,dr:1.8,gain:6,k:j%4==3?3:0});R3.pulse=.7;loud&&snd.spiel('feuer',.42,{pan:clamp((q[0]-vp[0])*.3,-1,1),k:rnd(.85,1.15)});if(loud&&j%4==3)snd.spiel('knister',.2,{t:.15})}
  if(s.id=='w_sturm')for(let j=0;j<12;j++)if(at(.15+j*.27)){const a=j*2.4,q=[vp[0]+Math.cos(a)*(.9+j*.12),BO,vp[2]+Math.sin(a)*(.9+j*.12)-.3];let c=[q[0]+rnd(-.9,.9),8,q[2]+rnd(-.9,.9)];const k=[c];while(c[1]>.3){c=[lerp(c[0],q[0],.2)+rnd(-.34,.34),c[1]-rnd(.35,.7),lerp(c[2],q[2],.2)+rnd(-.34,.34)];k.push(c)}k.push(q);bolts.push({a:k,t:0,l:.3,c:[3,6,10]});burst(q,50,3,['#9fd8ff','#ffffff'],{s:.014,l:.5,add:1,gain:6});rings.push({p:q,t:0,l:.5,r:.8,c:[1,3,5],a:.9});if(loud){shake=.7;if(j%3==0)snd.spiel('donner',.6,{k:rnd(.85,1.2)});else snd.spiel('eis',.1,{k:.7})}R3.pulse=.8}
  if(s.id=='w_pokal'){const y=2.55;if(at(.9)||at(1.7)||at(2.5))burst([vp[0],y+.3,vp[2]],90,2.2,['#ffcc4d','#fff0b8'],{s:.02,l:1.4,add:1,g:1.2,gain:4,k:3});if(t>.4&&Math.random()<.6)burst([vp[0],y+.2,vp[2]],2,.7,['#ffe9a8'],{s:.02,l:.8,k:3,add:1,g:-.2,gain:4})}
  if(s.id=='w_tanz'&&t<3.8&&Math.random()<.5)burst([vp[0]+Math.cos(t*2.2)*1.3,1.5,vp[2]+Math.sin(t*2.2)*1.3],3,.8,['#ffb14a','#ffffff'],{s:.014,l:.6,add:1,g:1,gain:5});
  if(s.id=='w_loch'){const c=[op[0],1.6,op[2]];if(t<3.2)for(let i=0;i<8;i++)pts.push({p:[9,-9,0],hole:[rnd(0,6.28),rnd(1.6,4.2),rnd(-.5,.5)],hc:c,v:[0,0,0],c:lin(pick(['#ff8a2b','#ffe0b0','#ff5a4d'])),s:rnd(.024,.06),l:rnd(.7,1.3),t:0,k:0,add:1,gain:4});if(at(3.6)){burst(c,300,5,['#ffb14a','#ffffff','#ff5a4d'],{s:.024,l:1,add:1,g:0,gain:7});for(let i=0;i<3;i++)rings.push({p:c.slice(),t:-i*.08,l:.9,r:3,c:[6,3,1],a:1});if(loud){shake=1.2;snd.spiel('donner',.9,{k:.8});snd.spiel('feuer',.5,{i:2,k:.7})}R3.pulse=1}}
  if(t>s.d)show=null}
const hideM=new Set;
// Lagematrix für einen Ball: a = Flugrichtung (Kork voraus), d = Drehung um die Achse
const ballM=(p,a,d,s)=>{const y=norm(a),x0=norm(cross(y,Math.abs(y[1])>.9?[1,0,0]:[0,1,0])),z0=cross(x0,y),c=Math.cos(d),q=Math.sin(d),x=[0,1,2].map(i=>x0[i]*c+z0[i]*q);return mat4.basis(x,y,cross(x,y),p,s)};
function showDyn(dyn){hideM.clear();if(!show)return;const t=show.t,s=show,{v,o,vp,op}=seite(s);
  if(mode=='menu'&&!(MODELL[s.id]||s.id=='w_loch'))figBild(dyn,v);
  if(s.id=='w_ball')for(const b of s.balls){const ob=ballObj_(b.o);if(ob&&b.p[1]<9)dyn.push({...ob,M:b.lag?ballM([b.p[0],.045,b.p[2]],[Math.cos(b.a),-.28,Math.sin(b.a)],b.a,1.5):ballM(b.p,b.v,b.a+t*3,1.5)})}
  if(s.id=='w_pokal'){const m=sModell('pokal'),k=sm(t/.8)*(1-sm((t-s.d+.4)/.4)),a=t*1.6;if(m)dyn.push({...m,M:mat4.basis([Math.cos(a),0,Math.sin(a)],[0,1,0],[-Math.sin(a),0,Math.cos(a)],[vp[0],lerp(3.6,2.2,k)+(v.fig?.sp||0),vp[2]],.01+1.7*k)})}
  if(s.id=='w_tanz'){const N=8,k=sm(t/.7)*(1-sm((t-s.d+.5)/.5));for(let i=0;i<N;i++){const a=i/N*6.283+t*2.2,r=.5+.85*k,b=t*7+i,p=[vp[0]+Math.cos(a)*r,1.35+.5*Math.sin(t*3+i*1.57)+.2*k,vp[2]+Math.sin(a)*r],x=[Math.cos(b),0,Math.sin(b)],z=[-Math.sin(b),0,Math.cos(b)],R=rk(v.skin||P.racket);if(R)dyn.push({...R,M:mat4.basis(x,[0,1,0],z,p,.01+1.25*k)})}}
  if(s.id=='w_loch'&&t<3.6){const c=[op[0],1.6,op[2]],k=sm(t/.9)*(1-sm((t-3.3)/.3)),A=new Float32Array(40),B=new Float32Array(40);A[3]=.9;dyn.push({mesh:R3.ball,A,B,M:mat4.basis([1,0,0],[0,1,0],[0,0,1],c,.01+7*k)});hideM.add(o);if(mode=='menu')figBild(dyn,v);const f=sm((t-.7)/2.1),a=f*9;if(f<1)figBild(dyn,o,mal(verschiebe(lerp(op[0],c[0],f)+Math.sin(a)*1.2*(1-f)*f,lerp(0,c[1],f),op[2]),mal(drehZ(a),mal(skal(1-.96*f),verschiebe(-op[0],-.9*f,-op[2])))))}}
// Akkretionsscheibe
function showTri(tri){if(show?.id!='w_loch'||show.t>3.6)return;const{op}=seite(show),k=sm(show.t/.9)*(1-sm((show.t-3.3)/.3));for(let i=0;i<5;i++)ring(tri,{p:[op[0],1.6+Math.sin(show.t*3+i)*.02,op[2]],t:.5,l:1,r:(.62+i*.20)*k,c:[[7,4,1.6],[5,2,.6],[4,1.3,.4],[2,.6,.2],[1,.3,.1]][i],a:1.6})}
const mal=(a,b)=>mat4.mul(a,b),verschiebe=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),skal=(x,y=x,z=x)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]),drehZ=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},drehYm=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])};
// Figur mit Frisur und Schläger zeichnen, T4 = zusätzliche Lage
function figBild(dyn,p,T4,ohne){const f=p.fig;if(!f||!f.R)return;const o=figO(p.out,p.figc),h=haarO(p.out,p.figc),r=ohne?null:rk(RK[p.skin]?p.skin:'r_klassik');let bo=f.bo,KM=f.kopfM(),RM=r&&f.racket(1.12);
  if(T4){const n=new Float32Array(240);for(let i=0;i<15;i++)n.set(mal(T4,bo.subarray(i*16,i*16+16)),i*16);bo=n;KM=mal(T4,KM);if(r)RM=mal(T4,RM)}
  if(o)dyn.push({...o,bo,nr:o.nr<0?-1:p.nr});if(h)dyn.push({...h,M:KM});if(r)dyn.push({...r,M:RM})}
// ---- Zeitlupe bei knappen Bällen: Linie oder hauchdünn im Aus, dazu Netzroller ----
let WH=null,whN=9;const whText=r=>{const m=r.mm+' mm';return r.art=='drin'?['Drin',m+' auf der Linie',1]:r.art=='aus'?['Aus','um '+m,0]:['Netzroller','kullert rüber',1]};
// Ablauf: warte (Punkt steht) -> vor (abblenden) -> lauf (Zeitlupe) -> nach (wieder aufblenden)
const ZT=[0,2.0,3.5,4.5,6.1],ZEND=6.1,blende=x=>$('#zf').style.opacity=x;
function whPlan(e){whN++;whWeg();if(calm||M.net&&!M.zl)return;if(P.wh===0){if(M.net)setTimeout(()=>M?.net&&M.phase=='dead'&&hint('Kurze Pause: Die anderen sehen eine Zeitlupe'),700);return}WH={ph:'warte',z:M.net?.6:e.setWon>=0?1.2:.85,o:{auf:M.rally==1,dbl:M.doubles,sx:-M.sx},wichtig:e.setWon>=0,m:M}}
function whBau(){const r=knapp(M.spur,WH.o,WH.wichtig);if(!r||!M.net&&!WH.wichtig&&whN<4&&!window.ZLTEST){WH=null;return}
  whN=0;const q=r.q,netz=r.art=='roller',seite=r.achse=='x',zu=q[seite?2:0]>0?-1:1,s=Math.sign(seite?q[0]:q[2])||1;
  // Blick flach an der Linie entlang: So sieht man, ob der Kork sie noch berührt
  const nah=netz?[zu*.62,.12,.22]:seite?[s*.10,.115,zu*.50]:[zu*.50,.115,s*.10],weit=netz?[zu*2.6,.9,1.5]:seite?[s*1.1,1.1,zu*2.6]:[zu*2.4,1.1,s*1.3];
  WH={ph:'vor',z:.3,m:M,neu:{r,netz,seite,s,zu,nah,weit,g:[-Math.min(.75,r.t-.004),-.075,-.0015,.0015,.15],dg:[.42,.14,.004,.004,.15]}}}
function whLauf(){WH={...WH.neu,ph:'lauf',m:WH.m,l:M.spur.l,u:0,i:0,p:WH.neu.r.p.slice(),a:[0,-1,0],ton:0};M.spur.l=[];
  $('#msg').classList.remove('on');hint('');$('#shot').style.opacity=0;const[a,b,g]=whText(WH.r),w=$('#wh');w.textContent='';w.append(el('b',a),el('span',b),el('small',touch?'Tippen zum Überspringen':'Klicken zum Überspringen'));w.className=g?'gut':'';document.body.classList.add('zl');snd.spiel('schwung',.2,{k:.55,nass:2});snd.spiel('wind',.16,{k:.6,t:.1})}
// sofort weg (Menü, Matchende, nächster Punkt)
function whWeg(){const war=WH;WH=null;R3.dell=[0,0,0];blende(0);document.body.classList.remove('zl');$('#wh').className='';if(war?.l){trail.length=0;if(M&&!M.net&&M.phase=='dead')M.t0=Math.min(M.t0,M.time-1.1)}}
function whEnde(){if(!WH)return;const l=WH.l;whWeg();if(l){blende(1);WH={ph:'nach',z:.45,m:M}}}
// true = das Spiel steht (nur ohne Netz)
function whTick(dt){if(!WH)return false;const w=WH;if(w.m!=M||mode!='game'){whWeg();return false}
  if(w.ph!='lauf'){w.z-=dt;if(w.ph=='warte'){if(w.z<=0)whBau()}else if(w.ph=='vor'){blende(clamp(1-w.z/.3,0,1));if(w.z<=0)whLauf()}else{blende(clamp(w.z/.45,0,1));if(w.z<=0)whWeg()}return false}
  w.u+=dt;const u=Math.min(w.u,ZEND);let k=0;while(k<3&&u>ZT[k+1])k++;
  const h=ZT[k+1]-ZT[k],s=(u-ZT[k])/h,s2=s*s,s3=s2*s,g=(2*s3-3*s2+1)*w.g[k]+(s3-2*s2+s)*h*w.dg[k]+(3*s2-2*s3)*w.g[k+1]+(s3-s2)*h*w.dg[k+1],t=w.r.t+g,l=w.l;
  let i=Math.min(w.i,l.length-2);while(i<l.length-2&&l[i+1][0]<t)i++;w.i=i;const a=l[i],b=l[i+1],f=clamp((t-a[0])/Math.max(1e-6,b[0]-a[0]),0,1);
  w.p=[1,2,3].map(k=>lerp(a[k],b[k],f));const v=[a[4],a[5],a[6]];if(g<0||w.netz)w.a=norm(mix3(w.a,norm(v),1-Math.exp(-dt*(w.netz?5:12))));else w.a=norm(mix3(w.a,[w.a[0]||.6,-.12,w.a[2]||.6],1-Math.exp(-dt*3)));
  if(w.netz&&Math.abs(w.p[2])<.03){R3.hit=[w.r.q[0],w.r.q[1]-.03,(Math.sign(l.at(-1)[3]-l[0][3])||1)*.05,Math.max(0,g)]}
  if(u>=ZT[2]&&!w.ton){w.ton=1;$('#wh').classList.add('da');if(w.netz)snd.spiel('netz',.5,{k:.5,hell:2600,nass:2});else snd.spiel('boden',.6,{k:.45,hell:2600,nass:2})}
  blende(u<.45?1-u/.45:clamp((u-ZEND+.35)/.35,0,1));if(w.u>=ZEND)whEnde();return !M.net&&!!WH?.l}
// Kamera: erst mit Abstand auf Feld und anfliegenden Ball, dann in einem Zug ganz nah an die Stelle
function whKamera(){const w=WH,q=w.r.q,k=sm((w.u-1.25)/2.1),pt=innerWidth<innerHeight*.9,ab=Math.exp(lerp(Math.log(len(w.weit)*(pt?1.25:1)),Math.log(len(w.nah)),k)),d=norm([0,1,2].map(i=>lerp(w.weit[i]/len(w.weit),w.nah[i]/len(w.nah),k))),dr=(w.u-ZT[2])*.016*w.zu;
  const eye=[0,1,2].map(i=>q[i]+d[i]*ab);eye[w.seite?2:0]-=dr;return{eye,at:[0,1,2].map(i=>lerp(lerp(q[i],w.p[i],.6),q[i]+(i==1?(w.netz?.01:.028):0),k)),fov:lerp(pt?.95:.76,pt?.62:.42,k),ox:0,oy:pt?.05:.04}}
// Marken: getroffene Stelle leuchtet, im Aus zeigt ein Strich den Abstand
function whBild(tri){const w=WH,r=w.r,c=whText(r)[2]?[.3,3,1]:[4,.7,.4],i0=Math.max(0,w.i-60),sp=w.l.slice(i0,w.i+1).map(a=>a.slice(1,4));sp.push(w.p);strip(tri,sp,lerp(.03,.008,sm((w.u-1.25)/2.1)),[1.1,1.1,1]);
  if(w.u<ZT[2]||w.netz)return;const f=sm((w.u-ZT[2])*3),k=w.seite?0:2,o=[r.p[0],.004,r.p[2]],kante=o.slice();kante[k]=r.q[k];
  const linie=(a,b,h)=>{const n=norm(cross(sub(b,a),sub(cam.eye,b))),p=(x,k)=>{const v=addS(x,n,k*h);tri.push(v[0],v[1],v[2],...c,f,0,0)};p(a,-1);p(a,1);p(b,-1);p(b,-1);p(a,1);p(b,1)};
  for(const g of[.018,.032])ring(tri,{p:o,t:.3,l:1,r:g*(1.7-.7*f)*1.9,c,a:1.5*f,klein:1});const a=kante.slice(),b=kante.slice(),q=w.seite?2:0;a[q]-=.13*f;b[q]+=.13*f;linie(a,b,.0016);linie(kante,o,.0022)}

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
// ---- Endbildschirm: Urteil, Tisch mit Ergebnis und Rang, Aufstiege ----
let ERG=null;
function ergWeg(){if(ERG){ERG.tot=ERG.skip=1;ERG.w?.();ERG=null}const e=$('#erg');e.hidden=true;e.textContent='';e.className='';document.body.classList.remove('erg','ergb')}
// Kleine Korken, Funken und Ringe über dem Endbildschirm
function ergTeilchen(z){const c=z.cv=el('canvas');let q=Math.min(1.5,devicePixelRatio||1),L=[],an=0,t0=0;const x=c.getContext('2d');
  const lauf=t=>{if(z.tot)return;const dt=Math.min(.04,(t-t0)/1000);t0=t;const w=c.width/q,h=c.height/q;x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h);
    L=L.filter(p=>(p.t+=dt)<p.d);for(const p of L){const k=p.t/p.d;x.globalAlpha=k>.65?(1-k)/.35:1;
      if(p.r0){const r=p.r0+(p.r1-p.r0)*(1-(1-k)**3);x.globalAlpha=(1-k)**1.5;x.lineWidth=p.b*(1-k)+.5;x.strokeStyle=p.c;x.beginPath();x.arc(p.x,p.y,r,0,7);x.stroke();continue}
      if(p.t<0)continue;p.vy+=p.g*dt;p.vx*=1-p.br*dt;p.vy*=1-p.br*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.ball){if(p.y>h-p.s&&p.vy>0){p.y=h-p.s;p.vy*=-.72}x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.s,0,7);x.fill();x.fillStyle='#ffffff66';x.beginPath();x.arc(p.x-p.s*.3,p.y-p.s*.35,p.s*.38,0,7);x.fill()}
      else{x.strokeStyle=p.c;x.lineWidth=p.s;x.lineCap='round';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);x.stroke()}}
    x.globalAlpha=1;if(L.length)requestAnimationFrame(lauf);else{an=0;x.clearRect(0,0,w,h)}};
  z.knall=(px,py,farben,n,kraft=1,ringe=2)=>{if(z.skip||calm)return;if(!an){c.width=innerWidth*q;c.height=innerHeight*q}
    for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(260+Math.random()*640)*kraft,ball=i%3==0;L.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(ball?260:60)*kraft,g:ball?1500:500,br:ball?.5:2.6,ball,s:ball?4+Math.random()*7:1.5+Math.random()*2.5,c:farben[i%farben.length],t:0,d:ball?1.5+Math.random()*.9:.5+Math.random()*.6})}
    for(let i=0;i<ringe;i++)L.push({x:px,y:py,r0:30,r1:(260+i*170)*kraft,b:16-i*5,c:farben[i%farben.length],t:0,d:.6+i*.22});
    if(!an){an=1;t0=performance.now();requestAnimationFrame(lauf)}};return c}
// Zahl hochzählen
function ergZahl(z,e,a,b,ms,f){return new Promise(ok=>{const t0=performance.now(),s=()=>{const k=z.skip||calm?1:clamp((performance.now()-t0)/ms,0,1);e.textContent=f(Math.round(lerp(a,b,1-(1-k)**2.4)));if(k<1&&!z.tot)requestAnimationFrame(s);else ok()};s()})}
function finish(won){whWeg();ergWeg();mode='end';endT=T;snd.ende(won);hint('');{const t=won?0:1,v=M.last?.team==t?M.last:M.P(t,0);win(WN[v.win]?v.win:'w_regen',v);for(const p of M.pl)if(p.fig){p.fig.gest=p.team==t?'jubel':'trauer';p.fig.gt=-.25*p.i}}
  const z=ERG={skip:0,tot:0,b:0},m0=M,s=M.stats,E=$('#erg'),rk_=ranked,lohn=[];let c=(won?70:25)+M.sets[0]*10,R=null;if(ranked)c=Math.round(c*1.5);P.best=Math.max(P.best,s.fast);
  // Rang ausrechnen und sofort speichern, die Animation zeigt es nur noch
  if(ranked){const pt=peakTier(),vor=P.R[ranked].n,was=vor<PLACE?null:rankOf(P.R[ranked].mmr),[a,b,pl]=mmrChange(won,M.tot),r=P.R[ranked],now=rankOf(b),drin=r.n>=PLACE;
    R={a,b,pl,was,now,drin,n:r.n,vor,art:pl?(drin?'neu':'platz'):now.t>was.t?'auf':now.t<was.t?'ab':now.i>was.i?'div':now.i<was.i?'divab':''};
    if(R.art=='auf')c+=100;const p2=peakTier();if(p2>pt&&p2>0){const ho=p2>2;P.box[ho?'p':'s']++;lohn.push({box:ho?'p':'s',n:ho?'Meisterbox':'Standardbox',t:'Neuer Höchstrang'})}
    for(const k in RK)if(RK[k].rk<=p2&&!P.own.includes(k)){P.own.push(k);lohn.push({u:TEIL[k],n:RK[k].n,t:'Freigeschaltet'})}
    if(a<BOTMAX&&b>=BOTMAX)R.info='Ab Platin wird so lange gesucht, bis ein passender Gegner da ist.';R.serie=r.streak}
  P.coins+=c;if(won&&P.tag!=heute()){P.tag=heute();P.box.s++;lohn.push({box:'s',n:'Standardbox',t:'Erster Sieg heute'})}save();
  // Urteil steht sofort über der Szene
  E.hidden=false;E.className=(won?'sieg':'nied')+(rk_?' rang':'');document.body.classList.add('erg');const h=el('h2'),wort=won?'Gewonnen':'Verloren';h.setAttribute('aria-label',wort);[...wort].forEach((l,i)=>{const x=el('span',l);x.setAttribute('aria-hidden','true');x.style.setProperty('--i',i);h.append(x)});
  const kopf=el('div',null,'ek');kopf.append(h,el('i',null,'strich'));E.append(kopf);
  const zeit=won?show.d*1000+300:calm?900:2400;let da=0;const weiter=()=>{if(da)return;da=1;if(ERG==z&&mode=='end'&&M==m0)ergTisch(z,{won,s,c,R,lohn,E,kopf,rk_})};
  setTimeout(weiter,zeit);E.onclick=e=>{if(e.target.closest('button'))return;if(!da){if(T-endT>.9)weiter()}else{z.skip=1;z.w?.()}}}
function ergTisch(z,{won,s,c,R,lohn,E,kopf,rk_}){z.b=1;document.body.classList.add('ergb');E.classList.add('b');
  const tisch=el('div',null,'et'),li=el('div',null,'eh'),re=el('div',null,'eh'),namen=t=>M.pl.filter(p=>p.team==t).sort((a,b)=>(b==me)-(a==me)).map(p=>p.name).join(' / ');
  // Spielstand
  const st=el('div',null,'est'),zl=(n,v,w)=>{const d=el('div',null,w?'w':'');d.append(el('span',n),...v.map(x=>el('i',x[0],x[1]<0?'v':'')),el('b',String(w!=null?0:0)));return d};
  const sl=M.satz||[],z1=zl(namen(0),sl.map(x=>[x[0],x[0]-x[1]]),won),z2=zl(namen(1),sl.map(x=>[x[1],x[1]-x[0]]),!won);z1.lastChild.textContent=M.sets[0];z2.lastChild.textContent=M.sets[1];st.append(z1,z2);
  const dl=el('dl'),add=(a,b)=>{const d=el('div');d.append(el('dt',a),el('dd',b));dl.append(d)};add('Schnellster Schlag',Math.round(s.fast)+' km/h');add('Smashes',s.smash);add('Längster Ballwechsel',s.longest+(s.longest==1?' Schlag':' Schläge'));if(R?.serie>=3)add('Siegesserie',R.serie+' in Folge');
  if(R){li.classList.add('er');ergRang(z,li,R);re.append(st,dl)}else{li.append(st);re.append(dl)}
  tisch.append(li,re);
  const lz=el('div',null,'el'),mz=el('div',null,'lm'),mzahl=el('b','+0');mz.append(el('i',null,'mu'),mzahl,el('span','Münzen'));lz.append(mz);
  for(const l of lohn){const d=el('div'),p=el('i',null,l.u?'bi':'ebx '+l.box);if(l.u)bild(p,l.u);const x=el('div');x.append(el('b',l.n),el('span',l.t));d.append(p,x);lz.append(d)}
  const info=M.vorzeitig||R?.info,kn=el('div',null,'eb');for(const[n,f,m]of M.net&&M.fr?[['Revanche',nochmal,1],['Zum Menü',menu]]:[[rk_?'Nächstes Match':M.net?'Nächster Gegner':'Nochmal',start,1],['Zum Menü',menu]]){const b=el('button',n,m?'main':'');b.onclick=()=>{ergWeg();f()};kn.append(b)}
  if(info)E.append(el('p',info,'ei'));E.append(tisch,lz,kn,ergTeilchen(z));[...E.children].filter(x=>x!=z.cv&&x!=kopf).forEach((x,i)=>x.style.setProperty('--r',i));kn.firstChild.focus({preventScroll:true});snd.spiel('landen',.25,{k:1.15});
  (async()=>{await ergWarte(z,450);if(R)await ergRangAnim(z,R,E);if(z.tot)return;lz.classList.add('an');snd.muenzen(won?4:2,.05);ergZahl(z,mzahl,0,c,700,x=>'+'+x)})()}
const ergWarte=(z,ms)=>z.skip||z.tot||calm?Promise.resolve():new Promise(r=>{const t=setTimeout(r,ms);z.w=()=>{clearTimeout(t);r()}});
const ergText=k=>k.next?'Noch '+(k.next-k.m)+' MMR bis '+rankOf(k.next).n.replace(' ','\u00a0'):'Höchster Rang erreicht';
function ergRang(z,li,R){const v=R.was;z.bd=el('div',null,'wa');z.bd.append(v?badge(v.t,v.i+1,220):badge(-1,0,220));z.nm=el('b',v?v.n:'Platzierung');z.mm=el('span',v?R.a+' MMR':R.vor+' von '+PLACE+' Matches','mm');z.dl=el('span',null,'dt');z.br=el('div',null,'bar');z.f=el('i');z.br.append(z.f);z.un=el('small',v?ergText({...v,m:R.a}):' ');
  const t=v?.t??1;z.br.style.setProperty('--f',v?TI[t][1]:'var(--line)');z.f.style.transform='scaleX('+(v?v.p:R.vor/PLACE)+')';if(!v){for(let i=1;i<PLACE;i++){const e=el('em');e.style.left=i/PLACE*100+'%';z.br.append(e)}}
  const zl=el('div',null,'mz');zl.append(z.mm,z.dl);li.append(z.bd,z.nm,zl,z.br,z.un)}
async function ergBalken(z,a,b,ms){if(!z.skip&&!calm&&Math.abs(a-b)>.001)await z.f.animate([{transform:'scaleX('+a+')'},{transform:'scaleX('+b+')'}],{duration:ms,easing:'cubic-bezier(.4,0,.3,1)'}).finished.catch(()=>{});z.f.style.transform='scaleX('+b+')'}
function ergMitte(e){const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}
async function ergRangAnim(z,R,E){const{was,now,a,b,art}=R,neu=()=>{z.bd.textContent='';z.bd.append(badge(now.t,now.i+1,220))},fertig=()=>{z.nm.textContent=now.n;z.br.style.setProperty('--f',TI[now.t][1]);z.un.textContent=ergText({...now,m:b})};
  // Bälle klackern, während der Balken läuft: beim Steigen höher, beim Fallen tiefer
  const klack=(n,ab)=>{if(!z.skip)for(let i=0;i<n;i++)snd.spiel('hit',.1+.02*i,{t:.06+i*(.17-i*.008),k:ab?1.15-i*.05:.9+i*.07})};
  if(R.pl){klack(3);if(!R.drin){await ergBalken(z,R.vor/PLACE,R.n/PLACE,700);z.mm.textContent=R.n+' von '+PLACE+' Matches';z.un.textContent=PLACE-R.n==1?'Noch ein Match, dann bekommst du deinen Rang':'Noch '+(PLACE-R.n)+' Matches, dann bekommst du deinen Rang';return}
    z.mm.textContent=PLACE+' von '+PLACE+' Matches';await ergBalken(z,R.vor/PLACE,1,700);await ergWarte(z,250);await ergGross(z,R,E,'Eingestuft');z.br.querySelectorAll('em').forEach(e=>e.remove());neu();fertig();z.mm.textContent=b+' MMR';await ergBalken(z,0,now.p,600);return}
  const d=b-a;z.dl.textContent=(d>=0?'+':'−')+Math.abs(d);z.dl.classList.add(d>=0?'up':'dn');const zahl=ergZahl(z,z.mm,a,b,art?1300:900,x=>x+' MMR');
  if(!art){klack(d>=0?5:3,d<0);await ergBalken(z,was.p,now.p,900);z.un.textContent=ergText({...now,m:b});await zahl;return}
  const auf=art=='auf'||art=='div';klack(auf?7:4,!auf);await ergBalken(z,was.p,auf?1:0,800);
  if(auf){if(z.skip||calm||z.tot){neu();fertig();z.f.style.transform='scaleX('+now.p+')';return}
    if(art=='auf'){await ergGross(z,R,E,'Aufstieg');neu();fertig()}
    else{snd.spiel('ruettel',.3);await z.bd.animate([{transform:'none'},{transform:'scale(.86) rotate(-3deg)',filter:'brightness(1.5)'},{transform:'scale(.84) rotate(3deg)',filter:'brightness(2.4)'},{transform:'scale(.8)',filter:'brightness(5)'}],{duration:430,easing:'ease-in'}).finished.catch(()=>{});
      neu();fertig();if(!z.tot){const F=TI[now.t];z.knall(...ergMitte(z.bd),[F[1],F[2],'#ffffff'],40,.7,2);snd.spiel('landen',.4,{k:1.1});snd.spiel('ding',.34,{i:1,k:1+now.i*.06,t:.05});z.nm.animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'ease-out'});
        await z.bd.animate([{transform:'scale(1.55)',filter:'brightness(4)'},{transform:'scale(.93)',filter:'brightness(1.3)',offset:.55},{transform:'scale(1.04)',filter:'none',offset:.78},{transform:'none'}],{duration:520,easing:'ease-out'}).finished.catch(()=>{})}}
    await ergBalken(z,0,now.p,600)}
  else{ // Das alte Abzeichen bricht in der Mitte durch und fällt
    if(!z.skip&&!calm&&!z.tot){const alt=z.bd.firstChild,k=[alt.cloneNode(true),alt.cloneNode(true)];k.forEach((e,i)=>{e.className='bdg hf';e.style.clipPath=i?'polygon(54% 0,100% 0,100% 100%,43% 100%,56% 62%,46% 38%)':'polygon(0 0,54% 0,46% 38%,56% 62%,43% 100%,0 100%)'});
      snd.spiel('riegel',.4,{k:.85});await z.bd.animate([{transform:'none'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:220}).finished.catch(()=>{});neu();const nb=z.bd.firstChild;z.bd.append(...k);
      nb.animate([{opacity:0,transform:'scale(.86)',filter:'grayscale(1)'},{opacity:0,transform:'scale(.86)',filter:'grayscale(1)',offset:.35},{opacity:1,transform:'none',filter:'none'}],{duration:1000,easing:'ease-out',fill:'backwards'});snd.rang(-1);
      await Promise.all(k.map((e,i)=>e.animate([{transform:'none',opacity:1},{transform:`translate(${i?10:-10}px,-4px) rotate(${i?5:-5}deg)`,opacity:1,offset:.25},{transform:`translate(${i?52:-52}px,150px) rotate(${i?38:-34}deg)`,opacity:0}],{duration:760,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}).finished.catch(()=>{})));k.forEach(e=>e.remove())}
    else neu();fertig();await ergBalken(z,1,now.p,600)}
  await zahl}
// Aufstieg in eine neue Stufe: zwei Tischhälften schließen sich, das neue Abzeichen schlägt ein
async function ergGross(z,R,E,titel){if(z.skip||calm||z.tot)return;const k=R.now,F=TI[k.t],g=el('div',null,'tk'),l=el('i',null,'th'),r=el('i',null,'th re'),m=el('div',null,'tm'),w=el('div',null,'wa'),s=el('span',titel),n=el('b');z.gross=g;
  g.style.setProperty('--f1',F[1]);g.style.setProperty('--f2',F[2]);g.style.setProperty('--f3',F[3]);const alt=R.was?badge(R.was.t,R.was.i+1,384):badge(-1,0,384),neu=badge(k.t,k.i+1,384);await neu.firstChild.decode?.().catch(()=>{});if(z.tot||z.skip)return;
  w.append(el('i',null,'strahl'),alt);[...k.n].forEach((c,i)=>{const x=el('span',c==' '?'\u00a0':c);x.style.setProperty('--i',i);n.append(x)});m.append(s,w,n);g.append(l,r,m);E.append(g,z.cv);
  snd.spiel('schwung',.35,{k:.7});snd.spiel('landen',.4,{t:.3,k:.9});await ergWarte(z,480);z.zu=1;snd.spiel('ruettel',.34);snd.spiel('ruettel',.4,{t:.34,k:1.1});
  if(!z.skip&&!z.tot)await Promise.race([alt.animate([{transform:'none'},{transform:'scale(.95) rotate(-3deg)'},{transform:'scale(.92) rotate(3deg)',filter:'brightness(1.3)'},{transform:'scale(.9) rotate(-4deg)',filter:'brightness(1.8)'},{transform:'scale(.87) rotate(4deg)',filter:'brightness(3)'},{transform:'scale(.8)',filter:'brightness(8)'}],{duration:780,easing:'ease-in'}).finished.catch(()=>{}),ergWarte(z,800)]);
  if(!z.tot){alt.replaceWith(neu);g.classList.add('an');if(!z.skip){z.knall(...ergMitte(w),[F[1],F[2],'#ffffff'],70+k.t*14,1+k.t*.06,3);snd.spiel('landen',.6,{k:.8});snd.rang(1);
    neu.animate([{transform:'scale(2.3)',filter:'brightness(6)',opacity:0},{transform:'scale(.9)',filter:'brightness(1.6)',opacity:1,offset:.42},{transform:'scale(1.06)',offset:.68},{transform:'none',filter:'none'}],{duration:620,easing:'cubic-bezier(.3,0,.3,1)'});g.animate([{transform:'none'},{transform:'translate(5px,9px)'},{transform:'translate(-6px,-5px)'},{transform:'translate(3px,3px)'},{transform:'none'}],{duration:330,delay:240})}
    await ergWarte(z,k.t>3?3100:2500)}
  z.zu=0;if(z.tot)return;
  // Abzeichen fliegt an seinen Platz auf dem Tisch
  if(!z.skip){const[x0,y0]=ergMitte(w),[x1,y1]=ergMitte(z.bd),q=z.bd.offsetWidth/w.offsetWidth;g.classList.add('weg');z.bd.style.opacity=0;await Promise.race([neu.animate([{transform:'none'},{transform:`translate(${x1-x0}px,${y1-y0}px) scale(${q})`}],{duration:460,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'}).finished.catch(()=>{}),ergWarte(z,600)]);z.bd.style.opacity=''}
  g.remove()}
function start(){snd.init();if(page=='rank')return suche(P.q,1);if(P.art=='online')return suche(+P.mode[0],0);if(P.art=='freunde')return raumNeu();startBot()}
const ranknamen=()=>[...NAMES,...Array.from({length:9},()=>'Spieler '+(100+Math.floor(Math.random()*900)))].filter(n=>n!=P.name).sort(()=>Math.random()-.5);
function startBot(){if(page=='rank'&&zu(P.q))return menu();nstop();show=null;const q=page=='rank'?P.q:+P.mode[0],dbl=q==2;ranked=page=='rank'?q:0;let lvl=botLvl(LV[P.lvl][1]),opp=0;if(ranked){opp=clamp(Math.round(P.R[q].mmr+rnd(-55,60)),0,BOTMAX-1);lvl=botLvl(opp)}
  setup('game',{dbl,lvl,sets:ranked?3:P.sets,pkt:ranked?11:P.pkt,help:ranked?1:P.help});if(ranked){const N=ranknamen();for(const p of M.pl)if(p!=me)p.name=N.pop()}M.oppElo=opp;M.tot=[0,0];const op=M.pl.filter(p=>p.team);M.oppName=op.map(p=>p.name).join(' / ');mode='game';kamSofort();dress();paused=false;$('#menu').hidden=true;$('#hud').hidden=false;$('#tb').hidden=!touch;ctrl.tog=null;tbs();hud();document.body.classList.add('play');
  const go=()=>{paused=false;if(!P.seen){P.seen=1;save();help(()=>{},1)}else if(M.server==me)ev('ready',me);else hint('')};
  if(ranked){P.live={q,opp};save();paused=true;const m0=M,eig=P.map;versus(op,go);
    Promise.all([new Promise(r=>setTimeout(r,2600)),toMap(pick(Object.keys(MAPS)))]).then(()=>{P.map=eig;save();if(M==m0&&mode=='game'){$('#vs').hidden=true;go()}})}else go()}
// Gegnervorstellung vor Ranked-Matches
function versus(op,go){snd.spiel('landen',.4,{k:1.1,t:.1});snd.spiel('ding',.2,{i:0,t:.32});const v=$('#vs'),m0=M;v.textContent='';const side=(b,n,r,m,z)=>{const d=el('div');d.append(b,el('b',n),el('span',r),el('span',m,'num'));if(z)d.append(el('em',z));return d},k=rankOf(M.oppElo),vq=ranked||M.q;
  v.append(side(myBadge(vq,190),M.pl.filter(p=>!p.team).sort((a,b)=>(b==me)-(a==me)).map(p=>p.name).join(' / '),rankName(vq),P.R[vq].n<PLACE?'':P.R[vq].mmr+' MMR'),el('i','gegen'),side(badge(k.t,k.i+1,190),M.oppName,k.n,P.R[vq].n<PLACE?'':M.oppElo+' MMR',op.every(p=>p.bot)?'Bot':''));v.hidden=false;let ok=0;const done=()=>{if(ok)return;ok=1;v.hidden=true;if(M==m0)go()};v.onclick=null;if(!m0.net&&!ranked)setTimeout(done,2600)}
function menu(){ergWeg();whWeg();nstop();if(curMap&&curMap!=P.map)toMap(P.map);mode='menu';ranked=0;show=null;paused=false;dress();document.body.classList.remove('play');shopView=page=='shop'||page=='coll'?1:0;$('#hud').hidden=true;$('#menu').hidden=false;BX=null;$('#auf').hidden=true;setup('demo',{dbl:P.mode[0]=='2',lvl:.85,sets:1,help:2});draw()}
function pauseDlg(){if(mode!='game'||paused)return;
  if(M.net||ranked){if(!$('#dlg').hidden)return;return dlg('Match läuft weiter',[el('p',ranked?'Aufgeben zählt als Niederlage und kostet MMR.':'Online gibt es keine Pause.')],[['Weiterspielen',()=>{},1],['Aufgeben',()=>{if(M.net)nsend({t:'aufgeben'});if(ranked){mmrChange(false,M.tot);save()}menu()}]])}
  paused=true;dlg('Pause',ranked?[el('p','Aufgeben zählt als Niederlage und kostet MMR.')]:[],[['Weiterspielen',()=>paused=false,1],['Steuerung ansehen',()=>help(()=>{})],[ranked?'Aufgeben':'Zum Menü',()=>{paused=false;if(ranked){mmrChange(false);save()}menu()}]])}
function help(f,kurz){paused=true;const u=el('ul'),a=kurz?(touch?['Der Schläger klebt an deinem Finger, deine Beine laufen von selbst zum Ball.','Leuchtet der Ring um den Ball voll, wische durch den Ball.','Nach unten wischen gibt einen Smash, nach oben einen hohen, weiten Ball.','Aufschlag: tippen, dann durch den Ball wischen.','Mehr Schläge zeigt die Pause unter „Steuerung ansehen“.']:['Der Schläger klebt an deiner Maus, deine Beine laufen von selbst zum Ball.','Leuchtet der Ring um den Ball voll, schwinge durch den Ball.','Nach unten schwingen gibt einen Smash, nach oben einen hohen, weiten Ball.','Aufschlag: klicken, dann durch den Ball schwingen.','Mehr Schläge zeigt die Pause unter „Steuerung ansehen“.']):touch?['Der Schläger ist immer an deinem Finger, über den ganzen Bildschirm. Deine Beine laufen von selbst zum Ball.','Wische durch den Ball, sobald der Ring um ihn voll leuchtet.','Hoher Ball: nach unten wischen gibt Smash (schnell) oder Drop (langsam), nach oben einen weiten Clear.','Tiefer Ball: nach oben wischen gibt einen Lob, am Netz langsam wischen einen kurzen Netzdrop. Seitlich wischen spielt einen flachen Drive.','Schräg wischen lenkt den Ball in die Ecke. Je früher und höher du triffst, desto steiler der Smash.','Bis der Gegner schlägt, verschiebt dein Finger deine Position: So spekulierst du auf eine Ecke.','Aufschlag: tippen lässt den Ball los, dann hindurchwischen. Langsam = kurz, schnell = weit.','„Schnitt“ antippen und schräg durchwischen: Der Ball bremst und biegt ab. Schon kleine Fehler gehen daneben.']:['Der Schläger ist immer genau an deiner Maus, über den ganzen Bildschirm. Deine Beine laufen von selbst zum Ball.','Schwinge durch den Ball, sobald der Ring um ihn voll leuchtet.','Hoher Ball: nach unten schwingen gibt Smash (schnell) oder Drop (langsam), nach oben einen weiten Clear.','Tiefer Ball: nach oben schwingen gibt einen Lob, am Netz langsam schwingen einen kurzen Netzdrop. Seitlich schwingen spielt einen flachen Drive.','Schräg schwingen lenkt den Ball in die Ecke. Je früher und höher du triffst, desto steiler der Smash.','Bis der Gegner schlägt, verschiebt deine Maus deine Position: So spekulierst du auf eine Ecke.','Aufschlag: klicken oder Leertaste lässt den Ball los, dann hindurchschwingen. Langsam = kurz, schnell = weit.','Rechte Maustaste halten und schräg durchschwingen: Der Schnitt bremst den Ball und lässt ihn abbiegen. Schon kleine Fehler gehen daneben.'];a.forEach(t=>u.append(el('li',t)));u.style.cssText='margin:0;padding-left:18px;display:grid;gap:8px';dlg('So schlägst du',[u],[['Los geht’s',()=>{paused=false;if(M?.server==me&&M.phase=='ready')ev('ready',me);f()},1]])}

// ---- Seltenheiten, Boxen und Tagesshop: nur Spielmünzen, nur Optik ----
// ---- Ballspur zeichnen ----
const band=(tri,L,w,f,versatz)=>{const q=versatz?L.map((p,i)=>versatz(p,i)):L;strip(tri,q,w,f)};
function spurBild(tri,L,id,q,ball){const n=L.length;if(n<3)return;const S=SP[id]?id:'s_std',k=(SP[S].k||[]).map(lin),z=(c,g)=>c.map(x=>x*g*q);
  if(S=='s_std'){const b=BL[ball]||BL.b_weiss,c=b.t=='rb'?[0,1,2].map(i=>.7+.7*Math.cos(6.283*(T*.9+i/3))):b.t;return strip(tri,L,.045,c.map(x=>x*q*.8))}
  if(S=='s_kreide'||S=='s_signal'||S=='s_gruen')return strip(tri,L,.045,z(k[0],1.5));
  if(S=='s_regen'){for(let j=0;j<5;j++)band(tri,L,.019,z(k[j],4),p=>[p[0],p[1]+(2-j)*.027,p[2]]);return}
  if(S=='s_blitz'){for(let j=0;j<2;j++)band(tri,L,j?.010:.017,z(j?[1,1,1]:k[0],j?3:4),(p,i)=>i==n-1?p:[p[0]+rnd(-.08,.08),p[1]+rnd(-.08,.08),p[2]]);return strip(tri,L,.055,z(k[0],.6))}
  if(S=='s_doppel'){for(let j=0;j<2;j++)band(tri,L,.021,z(k[j],5),(p,i)=>{const a=p[2]*8+T*4+j*Math.PI,r=.075*Math.min(1,(n-1-i)/3);return[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]]});return}
  if(S=='s_komet'){strip(tri,L,.085,z(k[1],1.3));strip(tri,L,.042,z(k[0],4));return strip(tri,L.slice(-6),.030,z([1,1,1],6))}
  if(S=='s_feuer'){strip(tri,L,.06,z(k[0],2.4));return strip(tri,L.slice(-9),.033,z(k[1],4))}
  if(S=='s_rauch')return;strip(tri,L,.028,z(k[0],S=='s_sterne'?1.6:.7))}
let spZ=0;function spurFunken(id,p,v,dt){const s=SP[id];if(!s||calm||pts.length>2200)return;const V=len(v);if(V<2.5)return;
  const R={s_blasen:[26,.018,.9,4,-.5,0,1],s_pixel:[60,.017,.5,2,1.2,0,1],s_herz:[26,.034,.8,5,-.3,0,1.3],s_rauch:[60,.05,.9,7,-.5,0,.55],s_noten:[20,.045,.9,9,-.4,0,1.5],s_schnee:[70,.012,.9,0,.8,1,1.6],s_sterne:[80,.026,.7,3,.3,1,4],s_feuer:[130,.026,.38,0,-1.6,1,3.4],s_blitz:[24,.012,.3,0,0,1,6],s_komet:[110,.016,.75,0,.25,1,5]}[id];if(!R)return;
  spZ+=R[0]*dt*Math.min(1.6,V/7);while(spZ>1){spZ--;const f=Math.random();pts.push({p:[0,1,2].map(i=>p[i]-v[i]*dt*f+rnd(-.008,.008)),v:[0,1,2].map(i=>v[i]*.10+rnd(-.4,.4)),c:lin(pick(s.k)),s:R[1]*2.3*rnd(.6,1.3),l:R[2]*rnd(.6,1.2),t:0,k:R[3],g:R[4],dr:1.6,add:R[5],gain:R[6],d:0})}}
// Vorschau einer Ballspur im Menü: der Ball fliegt eine Acht über dem Tisch
const vorSp={L:[],p:[0,1,0],v:[0,0,0]};function spurVorschau(dt){const id=BX?.u?.c=='spur'?BX.u.k:view||P.spur,a=T*3.1,p=BX?[Math.sin(a)*.62,.72+.10*Math.sin(a*2),KZ+Math.cos(a)*.26]:[Math.sin(a)*1.5,1.55+.34*Math.sin(a*2),SCHZ+Math.cos(a)*.8];if(dt>0)vorSp.v=p.map((x,i)=>(x-vorSp.p[i])/dt);if(len(vorSp.v)>40)vorSp.L.length=0;vorSp.p=p;vorSp.L.push(p);if(vorSp.L.length>18)vorSp.L.shift();const n=norm(vorSp.v);spurFunken(id,p,n.map(x=>x*9),dt)}

// ---- Modelle für Siege, erst bei Bedarf geladen ----
const SM={};function sModell(n){const o=SM[n];if(o)return o.mesh?o:null;SM[n]={};getBin('sieg_'+n).then(b=>{const m=R3.parse(b);SM[n]={mesh:m,...stoff(m,{}),mark:[1,1,1]}}).catch(()=>delete SM[n]);return null}
const drehY=(a,p,s=1)=>mat4.basis([Math.cos(a),0,-Math.sin(a)],[0,1,0],[Math.sin(a),0,Math.cos(a)],p,s);
const MODELL={w_ufo:'ufo',w_rakete:'rakete',w_krone:'krone',w_disko:'disko',w_amboss:'amboss',w_eiszeit:'eisblock',w_pokal:'pokal'};
const DAUER={w_ufo:5,w_rakete:5,w_krone:4.4,w_disko:5.2,w_amboss:3.8,w_eiszeit:4.2};
function neuSieg(s,dt,at,t,loud,vp,op){const k=WN[s.id].k;
  if(s.id=='w_ufo'){if(at(.05)&&loud)snd.spiel('wind',.5,{k:.5});if(at(1.15)&&loud){snd.spiel('wind',.55,{k:1.35});snd.spiel('ding',.18,{i:1,k:.6})}if(t>1.1&&t<3)for(let i=0;i<4;i++){const a=rnd(0,6.28),r=rnd(.1,.7);punktp([op[0]+Math.cos(a)*r,rnd(.1,1.4),op[2]+Math.sin(a)*r],[0,3,0],pick(['#5affc0','#c8ffe8']),{s:.028,l:.9,add:1,gain:4})}if(at(3.35)){burst([op[0],4.4,op[2]],90,2.6,['#5affc0','#ffffff'],{s:.016,l:.8,add:1,g:0,gain:6});if(loud)snd.spiel('schwung',.4,{k:.6})}}
  if(s.id=='w_rakete'){if(at(.9)&&loud){snd.spiel('flamme',.7,{k:.7});snd.spiel('donner',.45,{k:.8})}if(t>.35&&t<3.6){const y=raketeY(t);for(let i=0;i<(t<.9?2:7);i++){punktp([vp[0]+rnd(-.08,.08),y-.05,vp[2]+rnd(-.08,.08)],[rnd(-.7,.7),-5,rnd(-.7,.7)],pick(['#ff5a12','#ffb03f','#fff0b0']),{s:.13,l:.35,add:1,gain:3.4});if(t>.8)punktp([vp[0]+rnd(-.2,.2),Math.max(.1,y-.5),vp[2]+rnd(-.2,.2)],[rnd(-3,3),rnd(0,1),rnd(-3,3)],pick(['#d8dade','#9a9fa8','#b8bcc4']),{s:.30,l:1.5,k:7,g:-.25,dr:1.8,gain:.8})}if(t>.8&&t<1.7)shake=.8}}
  if(s.id=='w_krone'){const y=1.86;if(at(1.02)){burst([vp[0],y+.1,vp[2]],90,1.5,['#ffcc4d','#fff0b8','#ffffff'],{s:.012,l:.9,add:1,g:2,gain:6});for(let i=0;i<3;i++)rings.push({p:[vp[0],y,vp[2]],t:-i*.1,l:.8,r:.8,c:lin('#ffcc4d').map(x=>x*3),a:1});if(loud){snd.spiel('landen',.35,{k:1.5});snd.spiel('ding',.4,{i:2});snd.spiel('gong',.3,{k:1.2})}}if(t>1.1&&t<3.8&&Math.random()<.7)punktp([vp[0]+rnd(-1.1,1.1),y+rnd(.4,1.4),vp[2]+rnd(-.7,.7)],[0,-.6,0],pick(['#ffcc4d','#fff0b8']),{s:.045,l:1.2,add:1,gain:4,k:3,g:.3})}
  if(s.id=='w_disko'){if(at(.1)&&loud)snd.spiel('ruettel',.25,{k:.7});if(loud)for(let i=0;i<9;i++)if(at(.9+i*.42)){snd.spiel('landen',.32,{k:1.3});snd.spiel('klatsch',.3,{t:.21});snd.spiel('boden',.2,{t:.105});snd.spiel('boden',.2,{t:.315})}if(at(.9+Math.floor((t-.9)/.42)*.42)&&t>.9&&t<4.4)R3.pulse=1;if(t>.8&&t<4.6&&Math.random()<.6)punktp([vp[0]+rnd(-3,3),rnd(1.1,4),vp[2]+rnd(-3,2)],[0,-.2,0],pick(k),{s:.045,l:.9,add:1,gain:5,k:3})}
  if(s.id=='w_amboss'){if(at(.45)&&loud)snd.spiel('schwung',.3,{k:.5});if(at(1)){shake=1.4;if(loud){snd.spiel('landen',.95,{k:.7});snd.spiel('gong',.5,{k:.8});snd.spiel('donner',.3,{k:1.2})}burst([op[0],.15,op[2]],90,3,['#ffb14a','#fff1cf'],{s:.014,l:.6,add:1,gain:6});for(let i=0;i<30;i++)punktp([op[0],.1,op[2]],[rnd(-3.4,3.4),rnd(0,1.2),rnd(-3.4,3.4)],pick(['#b8b2a6','#8f8a80']),{s:.26,l:1.3,k:7,g:-.1,dr:2.2,gain:.8})}if(at(2.35)&&loud)snd.spiel('blase',.6,{k:.7})}
  if(s.id=='w_eiszeit'){if(t>.1&&t<.95)for(let i=0;i<6;i++){const a=rnd(0,6.28),r=1.3*(1-t)+.3;punktp([op[0]+Math.cos(a)*r,rnd(.1,1.9),op[2]+Math.sin(a)*r],[-Math.cos(a)*1.8,0,-Math.sin(a)*1.8],pick(['#dff6ff','#ffffff']),{s:.03,l:.4,add:1,gain:4})}if(at(.2)&&loud)snd.spiel('wind',.45,{k:1.1});if(at(.95)&&loud)snd.spiel('eis',.4,{i:1,k:.8});if(at(3)){shake=.7;const c=[op[0],1,op[2]];burst(c,190,3,['#dff6ff','#9adcf2','#ffffff'],{s:.045,l:1.2,k:2,g:5.5,dr:.8,gain:1.4});burst(c,60,2,['#ffffff'],{s:.012,l:.8,add:1,g:2,gain:5});if(loud){snd.spiel('eis',.6,{i:0});snd.spiel('eis',.5,{i:1,t:.05})}}}}
const raketeY=t=>.14+(t<.9?.01*Math.sin(t*90)*Math.min(1,t):.01+Math.pow(t-.9,2.3)*2.2);
function neuSiegBild(s,dyn,tri){const t=s.t,n=MODELL[s.id];if(!n)return;const o=sModell(n),{v,o:g,vp,op}=seite(s),mn=mode=='menu';if(!o)return;const S={...o},rein=sm(t/.7),raus=sm((t-s.d+.5)/.5);if(s.id=='w_pokal')return mn?figBild(dyn,v):0;
  if(s.id=='w_ufo'){if(mn)figBild(dyn,v);const x=lerp(lerp(op[0]-9,op[0],sm(t/1.1)),op[0]+11,sm((t-3.3)/1.1)),y=4.3+.1*Math.sin(t*3)+sm((t-3.3)/1.1)*3;dyn.push({...S,M:drehY(t*2.2,[x,y,op[2]],3.4)});
    if(t>1&&t<3.25){const f=Math.min(1,(t-1)*4)*(1-sm((t-3.05)/.2)),c=lin('#5affc0').map(c=>c*.85*f),r0=.36,r1=1.15,N=26;for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1)/N*6.283,e=.35+.35*Math.sin(a*5+t*9),A=[x+Math.cos(a)*r0,y,op[2]+Math.sin(a)*r0],B=[x+Math.cos(b)*r0,y,op[2]+Math.sin(b)*r0],C=[x+Math.cos(a)*r1,.02,op[2]+Math.sin(a)*r1],D=[x+Math.cos(b)*r1,.02,op[2]+Math.sin(b)*r1];for(const[p,l]of[[A,e],[B,e],[C,0],[C,0],[B,e],[D,0]])tri.push(...p,...c,l,0,0)}}
    hideM.add(g);const f=sm((t-1.3)/1.7);if(t<3.1)figBild(dyn,g,mal(verschiebe(op[0],lerp(0,y-.2,f),op[2]),mal(drehYm(f*7),mal(skal(1-.82*f),verschiebe(-op[0],0,-op[2])))))}
  if(s.id=='w_rakete'){if(mn)figBild(dyn,g);const y=raketeY(t);if(y<26){dyn.push({...S,M:drehY(-.4+t*.35,[vp[0],y,vp[2]],3.1*rein+.001)});hideM.add(v);const f=sm((t-.15)/.5);figBild(dyn,v,verschiebe(0,(y+.92)*f+.5*Math.sin(f*Math.PI),.42*f*(v.team?-1:1)))}else hideM.add(v)}
  if(s.id=='w_krone'){if(mn)figBild(dyn,v);const f=clamp(t/1,0,1),K=v.fig?.kopfM(),b=verschiebe(0,1.765,.006),w=t<1?(1-t)*7:0;if(K)dyn.push({...S,M:t<1?drehY(w,[K[12]+K[4]*1.765,K[13]+K[5]*1.765+(1-f*f)*3,K[14]+K[6]*1.765],.66):mal(K,mal(b,skal(.66*(1-raus)+.001)))})}
  if(s.id=='w_disko'){if(mn){figBild(dyn,v);figBild(dyn,g)}else if(g.fig)g.fig.gest='jubel';const y=lerp(8,3.5,rein)+raus*3,c=[vp[0],y,vp[2]-.8],q=WN.w_disko.k.map(lin);dyn.push({...S,M:drehY(t*1.5,c,2)});if(rein>.95&&raus<.3)for(let i=0;i<14;i++){const a=i/14*6.283+t*.8*(i%2?1:-1),h=.6+.4*Math.abs(Math.sin(i*2.1+t*.5)),E=[c[0]+Math.cos(a)*4*h,.03,c[2]+Math.sin(a)*4*h];strip(tri,[E,[0,1,2].map(j=>lerp(E[j],c[j],.5)),c,c],.14,q[i%q.length].map(x=>x*2.2));ring(tri,{p:[E[0],BO,E[2]],t:.35,l:1,r:.45,c:q[i%q.length].map(x=>x*2.2),a:1})}}
  if(s.id=='w_amboss'){if(mn)figBild(dyn,v);const f=clamp((t-.55)/.45,0,1),hoch=sm((t-2.1)/.5),y=(1-f*f)*7+(t>1?.06*Math.exp(-(t-1)*7)*Math.abs(Math.sin((t-1)*20)):0)+hoch*7+(t>1?.13:1.8*0),pl=t<1?1:t<2.3?.07:Math.min(1,.07+.93*sm((t-2.3)/.22))*(1+.16*Math.exp(-(t-2.4)*5)*Math.sin((t-2.4)*22)*(t>2.4?1:0));hideM.add(g);figBild(dyn,g,mal(verschiebe(op[0],0,op[2]),mal(skal(1+.35*(1-Math.min(1,pl)),pl,1+.35*(1-Math.min(1,pl))),verschiebe(-op[0],0,-op[2]))));if(t>.5&&hoch<1)dyn.push({...S,M:drehY(.35,[op[0],t<1?Math.max(y,.13):y,op[2]],2.9)})}
  if(s.id=='w_eiszeit'){if(mn)figBild(dyn,v);const f=sm((t-.35)/.65);hideM.add(g);if(t<3){const z=t>2.5?rnd(-.012,.012):0;if(g.fig&&t>.9)g.fig.starr=1;figBild(dyn,g,verschiebe(z,0,0));if(f>0)dyn.push({...S,fade:.46,M:mat4.basis([Math.cos(.12)*4.4,0,-Math.sin(.12)*4.4],[0,4.55*f+.01,0],[Math.sin(.12)*5,0,Math.cos(.12)*5],[op[0]+z,1.10*f,op[2]])})}else{if(g.fig)g.fig.starr=0;figBild(dyn,g)}}}

// ---- Neue Punkt-Effekte ----
function neuEffekt(id,p,k){
  if(id=='e_herzen')for(let i=0;i<46;i++)punktp([p[0]+rnd(-1.2,1.2),p[1]+rnd(-.4,.6),p[2]+rnd(-.8,.8)],[rnd(-.4,.4),rnd(.5,1.7),rnd(-.4,.4)],pick(k),{s:rnd(.08,.18),l:rnd(1,1.9),k:5,g:-.15,dr:1.2,gain:1.4,d:rnd(0,.5)});
  if(id=='e_blueten')for(let i=0;i<110;i++)punktp([p[0]+rnd(-2.8,2.8),rnd(2.6,4.4),p[2]+rnd(-2,1.6)],[rnd(-.5,.3),rnd(-.5,-.1),rnd(-.2,.2)],pick(k),{s:rnd(.06,.11),l:rnd(1.8,3),k:6,g:.25,dr:.5,gain:1.3,d:rnd(0,.8)});
  if(id=='e_noten')for(let i=0;i<30;i++){const a=i/30*6.283;punktp([p[0]+Math.cos(a)*.15,p[1],p[2]+Math.sin(a)*.15],[Math.cos(a)*rnd(1,2.8),rnd(1.2,3.4),Math.sin(a)*rnd(.8,2)],pick(k),{s:rnd(.12,.21),l:rnd(1,1.8),k:9,g:.2,dr:1.4,gain:1.6,d:i*.02})}
  if(id=='e_rauch'){for(let i=0;i<90;i++){const a=rnd(0,6.28),r=rnd(.8,4.2);punktp([p[0],.18,p[2]],[Math.cos(a)*r,rnd(.1,1.3),Math.sin(a)*r],pick(k),{s:rnd(.3,.62),l:rnd(1.2,2.2),k:7,g:-.25,dr:2.4,gain:.9,d:rnd(0,.25)})}burst(p,40,2.4,['#ffffff',k[2]],{s:.014,l:.5,add:1,gain:6})}
  if(id=='e_falter')for(let i=0;i<34;i++){const a=rnd(0,6.28);punktp([p[0]+rnd(-.3,.3),.3,p[2]+rnd(-.3,.3)],[Math.cos(a)*rnd(.6,2),rnd(1,2.6),Math.sin(a)*rnd(.6,2)],pick(k),{s:rnd(.10,.18),l:rnd(1.6,2.6),k:8,g:-.12,dr:.6,gain:1.3,d:rnd(0,.7),fl:rnd(0,6)})}
  if(id=='e_laser'){for(let j=0;j<18;j++){const s=j%2?1:-1,x=s*2.2,c=lin(pick(k));bolts.push({a:[[x*2.4,6,p[2]-5],[p[0]+rnd(-2.6,2.6),BO,p[2]+rnd(-1.6,1.6)]],t:-j*.055,l:.24,c:c.map(v=>v*7)})}burst(p,60,2.4,k,{s:.013,l:.6,add:1,gain:7})}
  if(id=='e_jackpot'){for(let i=0;i<120;i++)punktp([p[0]+rnd(-.1,.1),.1,p[2]+rnd(-.1,.1)],[rnd(-2,2),rnd(4,7),rnd(-1.7,1.7)],pick(k),{s:rnd(.08,.12),l:rnd(1.3,2),k:10,g:6,dr:.25,gain:1.7,d:rnd(0,.7)});for(let i=0;i<4;i++)rings.push({p:[p[0],BO,p[2]],t:-i*.14,l:.7,r:.8,c:lin(k[0]).map(x=>x*3),a:1})}
  if(id=='e_portal'){const y=[p[0],Math.max(p[1],1.5),p[2]];for(let i=0;i<340;i++){const a=rnd(0,6.28);pts.push({p:[9,-9,0],kreis:[y,a,rnd(.72,.90),rnd(3,6)],v:[0,0,0],c:lin(k[i%2]),s:rnd(.024,.055),l:rnd(.7,1.6),t:0,k:0,add:1,gain:4.5,g:0,dr:0,d:rnd(0,.5)})}setTimeout(()=>{burst(y,150,3.2,k,{s:.017,l:.8,add:1,g:0,gain:7});R3.pulse=1},1150)}
  if(id=='e_licht'){for(let j=0;j<5;j++)bolts.push({a:[[p[0]+(j-2)*.10,9,p[2]],[p[0]+(j-2)*.10,0,p[2]]],t:-Math.abs(j-2)*.05,l:1.5,c:lin(k[1]).map(x=>x*(4-Math.abs(j-2)))});for(let i=0;i<130;i++){const a=rnd(0,6.28),r=rnd(0,.75);punktp([p[0]+Math.cos(a)*r,BO,p[2]+Math.sin(a)*r],[0,rnd(1,5),0],pick(k),{s:rnd(.026,.06),l:rnd(.8,1.7),add:1,gain:5,k:i%3?0:3,g:-.3,d:rnd(0,.7)})}for(let i=0;i<5;i++)rings.push({p:[p[0],BO,p[2]],t:-i*.2,l:1.1,r:.9,c:lin(k[0]).map(x=>x*3),a:1})}
  if(id=='e_nova'){for(let i=0;i<130;i++){const a=rnd(0,6.28),u=rnd(-1,1),r=Math.sqrt(1-u*u),R=rnd(1.5,2.6),d=[Math.cos(a)*r,u,Math.sin(a)*r];punktp(d.map((x,j)=>p[j]+x*R),d.map(x=>-x*R*2),pick(['#7ab8ff','#ffffff']),{s:.03,l:.5,add:1,gain:5,dr:0})}
    setTimeout(()=>{shake=1.2;R3.pulse=1;burst(p,320,5.2,['#ffffff','#7ab8ff'],{s:.02,l:.9,add:1,g:0,dr:2.4,gain:9});burst(p,140,2.6,['#ff8a2b','#ffd35c'],{s:.028,l:1.5,add:1,g:0,dr:1.6,gain:5,k:3});for(let i=0;i<6;i++)rings.push({p:[p[0],Math.max(BO,p[1]-.4)+i*.001,p[2]],t:-i*.06,l:.9,r:2.6-i*.25,c:lin(i%2?'#ff8a2b':'#7ab8ff').map(x=>x*5),a:1})},480)}}
function neuKlang(id,s){
  if(id=='e_herzen'){s('blase',.3);s('blase',.25,{t:.12,k:1.3});s('ding',.16,{i:0,t:.1,k:1.1})}if(id=='e_blueten'){s('wind',.2,{k:1.2});s('papier',.2,{t:.2,i:1});s('ding',.1,{i:1,t:.3,k:1.3})}
  if(id=='e_noten')for(let i=0;i<6;i++)s('ding',.17,{i:0,t:i*.11,k:[1,1.122,1.26,1.498,1.26,2][i],streu:0});if(id=='e_rauch'){s('feuer',.4,{k:.6,hell:1400});s('wind',.3,{k:.7})}
  if(id=='e_falter')for(let i=0;i<9;i++)s('papier',.13,{i:0,t:i*.12+Math.random()*.06,k:1.6+Math.random()*.5,pan:Math.random()*1.2-.6});if(id=='e_laser')for(let i=0;i<9;i++)s('ding',.13,{i:0,t:i*.11,k:2.2-i*.12,pan:i%2?.7:-.7});
  if(id=='e_jackpot'){for(let i=0;i<13;i++)s(i%2?'muenze':'kauf',.3,{t:i*.09+Math.random()*.04,k:.9+Math.random()*.3});s('ding',.35,{i:1})}if(id=='e_portal'){s('wind',.4,{k:.55});s('wind',.35,{t:.5,k:.9});s('donner',.35,{t:1.1,k:1.4})}
  if(id=='e_licht'){s('gong',.35,{k:1.4});s('ding',.3,{i:2,t:.1});s('wind',.2,{k:1.4})}if(id=='e_nova'){s('wind',.4,{k:1.6});s('donner',.6,{t:.46,k:1.05});s('feuer',.6,{t:.46,i:2,k:.7})}}

heil('spur',SP,'s_std');const KAT={racket:['Schläger',RK],ball:['Bälle',BL],out:['Outfits',TR],tab:['Felder',TB],net:['Netze',NT],fx:['Punkt-Effekte',FX],win:['Siege',WN],spur:['Ballspuren',SP]},EINZ={racket:'Schläger',ball:'Federball',out:'Outfit',tab:'Spielfeld',net:'Netz',fx:'Punkt-Effekt',win:'Sieg-Animation',spur:'Ballspur'};
// p = Preis im Tagesshop, d = Münzen für ein Doppeltes
const SEL=[{n:'Gewöhnlich',f:'#b9c6d6',p:150,d:20},{n:'Selten',f:'#6fbcff',p:300,d:45},{n:'Episch',f:'#cd9dff',p:700,d:100},{n:'Legendär',f:'#ffb93a',p:1500,d:220},{n:'Mythisch',f:'#ff8aa0',p:3500,d:500}];
const TEIL={};for(const c in KAT)for(const k in KAT[c][1]){const o=KAT[c][1][k];TEIL[k]={k,c,o,r:o.rk?-1:!o.c?-2:o.c<=200?0:o.c<=400?1:o.c<=700?2:o.c<=1200?3:4}} // -1 Rangbelohnung, -2 Grundausstattung
const LOSE=Object.values(TEIL).filter(t=>t.r>=0),selN=t=>t.r>=0?SEL[t.r].n:t.r==-1?'Rangbelohnung':'Grundausstattung',selF=t=>t.r>=0?SEL[t.r].f:t.r==-1?'#ffd98a':'#b5c6de';
// q = Chancen in Prozent je Seltenheit, ab = Seltenheit, die spätestens die 10. Box ohne sie bringt
const BOX={s:{n:'Standardbox',c:100,q:[60,27,10,2.7,.3],ab:2,t:'Alles kann drin sein.'},r:{n:'Schlägerbox',c:200,q:[44,32,17,5.8,1.2],kat:'racket',ab:2,t:'Immer ein Schläger.'},p:{n:'Meisterbox',c:350,q:[0,52,34,12,2],ab:3,t:'Mindestens selten.'}},GARANT=10;
if(!P.box){P.box={s:P.seen?3:2,r:0,p:P.seen?1:0};P.pech={s:0,r:0,p:0};P.neu=[];save()}
const zufall=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296};
// Ziehen: erst die Seltenheit, dann ein Teil daraus. Was du noch nicht hast, kommt zuerst, Doppelte erst danach.
function ziehe(t,z=zufall){const B=BOX[t],q=B.q.map((x,i)=>P.pech[t]>=GARANT-1&&i<B.ab?0:x);let x=z()*q.reduce((a,b)=>a+b,0),r=q.findIndex(y=>(x-=y)<0);if(r<0)r=q.length-1;
  P.pech[t]=r>=B.ab?0:P.pech[t]+1;const alle=LOSE.filter(u=>u.r==r&&(!B.kat||u.c==B.kat)),frei=alle.filter(u=>!P.own.includes(u.k)),L=frei.length?frei:alle,u=L[Math.floor(z()*L.length)],dop=!frei.length;
  if(dop)P.coins+=SEL[r].d;else{P.own.push(u.k);P.neu.push(u.k)}return{...u,dop}}
function boxAuf(t){const B=BOX[t];if(BX&&!BX.fertig)return;if(P.box[t]>0)P.box[t]--;else if(P.coins>=B.c)P.coins-=B.c;else return;
  const u=ziehe(t);save(); // sofort gespeichert: Schließen oder Neuladen ändert nichts mehr am Inhalt
  if(BX?.gez)dress();show=null;pts.length=0;view=null;snd.init();BX={t,u,z:0,p:1.65+.22*u.r,laut:0};$('#menu').hidden=true;const a=$('#auf');a.hidden=false;a.classList.remove('da');a.querySelector('div').textContent='';if(calm)BX.z=BX.p+1.2}
function boxZu(){BX=null;show=null;pts.length=0;$('#auf').hidden=true;$('#menu').hidden=false;dress();bobj=ballObj(P.ball);view=null;draw()}
function boxText(){const{u,t}=BX,d=$('#auf>div'),b=el('b',u.o.n),s=el('span',selN(u)+' · '+EINZ[u.c]),x=el('div',null,'kn'),kn=(n,f,m)=>{const k=el('button',n,m?'main':'');k.onclick=e=>{e.stopPropagation();f()};x.append(k);return k};s.style.color=selF(u);d.textContent='';d.append(s,b);
  if(u.dop)d.append(el('p','Hast du schon: +'+SEL[u.r].d+' Münzen'));else kn('Ausrüsten',()=>{snd.ui('wahl',.5);P[u.c]=u.k;P.neu=P.neu.filter(k=>k!=u.k);save();boxZu()});
  const n=P.box[t],go=n>0||P.coins>=BOX[t].c;if(go)kn(n>0?'Noch eine ('+n+' gratis)':'Noch eine ('+BOX[t].c+')',()=>boxAuf(t));kn('Fertig',boxZu,1);d.append(x);$('#auf').classList.add('da');x.lastChild.focus({preventScroll:true})}
let BX=null,bt='s';$('#auf').onclick=()=>{if(BX&&!BX.fertig&&BX.z<BX.p)BX.z=BX.p};

// Tagesshop: jeden Tag um Mitternacht acht neue Teile, für alle gleich
const heute=()=>{const d=new Date;return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function angebot(tag=heute()){let s=7;for(const c of'federleicht'+tag)s=(s*31+c.charCodeAt(0))%2147483647;const z=()=>(s=s*48271%2147483647)/2147483647;for(let i=0;i<5;i++)z();
  const an=['ball','tab','net','fx','win','spur'];for(let i=5;i>0;i--){const j=Math.floor(z()*(i+1));[an[i],an[j]]=[an[j],an[i]]}
  const L=[];for(const c of['racket','out',...an]){let x=z()*100,r=[24,30,26,15,5].findIndex(y=>(x-=y)<0);const pool=q=>LOSE.filter(u=>u.c==c&&u.r==q&&!L.some(l=>l.k==u.k));for(let n=0;n<5&&!pool(r).length;n++)r=(r+4)%5;const p=pool(r);L.push({...p[Math.floor(z()*p.length)]})}
  const an2=Math.floor(z()*L.length);L.forEach((l,i)=>{l.voll=SEL[l.r].p;l.preis=i==an2?Math.round(l.voll*.07)*10:l.voll});return L}
const restZeit=()=>{const d=new Date,m=Math.max(1,Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/6e4));return(m>=60?Math.floor(m/60)+' Std. ':'')+m%60+' Min.'};
setInterval(()=>{const r=$('#rest');if(r&&mode=='menu'&&!BX){if(r.dataset.t!=heute()){view=null;buy=null;draw()}else r.textContent='Neue Angebote in '+restZeit()}},2e4);

const VS=Object.fromEntries(["r_klassik", "r_blau", "r_gruen", "r_gelb", "r_lila", "r_rosa", "r_minze", "r_nacht", "r_orange", "r_holz", "r_hex", "r_schild", "r_logo", "r_herz", "r_stern", "r_wolke", "r_klatsche", "r_blatt", "r_kescher", "r_pfanne", "r_karbon", "r_gem", "r_donut", "r_katze", "r_hai", "r_blume", "r_gitarre", "r_neon", "r_krone", "r_nachtkatze", "r_matrix", "r_wasser", "r_eq", "r_retro", "r_falter", "r_holo", "r_zahnrad", "r_aurora", "r_strom", "r_saturn", "r_sonne", "r_vulkan", "r_kristall", "r_phoenix", "r_nachtfluegel", "r_frostdrache", "r_seraph", "r_drache", "r_silber", "r_ranggold", "r_platin", "r_diamant", "r_meister", "r_gross", "b_weiss", "b_nylon", "b_blau", "b_rosa", "b_mint", "b_orange", "b_rabe", "b_papagei", "b_tulpe", "b_zucker", "b_schirm", "b_huhn", "b_muffin", "b_rakete", "b_neon", "b_gold", "b_krone", "b_qualle", "b_feuer", "b_kristall", "b_blitz", "b_galaxie", "o_rot", "o_blau", "o_gruen", "o_gelb", "o_weiss", "o_rosa", "o_schwarz", "o_ringel", "o_schaerpe", "o_halb", "o_keil", "o_karo", "o_camo", "o_hawaii", "o_smoking", "o_biene", "o_flamme", "o_neon", "o_skelett", "o_blitz", "o_matrix", "o_puls", "o_robo", "o_astro", "o_ritter", "o_dino", "o_galaxie", "o_holo", "o_goldrobo", "o_schattendino", "t_map", "t_gruen", "t_blau", "t_rot", "t_nacht", "t_lila", "t_grau", "t_koralle", "t_duell", "t_abend", "t_streif", "t_holz", "t_welle", "t_pixel", "t_wabe", "t_karbon", "t_marmor", "t_puls", "t_zen", "t_regen", "t_gitter", "t_all", "t_lagune", "t_platine", "t_retro", "t_matrix", "t_tanz", "t_eq", "t_aurora", "t_lava", "t_warp", "t_fluss", "t_spirale", "t_koi", "t_reaktor", "n_std", "n_weiss", "n_rot", "n_blau", "n_gruen", "n_nacht", "n_streif", "n_zucker", "n_gold", "n_neon", "n_glut", "n_plasma", "n_regen", "n_lauf", "n_bogen", "n_eis", "n_laser", "n_herz", "n_strom", "n_schrift", "n_feuer", "e_federn", "e_funken", "e_konfetti", "e_blasen", "e_welle", "e_pixel", "e_herzen", "e_blueten", "e_sterne", "e_eis", "e_noten", "e_blitz", "e_farbe", "e_rauch", "e_feuer", "e_falter", "e_flamme", "e_gold", "e_wirbel", "e_laser", "e_jackpot", "e_portal", "e_licht", "e_nova", "w_regen", "w_ball", "w_tanz", "w_feuer", "w_sturm", "w_amboss", "w_eiszeit", "w_pokal", "w_disko", "w_krone", "w_loch", "w_rakete", "w_ufo", "s_std", "s_kreide", "s_signal", "s_gruen", "s_blasen", "s_pixel", "s_herz", "s_regen", "s_rauch", "s_noten", "s_schnee", "s_sterne", "s_feuer", "s_blitz", "s_doppel", "s_komet"].map((k,i)=>[k,i])),VZ=Math.ceil(Object.keys(VS).length/16)||1;
const bild=(e,u)=>{const i=VS[u.k];if(i==null){e.style.background=muster(u);return}e.style.background='#0c2f28 url(./vorschau.webp) '+(i%16)/15*100+'% '+Math.floor(i/16)/(VZ-1||1)*100+'% / 1600% '+VZ*100+'%'};
const bewegt=u=>{const o=u.o,A=new Set([34,35,36,37,38,39,40,41,42,43,44,45,46,47,51,52,61]);return u.c=='racket'?['falter','sonne','saturn','kristall','fluegel','zahnrad'].includes(o.s)||A.has(o.m)||Object.values(o.x||{}).some(x=>A.has(x[2])):u.c=='tab'?[6,11,13].includes(o.k)||o.k>=14&&o.k<27:u.c=='ball'?Object.values(o.x||{}).some(x=>A.has(x[2])):u.c=='net'?o.k==3||o.k>=5:u.c=='out'?o.m>=12:false};
const streif=a=>'linear-gradient(90deg,'+a.map((c,i)=>c+' '+i/a.length*100+'% '+(i+1)/a.length*100+'%').join(',')+')';
const muster=({c,o})=>({racket:()=>streif([o.rahmen,o.rahmen,o.rahmenB,o.saiten,o.schaft,o.griff]),ball:()=>streif([o.kork||'#f4f1e6',o.band||'#1f7a4d',o.feder||'#ffffff',o.feder||'#ffffff']),out:()=>streif([o.trikot||'#dfe6f2',o.trikot||'#dfe6f2',o.b||'#ffffff',o.hose||'#5b6472']),tab:()=>o.d?streif(o.d):o.k==2?'linear-gradient(90deg,'+o.A+','+o.B+')':streif([o.A,o.A,o.B||o.A,o.L||'#ffffff']),net:()=>streif([o.T,o.N,o.N]),fx:()=>streif(o.k),win:()=>streif(o.k),spur:()=>streif(o.k)})[c]();
// Teil im Hintergrund zeigen
function zeig(u){cat=u.c;view=u.k;show=null;dress();if(u.c=='tab')dress(u.k,P.net);if(u.c=='net')dress(P.tab,u.k);if(u.c=='fx')effect(u.k,[.6,1.5,SCHZ-.6]);if(u.c=='win'){pts.length=0;win(u.k)}}
function karte(u,on,f,zeile,cl){const b=opt(u.o.n,null,on,f),s=el('span',null,'sw'),r=el('small',selN(u),'sel');bild(s,u);if(bewegt(u))s.append(el('i','Animiert'));if(!on)r.style.color=selF(u);b.prepend(s);b.append(r,zeile);if(cl)b.classList.add(cl);if(view==u.k&&!on)b.classList.add('pv');return b}

function shopSeite(h,grid,pg){
  h('Boxen');for(const t in BOX){const B=BOX[t],n=P.box[t],d=el('div',null,'bx'+(bt==t&&!view?' on':'')),i=el('div'),q=el('p',null,'qu');i.append(el('b',B.n),el('small',B.t));B.q.forEach((x,j)=>{if(x){const s=el('span',String(x).replace('.',',')+' % '+SEL[j].n);s.style.color=SEL[j].f;q.append(s)}});
    const ok=n>0||P.coins>=B.c,k=el('button',n>0?'Gratis öffnen':ok?B.c+' Münzen':'Noch '+(B.c-P.coins),'oe');if(n>0)k.append(el('small',n+' übrig'));k.disabled=!ok;k.onclick=e=>{e.stopPropagation();boxAuf(t)};
    d.onclick=()=>{bt=t;view=null;show=null;dress();draw()};d.append(i,k,q,el('small',SEL[B.ab].n+' oder besser spätestens in '+(GARANT-P.pech[t]==1?'der nächsten Box':GARANT-P.pech[t]+' Boxen'),'ga'));pg.append(d)}
  h('Heute im Shop');const r=el('p','Neue Angebote in '+restZeit());r.id='rest';r.dataset.t=heute();pg.append(r);const g=grid();
  for(const u of angebot()){const own=P.own.includes(u.k),z=el('small',own?'Gehört dir':buy==u.k?(P.coins>=u.preis?'Nochmal tippen zum Kaufen':'Dir fehlen '+(u.preis-P.coins)+' Münzen'):'',own?'':'lock');if(!own&&buy!=u.k){if(u.preis<u.voll){const s=el('s',u.voll);z.append(s,' '+u.preis+' Münzen')}else z.textContent=u.preis+' Münzen'}
    g.append(karte(u,0,()=>{if(!own&&buy==u.k&&P.coins>=u.preis&&angebot().some(a=>a.k==u.k&&a.preis==u.preis)){P.coins-=u.preis;P.own.push(u.k);P[u.c]=u.k;buy=null;save();snd.ui('kauf',.4);snd.muenzen(3,.1);zeig(u)}else{buy=own?null:u.k;zeig(u)}if(u.c=='ball')bobj=ballObj(P.ball)},z))}
  pg.append(Object.assign(el('p','Münzen bekommst du für jedes Match, im Ranked am meisten. Der erste Sieg am Tag bringt eine Standardbox, ein neuer Höchstrang ebenfalls, ab Platin sogar eine Meisterbox. Hast du aus einer Seltenheit schon alles, werden Doppelte zu Münzen: '+SEL.map(s=>s.d).join(', ')+'. Alles ist nur Optik.'),{style:'margin:14px 0 0'}))}

function sammlungSeite(h,grid,pg){
  const S=Object.values(TEIL),hab=S.filter(u=>P.own.includes(u.k)).length,k=el('div',null,'smk'),br=el('div',null,'bar'),f=el('i');f.style.width=hab/S.length*100+'%';br.append(f);k.append(el('b',hab+' von '+S.length+' gesammelt'),br);pg.append(k);
  const tb=grid('row');for(const c in KAT)tb.append(opt(KAT[c][0],null,cat==c,()=>{cat=c;view=null;show=null;dress()}));
  pg.append(Object.assign(el('p',{racket:'Nur Optik, alle Schläger spielen sich gleich.',ball:'Wird gespielt, wenn du Aufschlag hast.',out:'Hautton, Frisur und Haarfarbe stellst du unter Optionen ein.',tab:'Liegt auf deiner Feldhälfte. Auf der anderen liegt das Feld deines Gegners.',net:'Hängt am Feld, wenn du Aufschlag hast.',fx:'Startet, wenn du einen Punkt machst. Antippen zeigt den Effekt.',win:'Läuft, wenn du ein Match gewinnst. Antippen zeigt die Animation.',spur:'Zieht der Ball hinter sich her, wenn du geschlagen hast.'}[cat]),{style:'margin:12px 0'}));
  pg.append(Object.assign(el('p',(cat=='racket'||cat=='ball'||cat=='out'?'Zieh am Teil, um es zu drehen.':'Zieh über das Bild, um dich umzusehen.')+(touch?' Zwei Finger zoomen.':' Mausrad zoomt.')),{style:'margin:-6px 0 12px'}));
  const g=grid(),w=u=>u.r==-2?-1:u.r==-1?9+u.o.rk:u.r;for(const u of S.filter(u=>u.c==cat).sort((a,b)=>w(a)-w(b))){const own=P.own.includes(u.k),on=P[cat]==u.k,neu=P.neu.includes(u.k);
    g.append(karte(u,on,()=>{if(own){snd.ui('wahl',.5);P[u.c]=u.k;P.neu=P.neu.filter(k=>k!=u.k);save();if(u.c=='ball')bobj=ballObj(P.ball)}zeig(u)},el('small',own?(on?'Ausgewählt':neu?'Neu':'Gehört dir'):u.r==-1?'Für '+TI[u.o.rk][0]:'Fehlt noch',neu&&!on?'lock':''),own?'':'fehlt'))}}

// Boxmodell: abgerundete Quader, Deckel klappt hinten auf. Teile: 0 Korpus, 1 Rahmen, 2 innen, 3 Verschluss (leuchtet)
const quader=L=>{const N=6,ext=.26,vs=[],ix=[];for(const[p,h,m,r=.006]of L)for(let a=0;a<3;a++)for(const s of[-1,1]){const o=vs.length,b=(a+1)%3,c=(a+2)%3,F=[-1,-.985,-.95,0,.95,.985,1];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const q=[0,0,0];q[a]=s*h[a];const e=(f,x)=>Math.abs(f)==1?f*h[x]:Math.abs(f)>.96?Math.sign(f)*(h[x]-r*.45):Math.sign(f)*(h[x]-r);q[b]=e(F[i],b);q[c]=e(F[j],c);const k=q.map((v,x)=>clamp(v,-(h[x]-r),h[x]-r)),n=norm(q.map((v,x)=>v-k[x]));vs.push([k.map((v,x)=>v+n[x]*r+p[x]),n,m]);if(i<N&&j<N){const u=o+i*(N+1)+j;s>0?ix.push(u,u+N+1,u+1,u+1,u+N+1,u+N+2):ix.push(u,u+1,u+N+1,u+1,u+N+2,u+N+1)}}}
  const d=new DataView(new ArrayBuffer(vs.length*16));vs.forEach(([p,n,m],i)=>{p.forEach((v,x)=>d.setInt16(i*16+x*2,Math.round(v/ext*32767),true));n.forEach((v,x)=>d.setInt8(i*16+6+x,Math.round(v*127)));d.setUint8(i*16+9,m)});return R3.mesh(new Uint8Array(d.buffer),new Uint32Array(ix),ext)};
const KW=.15,KD=.105,KH=.075,korb=quader([[[0,.006,0],[KW,.006,KD],2],[[0,KH,KD-.007],[KW,KH,.007],0],[[0,KH,-KD+.007],[KW,KH,.007],0],[[KW-.007,KH,0],[.007,KH,KD],0],[[-KW+.007,KH,0],[.007,KH,KD],0],...[-1,1].flatMap(x=>[-1,1].map(z=>[[x*(KW-.008),KH,z*(KD-.008)],[.012,KH+.002,.012],1])),[[0,.012,KD],[KW+.002,.012,.004],1],[[0,KH*2-.02,KD+.003],[.024,.016,.007],3]]),
 deckel=quader([[[0,.018,KD],[KW+.005,.018,KD+.005],0],[[0,.0375,KD],[KW-.004,.003,.004],1],...[-1,1].map(x=>[[x*(KW-.012),.019,KD],[.012,.021,KD+.008],1]),[[0,.008,KD*2+.004],[KW+.006,.009,.005],1],[[0,.012,KD*2+.009],[.03,.019,.006],1],[[0,.012,KD*2+.015],[.013,.009,.003],3]]);
const KF={s:['#0b5d4b',.5,0,'#f4f7f2',.45,0],r:['#b5131f',.55,0,'#d8b07a',.5,0],p:['#14151a',.32,.3,'#e9b33a',.2,1]};
const kfarb=(t,g,gl)=>{const[a,ar,am,b,br,bm]=KF[t],A=new Float32Array(40),B=new Float32Array(40);A.set([...lin(a),ar,...lin(b),br,...lin('#0a0c12'),.9,...lin(g),.3]);B.set([am,0,0,0,bm,0,0,0,0,0,0,0,0,0,gl,0]);return{A,B}};
const KZ=2.5,KS=2.1;let boxLicht=0;
function boxTick(dt){if(!BX)return;const b=BX,o=b.z,t=b.z+=dt,at=x=>o<x&&t>=x;const u=b.u;
  if(at(.42)){snd.box.fall();burst([0,BO,KZ],16,.9,['#dfe8f3'],{s:.008,l:.4,g:1.5,up:0})}
  for(let i=0;i<9;i++){const x=.7+i*(b.p-.75)/9;if(at(x))snd.box.ruck(i)}
  if(t>=b.p&&!b.gez){b.gez=1;const c=SEL[u.r].f;snd.box.auf(u.r);burst([0,.34,KZ],calm?0:[30,50,90,150,240][u.r],1.4+u.r*.3,[c,c,'#ffffff'],{s:.013,l:1.2,add:1,gain:1.8,g:2.2,lift:1.6,up:-.1});for(let i=0;i<=(calm?-1:u.r);i++)rings.push({p:[0,BO,KZ],t:-.09*i,l:.8,r:.6+.13*i,c:lin(c).map(x=>x*1.5+.1),a:1});
    if(u.c=='tab')dress(u.k,P.net);if(u.c=='net')dress(P.tab,u.k)}
  if(b.gez&&u.c=='fx'&&t>b.p+.55&&t-(b.fx||0)>2.4){b.fx=t;effect(u.k,[0,1.2,KZ-1.2])}
  if(b.gez&&u.c=='win'&&t>b.p+.6&&!show&&t-(b.fx||0)>1.2){b.fx=t+4.6;win(u.k)}
  if(b.gez&&!b.fertig&&t>=b.p+1){b.fertig=1;boxText()}}
function boxBild(dyn,triA,ptA){ // Box auf dem Feld, beim Öffnen oder als Vorschau im Shop
  const b=BX,ty=b?b.t:bt,t=b?b.z:9,p=b?b.p:99,u=b?.u,weit=u&&(u.c=='tab'||u.c=='net'||u.c=='win'),fall=(b?Math.max(0,1-t/.42)**2*.9+Math.max(0,.05*Math.sin(clamp((t-.42)/.16,0,1)*Math.PI)):0)*KS,ruk=b&&t>.62&&t<p?clamp((t-.6)/(p-.6),0,1):0,wa=Math.sin(t*46)*.05*ruk*ruk,offen=b?1-(1-clamp((t-p)/.45,0,1))**3:0,weg=weit||u?.c=='out'?sm((t-p-.75)/.5):0;
  const a=(b?-.32+.32*sm(t/.5):calm?.4:Math.sin(T*.5)*.55)+wa*.6,ca=Math.cos(a),sa=Math.sin(a),X=[ca,wa,-sa],Y=norm([wa*.5,1,0]),Z=norm(cross(X,Y)),x=norm(cross(Y,Z)),pos=[0,fall+Math.abs(wa)*.24-weg*.75+.004,KZ],c=u?SEL[u.r].f:'#ffcf3f',gl=b?(t>p?4:.4+ruk*3):.8+.5*Math.sin(T*2),F=kfarb(ty,ruk>.45||t>p&&b?c:'#ffcf3f',gl);
  if(weg<1){dyn.push({mesh:korb,...F,M:mat4.basis(x,Y,Z,pos,KS)});const w=-offen*1.95,cw=Math.cos(w),sw=Math.sin(w),Y2=[0,1,2].map(i=>Y[i]*cw+Z[i]*sw),Z2=[0,1,2].map(i=>Z[i]*cw-Y[i]*sw);dyn.push({mesh:deckel,...F,M:mat4.basis(x,Y2,Z2,addS(addS(pos,Y,(KH*2+.001)*KS),Z,-KD*KS),KS)})}
  if(!b)return;const l=lin(c),s=(offen*(1-.65*sm((t-p-1.2)/1.2))+ruk*ruk*.12)*(1-weg);
  if(s>0){ptA.push(pos[0],pos[1]+.27,pos[2],...l.map(v=>v*1.5+.05),.5*s,1.5,0);if(offen>0&&!calm)for(let i=0;i<7;i++){const q=i/7*6.283+T*.35,h=1.15+.33*Math.sin(i*2.4+T*1.3),A=[pos[0]+Math.cos(q)*.1,pos[1]+.2,pos[2]+Math.sin(q)*.075],E=[pos[0]+Math.cos(q)*.6,pos[1]+.2+h,pos[2]+Math.sin(q)*.33];strip(triA,[E,A,A],.075,l.map(v=>v*.55*s))}}
  if(t>p+.1&&(u.c=='racket'||u.c=='ball')){const k=1-(1-clamp((t-p-.1)/.75,0,1))**3,o=u.c=='ball'?ballObj_(u.k):rk(u.k),[X,Y2,Z2]=schauAchsen([1,0,0],[0,1,0],[0,0,-1]);if(o)dyn.push({...o,noShadow:1,M:mat4.basis(X,Y2,Z2,addS([0,.15+(u.c=='ball'?.66:.55)*k+Math.sin(T*1.8)*.016,KZ+.05],Y2,u.c=='ball'?.18:.18),(u.c=='ball'?4.6:1.12)*(.3+.7*k)/SV.z)})}
  if(t>p+.1&&u.c=='out'){const k=1-(1-clamp((t-p-.1)/.75,0,1))**3;puppe(dyn,u.k,[0,0,KZ],.12+.88*k)}}
// Eine einzelne Figur zum Ansehen, dreht sich mit der Hand
const PUPPE={...statist(0,0,0),fig:null};function puppe(dyn,id,ort,gr=1){PUPPE.out=id;PUPPE.figc=figCode();PUPPE.skin=P.racket;PUPPE.nr=P.nr;PUPPE.hand=P.hand=='l'?-1:1;if(!PUPPE.fig)figNeu(PUPPE);PUPPE.k.x=PUPPE.k.z=0;PUPPE.fig.tick(PUPPE,{t:T,ball:null,dran:false,dt:PUPPE.dt||.016});figBild(dyn,PUPPE,mal(verschiebe(...ort),mal(drehYm(SV.y+Math.PI-.25),skal(gr/(1+(SV.z-1)*.8)))))}
const buehne=()=>mode=='menu'&&(!!BX||shopView&&page=='shop'&&!view);

// ---- Menüseiten ----
let page='play';
const opt=(n,sm,on,f)=>{const b=el('button',n,'opt');if(sm)b.append(el('small',sm));b.setAttribute('aria-pressed',!!on);b.onclick=()=>{snd.init();f();draw()};return b};
function draw(){
  $('#coins').textContent=P.coins;{const n=Object.values(P.box).reduce((a,b)=>a+b,0),z=$('#gratis');z.hidden=!n;z.textContent=n}document.querySelectorAll('#menu nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.p==page));const pg=$('#page'),sc=pg.dataset.p==page?pg.scrollTop:0;pg.dataset.p=page;pg.textContent='';const h=t=>pg.append(el('h2',t)),grid=(c='grid')=>{const g=el('div',null,c);pg.append(g);return g},maps=()=>{h('Map');const g=grid();for(const k in MAPS)g.append(opt(MAPS[k].name,null,P.map==k,()=>toMap(k)))};
  const gb=$('#go');gb.hidden=page!='play'&&page!='rank';gb.textContent=page=='rank'?'Ranked-Match suchen':P.art=='online'?'Gegner suchen':P.art=='freunde'?'Raum erstellen':'Spiel starten';
  if(page=='play'){
    const laenge=()=>{h('Länge');let g=grid('row');[[1,'1 Satz'],[3,'Best of 3'],[5,'Best of 5']].forEach(([i,n])=>g.append(opt(n,null,P.sets==i,()=>{P.sets=i;save()})));h('Punkte je Satz');g=grid('row');[[7,'Bis 7'],[11,'Bis 11'],[15,'Bis 15'],[21,'Bis 21']].forEach(([i,n])=>g.append(opt(n,null,P.pkt==i,()=>{P.pkt=i;save()})))};
    h('Modus');let g=grid();for(const[k,n,s]of[['1','1 gegen 1','Einzel'],['2','2 gegen 2','Doppel mit Partner']])g.append(opt(n,s,P.mode==k,()=>{const d=P.mode!=k;P.mode=k;save();if(d)setup('demo',{dbl:k=='2',lvl:.85,sets:1,help:2})}));
    h('Gegner');g=grid('row');[['bot','Bots'],['online','Online'],['freunde','Freunde']].forEach(([k,n])=>g.append(opt(n,null,(P.art||'bot')==k,()=>{P.art=k;save()})));
    if(P.art=='online'||P.art=='freunde'){const f=el('label','Dein Name','fld'),i=el('input');i.id='name';i.maxLength=14;i.value=P.name;i.autocomplete='off';i.oninput=()=>{P.name=i.value.trim()||P.name;save()};f.append(i);pg.append(f)}
    if(P.art=='online'){pg.append(Object.assign(el('p','Du spielst Best of 3 bis 11 Punkte gegen echte Spieler, ohne MMR. Map und Gegner werden zugelost.'),{style:'margin:10px 0 0'}));pg.scrollTop=sc;return}
    if(P.art=='freunde'){const f=el('form',null,'join'),l=el('label','Code eines Freundes','fld'),i=el('input'),b=el('button','Beitreten','opt');i.id='code';i.maxLength=4;i.autocomplete='off';i.autocapitalize='characters';i.spellcheck=false;i.placeholder='ABCD';l.append(i);f.append(l,b);f.onsubmit=e=>{e.preventDefault();snd.init();raumRein(i.value)};pg.append(f);
      h('Dein Raum');maps();laenge();pg.scrollTop=sc;return}
    h('Stärke');g=grid('row fuenf');LV.forEach(([n,m],i)=>g.append(opt(n,m+' MMR',P.lvl==i,()=>{P.lvl=i;save()})));maps();
    h('Schlaghilfe');g=grid('row');[['Viel',2],['Mittel',1],['Wenig',0]].forEach(([n,i])=>g.append(opt(n,null,P.help==i,()=>{P.help=i;save()})));pg.append(Object.assign(el('p',['Kleine Trefferfläche, unsaubere Schwünge verreißen stark.','Saubere Schwünge landen meist im Feld, unsaubere oft nicht. So wird auch Ranked gespielt.','Große Trefferfläche, zu harte Schwünge werden abgefedert, und du siehst, wo der Ball landet.'][P.help]),{style:'margin:8px 0 0'}));
    laenge();
    h('Spieltempo');g=grid('row');[[62,'Langsam'],[82,'Normal'],[100,'Echt']].forEach(([i,n])=>g.append(opt(n,null,P.speed==i,()=>{P.speed=i;save()})))
  }else if(page=='rank'){
    const r=P.R[P.q],k=rankOf(r.mmr),in_=r.n>=PLACE;let g=grid();for(const q of[1,2])g.append(opt(q+' gegen '+q,rankName(q)+(P.R[q].n<PLACE?'':' · '+P.R[q].mmr+' MMR'),P.q==q,()=>{P.q=q;save();setup('demo',{dbl:q==2,lvl:.85,sets:1,help:2})}));
    const b=el('div',null,'rk big');b.append(myBadge(P.q,168));const i=el('div');i.append(el('b',in_?k.n:'Platzierung'),el('span',in_?r.mmr+' MMR':r.n+' von '+PLACE+' Matches','mm'));const br=el('div',null,'bar'),f=el('i');f.style.width=(in_?k.p:r.n/PLACE)*100+'%';br.append(f);i.append(br,el('small',in_?(k.next?'Noch '+(k.next-r.mmr)+' MMR bis '+rankOf(k.next).n:'Höchster Rang erreicht'):PLACE-r.n==1?'Noch ein Match, dann bekommst du deinen Rang':'Noch '+(PLACE-r.n)+' Matches, dann bekommst du deinen Rang'));b.append(i);pg.append(b);if(zu(P.q))pg.append(Object.assign(el('p','Ab Platin wird so lange gesucht, bis ein passender Gegner da ist. Das kann dauern.'),{className:'lkd'}));
    if(r.n){const st=el('div',null,'st');for(const[a,c]of[['Siege',r.w+' von '+r.n],['Siegquote',Math.round(r.w/r.n*100)+' %'],[r.streak<0?'Niederlagen in Folge':'Siege in Folge',Math.abs(r.streak)],['Bestwert',in_?r.peak:'–']]){const d=el('div');d.append(el('b',c),el('small',a));st.append(d)}pg.append(st)}
    if(in_&&r.log.length>1){h('MMR-Verlauf');const v=[...r.log].reverse(),y=[v[0].m-v[0].d,...v.map(x=>x.m)],lo=Math.min(...y)-8,hi=Math.max(...y)+8,X=i=>i/(y.length-1)*350+6,Y=m=>94-(m-lo)/(hi-lo)*88,s=el('div',null,'crv');let l='';const sw=hi-lo>700?200:hi-lo>300?100:50;for(let m=Math.ceil(lo/sw)*sw;m<hi;m+=sw)l+=`<path d="M0 ${Y(m)}H362" stroke="#fff" stroke-opacity=".22"/><text x="400" y="${Y(m)+4}" text-anchor="end" font-size="13" fill="#b9d6ca">${m}</text>`;s.innerHTML=`<svg viewBox="0 0 400 98" width="100%" role="img" aria-label="MMR-Verlauf">${l}<path d="${y.map((m,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(m).toFixed(1)).join('')}" fill="none" stroke="#ffcf3f" stroke-width="3" stroke-linejoin="round"/><circle cx="${X(y.length-1)}" cy="${Y(y.at(-1))}" r="5" fill="#ffcf3f"/></svg>`;pg.append(s)}
    h('Abzeichen');const L=el('div',null,'ldr');TI.forEach((t,j)=>{const w=el('div',null,'lr');w.append(el('b',t[0]));for(let i=0;i<3;i++){const d=el('div',null,in_&&k.t==j&&k.i==i?'on':'');d.append(badge(j,i+1,84),el('span',['III','II','I'][i]),el('small',j+i?'ab '+TH[j*3+i]:'Start'));w.append(d)}L.append(w)});pg.append(L);
    pg.append(Object.assign(el('p','Jeder Rang ab Silber schaltet einen eigenen Schläger frei. Ab drei Siegen in Folge gibt es 20 % mehr MMR.'),{style:'margin:10px 0 0'}));
    if(r.log.length){h('Letzte Matches');const u=el('div',null,'log');r.log.slice(0,8).forEach(x=>{const d=el('div');d.append(el('b',x.w?'Sieg':'Niederlage'),el('span',x.o||'Gegner'),el('span',x.s||'','num'),el('span',in_?(x.d>=0?'+':'−')+Math.abs(x.d):'',(x.d>=0?'up':'dn')+' num'));u.append(d)});pg.append(u)}
    pg.append(Object.assign(el('p','Gespielt wird Best of 3 bis 11 Punkte gegen Gegner in deiner Stärke, die Map wird zugelost. Findet sich unterhalb von Platin gerade niemand, springt ein Bot ein, er ist als Bot gekennzeichnet. Wer ein Match verlässt, verliert es.'),{style:'margin:16px 0 0'}));
  }else if(page=='shop')shopSeite(h,grid,pg);else if(page=='coll')sammlungSeite(h,grid,pg);else{
    const sl=(n,k,a,b,u,f)=>{const l=el('label',n,'sl'),v=el('span',P[k]+u),i=el('input');i.type='range';i.id='s_'+k;i.min=a;i.max=b;i.step=5;i.value=P[k];i.oninput=()=>{P[k]=+i.value;v.textContent=P[k]+u;save();f?.()};l.append(v,i);pg.append(l)};
    const farben=(k,L)=>{const g=grid('farb');L.forEach((c,i)=>{const b=opt('',null,P[k]==i,()=>{P[k]=i;save();figFrisch()});b.style.setProperty('--c',c);b.setAttribute('aria-label',k=='haut'?'Hautton '+(i+1):'Haarfarbe '+(i+1));g.append(b)})};
    h('Deine Figur');pg.append(Object.assign(el('p','Hautton'),{className:'kl'}));farben('haut',HAUT);pg.append(Object.assign(el('p','Haare'),{className:'kl'}));farben('haarf',HAARF);let gf=grid('row');FRISUR.forEach(([,n],i)=>gf.append(opt(n,null,P.fris==i,()=>{P.fris=i;save();figFrisch()})));
    {const f=el('label','Rückennummer','fld'),i=el('input');i.id='nr';i.type='number';i.min=0;i.max=99;i.value=P.nr;i.oninput=()=>{P.nr=clamp(Math.round(+i.value||0),0,99);save();const p=M?.pl[0];if(p)p.nr=P.nr};f.append(i);pg.append(f)}
    h('Schlaghand');const g=grid('row');[['r','Rechtshänder'],['l','Linkshänder']].forEach(([k,n])=>g.append(opt(n,null,P.hand==k,()=>{P.hand=k;save();figFrisch()})));
    h('Zeitlupe bei knappen Bällen');{const g=grid('row');[[1,'An'],[0,'Aus']].forEach(([i,n])=>g.append(opt(n,null,(P.wh??1)==i,()=>{P.wh=i;save()})))}
    h('Ton');sl('Lautstärke','vol',0,100,' %',()=>{snd.init();snd.vol();const z=performance.now();if(z-(snd.pr||0)>170){snd.pr=z;snd.spiel('hit',.6,{hell:9000})}});P.mus??=50;sl('Musik im Menü','mus',0,100,' %',()=>snd.init());
    h('Grafik');const g2=grid('row');[['auto','Automatisch'],['hi','Hoch'],['lo','Sparsam']].forEach(([k,n])=>g2.append(opt(n,null,(P.gfx||'auto')==k,()=>{P.gfx=k;save();R3.scale=k=='lo'?.6:1})));
    h('Spielstand');const lb=opt('Spielstand-Code',null,0,()=>window.LGH?.oeffnen());lb.style.width='100%';pg.append(lb);h('Steuerung erklärt');const b=opt('Anleitung öffnen',null,0,()=>help(()=>{}));b.style.width='100%';pg.append(b);
    h('Deine Werte');pg.append(el('p','Schnellster Schlag: '+Math.round(P.best)+' km/h. Ranked-Spiele: '+(P.R[1].n+P.R[2].n)+'. Im Hub wird dein Fortschritt mitgesichert.'));
  }
  pg.scrollTop=sc}
const figFrisch=()=>{const p=mode=='menu'&&M?.pl[0];hol('haar_'+FRISUR[P.fris][0]);if(p){p.figc=figCode();p.hand=P.hand=='l'?-1:1}};
let view=null,cat='racket',buy=null;document.querySelectorAll('#menu nav button').forEach(b=>b.onclick=()=>{snd.init();page=b.dataset.p;shopView=page=='shop'||page=='coll'?1:0;view=null;buy=null;show=null;dress();draw()});
$('#go').onclick=start;$('#pause').onclick=e=>{e.stopPropagation();pauseDlg()};
async function toMap(k){P.map=k;save();const l=$('#load'),done=R3.maps[k];if(!done){l.style.opacity=1;l.hidden=false;$('#lt').textContent=MAPS[k].name+' wird aufgebaut'}
  try{await R3.loadMap(k,f=>l.querySelector('i').style.width=f*100+'%');if(P.map!=k)return;curMap=k;snd.raum(k);if(M)M.room=MAPS[k].room;}catch(e){console.error(e);$('#lt').textContent='Die Map konnte nicht geladen werden. Bitte die Seite neu laden.';return}
  l.style.opacity=0;setTimeout(()=>l.hidden=true,400)}
let curMap=null;

// ---- Eingabe ----
const cv=$('#c');
const setP=e=>{const w=innerWidth,h=innerHeight;ctrl.tx=e.clientX/w*2-1;ctrl.ty=1-(e.clientY-(e.pointerType=='touch'?56:0))/h*2};
for(const n of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.scale&&e.scale!=1)e.preventDefault()},{passive:false});
document.addEventListener('touchstart',e=>{if(e.touches.length>1||!e.target.closest?.('button,input,label,a,summary,select,#page,#dlg,#auf,#erg'))e.preventDefault()},{passive:false});
{let l=0;document.addEventListener('touchend',e=>{const n=performance.now(),b=e.target.closest?.('button,input,label,a,summary,select');if(n-l<350&&!b&&e.cancelable)e.preventDefault();l=n},{passive:false})}
const SV={y:0,x:0,z:1,vy:0,vx:0,ruhe:9,hand:new Map,kat:''},schau=()=>mode=='menu'&&(BX?.gez&&(BX.u.c=='racket'||BX.u.c=='ball'||BX.u.c=='out')||!BX&&shopView&&!buehne());
const objekt=()=>BX?true:cat=='racket'||cat=='ball'||cat=='out';
function schauAb(e){if(!schau()||e.button>0||e.target.closest?.('button'))return;SV.hand.set(e.pointerId,[e.clientX,e.clientY]);SV.ruhe=0;SV.vx=SV.vy=0;e.currentTarget.setPointerCapture?.(e.pointerId);document.body.classList.add('zieht')}
function schauZug(e){const a=SV.hand.get(e.pointerId);if(!a)return;const b=[e.clientX,e.clientY],L=[...SV.hand],k=6.2/Math.max(500,Math.min(innerWidth,innerHeight));SV.ruhe=0;
  if(L.length>1){const o=L.find(([i])=>i!=e.pointerId)[1],d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);SV.z=clamp(SV.z*d(a,o)/Math.max(20,d(b,o)),.55,1.6)}
  else{const dy=(b[0]-a[0])*k*(objekt()?1:-.45),dx=(b[1]-a[1])*k*(objekt()?1:.45);SV.y+=dy;SV.x=clamp(SV.x+dx,-1.5,1.5);SV.vy=lerp(SV.vy,dy*60,.4);SV.vx=lerp(SV.vx,dx*60,.4)}
  SV.hand.set(e.pointerId,b)}
const schauAuf=e=>{SV.hand.delete(e.pointerId);if(!SV.hand.size)document.body.classList.remove('zieht')};
for(const z of[cv,$('#auf')]){z.addEventListener('pointerdown',schauAb);z.addEventListener('pointermove',schauZug);z.addEventListener('pointerup',schauAuf);z.addEventListener('pointercancel',schauAuf);z.addEventListener('wheel',e=>{if(schau()){SV.z=clamp(SV.z*Math.exp(e.deltaY*.0011),.55,1.6);SV.ruhe=0}},{passive:true})}
// Schwung nach dem Loslassen, nach ein paar Sekunden Ruhe zurück in die eigene Bewegung
function schauTick(dt){const an=schau(),k=an?(BX?'box':cat):'';if(k!=SV.kat){SV.kat=k;SV.x=SV.y=SV.vx=SV.vy=0;SV.z=1;SV.ruhe=9;SV.hand.clear();document.body.classList.remove('zieht')}document.body.classList.toggle('schau',an);if(!an)return;
  if(SV.hand.size){const r=Math.exp(-dt*9);SV.vx*=r;SV.vy*=r;return}SV.ruhe+=dt;const r=Math.exp(-dt*3.2);SV.y+=SV.vy*dt;SV.x=clamp(SV.x+SV.vx*dt,-1.5,1.5);SV.vy*=r;SV.vx*=r;
  const w=sm((SV.ruhe-3.5)/1.5);if(w>0){const q=1-Math.exp(-dt*1.6*w);SV.x-=SV.x*q;SV.z+=(1-SV.z)*q;if(objekt()){if(!calm)SV.y+=.7*dt*w}else{SV.y=Math.atan2(Math.sin(SV.y),Math.cos(SV.y));SV.y-=SV.y*q}}}
// Achsen eines Teils vor der Kamera: r rechts, u oben, f nach hinten
const schauAchsen=(r,u,f)=>{const c=Math.cos(SV.y),s=Math.sin(SV.y),cx=Math.cos(SV.x),sx=Math.sin(SV.x),k=(a,b,d)=>[0,1,2].map(i=>r[i]*a+u[i]*b-f[i]*d);return[k(c,s*sx,-s*cx),k(0,cx,sx),k(s,-c*sx,c*cx)]};
let tid=null;
cv.addEventListener('pointerdown',e=>{snd.init();if(mode!='game'||paused)return;if(WH?.l){whEnde();return}if(e.pointerType=='touch'){if(tid!=null)return;tid=e.pointerId}cv.setPointerCapture?.(e.pointerId);setP(e);
  const serve=M.phase=='ready'&&M.server==me;if(e.pointerType=='touch'){ctrl.px=ctrl.tx;ctrl.py=ctrl.ty;me.qx=null;me.pk=null}if(serve&&M.time-M.t0>.25){me.pk=null;M.toss();if(e.pointerType!='touch'&&e.button==2)ctrl.btn='schnitt';return}if(e.pointerType!='touch')ctrl.btn=e.button==2?'schnitt':ctrl.btn});
addEventListener('pointermove',e=>{if(e.pointerType=='touch'&&e.pointerId!=tid)return;const L=e.getCoalescedEvents?.();setP(L?.length?L[L.length-1]:e)});
const up=e=>{if(e.pointerType=='touch'){if(e.pointerId==tid)tid=null}else ctrl.btn=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('contextmenu',e=>e.preventDefault());
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(mode=='game'&&!paused){if(e.code=='Space'&&WH?.l){e.preventDefault();whEnde()}else if(e.code=='Space'){e.preventDefault();snd.init();if(M.server==me)M.toss()}if(e.code=='Escape'||e.code=='KeyP')pauseDlg()}});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;ctrl.btn=null});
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
  const u=new URL('/api/federleicht/'+pfad,location.href);u.protocol=u.protocol=='https:'?'wss:':'ws:';u.hash='';for(const k in q)u.searchParams.set(k,q[k]);
  let w;try{w=new WebSocket(u)}catch{return ohneNetz()}NZ.ws=w;let da=0;
  w.onopen=()=>{da=1;nsend({t:'hi',n:P.name,s:P.racket,x:P.fx,g:P.win,u:P.spur,b:P.ball,l:P.tab,e:P.net,o:P.out,f:figCode(),m:P.R[q.q==2?2:1].mmr,k:NZ.tok});const p=()=>nsend({t:'p',c:Math.round(performance.now()),r:Math.round(NZ.rtt)});p();NZ.ping=setInterval(p,2000)};
  w.onmessage=e=>{if(NZ.ws==w)empfang(JSON.parse(e.data))};
  w.onclose=()=>{if(NZ.ws!=w)return;clearInterval(NZ.ping);NZ.ws=null;if(NZ.phase=='match')wiederholen();else if(!wieder)ohneNetz(da)}}
function ohneNetz(){nstop();dlg('Keine Verbindung',[el('p','Der Online-Server ist gerade nicht erreichbar. Prüfe deine Verbindung und versuch es noch einmal.')],[['Zum Menü',menu,1]])}
// Mitten im Match abgerissen: 15 Sekunden lang neu verbinden, danach zählt es als verlassen
function wiederholen(){if(!NZ.ab){NZ.ab=performance.now();hint('Verbindung verloren, verbinde neu …')}
  if(performance.now()-NZ.ab>15500){NZ.ab=0;return netzEnde(1,'selbst')}
  NZ.neu=setTimeout(()=>{if(NZ.phase=='match'){verbinde('raum',{c:NZ.code},1)}},NZ.ab&&performance.now()-NZ.ab<300?200:1500)}

function suche(q,rk){const bis=6+Math.random()*8,lang=rk&&zu(q);nstop();ranked=0;NZ.phase='suche';NZ.tok='';const t0=performance.now(),z=el('p','Suche Gegner … 0 s'),n=el('p',''),bot=rk&&!zu(q);
  const b=[['Abbrechen',()=>{nstop();menu()},1]];if(lang)n.textContent='Es wird gesucht, bis ein passender Gegner da ist.';
  dlg(rk?'Ranked '+q+' gegen '+q:q+' gegen '+q+' online',[z,n],b);NZ.info=rk?null:n;
  NZ.zaehl=setInterval(()=>{const s=Math.floor((performance.now()-t0)/1000);z.textContent='Suche Gegner … '+s+' s';if(bot&&performance.now()-t0>bis*1000&&NZ.phase=='suche'){$('#dlg').hidden=true;nstop();startBot()}},500);
  verbinde('suche',{q,r:rk?1:0})}
const neuTok=()=>NZ.tok=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(36).padStart(2,'0')).join('');
function raumNeu(){nstop();ranked=0;NZ.phase='raum';neuTok();dlg('Raum',[el('p','Raum wird erstellt …')],[['Abbrechen',()=>{nstop();menu()},1]]);verbinde('neu',{q:P.mode[0],z:P.sets,k:P.map,p:P.pkt})}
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
  if(m.t=='w'){const p=platz(m.i);if(p==me||M.phase=='rally')return;M.phase='toss';M.fx=0;M.b.p=dreh(m.p).slice();M.b.v=[0,1.45,0];M.b.w=[0,0,0];return}
  if(m.t=='r'){const p=platz(m.i);if(p!=me){p.tp=dreh(m.p);p.tk=NZ.fl?[-m.k[0],-m.k[1]]:m.k}return}
  if(m.t=='h'){const p=platz(m.i);if(p==me||mode!='game')return;const a=ballPos(),q=dreh(m.p);NZ.off=len(sub(a,q))<1.8&&M.phase!='ready'?sub(a,q):[0,0,0];
    M.remoteHit(p,{p:q,v:dreh(m.v),w:m.w,k:m.k,r:m.r,n:m.n,im:m.im,sv:m.sv});return bremse()}
  if(m.t=='pt'){if(M.phase=='dead')return;M.slow=1;M.rally=m.ra;M.score=NZ.fl?[m.s[1],m.s[0]]:m.s.slice();const w=m.w^NZ.fl;M.score[w]--;M.zl=m.zl;return M.point(w,m.g,true)}
  if(m.t=='weg'){const p=platz(m.i);return say(p.name+' ist weg','Wartet bis zu 15 Sekunden')}
  if(m.t=='da')return say(platz(m.i).name+' ist zurück','');
  if(m.t=='end')return netzEnde(m.w<0?-1:m.w^NZ.fl,m.g);
  if(m.t=='noch'){if(NZ.noch)NZ.noch.textContent=m.n+' von '+M.pl.length+' wollen noch einmal.';return}
  if(m.t=='solo'){if(NZ.noch)NZ.noch.textContent='Ein Spieler ist gegangen.';NZ.solo=1}}

function raumListe(m){NZ.code=m.c;NZ.solo=0;const n=m.q*2,c=el('div',m.c,'code'),u=el('div',null,'rl');
  for(let i=0;i<n;i++){const d=el('div',null,m.sp[i]?'':'frei');d.append(el('small',m.q==2?'Team '+(i<2?1:2):'Spieler '+(i+1)),el('b',m.sp[i]?m.sp[i]+(i==m.i?' (du)':''):'Noch frei'));u.append(d)}
  const voll=m.sp.length==n,b=[];if(m.i==0&&m.q==2&&voll)b.push(['Spiel starten',()=>nsend({t:'start'}),1],['Teams mischen',()=>nsend({t:'mischen'})]);b.push(['Raum verlassen',()=>{nstop();menu()},!b.length]);
  dlg('Raum',[el('p','Diesen Code an deine Mitspieler geben:'),c,u,el('p',(MAPS[m.map]?.name||'')+' · '+(m.z==1?'1 Satz':'Best of '+m.z)+' bis '+m.p+(voll&&m.i&&m.q==2?' · Der Gastgeber startet das Spiel.':''))],b)}

async function netzStart(m){
  ergWeg();NZ.phase='match';NZ.ab=0;NZ.solo=0;NZ.noch=null;NZ.code=m.c;NZ.tok=m.k;NZ.fr=m.fr;NZ.off=[0,0,0];const q=m.q;NZ.fl=Math.floor(m.i/q);NZ.ich=m.i;$('#dlg').hidden=true;$('#vs').hidden=true;clearInterval(NZ.zaehl);
  M=null;show=null;pts=[];rings=[];bolts=[];trail=[];const pl=[];for(let t=0;t<2;t++)for(let i=0;i<q;i++){const j=(t^NZ.fl)*q+i,s=m.sp[j];pl.push({bot:false,level:.5,name:j==m.i?'Du':s.n,skin:j==m.i?P.racket:RK[s.s]?s.s:'r_klassik',fx:FX[s.x]?s.x:'e_funken',win:WN[s.g]?s.g:'w_regen',spur:SP[s.u]?s.u:'s_std',ball:BL[s.b]?s.b:'b_weiss',tab:TB[s.l]?s.l:'t_map',net:NT[s.e]?s.e:'n_std',out:j==m.i?P.out:TR[s.o]?s.o:'o_rot',figc:j==m.i?figCode():s.f,fern:j!=m.i,hand:1,mm:s.m})}
  const R=MAPS[m.map].room,z=Math.min(R.z0,R.z1),nm=new Match({net:1,doubles:q==2,bestOf:m.z,target:m.p,players:pl,assist:1,room:{x:R.x,z0:z,z1:z},on:ev});nm.auf.team=m.f^NZ.fl;nm.newPoint(1);
  M=nm;M.kind='game';M.fr=m.fr;M.q=q;M.tot=[0,0];M.slow=1;me=M.P(0,m.i%q);for(const p of M.pl)figNeu(p);me.hand=P.hand=='l'?-1:1;
  const op=M.pl.filter(p=>p.team);M.oppElo=Math.round(op.reduce((a,p)=>a+p.mm,0)/op.length);M.oppName=op.map(p=>p.name).join(' / ');ranked=m.r?q:0;
  mode='game';dress();paused=true;NZ.warte=1;$('#menu').hidden=true;$('#hud').hidden=false;$('#tb').hidden=!touch;ctrl.tog=null;tbs();hud();document.body.classList.add('play');
  if(ranked){P.live={q,opp:M.oppElo};save()}
  versus(op,()=>{});const eig=P.map;await toMap(m.map);P.map=eig;save();if(M==nm)M.room={x:R.x,z0:z,z1:z};nsend({t:'bereit'})}

// Neuer Punkt laut Server, gleicht nebenbei den ganzen Stand ab
function naechster(m){whWeg();if(NZ.warte){NZ.warte=0;$('#vs').hidden=true;paused=false;if(!P.seen){P.seen=1;save()}}NZ.ab=0;M.slow=1;NZ.off=[0,0,0];hint('');
  if(!m.s){if(M.phase!='dead')M.pending={done:true,setWon:M.sets[0]>M.sets[1]?0:1};M.next();return}
  const f=a=>NZ.fl?[a[1],a[0]]:a.slice();M.score=f(m.s);M.sets=f(m.z);M.setNo=m.n;M.auf.team=m.f^NZ.fl;M.rechts=f(m.r);M.newPoint();hud()}

// Der wegfliegende Ball läuft etwas langsamer, damit er drüben ankommt, wenn auch der Schlag des Gegners hier ankommt
function bremse(){const h=M.hitter;M.slow=1;if(h==me)return;const nr=p=>{const q=M.doubles?2:1;return(p.team^NZ.fl)*q+p.i},r=p=>NZ.rs[nr(p)]??80,D=(r(h)+(M.last==me?NZ.rtt:0))/1000*NTS;
  const pa=path(M.b,3,.008),s=h.team?-1:1;let i=pa.pts.findIndex(q=>q[2]*s>.6&&q[1]<2.7);if(i<0)i=pa.pts.length;const T=i*pa.dt+.1;M.slow=clamp(T/(T+D),.55,1)}
const ballPos=()=>{const b=M.b;if(WH?.l)return WH.p;if(!M.net)return b.p;const f=M.phase=='ready'?0:(M.fx||0);return[0,1,2].map(i=>b.p[i]+b.v[i]*f+NZ.off[i])};
function netzTick(dt){ // Schläger der anderen nachführen, eigenen melden
  const k=1-Math.exp(-dt*18),o=Math.exp(-dt/.06);NZ.off=NZ.off.map(v=>v*o);
  for(const p of M.pl)if(p!=me){if(p.tk){const x=p.k.x,z=p.k.z;p.k.x=lerp(x,p.tk[0],k*.6);p.k.z=lerp(z,p.tk[1],k*.6);p.k.vx=lerp(p.k.vx,(p.k.x-x)/dt,.3);p.k.vz=lerp(p.k.vz,(p.k.z-z)/dt,.3)}else{const[x,z]=p.heim;p.k.x=lerp(p.k.x,x,k*.3);p.k.z=lerp(p.k.z,z,k*.3)}
    if(M.dran==p&&M.phase=='rally'&&!p.plan){p.plan=M.lies(p,.98);if(p.plan)p.plan.t0=M.time}}
  if(T-NZ.zuletzt>.066&&mode=='game'&&!paused){NZ.zuletzt=T;{const g=NZ.fl?-1:1;nsend({t:'r',p:dreh(me.pos).map(x=>+x.toFixed(3)),k:[+(me.k.x*g).toFixed(3),+(me.k.z*g).toFixed(3)]})}}}
function netzEv(k,e){ // eigene Aktionen melden
  if(k=='toss'&&e==me)nsend({t:'w',p:rund(dreh(M.b.p))});
  if(k=='hit'&&e.pl==me){const b=M.b;b.p=rund(b.p);b.v=rund(b.v);b.w=rund(b.w);M.fx=0;nsend({t:'h',p:dreh(b.p),v:dreh(b.v),w:b.w,n:e.n,im:+e.ein.toFixed(1)});bremse()}}

// Ende ohne letzten Punkt: jemand ist gegangen, oder es kam nie zustande (-1)
function abbruch(){const im=M?.net;delete P.live;save();nstop();ranked=0;$('#vs').hidden=true;paused=false;if(im)menu();dlg('Match abgebrochen',[el('p','Das Match kam nicht zustande oder der Server wurde neu gestartet. Es zählt nicht.')],[['Zum Menü',menu,1]])}
function netzEnde(w,g){if(!M?.net||mode=='end')return;if(w<0)return abbruch();$('#dlg').hidden=true;$('#vs').hidden=true;paused=false;NZ.warte=0;M.over=true;M.vorzeitig=g=='selbst'?'Deine Verbindung war zu lange weg.':w==0?'Der Gegner hat das Match verlassen.':'Dein Partner hat das Match verlassen.';if(g=='selbst'||!NZ.fr)nstop();finish(w==0)}
function nochmal(){if(NZ.solo||NZ.ws?.readyState!=1){nstop();menu();return hinweis('Der Raum ist nicht mehr vollständig. Erstelle einen neuen.')}
  NZ.noch=el('p','Warte auf die anderen …');dlg('Revanche',[NZ.noch],[['Raum verlassen',menu,1]]);nsend({t:'nochmal'})}

// ---- Schleife ----
const quer=()=>{const f=norm(sub(cam.at,cam.eye)),r=norm(cross(f,[0,1,0]));return[f,r,cross(r,f)]};
const rayOf=(x,y)=>{const[f,r,u]=quer(),k=Math.tan(cam.fov/2),q=innerWidth/innerHeight;return[0,1,2].map(i=>f[i]+r[i]*x*k*q+u[i]*y*k)};
let kamNeu=1;const kamSofort=()=>{kamNeu=1;kipp=0};
// Kamera über der Schulter: folgt den Beinen, kippt mit hohen Bällen nach oben
function spielKamera(dt){const pt=innerWidth<innerHeight*.9,k=me.k,b=ballPos(),w=kamNeu?1:1-Math.exp(-dt*4.2);kamNeu=0;cam.fov=pt?1.22:.94;cam.ox=0;cam.oy=0;
  const z=[k.x*.74,pt?2.25:2.12,k.z+(pt?3.0:2.45)];z[2]=Math.min(z[2],MAPS[curMap].room.z1-.35);const e=cam.basis?cam.basis.map((v,i)=>lerp(v,z[i],i==1?1:w)):z;cam.basis=e;
  // nötige Kippung, damit der Ball im Bild bleibt
  const d=Math.hypot(b[0]-e[0],b[2]-e[2]),el_=Math.atan2(b[1]-e[1],Math.max(.6,(e[2]-b[2]))),oben=cam.fov*.36,unten=-cam.fov*.40,ruhe=pt?-.10:-.085,eigen=M.dran==me&&(M.phase=='rally'||M.phase=='toss')&&b[2]<e[2]-.4;let ziel=0;if(M.phase=='rally'&&b[2]<e[2]-.4){if(el_-ruhe>oben)ziel=clamp(el_-ruhe-oben,0,.40);else if(eigen&&el_-ruhe<unten&&d<6)ziel=clamp(el_-ruhe-unten,-.24,0)}
  kipp=lerp(kipp,ziel,1-Math.exp(-dt*(Math.abs(ziel)>Math.abs(kipp)?6.5:4)));const g=ruhe+kipp,eye=e.slice();if(shake>0){eye[0]+=Math.sin(T*70)*.012*shake;eye[1]+=Math.cos(T*83)*.012*shake}
  const sx=-k.x*.055;return[eye,[eye[0]+Math.sin(sx)*8*Math.cos(g),eye[1]+Math.sin(g)*8,eye[2]-Math.cos(sx)*8*Math.cos(g)]]}
let schrittZ=0,quietZ=0;
function tick(dt){MUS.takt();
  T+=dt;R3.T=T;R3.pulse=Math.max(0,R3.pulse-dt*.9);R3.jubel=Math.max(0,R3.jubel-dt*.55);if(mode=='end'&&ERG&&curMap=='arena'&&T-endT<7)R3.jubel=Math.max(R3.jubel,.8);R3.hit[3]+=dt;shake=Math.max(0,shake-dt*3);
  const steht=!paused&&whTick(dt);
  if(!steht&&M&&!paused){
    const ts=ranked||M.net||M.kind!='game'?.82:P.speed/100,d=dt*ts,n=Math.max(1,Math.ceil(d/.009)),h=d/n;
    if(me&&mode=='game')me.force=ctrl.btn||ctrl.tog||null;
    const x0=ctrl.px??ctrl.tx,y0=ctrl.py??ctrl.ty,ce=cam.eye.slice(),q=innerWidth/innerHeight,pt=innerWidth<innerHeight*.9,ks=pt?1.2:.84,[,rt,up]=quer();
    if(mode=='end')step(M.b,Math.min(dt,.02),M.room,null);
    else for(let i=1;i<=n&&mode!='end';i++){if(me){const f=i/n,X=lerp(x0,ctrl.tx,f),Y=lerp(y0,ctrl.ty,f);me.lean=[clamp(X*1.4,-1,1),clamp(-Y*1.5,-1,1)];M.aim(me,ce,rayOf(X,Y),h,X*q*ks,Y*ks,rt,up)}M.tick(h);if(!M||mode=='menu'&&M.over)break}
    if(!M)return;
    if(me){ctrl.px=ctrl.tx;ctrl.py=ctrl.ty;const v=Math.hypot(...(me.sv||[0,0]));if(v>4.5&&!ctrl.wh&&mode=='game'){ctrl.wh=1;snd.whoosh(v)}if(v<1.5)ctrl.wh=0;
      // eigene Schritte, in der Halle quietschen beim Abbremsen die Sohlen
      if(mode=='game'){const V=Math.hypot(me.k.vx,me.k.vz);schrittZ+=V*d;if(schrittZ>.95){schrittZ=0;snd.schritt(.05+.03*Math.min(5,V)/5,0)}quietZ-=d;if((me.v0||0)-V>.9&&(me.v0||0)>3&&quietZ<0){quietZ=1.1+Math.random();snd.quietsch(.07+.05*Math.random(),rnd(-.2,.2))}me.v0=lerp(me.v0||0,V,.25)}}
    {const l=M.last;if(l&&M.phase!='ready'&&M.phase!='toss'&&(mode=='game'||mode=='menu'&&!shopView))spurFunken(spurK(),ballPos(),M.b.v.map(x=>x*.5),dt)}
    if(M.net)netzTick(dt);
    // Lage des Balls: Der Kork zieht nach vorn, nach dem Treffer schwingt er sich ein; taumelnde Bälle trudeln
    {const b=M.b,v=len(b.v),t=b.w[1];if(M.phase=='ready'||M.phase=='toss'&&v<2)BA.ax=[0,-1,0];else if(v>.8){BA.dreh+=dt*(4+v*.6);const k=1-Math.exp(-dt*(10+v*1.5)*(1-.85*t));BA.ax=norm(mix3(BA.ax,norm(b.v),k));if(t>.1){const a=dt*22*t;BA.ax=norm(plus(BA.ax,cross([1,.2,.4],BA.ax),a))}}else if(b.p[1]<.05)BA.ax=norm(mix3(BA.ax,norm([BA.ax[0]||.5,-.25,BA.ax[2]||.5]),1-Math.exp(-dt*8)))}
    if(M.phase!='ready'&&M.phase!='toss'&&len(M.b.v)>1.5){trail.push([...ballPos()]);if(trail.length>15)trail.shift()}else trail.length=0;
    for(const p of M.pl)if(p.fig&&!(p.fig.starr&&mode=='end'))p.fig.tick(p,{t:M.time,ball:M.b.p,dran:M.dran==p&&M.phase=='rally',dt:mode=='end'?dt:d||dt*.001,serve:M.server==p&&(M.phase=='ready'||M.phase=='toss')?-.4:null,fern:0});
    if(M.doubles)turn();if(T-lastHit>2.5)$('#shot').style.opacity=0}
  if(mode=='menu'&&(BX?.gez&&BX.u.c=='spur'||shopView&&!BX&&cat=='spur'))spurVorschau(dt);
  for(let i=0;i<4;i++)if(R3.ti[i*4+2]>=0)R3.ti[i*4+2]+=dt;
  schauTick(dt);PUPPE.dt=dt;
  if(!paused)showTick(dt);boxTick(dt);
  for(const a of[pts,rings,bolts])for(let i=a.length-1;i>=0;i--){const q=a[i];if(q.d>0){q.d-=dt;continue}q.t+=dt;if(q.t>q.l){a.splice(i,1);continue}if(q.w){const h=q.w[1],r=.16+h*1.1,t=q.w[0]+q.t*(9-h*4);q.p=[q.o[0]+Math.cos(t)*r,BO+h*3.2*Math.min(1,q.t*2),q.o[2]+Math.sin(t)*r];continue}if(q.kreis){const[c,a,r,w]=q.kreis,t=a+q.t*w;q.p=[c[0]+Math.cos(t)*r,c[1]+Math.sin(t)*r,c[2]+Math.sin(t*2)*.04];continue}if(q.hole){const f=q.t/q.l,t=q.hole[0]+f*f*9,r=q.hole[1]*(1-f);q.p=[q.hc[0]+Math.cos(t)*r,q.hc[1]+q.hole[2]*(1-f),q.hc[2]+Math.sin(t)*r];continue}if(q.v){const k=Math.exp(-q.dr*dt);q.v[0]*=k;q.v[1]=q.v[1]*k-q.g*dt;q.v[2]*=k;if(q.fl||q.k==6){q.v[0]+=Math.sin(T*5+q.l*9)*dt*1.6}q.p=addS(q.p,q.v,dt);if(q.p[1]<BO&&q.v[1]<0){q.p[1]=BO;q.v[1]*=-.3;q.v[0]*=.6;q.v[2]*=.6}}}
  if(!WH?.l&&M?.b&&Math.abs(M.b.p[2])>.05)netzV=M.b.v[2];
  // Kamera
  const pt=innerWidth<innerHeight*.9;let e,a;
  if(mode=='game')[e,a]=spielKamera(dt);
  else if(mode=='end'){const t=T-endT,k=sm(t/1.5),v=show?.v||M.pl.find(p=>p.fig?.gest=='jubel')||me,s=v.team?1:-1,ww=calm?.5:.5+t*.13,dz=Math.min(Math.cos(ww)*4.7,Math.abs(v.k.z)-.55),dx=Math.sqrt(Math.max(.1,22-dz*dz))*(v.k.x>0?-1:1),o=[v.k.x+dx,1.55,v.k.z+s*dz],z=[v.k.x*.9,2.0,v.k.z*.98];if(!cam.v0||t<dt*2){cam.v0=cam.eye.slice();cam.a0=addS(cam.eye,norm(sub(cam.at,cam.eye)),5)}e=mix3(cam.v0,o,k);e[1]+=Math.sin(k*Math.PI)*1.1;a=mix3(cam.a0,z,k);const R=MAPS[curMap].room;e=[clamp(e[0],-R.x+.4,R.x-.4),e[1],clamp(e[2],-R.z0+.4,R.z1-.4)];cam.fov=lerp(pt?1.22:.94,pt?1.05:.78,k);cam.ox=0;cam.oy=0;if(shake>0){e[0]+=Math.sin(T*70)*.02*shake;e[1]+=Math.cos(T*83)*.02*shake}}
  else{cam.v0=null;cam.basis=null;const s=calm?0:Math.sin(T*.11),wide=innerWidth>560&&!pt;cam.fov=pt?1.12:.86;cam.ox=wide?Math.max(.30,484/innerWidth*(innerWidth<900?1:.8)):0;cam.oy=pt?.42:0;e=[5.0*s+1.2,2.15+.35*Math.sin(T*.19),8.6-1.6*Math.abs(s)];a=[0,1.25,-.6];
    if(shopView){e=[2.1*s*.6+.7,2.0,SCHZ+5.1];a=[0,1.15,SCHZ-.4]}
    if(buehne()||BX){const u=BX?.u,gr=u?.c=='out',w=u&&(u.c=='tab'||u.c=='net'||u.c=='win'||gr)?sm((BX.z-BX.p-.5)/.9):0,q=BX||calm?0:Math.sin(T*.2)*.2,n=[q,1.25,KZ+(pt?3.1:2.7)],z=[0,.24+(BX?.42:.12),KZ-.1],E=gr?[0,1.35,KZ+3.4]:[0,2.1,KZ+4.6],Z=gr?[0,.92,KZ]:[0,1.0,KZ-1.8];cam.fov=lerp(pt?.8:.62,gr?.74:cam.fov,w);e=n.map((v,i)=>lerp(v,E[i],w));a=z.map((v,i)=>lerp(v,Z[i],w));if(BX){cam.ox=0;cam.oy=lerp(pt?.12:.1,gr?.12:0,w)}}
    else if(shopView&&cat=='out'||page=='set'){if(page!='set'||1){e=[.0,1.35,SCHZ+3.6];a=[0,.95,SCHZ];cam.fov=pt?.95:.74}}}
  // Felder, Netze, Effekte: die Kamera kreist um das Feld, bleibt aber im Raum
  if(mode=='menu'&&!BX&&schau()&&!objekt()&&(SV.x||SV.y||SV.z!=1)){const d=sub(e,a),l=len(d)*SV.z,w=Math.atan2(d[0],d[2])+SV.y,h=clamp(Math.asin(d[1]/len(d))+SV.x,.04,1.45),R=MAPS[curMap].room;e=[a[0]+Math.sin(w)*Math.cos(h)*l,a[1]+Math.sin(h)*l,a[2]+Math.cos(w)*Math.cos(h)*l];e=[clamp(e[0],-R.x+.3,R.x-.3),Math.min(e[1],6),clamp(e[2],-R.z0+.3,R.z1-.3)]}
  cam.eye=e;cam.at=a}
function strip(out,pts,w,col){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],d=sub(b,a);if(len(d)<1e-4)continue;const s=norm(cross(d,sub(cam.eye,b))),f0=(i-1)/pts.length,f1=i/pts.length,p=(q,k,f)=>{const o=addS(q,s,k*w*f);out.push(o[0],o[1],o[2],col[0],col[1],col[2],f*f*.55,0,0)};p(a,-1,f0);p(a,1,f0);p(b,-1,f1);p(b,-1,f1);p(a,1,f0);p(b,1,f1)}}
function ring(out,r){if(r.t<0)return;const f=r.t/r.l,gr=r.klein?1:GS,R=r.r*gr*(1-(1-f)**2),w=r.r*gr*.10*(1-f)+.004,a=r.a*(1-f),N=40;let X=[1,0,0],Z=[0,0,1];if(r.auf){X=norm(cross(r.auf,Math.abs(r.auf[1])>.9?[1,0,0]:[0,1,0]));Z=cross(X,r.auf)}for(let i=0;i<N;i++){const p=(j,k)=>{const t=j/N*6.2832,q=R+k*w,c=Math.cos(t)*q,s=Math.sin(t)*q;out.push(r.p[0]+X[0]*c+Z[0]*s,r.p[1]+X[1]*c+Z[1]*s,r.p[2]+X[2]*c+Z[2]*s,...r.c,k?0:a,0,0)};for(const s of[-1,1]){p(i,0);p(i+1,0);p(i,s);p(i,s);p(i+1,0);p(i+1,s)}}}
const ARM=new Float32Array(240);
function frame(){
  if(!curMap||!M||!teile.figur_std)return;const wh=WH?.l&&mode=='game'?whKamera():null,kam={...cam};if(wh)Object.assign(cam,wh);const dyn=[],triA=[],pt=[],ptA=[],stage=buehne(),obj=mode=='menu'&&shopView&&!stage&&!BX,shop=obj&&(cat=='racket'||cat=='ball'),pup=!BX&&(obj&&cat=='out'||mode=='menu'&&page=='set'),bare=mode=='menu'&&(shopView||page=='set')&&!shop;
  showDyn(dyn);if(show)neuSiegBild(show,dyn,triA);if(!shop&&!bare)for(const p of M.pl){if(hideM.has(p)||p==me&&mode=='game'&&!wh)continue;if(wh&&len(sub([p.k.x,1,p.k.z],cam.eye))<1.5)continue;figBild(dyn,p)}
  if(pup)puppe(dyn,page=='set'||!TR[view]?P.out:view,[0,0,SCHZ]);
  const b=M.b,[f,r,u]=quer();
  // Eigener Schläger mit Arm
  if(me&&mode=='game'&&!wh){const hd=me.hand,H=me.pos,S0=addS(addS(addS(cam.eye,f,1.3),r,.26*hd+ctrl.tx*Math.tan(cam.fov/2)*innerWidth/innerHeight*.86),u,-.98),ax=norm(sub(H,addS(S0,u,-.15))),v=me.sv||[0,0],n0=norm(plus(plus(f.map(x=>-x),u,clamp(v[1]*.05,-.6,.6)),r,clamp(v[0]*.05,-.6,.6))),n=ortho(n0,ax),X=cross(ax,n),R=rk(me.skin),gr=1.3;me.ax=me.ax?norm(mix3(me.ax,ax,.5)):ax;if(R)dyn.push({...R,M:mat4.basis(X,ax,n,H,gr),noShadow:1});const o=figO(P.out,figCode());if(o){const S=addS(S0,f,-.05),k=clamp((len(sub(H,S))-1.0)/.25,0,1);eigenerArm(ARM,S,H,ax,hd);dyn.push({...o,bo:ARM,nr:-1,noShadow:1,...(k?{fade:1,weg:[...addS(H,ax,-.585),lerp(1.6,.40,Math.sqrt(k))]}:{})})}}
  if(shop){const wide=innerWidth>900,c=addS(addS(cam.eye,f,1.25),u,.02),id=RK[view]?view:P.racket;const[X,Y,Z]=schauAchsen(r,u,f),nur=cat=='ball',gr=1/SV.z,R=rk(id);if(!nur&&R)dyn.push({...R,M:mat4.basis(X,Y,Z,addS(c,Y,.19*gr),gr*1.02),noShadow:1});const bo=ballObj_(BL[view]?view:P.ball);if(nur&&bo)dyn.push({...bo,M:mat4.basis(X,Y,Z,addS(c,Y,.032*5*gr),5*gr),noShadow:1})}
  else if(!bare&&mode!='end'){const o=ballObj_(ballK());if(o)dyn.push({...o,M:wh?ballM(WH.p,WH.a,2,1):ballM(ballPos(),BA.ax,BA.dreh,BALLGR)});const q=Math.min(1,len(b.v)/26);if(!wh)spurBild(triA,trail,spurK(),q,ballK());
    // Zielhilfe: wo landet der Ball in deinem Feld
    if(me&&mode=='game'&&!wh&&M.assist==2&&M.dran==me&&M.phase=='rally'&&me.path?.bn>=0){const e=me.path.pts[me.path.bn];if(e)ring(triA,{p:[e[0],BO,e[2]],t:.5,l:1,r:.13,c:[1.4,1.1,.3],a:1.1})}}
  // Ring um den Ball: zieht sich zusammen, während der Ball kommt, und leuchtet voll, sobald du ihn schlagen kannst
  if(me&&mode=='game'&&!wh&&M.assist&&M.dran==me&&(M.phase=='rally'||M.phase=='toss')){const bp=ballPos(),da=M.phase=='toss'?b.v[1]<=1.2:b.p[2]>.03&&M.fern(me)<=1;const dk=len(sub(bp,cam.eye));if(da)ptA.push(...bp,1.6,1.25,.35,.95,Math.min(.42,dk*.17),4);else if(me.plan&&M.phase=='rally'){const re=me.plan.t-(M.time-(me.lz||M.time));if(re<.75&&re>0)ptA.push(...bp,1.2,1.2,1,.35*(1-re/.75),Math.min(.42,dk*.17)+Math.min(re*1.5,dk*.26),4)}}
  if(cat=='spur'&&(mode=='menu'&&shopView&&view&&!BX||BX?.gez&&BX.u.c=='spur')||mode=='menu'&&page=='coll'&&cat=='spur'){const sp=BX?.u?.k||view||P.spur,o=ballObj_(P.ball);if(o)dyn.push({...o,M:ballM(vorSp.p,len(vorSp.v)?vorSp.v:[0,-1,0],T*5,BX?1.6:1.5)});spurBild(triA,vorSp.L,sp,1,P.ball)}
  if(stage)boxBild(dyn,triA,ptA);showTri(triA);if(wh)whBild(triA);else for(const r of rings)ring(triA,r);
  for(const l of bolts){if(l.t<0)continue;const k=1-l.t/l.l,c=l.c.map(x=>x*k);for(let i=1;i<l.a.length;i++){const s=[];strip(s,[l.a[i-1],l.a[i],l.a[i]],.04,c);const d=norm(cross(sub(l.a[i],l.a[i-1]),sub(cam.eye,l.a[i])));for(const w of[.028]){const v=(p,j)=>{const o=addS(p,d,j*w);triA.push(...o,...c,1,0,0)};v(l.a[i-1],-1);v(l.a[i-1],1);v(l.a[i],-1);v(l.a[i],-1);v(l.a[i-1],1);v(l.a[i],1)}}}
  for(const p of pts){if(p.d>0)continue;const f=1-p.t/p.l,g=p.add?p.gain:1;(p.add?ptA:pt).push(p.p[0],p.p[1],p.p[2],p.c[0]*g,p.c[1]*g,p.c[2]*g,p.add?f:Math.min(1,f*3),p.s*2,p.k)}
  R3.render({map:curMap,eye:cam.eye,at:cam.at,fov:cam.fov,ox:cam.ox,oy:cam.oy,dyn,triA,pt:wh?[]:pt,ptA:wh?[]:ptA});if(wh)Object.assign(cam,kam)}
let last=0,lastR=0,ft=16,fc=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;
  if(!document.hidden&&(P.gfx||'auto')=='auto'){ft=lerp(ft,dt*1000,.04);if(++fc>90){fc=0;if(ft>21&&R3.scale>.5)R3.scale=Math.max(.5,R3.scale-.12);else if(ft<15&&R3.scale<1)R3.scale=Math.min(1,R3.scale+.06)}}
  tick(M?.net?Math.min(.25,(t-lastR)/1000||dt):dt);lastR=t;if(!ERG?.zu)frame()}
window.FL={get ERG(){return ERG},finish,ergWeg,P,snd,MUS,FX,get ton(){return[ac,master,hallN,hallG,klangB,klangT0]},set ton(a){[ac,master,hallN,hallG]=a},get M(){return M},get mode(){return mode},ctrl,tick,frame,start,menu,toMap,R3,effect,setPage(p,c,v){page=p;if(c)cat=c;view=v||null;shopView=p=='shop'||p=='coll'?1:0;draw()},NZ,SV,trägt,NAMES,SP,RK,BL,TB,NT,TR,WN,rk,ballObj_,figO,haarO,figBild,puppe,PUPPE,SCHAU,teile,hol,SM,sModell,vorSp,KAT,get show(){return show},get WH(){return WH},whPlan,K:{step,knapp},BOX,SEL,TEIL,LOSE,ziehe,angebot,boxAuf,boxZu,get BX(){return BX},ev,empfang,cam,win,dress,rayOf,get touch(){return touch},setup,get pts(){return pts},get rings(){return rings},get bolts(){return bolts},schauAchsen,ballM,kamSofort,get me(){return me},get paused(){return paused},set paused(v){paused=v}};
if(P.gfx=='lo')R3.scale=.6;
// Während eines Ranked-Matches geschlossen: zählt als Niederlage
if(P.live){const l=P.live;ranked=l.q;M={oppElo:l.opp,oppName:'Abgebrochen',sets:[0,0]};mmrChange(false);M=null;ranked=0;save()}
setTimeout(()=>snd.lade(),1200);loadP.then(()=>toMap(P.map)).then(()=>{if(!curMap)return;menu();if(!location.hash.includes('test'))requestAnimationFrame(loop)}).catch(e=>{console.error(e);$('#lt').textContent='Laden fehlgeschlagen. Bitte die Seite neu laden.'});
}
