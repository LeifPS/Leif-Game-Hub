// ===== Tennis: Physik, Regeln, Laufwege und Bots (ohne Grafik, damit alles einzeln testbar bleibt) =====
// Einheiten: Meter, Sekunden. x = rechts, y = hoch, z = zum Spieler hin. Das Netz steht bei z = 0, der Boden liegt bei y = 0.
const G=9.81, KD=.0165, KL=.0118; // Luftwiderstand und Auftrieb durch Drall, jeweils mal Tempo² (Tennisball: 58 g, 6,6 cm)
const RF=.033; // Ballradius
const CX=4.115, CXD=5.485, CZ=11.885, SL=6.4, NPF=6.4; // Seitenlinien Einzel und Doppel, Grundlinie, Aufschlaglinie, Netzpfosten
const NMAX=1.07, NMID=.914; // Netzhöhe am Pfosten und in der Mitte
const V=(x=0,y=0,z=0)=>[x,y,z], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len=a=>Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
const NH=.004, NTS=.86; // feste Schrittweite und Spieltempo online
const netzHoehe=x=>NMID+(NMAX-NMID)*Math.min(1,Math.abs(x)/NPF);
const BELAG={hart:{e:.76,mu:.56},sand:{e:.80,mu:.74},rasen:{e:.69,mu:.42}}; // Sprung: e = wie hoch, mu = wie stark der Boden bremst

// Flug. b = {p Ort, v Tempo, w [Vorwärtsdrall -1..1 (Topspin > 0, Slice < 0), Seitdrall, frei]}
function fly(b,dt){
  const v=b.v,p=b.p,w=b.w,s=len(v),x=v[0],y=v[1],z=v[2],h=Math.sqrt(x*x+z*z),f=1/(1+KD*s*dt);
  v[0]*=f;v[1]=y*f-G*dt;v[2]*=f;
  if(h>.5){const a=KL*w[0]*s*dt,c=KL*w[1]*s*s/h*dt; // Topspin drückt den Ball nach unten, Slice lässt ihn schweben
    v[0]+=a*x*y/h-c*z;v[1]-=a*h;v[2]+=a*z*y/h+c*x}
  p[0]+=(x+v[0])*.5*dt;p[1]+=(y+v[1])*.5*dt;p[2]+=(z+v[2])*.5*dt;
}
// Aufsprung: Reibung bremst, solange der Ball rutscht. Topspin rutscht kaum und springt schnell und hoch ab, Slice bleibt flach und langsam
function sprung(b,B){const v=b.v,w=b.w,n=-v[1],h=Math.sqrt(v[0]*v[0]+v[2]*v[2]),s=len(v),e=clamp(B.e-.0065*Math.max(0,n-4),.45,.9)*(1+.05*w[0]),rutsch=h-w[0]*.62*s,j=clamp(rutsch*.30,-B.mu*(1+e)*n*.55,B.mu*(1+e)*n*.55),k=h>1e-4?Math.max(.1,(h-j)/h):0;
  v[0]*=k;v[2]*=k;v[1]=n*e;w[0]=clamp((w[0]*.62*s+j*1.5)/Math.max(6,.62*len(v)),-.6,.8);w[1]*=.4}
// Ein Zeitschritt. Ereignisse: net (1 = über die Kante gerollt, 0 = hängen geblieben), floor, wall
function step(b,dt,room,ev){
  const a=b.p.slice();fly(b,dt);const p=b.p,v=b.v;
  if(a[2]*p[2]<=0&&a[2]!==p[2]&&a[2]!==0){
    const f=a[2]/(a[2]-p[2]),x=lerp(a[0],p[0],f),y=lerp(a[1],p[1],f),d=y-netzHoehe(x),s=a[2]>0?1:-1;
    if(Math.abs(x)<NPF&&d<.028){const g=Math.abs(v[2]);p[0]=x;
      if(d>-.045){p[1]=netzHoehe(x)+.036;p[2]=-s*.02;v[2]=-s*clamp(g*(.30+d*4),1.0,9);v[1]=clamp(.9+g*.05,.9,2.6);v[0]*=.5;b.w=[.1,0,0];ev&&ev('net',1,g,d)}
      else{p[1]=y;p[2]=s*.05;v[2]=s*Math.min(1.1,g*.05);v[0]*=.15;v[1]*=.15;b.w=[0,0,0];ev&&ev('net',0,g,d)}}
  }
  if(p[1]<RF&&v[1]<0){const f=clamp((a[1]-RF)/Math.max(1e-6,a[1]-p[1]),0,1);p[0]=lerp(a[0],p[0],f);p[2]=lerp(a[2],p[2],f);p[1]=RF;const sp=-v[1];ev&&ev('floor',p[2]>0?1:-1,sp,0);sprung(b,room?.belag||BELAG.hart);if(sp<.7){v[1]=0;v[0]*=.97;v[2]*=.97}}
  if(room){
    if(Math.abs(p[0])>room.x-.05){const s=p[0]>0?1:-1;p[0]=s*(room.x-.05);v[0]*=-.35;ev&&ev('wall',0,1)}
    if(p[2]<-room.z0+.05){p[2]=-room.z0+.05;v[2]*=-.35;ev&&ev('wall',0,1)}
    if(p[2]>room.z1-.05){p[2]=room.z1-.05;v[2]*=-.35;ev&&ev('wall',0,1)}
  }
}
const cl=b=>({p:b.p.slice(),v:b.v.slice(),w:b.w.slice()});

// Wo landet der Ball? net = Abstand über der Netzkante, h = höchster Punkt
function land(b,dt=NH){
  const c=cl(b);let net=9,h=c.p[1],t=0;
  for(let i=0;i<1100;i++){const z0=c.p[2],y0=c.p[1],x0=c.p[0];fly(c,dt);t+=dt;if(c.p[1]>h)h=c.p[1];
    if(z0*c.p[2]<=0&&z0!==c.p[2]){const f=z0/(z0-c.p[2]);net=lerp(y0,c.p[1],f)-netzHoehe(lerp(x0,c.p[0],f))}
    if(c.p[1]<RF&&c.v[1]<0){const f=(y0-RF)/(y0-c.p[1]);return{x:lerp(x0,c.p[0],f),z:lerp(z0,c.p[2],f),net,t,h,v:c.v}}}
  return{x:c.p[0],z:c.p[2],net,t,h,v:c.v};
}
const richtung=(dir,e,a,v)=>[Math.sin(a)*Math.cos(e)*v,Math.sin(e)*v,dir*Math.cos(a)*Math.cos(e)*v];
// Sucht den Abflug, der das Ziel trifft. Der Schwung (Tempo, Richtung, Zeitpunkt) kommt immer vom Spieler oder Bot, hier wird nur gerechnet.
// art 'v': Tempo v ist fest, gesucht ist der Winkel (Grundschlag, Aufschlag, Smash). art 'e': Winkel e ist fest, gesucht ist das Tempo (Lob).
// art 'n': so flach wie möglich, aber mindestens m über dem Netz (Stopp)
function loese(ball,dir,o){
  const m=o.m??.05,w=o.w||[0,0,0];let az=Math.atan2(o.x-ball.p[0],Math.max(.25,(o.z-ball.p[2])*dir));
  const D=o.z*dir,G1=.008,G2=NH;
  const flug=(e,v,dt)=>{const l=land({p:ball.p,v:richtung(dir,e,az,v),w},dt);l.d=l.z*dir;return l};
  const tempo=(e,dt,n)=>{let a=3,b=75,l;for(let i=0;i<n;i++){const v=(a+b)/2;l=flug(e,v,dt);if(l.d<D)a=v;else b=v}return(a+b)/2};
  let e=o.e??0,v=o.v??20,l;
  const los=(dt,fein)=>{
    if(o.art=='v'){v=o.v;let a=-.75,b=.60;for(let i=0;i<(fein?15:11);i++){const q=(a+b)/2;l=flug(q,v,dt);if(l.d<D||l.net<m)a=q;else b=q}e=b;l=flug(e,v,dt)}
    else if(o.art=='e'){v=tempo(e,dt,fein?15:11);l=flug(e,v,dt);let n=0;while(l.net<m&&n++<14&&e<1.4){e+=.07;v=tempo(e,dt,fein?15:11);l=flug(e,v,dt)}}
    else{let a=o.lo??-.5,b=1.42;for(let i=0;i<(fein?11:8);i++){const q=(a+b)/2;v=tempo(q,dt,fein?14:10);l=flug(q,v,dt);if(l.net<m)a=q;else b=q}e=b;v=tempo(e,dt,fein?15:11);l=flug(e,v,dt)}};
  los(G1,0);
  for(let k=0;k<(w[1]?4:2);k++){const f=o.x-l.x;if(Math.abs(f)<.02)break;az=clamp(az+Math.atan2(f,Math.max(.4,Math.abs(l.z-ball.p[2]))),-1.35,1.35);if(!w[1]&&o.art!='v')v=tempo(e,G1,11);l=flug(e,v,G1)}
  los(G2,1);
  return{e,a:az,V:v,w:w.slice(),l,ok:l.net>0&&l.d>0};
}
const abflug=(r,dir,de=0,da=0,q=1)=>richtung(dir,r.e+de,r.a+da,r.V*q);

// Vorausberechnung der Flugbahn bis zum zweiten Aufkommen. bn = Index des ersten, b2 = des zweiten Aufkommens
function path(ball,T=4,dt=NH*2,room){
  const c=cl(ball),out=[];let hit=-1,b2=-1;const n=Math.round(dt/NH);
  for(let t=0;t<T&&b2<0;t+=dt){for(let i=0;i<n&&b2<0;i++)step(c,NH,room,k=>{if(k=='floor'||k=='wall'&&hit>=0){if(hit<0)hit=out.length;else b2=out.length}});out.push([c.p[0],c.p[1],c.p[2],c.v[0],c.v[1],c.v[2],hit<0?0:1])}
  return{pts:out,bn:hit,b2,dt};
}
// Spur des letzten Schlags für die Zeitlupe: Ballorte und Marken (Netz, Boden)
class Spur{
  constructor(){this.neu()}
  neu(){this.t=0;this.l=[];this.m=[]}
  marke(k,s,x,p){if(this.l.length<1600)this.m.push({k,s,x,p:p&&p.slice(),i:this.l.length})}
  ort(b,h){this.t+=h;if(this.l.length<1600)this.l.push([this.t,...b.p,...b.v])}
}
const NAH=.05; // so knapp (m) muss ein Ball an der Linie landen, damit es eine Zeitlupe gibt
// Grenzen, die beim Aufkommen zählen: [Achse, Wert]
function linien(auf,dbl,sx,s){ // s = Hälfte, in der der Ball landet; sx = Seite des Aufschlagfelds
  const X=dbl?CXD:CX;return auf?[['x',sx*CX],['x',0],['z',s*SL]]:[['x',X],['x',-X],['z',s*CZ]]}
const AUFL=.022; // der Ball drückt sich platt und berührt die Linie auch noch knapp daneben
const imFeld=(p,auf,dbl,sx)=>{const x=p[0],z=Math.abs(p[2]);if(auf)return x*sx>=-AUFL-.025&&Math.abs(x)<=CX+AUFL&&z<=SL+AUFL;return Math.abs(x)<=(dbl?CXD:CX)+AUFL&&z<=CZ+AUFL};
// War der Punkt knapp? Liefert Art, Millimeter, Zeitpunkt, Ballort p, Punkt q auf der Linie und die Achse der Linie
function knapp(s,o,wichtig){
  const b=s.m.find(m=>m.k=='floor'); // nur das erste Aufkommen zählt, danach hüpft er noch
  if(b&&b.p){const p=b.p,sd=p[2]>0?1:-1,z0=s.l[0]?.[3]||0;
    if(p[2]*z0<0){const drin=imFeld(p,o.auf,o.dbl,o.sx);let g=9,r=null;
      for(const[k,w]of linien(o.auf,o.dbl,o.sx,sd)){const i=k=='x'?0:2,d=Math.abs(p[i]-w);
        // Nur eine Linie, neben der der Ball sonst im Feld wäre, ist die entscheidende
        const q=p.slice();q[i]=w;if(!imFeld([lerp(p[0],q[0],1),0,lerp(p[2],q[2],1)],o.auf,o.dbl,o.sx))continue;
        if(d<g){g=d;r={art:drin?'drin':'aus',mm:Math.max(1,Math.round(d*1000)),achse:k,q:[q[0],0,q[2]]}}}
      if(r&&g<(wichtig?NAH*1.6:NAH)){const a=s.l[Math.min(b.i,s.l.length-1)];if(a)return{...r,t:a[0],p}}}}
  const m=s.m.find(m=>m.k=='net'&&m.s==1);
  if(m){const a=s.l[Math.min(m.i,s.l.length-1)];if(a){const p=a.slice(1,4);return{art:'roller',mm:Math.max(1,Math.round(Math.abs(m.x)*1000)),t:a[0],p,q:[p[0],netzHoehe(p[0]),0],achse:'n'}}}
  return null;
}
let ERR=1; const setERR=v=>ERR=v;

// ===== Schwung zu Schlag =====
// s = Tempo des Zeigers im Treffmoment, dx/dy = Richtung (-1..1, dy>0 = nach oben), hoehe = Treffhöhe, tief = Abstand zum Netz,
// ein = Tempo des ankommenden Balls, streck = 0..1 wie weit du dich strecken musst, flug = Ball ist noch nicht aufgesprungen
const SCHLAG={auf:'Aufschlag',auf2:'Kick-Aufschlag',top:'Topspin',flach:'Flacher Schlag',slice:'Slice',stopp:'Stopp',lob:'Lob',volley:'Volley',vstopp:'Stoppvolley',smash:'Smash',block:'Block'};
function deute({s,dx,dy,hoehe,tief,ein=0,streck=0,auf=0,dbl=false,sx=0,dir=-1,B=CX,x=0,flug=0}){
  const rx=dx*clamp(s/2.2,0,1),q=clamp(rx*1.42,-1,1),X=q*B*.92+x*.05*(1-Math.abs(q)),lang=clamp((s-2)/9.5,0,1),zuViel=Math.max(0,s-15.5)*.16;
  if(auf){ // Schwungtempo = Tempo, quer = Ecke. Sanft wird ein sicherer Kick mit viel Drall
    const k=clamp((s-3)/11,0,1),v=lerp(30,60,Math.pow(k,.9));return{n:k<.32?'auf2':'auf',art:'v',v,x:sx*CX*.5+clamp(rx*1.3,-1,1)*CX*.43,z:lerp(5.0,5.75,k)+zuViel*.5,m:.06,w:[lerp(.75,.12,k),0,0]}}
  const oben=hoehe>1.95;
  if(oben&&dy<.2){const v=lerp(20,52,Math.pow(clamp((s-2.5)/11,0,1),.85))*(1-.3*streck);return{n:'smash',art:'v',v,x:X,z:lerp(9.6,7.0,clamp((-dy-.3)/.6,0,1)),m:.10,w:[.1,0,0]}}
  if(dy>.72&&s<8||oben&&dy>=.2)return{n:'lob',art:'e',e:lerp(.62,.98,clamp((dy-.4)/.6,0,1)),x:X*.85,z:lerp(8.4,11.3,clamp((s-1.5)/6,0,1))*(1-.12*streck),m:.8,w:[.3,0,0]};
  if(flug&&tief<8.5){
    if(s<3)return{n:'vstopp',art:'n',x:clamp(X,-B*.9,B*.9),z:lerp(1.6,3.2,clamp(s/3,0,1)),m:.10,lo:-.4,w:[-.35,0,0]};
    return{n:'volley',art:'v',v:lerp(14,31,clamp((s-3)/9,0,1))*(1-.2*streck),x:X,z:lerp(7.6,10.9,lang)+zuViel,m:.09,w:[-.18,0,0]}}
  if(s<2.7)return{n:'block',art:'v',v:clamp(13+ein*.28,14,24),x:X*.8,z:9.2,m:.30,w:[.05,0,0]}; // nur mitgeführt, kein Schwung: sicher zurück
  if(dy<-.30){
    if(s<5&&dy<-.5)return{n:'stopp',art:'n',x:X,z:lerp(1.9,3.6,clamp((s-2.7)/2.3,0,1)),m:.16+tief*.022,lo:-.2,w:[-.6,0,0]};
    return{n:'slice',art:'v',v:lerp(16,27,lang)*(1-.12*streck),x:X,z:lerp(8.6,11.1,lang)+zuViel,m:.12,w:[-.62,0,0]}}
  const t=clamp((dy-.05)/.6,0,1),v=lerp(17,47,Math.pow(clamp((s-2)/12,0,1),.9))*(1-.12*t)*(1-.18*streck)*clamp(.78+hoehe*.24,.86,1.08);
  return{n:t>.3?'top':'flach',art:'v',v,x:X,z:lerp(8.4,11.0,lang)+zuViel,m:lerp(.12,.42,t),w:[lerp(.22,1,t),0,0]};
}

// ===== Match-Logik =====
// Teams: 0 = du (z>0, spielt Richtung -1), 1 = Gegner. Spieler: {team,i,bot,level,name,..., k:{x,z,vx,vz} Körper, pos Schlägerkopf}
// score = Spiele im Satz, pk = Punkte im Spiel (oder im Tie-Break), target = Spiele bis zum Satz
const HOCH=3.15, REICH=2.05, WEIT=2.75, NAHR=1.4; // REICH gilt für Bots, WEIT und NAHR für dich
const VORLAUF=.30; // so viel zu früh darf ein Schwung sein: er zählt, sobald der Ball da ist
const PUNKTE=['0','15','30','40'];
class Match{
  constructor(o){Object.assign(this,{doubles:false,bestOf:1,target:6,room:{x:9,z0:18,z1:18,belag:BELAG.hart},on(){},assist:1,rnd:Math.random},o);
    this.pl=[];const n=this.doubles?2:1;
    for(let t=0;t<2;t++)for(let i=0;i<n;i++){const p={team:t,i,bot:true,level:.5,name:'Bot',hand:1,...(o.players?.[t*n+i]||{}),pos:[0,1.2,0],vel:[0,0,0],plan:null,lean:[0,0]};p.k={x:0,z:(t?-1:1)*4,vx:0,vz:0};this.pl.push(p)}
    this.spur=new Spur;this.score=[0,0];this.pk=[0,0];this.tb=0;this.sets=[0,0];this.setNo=0;this.nr=0;this.zwei=0;this.b={p:[0,1,3],v:V(),w:V()};this.time=0;this.stats={longest:0,fast:0,smash:0,asse:0};this.over=false;this.fx=0;
    this.erst=this.rnd()<.5?0:1;this.auf={team:this.erst,i:0};this.rechts=[0,0];
    this.newPoint(1)}
  dir(t){return t?1:-1}
  P(t,i){return this.pl[t*(this.doubles?2:1)+(this.doubles?i:0)]}
  get B(){return this.doubles?CXD:CX}
  // Wer schlägt auf? Jedes Spiel wechselt es, im Tie-Break nach dem ersten und dann nach je zwei Punkten
  aufschlag(){const s=this.pk[0]+this.pk[1],n=this.nr+(this.tb?(s+1)>>1:0);this.auf={team:(this.erst+n)%2,i:this.doubles?(n>>1)%2:0}}
  // Punktestand als Text, aus Sicht des Teams
  stand_(t){const a=this.pk[t],b=this.pk[1-t];if(this.tb)return''+a;if(a>=3&&b>=3)return a>b?'Vor.':a==b?'40':'40';return PUNKTE[Math.min(3,a)]}
  newPoint(sofort){
    this.aufschlag();const t=this.auf.team,g=(this.pk[0]+this.pk[1])%2==0;this.sx=(g?1:-1)*(t?-1:1); // Seite des Aufschlägers; der Ball muss in das Feld schräg gegenüber
    const r=1-t,ri=this.doubles?(g?0:1):0;this.sv={team:t,i:this.auf.i};this.server=this.P(t,this.auf.i);this.annahme=this.P(r,ri);
    this.dran=this.server;this.k=0;this.phase='ready';this.t0=this.time;this.rally=0;this.bn=0;this.let=0;this.fin=null;this.cool=0;this.last=this.server;this.fx=0;this.schlag=null;
    for(const p of this.pl){p.plan=null;p.dm=null;p.wait=null;p.pk=null;p.tr=0;p.vorn=0;p.heim=this.stand(p);if(sofort){p.k.x=p.heim[0];p.k.z=p.heim[1];p.k.vx=p.k.vz=0;p.pos=[p.k.x+.3,1.2,p.k.z+(p.team?.5:-.5)]}}
    this.hold();this.on('ready',this.server)}
  // Aufstellung beim Aufschlag
  stand(p){const d=p.team?-1:1,sx=this.sx;if(p==this.server)return[sx*(this.doubles?2.2:.75),d*(CZ+.28)];if(p==this.annahme)return[-sx*(CX-.55),d*(CZ+(this.zwei?.1:.9))];
    return p.team==this.sv.team?[sx*-2.3,d*3.0]:[sx*2.0,d*6.6]}
  hold(){const s=this.server,d=s.team?-1:1,b=this.b;b.p=[s.k.x-d*(s.hand||1)*.10,1.22,s.k.z-d*.42];b.v=V();b.w=V()}
  get hitter(){return this.dran}
  toss(){if(this.phase!='ready')return;this.phase='toss';this.b.v=[0,6.15,0];this.b.w=V();this.fx=0;this.on('toss',this.server)}
  // Online (net=1): Punkte vergibt nur der Server. Lokal bleibt es bei der Vorahnung 'fin'
  point(team,why,force){if(this.net&&!force){if(this.phase!='fin'){this.phase='fin';this.fin={team,why}}return}
    if(this.phase=='dead')return;this.phase='dead';this.t0=this.time;
    if(why=='Netzaufschlag'){this.pending={let:1,setWon:-1};this.on('fehler',{let:1,why});return}
    if(this.rally<=1&&why.startsWith('Aufschlag')&&team!=this.sv.team&&!this.zwei){this.pending={fehler:1,setWon:-1};this.on('fehler',{team:this.sv.team,why});return}
    if(this.rally<=1&&why.startsWith('Aufschlag')&&team!=this.sv.team)why='Doppelfehler';
    this.stats.longest=Math.max(this.stats.longest,this.rally);this.pk[team]++;const a=this.pk[team],b=this.pk[1-team],Z=this.tb?(this.target<6?5:7):4;let spiel=-1,setWon=-1;
    if(a>=Z&&a-b>=2){spiel=team;this.score[team]++;const x=this.score[team],y=this.score[1-team];if(this.tb||x>=this.target&&x-y>=2)setWon=team}
    if(setWon>=0)this.sets[setWon]++;this.lastSet=setWon>=0?this.score.slice():null;const done=setWon>=0&&this.sets[setWon]>this.bestOf/2;
    this.pending={setWon,spiel,done};this.on('point',{team,why,setWon,spiel,done,rally:this.rally,stand:this.pk.slice()})}
  next(){const p=this.pending;if(p.let)return this.newPoint();if(p.fehler){this.zwei=1;return this.newPoint()}this.zwei=0;
    if(p.done){this.over=true;this.on('match',{team:p.setWon});return}
    if(p.spiel>=0){this.pk=[0,0];this.nr++;if(p.setWon>=0){this.score=[0,0];this.setNo++}this.tb=p.setWon<0&&this.score[0]==this.target&&this.score[1]==this.target?1:0}this.newPoint()}
  // Grundstellung nach jedem Schlag. Hängt nur an den Schlägen, nicht an Laufwegen, damit alle Geräte gleich zuteilen
  formation(pl,o){const d=pl.team?-1:1,b=this.b,z=Math.abs(b.p[2]);
    const vor=o.serve?0:z<7.2||(o.n=='volley'||o.n=='vstopp'||o.n=='smash')&&z<8.5?1:0;
    if(!this.doubles){pl.vorn=vor;pl.heim=vor?[clamp(o.x*.16,-.8,.8),d*3.1]:[clamp(-o.x*.14,-.7,.7),d*(CZ+(o.n=='lob'?1.3:.75))];const e=this.P(1-pl.team,0);if(!o.serve&&!e.vorn)e.heim=[clamp(b.p[0]*-.05,-.3,.3),-d*(CZ+.75)];return}
    const mit=this.P(pl.team,1-pl.i),s=Math.sign(pl.heim[0])||(d);if(vor)pl.vorn=1;pl.heim=[s*2.35,d*(pl.vorn?3.3:CZ+.5)];mit.heim=[-s*2.35,d*(o.n=='lob'?8:Math.abs(mit.heim[1])<8?3.2:CZ+.5)]}
  // Wer nimmt den Ball an? Im Doppel der, dessen Grundstellung näher an der Flugbahn liegt
  zuteilen(t,o){const e=1-t;if(!this.doubles)return this.P(e,0);if(this.rally==1)return this.annahme;
    const s=e?-1:1,pa=path(this.b,3.5,NH*4,this.room).pts;let bi=null,bc=99;for(const p of[this.P(e,0),this.P(e,1)])for(const q of pa){if(q[2]*s<.3||q[1]>2.7||q[1]<.2)continue;const c=Math.abs(q[0]-p.heim[0])*1.1+Math.abs(q[2]-p.heim[1])*.8+(p.heim[1]*s<8&&q[1]>2?1.2:0);if(c<bc-1e-9){bc=c;bi=p}}return bi||this.P(e,0)}
  // Gemeinsamer Teil jedes Treffers: b.v und b.w stehen schon auf dem neuen Flug
  struck(pl,o){const b=this.b,sp=len(b.v),serve=this.phase=='toss'||o.sv;this.last=pl;this.spur.neu();this.spur.ort(b,0);this.cool=.14;this.rally=serve?1:this.rally+1;this.k++;this.bn=0;this.let=0;this.phase='rally';
    const l=land(b);o={off:0,ein:0,...o,serve,x:l.x,z:l.z,h:l.h,t:l.t};this.schlag=o;this.formation(pl,o);this.dran=this.zuteilen(pl.team,o);
    if(pl.eye){this.stats.fast=Math.max(this.stats.fast,sp*3.6);if(o.n=='smash')this.stats.smash++;if(serve)this.stats.auf=Math.max(this.stats.auf||0,sp*3.6)}
    for(const q of this.pl){q.plan=null;q.wait=null;q.dm=null;q.key=null}
    pl.swing={t:this.time,p:b.p.slice(),n:o.n};
    this.on('hit',{pl,speed:sp*3.6,off:o.off,serve,n:o.n,ein:o.ein,o})}
  // Schlag eines anderen Spielers aus dem Netz: Ballzustand direkt nach dem Treffer übernehmen
  remoteHit(pl,h){this.b.p=h.p.slice();this.b.v=h.v.slice();this.b.w=h.w.slice();this.fx=0;if(h.k!=null)this.k=h.k;if(h.r!=null)this.rally=h.r;this.struck(pl,{n:SCHLAG[h.n]?h.n:'flach',off:h.off||0,ein:h.im||0,sv:!!h.sv})}
  event(kind,s,sp,x){
    const b=this.b;if(kind=='net'||kind=='floor'&&!this.bn)this.spur.marke(kind,s,x,b.p);this.on(kind,{side:s,sp,p:b.p.slice()});
    if(this.phase=='dead'||this.phase=='ready'||this.phase=='fin')return;
    if(this.phase=='toss'){if(kind=='floor'){this.phase='ready';this.t0=this.time;this.hold();this.on('retoss',this.server)}return}
    const T=this.last.team,own=T?-1:1,auf=this.rally==1;
    if(kind=='net'){if(auf&&s==1)this.let=1;return}
    if(kind=='wall')return this.bn?this.point(T,auf?'Ass':'Punkt'):this.point(1-T,auf?'Aufschlag im Aus':'Aus');
    if(kind=='floor'){const p=b.p;
      if(this.bn)return this.point(T,auf?'Ass':this.spur.m.some(m=>m.k=='net')?'Netzroller':'Punkt');
      if(p[2]*own>0)return this.point(1-T,auf?'Aufschlag ins Netz':'Netz');
      if(!imFeld(p,auf,this.doubles,-this.sx))return this.point(1-T,!auf?'Aus':Math.abs(p[2])>SL?'Aufschlag zu lang':'Aufschlag im Aus');
      this.bn=1;if(this.let)return this.point(1-T,'Netzaufschlag')}
  }
  tick(dt){
    this.time+=dt;this.cool=Math.max(0,this.cool-dt);
    for(const p of this.pl)if(p.bot)this.think(p,dt);else if(!p.fern)this.beine(p,dt);
    if(this.phase=='ready'){if(this.server.bot&&this.time-this.t0>(this.zwei?.9:1.3))this.toss();else{this.hold();return}}
    this.fx+=dt*(this.slow??1);
    while(this.fx>=NH&&this.phase!='ready'){this.fx-=NH;step(this.b,NH,this.room,(k,s,sp,x)=>this.event(k,s,sp,x));if(this.phase=='ready')break;this.spur.ort(this.b,NH);this.collide()}
    if(!this.net&&this.phase=='dead'&&this.time-this.t0>(this.pending.fehler||this.pending.let?1.4:1.9))this.next();
  }
  // Kontakt: Bots treffen über ihren Plan, der Mensch, wenn sein Schwung auf dem Bildschirm durch den Ball geht
  collide(){
    if(this.cool||this.phase!='toss'&&this.phase!='rally')return;const h=this.dran,b=this.b,s=h.team?-1:1,toss=this.phase=='toss';
    if(toss){if(b.v[1]>(h.bot?-.3:2.2)||!h.bot&&b.p[1]<2.05)return}else if(b.p[2]*s<.05||this.rally==1&&!this.bn)return; // der Aufschlag muss erst aufspringen
    if(h.bot)return this.botHit(h);
    if(!h.eye)return;const f=toss?0:this.fern(h),D=this.gap(h),RC=[.20,.33,.46][this.assist]*(toss?1.25:1),k=h.pk,swing=k&&k.s>(toss?1.6:1.15)&&this.time-k.t<.11;
    if(!toss){if(h.vor&&(h.vor.k_!=this.k||this.time-h.vor.t>VORLAUF+.12))h.vor=null;
      if(f>1||this.springt(h)){ // noch nicht schlagbar: Ein Schwung durch den Ball wird gemerkt
        if(swing&&k.s>2.2&&D<RC*1.4&&this.bald(h)<VORLAUF&&(!h.vor||D<h.vor.D||k.s>h.vor.k.s*1.3)){const hi=h.hi||[];h.vor={t:this.time,k_:this.k,D,k:{...k},hi:hi.length?[{...hi[0]},{...hi[hi.length-1]}]:[],tp:this.versatz(h,RC*1.4)}}
        h.dm=null;return}}
    if(swing&&D<RC){ // im nächsten Punkt der Schwungbahn treffen; wer beim Hinfahren am Ball stehen bleibt, spielt ihn sanft
      if(h.dm==null||D<h.dm-.004){h.dm=D;h.dt0=this.time;h.tp=this.versatz(h,RC)}
      if(toss?D==h.dm&&D>.03:D-h.dm<.05&&this.time-h.dt0<.06)return;return this.playerHit(h,h.dm/RC,k,f)}
    if(h.dm!=null&&k)return this.playerHit(h,h.dm/RC,k,f);
    // Der zu früh begonnene Schwung trifft jetzt, sobald der Ball bequem liegt oder schon wieder wegfliegt
    if(!toss&&h.vor&&!swing){const u=h.vor;if(f<=.3||f>(u.f??9)){h.hi=u.hi;h.tp=u.tp;h.vor=null;return this.playerHit(h,Math.min(1,u.D/RC/1.4+.08),u.k,f)}u.f=f;return}
    // Ruhig hingehalten = Block. Er wartet, bis der Ball am Körper vorbeizieht oder tief wird: So geht ein eigener Schwung immer vor
    if(!toss&&this.bn){const d=(b.p[0]-h.k.x)**2+(b.p[2]-h.k.z)**2;if(D<.10+.05*this.assist)h.bl={t:this.time,k_:this.k,D,tp:this.versatz(h,RC)};const u=h.bl;
      if(u&&u.k_==this.k&&this.time-u.t<.16&&!swing&&(d>(u.d??99)||b.p[1]<.42&&b.v[1]<0||f>.8&&this.time-u.t>.08)){h.tp=u.tp;h.bl=null;return this.playerHit(h,Math.min(1,u.D/RC),null,f)}if(u)u.d=d}
  }
  // Wie weit ist der Ball vom Körper weg? 0 = bequem, 1 = gerade noch erreichbar, mehr = zu weit
  fern(h){const b=this.b.p;if(b[1]>HOCH)return 9;const d=Math.sqrt((b[0]-h.k.x)**2+(b[2]-h.k.z)**2);return d<=NAHR?0:(d-NAHR)/(WEIT-NAHR)}
  // Springt der Ball gleich noch vor dem Spieler auf? Dann wartet der Schlag darauf (außer am Netz, dort ist es ein Volley). Rückgabe: Zeit bis dahin oder 0
  springt(h){const b=this.b;if(this.bn||Math.abs(h.k.z)<7.2)return 0;const t=(b.v[1]+Math.sqrt(b.v[1]*b.v[1]+2*G*Math.max(0,b.p[1])))/G,x=b.p[0]+b.v[0]*t,z=b.p[2]+b.v[2]*t;return t<.42&&Math.abs(z)<CZ+.5&&Math.abs(x)<this.B+.4?Math.max(.001,t):0}
  // Zeit, bis der Ball schlagbar ist
  bald(h){const b=this.b,d=Math.sqrt((b.p[0]-h.k.x)**2+(b.p[2]-h.k.z)**2),v=Math.sqrt(b.v[0]*b.v[0]+b.v[2]*b.v[2]);return Math.max(this.springt(h),(d-WEIT)/Math.max(4,v))}
  gap(h){const r=[0,1,2].map(i=>this.b.p[i]-h.eye[i]),t=dot(r,h.ray);return t<.3?9:len(cross(r,h.ray))*2.1/t}
  // Wo der Ball auf dem Blatt sitzt, vom Spieler aus gesehen: rechts/oben, 1 = Schlägerrand
  versatz(h,RC){const r=[0,1,2].map(i=>this.b.p[i]-h.eye[i]),t=dot(r,h.ray),f=2.1/t/RC,rt=h.rechts||[1,0,0],up=h.oben||[0,1,0];return[dot(r,rt)*f,dot(r,up)*f]}
  playerHit(h,off,k,streck=0){
    h.dm=null;h.vor=null;off=clamp(off,0,1);const b=this.b,d=this.dir(h.team),serve=this.phase=='toss',a=this.assist,ein=serve?0:len(b.v);
    // Es zählt das Tempo im Treffmoment (Mittel der letzten 45 ms). Schnell hinfahren und dann bremsen ist ein sanfter Schlag.
    const hi=h.hi||[],l=hi[hi.length-1],o=hi[0],T=l&&o?l.t-o.t:0,mx=T>.004?(l.x-o.x)/T:0,my=T>.004?(l.y-o.y)/T:0,ms=Math.sqrt(mx*mx+my*my);
    const s=Math.min(20,k?ms*.88+Math.min(k.s,ms*2)*.12:Math.min(ms,1)),dx=ms>.4?mx/ms:0,dy=ms>.4?my/ms:0;
    const q=deute({s,dx,dy,hoehe:b.p[1],tief:Math.abs(b.p[2]),ein,streck:clamp(streck,0,1),auf:serve?1:0,dbl:this.doubles,sx:-this.sx,dir:d,B:this.B,x:b.p[0],flug:!serve&&!this.bn});
    this.ausfuehren(h,q,{off,ein,s,streck,d,a,serve})}
  ausfuehren(h,q,{off,ein,s,streck,d,a,serve}){
    const b=this.b,w=(q.w||[0,0,0]).slice(),Z=serve?SL:CZ;let o={...q,z:d*q.z,w},r=loese(b,d,o);
    // Passt der Ball bei diesem Tempo nicht ins Feld, nimmt die Schlaghilfe Tempo heraus und gibt Drall dazu
    if(q.art=='v')for(let n=0;n<[3,7,10][a]&&(Math.abs(r.l.z)>Z-.12||r.l.net<.03);n++){o.v*=.94;if(w[0]>-.1)w[0]=Math.min(1,w[0]+.07);r=loese(b,d,o)}
    // Unsaubere Treffer, harte Bälle und Strecken verreißen den Schlag; die Richtung hängt am Trefferpunkt
    const t=h.tp||[0,0],hart=Math.pow(clamp((ein-10)/22,0,1.2),1.3),voll=clamp((r.V-15)/40,0,1),risk=serve?(this.zwei?.75:1):1,f=[1,.6,.2][a]*risk*(off*off*(.034+.055*voll)+off*.022*hart+.016*Math.max(0,streck)*(.3+off)),l=len([...t,0])||1;
    b.v=abflug(r,d,f*(t[1]/l||.6),f*(t[0]/l||0)*1.5,1-[.22,.14,.05][a]*off*off);b.w=w;h.fol=1;h.pk=null;h.show=.16;
    this.struck(h,{n:q.n,off,ein,s})}
  // Schläger des Menschen: liegt immer genau unter dem Zeiger. eye = Kamera, ray = Richtung durch den Zeiger, X/Y = Zeiger auf dem Bildschirm
  aim(h,eye,ray,dt,X,Y,rt,up){
    const l=len(ray);ray=ray.map(v=>v/l);h.eye=eye;h.ray=ray;h.rechts=rt;h.oben=up;
    if(h.qx==null){h.qx=X;h.qy=Y;h.sv=[0,0];h.hi=[]}
    const k=1-Math.exp(-dt/.02);h.sv=[lerp(h.sv[0],(X-h.qx)/dt,k),lerp(h.sv[1],(Y-h.qy)/dt,k)];h.qx=X;h.qy=Y;(h.hi||=[]).push({t:this.time,x:X,y:Y});while(h.hi.length>2&&this.time-h.hi[1].t>=.045)h.hi.shift();
    let s=Math.sqrt(h.sv[0]**2+h.sv[1]**2);
    // Wer dem Ball nur mit dem Schläger folgt, schwingt nicht: Es zählt höchstens das Tempo gegenüber dem Ball auf dem Bildschirm
    if(rt&&up){const f=cross(up,rt),B=[0,1,2].map(i=>this.b.p[i]-eye[i]),bf=dot(B,f),rf=dot(ray,f),px=dot(ray,rt)/rf,py=dot(ray,up)/rf,c=Math.sqrt(X*X+Y*Y)/Math.max(.02,Math.sqrt(px*px+py*py));if(bf>.4&&this.phase=='rally'){const x=dot(B,rt)/bf*c,y=dot(B,up)/bf*c;if(h.bx!=null&&h.bk==this.k){h.bv=[lerp(h.bv[0],(x-h.bx)/dt,k),lerp(h.bv[1],(y-h.by)/dt,k)];s=Math.min(s,Math.sqrt((h.sv[0]-h.bv[0])**2+(h.sv[1]-h.bv[1])**2)*1.15)}else h.bv=[0,0];h.bx=x;h.by=y;h.bk=this.k}else h.bx=null}
    if(!h.pk||this.time-h.pk.t>.11||s>h.pk.s)h.pk={s,x:h.sv[0],y:h.sv[1],t:this.time};
    // Tiefe: normal eine Armlänge vor dem Körper, am Ball auf dessen Höhe
    const b=this.b,sd=h.team?-1:1,hot=this.dran==h&&(this.phase=='toss'||this.phase=='rally'&&b.p[2]*sd>.05&&this.fern(h)<1.1&&(this.bn||this.rally>1));let z=h.k.z-sd*.8;if(hot&&this.gap(h)<.5)z=b.p[2]+sd*.05;
    h.z=lerp(h.z??z,z,1-Math.exp(-dt*(hot?24:14)));const tt=clamp((h.z-eye[2])/(ray[2]||-1e-6),.8,6),o=h.pos;h.pos=[0,1,2].map(i=>eye[i]+ray[i]*tt);h.pos[1]=clamp(h.pos[1],.12,3.3);h.vel=[0,1,2].map(i=>(h.pos[i]-o[i])/dt);
    h.show=Math.max(0,(h.show||0)-dt);
    if(this.dran==h&&this.phase=='rally'&&h.key!=this.k){h.key=this.k;h.path=path(b,4,NH*2,this.room);h.pt=this.time}
  }
  // ---- Laufen ----
  lauf(k,x,z,vm,ac,dt){const dx=x-k.x,dz=z-k.z,D=Math.sqrt(dx*dx+dz*dz),v=Math.min(vm,Math.sqrt(2*ac*.62*D),D*9),wx=D>1e-4?dx/D*v:0,wz=D>1e-4?dz/D*v:0,ax=wx-k.vx,az=wz-k.vz,A=Math.sqrt(ax*ax+az*az),m=ac*dt,f=A>m?m/A:1;
    k.vx+=ax*f;k.vz+=az*f;k.x=clamp(k.x+k.vx*dt,-this.room.x+.4,this.room.x-.4);k.z+=k.vz*dt}
  // Beine des Menschen laufen von selbst: zum Ball, wenn du dran bist, sonst zurück in die Grundstellung.
  // Wohin du dabei zeigst, verschiebt die Grundstellung etwas: So kannst du auf eine Ecke spekulieren.
  beine(p,dt){const s=p.team?-1:1;let x,z,vm=6.4,ac=19;
    if(this.dran==p&&this.phase=='rally'){if(p.lz==null||this.time-p.lz>.05||!p.plan){p.lz=this.time;p.plan=this.lies(p,.98)}const q=p.plan;if(q){x=q.kx;z=q.kz}else{x=p.heim[0];z=p.heim[1]}}
    else{p.plan=null;[x,z]=p.heim;if(this.phase=='rally'&&!this.doubles||this.phase=='rally'){x+=p.lean[0]*1.0;z+=s*p.lean[1]*1.2}}
    if(this.phase=='toss'||this.phase=='ready')vm=4.2;
    if(z*s<.8)z=s*.8;this.lauf(p.k,x,z,vm,ac,dt)}
  // Bester Treffpunkt auf der Flugbahn, den der Spieler noch erreicht: nach dem Aufsprung auf Hüfthöhe, am Netz auch aus der Luft
  lies(p,L,pa){const s=p.team?-1:1,b=this.b;pa=pa||path(b,4,NH*2,this.room);const vm=(p.bot?4.3:4.6)+L*(p.bot?1.6:1.8),auf=this.rally==1;let best=null;
    for(let i=1;i<pa.pts.length;i++){const q=pa.pts[i],z=q[2]*s;if(z<.35||q[1]>2.85||q[1]<.14||auf&&!q[6])continue;
      const hoch=q[1]>1.9,kx=q[0]-(p.hand||1)*s*(hoch?.26:.74),kz=q[2]+s*(hoch?.34:.30),D=Math.sqrt((kx-p.k.x)**2+(kz-p.k.z)**2),t=(i+1)*pa.dt,need=Math.max(0,D-1.0)/vm+(D>1?.13:0),late=need-t;
      let c=(q[6]?hoch?1.0:Math.abs(q[1]-.98)*.9:hoch?.35:z<7.5?.30+Math.abs(q[1]-1.3)*.5:2.2)+t*.30+Math.max(0,late)*14+Math.max(0,late+.12)*2;if(q[6]&&Math.abs(kz)>this.room.z0-1)c+=1.5;
      if(!best||c<best.c)best={c,i,q,t,late,kx,kz}}
    return best}
  // ---- Bots: lesen die Flugbahn, laufen, wählen einen Schlag. Gleiche Physik wie beim Spieler, Fehler kommen aus Zielstreuung ----
  think(p,dt){
    const L=p.level,s=p.team?-1:1,mine=this.dran==p&&this.phase=='rally';let x=p.heim[0],z=p.heim[1],vm=4.3+L*1.6,ac=12+L*5;
    if(mine){
      if(!p.plan&&!p.weg){p.wait=(p.wait??(.30-.17*L+(this.schlag?.n=='stopp'?.22-.12*L:0)-(this.rally==1?.05:0)))-dt;if(p.wait<=0){p.plan=this.planen(p);if(!p.plan)p.weg=1}}
      if(p.plan){x=p.plan.kx;z=p.plan.kz;const tl=p.plan.at-this.time;if(!p.plan.miss&&tl>0&&tl<.16){const D=Math.sqrt((x-p.k.x)**2+(z-p.k.z)**2);if(D-vm*tl>1.1+L*.15)p.plan.miss=1}}
    }else{p.plan=null;p.weg=0;if(this.phase=='rally'&&!this.doubles&&L>.45&&this.schlag&&this.last.team==p.team)x=clamp(p.heim[0]+this.schlag.x*.10*L,-1,1)} // gute Bots stellen sich in den Winkel
    if(this.phase=='ready'||this.phase=='toss')vm=4;if(z*s<.8)z=s*.8;this.lauf(p.k,x,z,vm,ac,dt);
    const q=p.plan,tl=q?q.at-this.time:9,k=clamp(1-tl/.3,0,1);const r=[p.k.x+.28*s*(p.hand||1),1.15,p.k.z-s*.55];p.pos=q&&!q.miss?r.map((v,i)=>lerp(v,q.p[i],k*k)):r}
  planen(p){const L=p.level,s=p.team?-1:1,pa=path(this.b,4,NH*2,this.room),e=pa.pts[pa.bn]||pa.pts[pa.pts.length-1],R=this.rnd;
    // Geht er ins Aus? Bessere Bots schätzen das genauer ein und lassen ihn fallen
    const auf=this.rally==1,F=[e[0]+this.gauss()*(.42-.3*L),0,e[2]+this.gauss()*(.6-.42*L)],m=.12+.25*(1-L),z=Math.abs(F[2]),X=auf?CX:this.B;
    if(!auf&&(Math.abs(F[0])>X+m||z>CZ+m)||auf&&(z>SL+m||Math.abs(F[0])>X+m||F[0]*-this.sx<-m))if(R()<.6+.4*L)return null;
    const q=this.lies(p,L,pa);if(!q)return null;const c=cl(this.b);let bn=0;for(let i=0;i<(q.i+1)*2;i++)step(c,NH,this.room,k=>{if(k=='floor')bn=1});
    const P={at:this.time+q.t,p:c.p.slice(),kx:q.kx+this.gauss()*.06,kz:q.kz,late:q.late,ein:len(c.v),bn,n:null};
    // Zu schnell oder zu spät für das eigene Können? Dann verfehlt er ihn sichtbar
    const v=P.ein+Math.max(0,q.late+.03)*46+(c.p[1]<.4?3:0)+(bn?0:3)-(auf?7:0);if(R()<clamp((v-17-L*12)/(20+L*12),0,.95)||R()<.13*Math.pow(1-L,3)+.006)P.miss=1;
    P.q=this.waehle(p,c,P);return P}
  waehle(p,c,P){ // Schlagwahl, Rückgabe wie deute()
    const L=p.level,R=this.rnd,h=c.p[1],tief=Math.abs(c.p[2]),B=this.B,O=this.pl.filter(q=>q.team!=p.team),ox=O.reduce((a,q)=>a+q.k.x,0)/O.length,oz=Math.min(...O.map(q=>Math.abs(q.k.z))),streck=clamp((P.late+.14)*5,0,1),druck=clamp((P.ein-16)/16,0,1)*.6+streck*.6;
    const weg=(b=1)=>{const w=B*(.36+.52*L)*b;let x=(R()*2-1)*w;if(R()<L*.75)x=-(Math.sign(ox)||(R()<.5?1:-1))*w*(.5+.5*R());return x},netz=oz<6;
    if(h>1.95){if(streck>.75)return{n:'lob',art:'e',e:.85,x:weg(.7),z:10,m:.8,w:[.2,0,0]};return{n:'smash',art:'v',v:26+22*L,x:weg(.95),z:7.4+R()*2.4,m:.14,w:[.1,0,0]}}
    if(!P.bn){if(R()<.16*L&&tief<5&&P.ein<22)return{n:'vstopp',art:'n',x:weg(),z:2+R()*1.6,m:.18,lo:-.3,w:[-.35,0,0]};return{n:'volley',art:'v',v:(15+13*L)*(1-.2*streck),x:weg(),z:8.0+L*2+R()*.6,m:.16,w:[-.18,0,0]}}
    if(netz&&!this.doubles&&R()<.22+.25*druck||druck>.75&&R()<.45)return{n:'lob',art:'e',e:.74+R()*.2,x:weg(.7),z:9.4+L*1.5,m:.9,w:[.3,0,0]};
    if(!druck&&!netz&&tief<10.5&&oz>10&&R()<.03+.11*L)return{n:'stopp',art:'n',x:weg(.95),z:1.9+R()*1.6,m:.18+.2*(1-L),lo:-.2,w:[-.6,0,0]};
    if(druck>.55||R()<.14+.08*(1-L))return{n:'slice',art:'v',v:19+6*L,x:weg(.85),z:9+L*1.6,m:.24,w:[-.6,0,0]};
    const an=tief<9&&h>.8?1:0,v=Math.max(16.5,(16+24*L)*(.86+.20*R()))*(1-.18*druck)*(an?1.12:1),t=.35+.6*R();return{n:t>.55?'top':'flach',art:'v',v,x:weg(an?1.05:1),z:8.3+L*2.1+R()*.5,m:.24+.35*t,w:[t,0,0]}}
  gauss(){let s=0;for(let i=0;i<4;i++)s+=this.rnd();return(s-2)*1.2}
  botHit(p){
    const b=this.b,d=this.dir(p.team),L=p.level,R=this.rnd;
    if(this.phase=='toss'){if(b.v[1]>0||b.p[1]>2.86)return;const sx=-this.sx,z=this.zwei,v=z?25+15*L:29+27*L+R()*3,w=[z?.8:.18+.15*R(),0,0],o={art:'v',v,x:sx*(R()<.5?.45+.4*(1-L):CX-.45-.7*(1-L))+this.gauss()*.12,z:d*(z?5.0+.5*L:5.3+.45*L),m:.09,w};
      let r=loese(b,d,o);for(let n=0;n<10&&(Math.abs(r.l.z)>SL-.15||r.l.net<.05);n++){o.v*=.95;w[0]=Math.min(1,w[0]+.07);r=loese(b,d,o)}
      const e=ERR*(.0045+(1-L)*.007)*(z?.62:1);b.v=abflug(r,d,this.gauss()*e*1.4,this.gauss()*e*1.8,1+this.gauss()*e*.8);b.w=w;return this.struck(p,{n:z?'auf2':'auf'})}
    const q=p.plan;if(!q||this.time<q.at-.010||q.done)return;q.done=1;
    if(q.miss){this.on('whiff',{pl:p,speed:len(b.v)});p.swing={t:this.time,p:q.p.slice(),n:'miss'};return}
    if(Math.sqrt((p.k.x-b.p[0])**2+(p.k.z-b.p[2])**2)>REICH+.15)return;
    // Streuung: mehr bei hohem Tempo und in Zeitnot
    const ein=len(b.v),o=q.q,w=o.w.slice(),P={...o,z:d*o.z,w};let r=loese(b,d,P);if(o.art=='v')for(let n=0;n<8&&(Math.abs(r.l.z)>CZ-.2||r.l.net<.08);n++){P.v*=.94;if(w[0]>-.1)w[0]=Math.min(1,w[0]+.07);r=loese(b,d,P)}
    const err=ERR*(.0095+(1-L)*.021)*(1+.045*Math.max(0,this.rally-7))*(1+Math.max(0,ein-12)*.055+(q.late>0?1.3:0)+(q.bn?0:.25));
    b.v=abflug(r,d,this.gauss()*err,this.gauss()*err*2.2,1+this.gauss()*err*1.6);b.w=w;this.struck(p,{n:o.n,ein,off:Math.min(.8,Math.abs(this.gauss())*(1-L)*.6)})}
}
if(typeof module!='undefined')module.exports={G,KD,KL,RF,CX,CXD,CZ,SL,NMAX,NMID,BELAG,netzHoehe,clamp,lerp,len,fly,step,cl,land,loese,abflug,path,Spur,knapp,linien,imFeld,NAH,NH,NTS,setERR,SCHLAG,deute,Match,HOCH,REICH};
