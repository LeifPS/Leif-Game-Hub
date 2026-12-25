// ===== Physik, Regeln, Laufwege und Bots (ohne Grafik, damit alles einzeln testbar bleibt) =====
// Einheiten: Meter, Sekunden. x = rechts, y = hoch, z = zum Spieler hin. Das Netz steht bei z = 0, der Boden liegt bei y = 0.
const G=9.81, VT=6.8, KD=G/(VT*VT); // Endgeschwindigkeit eines Turnier-Federballs im Fall: rund 6,8 m/s
const RF=.014; // Radius des Korks
const CX=2.59, CXD=3.05, CZ=6.7, SL=1.98, LD=5.94; // Seitenlinien Einzel und Doppel, Grundlinie, vordere Aufschlaglinie, hintere Aufschlaglinie im Doppel
const NMAX=1.55, NMID=1.524, NBOT=.79; // Netzhöhe am Pfosten und in der Mitte, Unterkante
const V=(x=0,y=0,z=0)=>[x,y,z], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len=a=>Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
const NH=.004, NTS=.82; // feste Schrittweite und Spieltempo online
const netzHoehe=x=>NMID+(NMAX-NMID)*Math.min(1,x*x/(CXD*CXD));

// Flug eines Federballs. b = {p Ort des Korks, v Tempo, w [Kurve rad/s, Taumeln 0..1, Drehung]}
// Der Luftwiderstand wächst mit dem Quadrat des Tempos und ist riesig: Ein Smash verliert die Hälfte seines Tempos in gut 3 Metern.
function fly(b,dt){
  const v=b.v,p=b.p,w=b.w,s=len(v),f=1/(1+KD*(1+.55*w[1])*s*dt),x=v[0],y=v[1],z=v[2];
  v[0]*=f;v[1]=v[1]*f-G*dt;v[2]*=f;
  if(w[0]){const a=w[0]*dt,c=1-a*a/2,q=a,vx=v[0];v[0]=vx*c+v[2]*q;v[2]=v[2]*c-vx*q;w[0]*=1-1.1*dt}
  if(w[1])w[1]*=1-1.25*dt;
  p[0]+=(x+v[0])*.5*dt;p[1]+=(y+v[1])*.5*dt;p[2]+=(z+v[2])*.5*dt;
}
// Ein Zeitschritt. Ereignisse: net (1 = über die Kante gerollt, 0 = hängen geblieben), unter (unter dem Netz durch), floor, wall, decke
function step(b,dt,room,ev){
  const a=b.p.slice();fly(b,dt);const p=b.p,v=b.v;
  if(a[2]*p[2]<=0&&a[2]!==p[2]&&a[2]!==0){
    const f=a[2]/(a[2]-p[2]),x=lerp(a[0],p[0],f),y=lerp(a[1],p[1],f),top=netzHoehe(x),s=a[2]>0?1:-1;
    if(Math.abs(x)<CXD+.01){const d=y-top;
      if(d<.022&&d>-.022){ // Netzkante: der Ball verliert fast alles Tempo und trudelt hinüber
        const g=Math.abs(v[2]);p[0]=x;p[1]=top+.024;p[2]=-s*.012;v[2]=-s*clamp(.35+g*.045,.35,1.5);v[1]=clamp(.5+g*.03,.5,1.5);v[0]*=.25;b.w=[0,1,b.w[2]];ev&&ev('net',1,g,d)}
      else if(d<=-.022&&y>NBOT){const g=Math.abs(v[2]);p[0]=x;p[1]=y;p[2]=s*.03;v[2]=s*Math.min(.7,g*.035);v[0]*=.12;v[1]*=.12;b.w=[0,.6,0];ev&&ev('net',0,g,d)}
      else if(d<0)ev&&ev('unter',s,0,0);
    }
  }
  if(p[1]<RF&&v[1]<0){const f=clamp((a[1]-RF)/Math.max(1e-6,a[1]-p[1]),0,1);p[0]=lerp(a[0],p[0],f);p[2]=lerp(a[2],p[2],f);p[1]=RF;const sp=-v[1];ev&&ev('floor',p[2]>0?1:-1,sp,0);v[1]=sp*.16;v[0]*=.22;v[2]*=.22;if(sp<.5){v[0]*=.5;v[2]*=.5;v[1]=0}b.w[0]=0}
  if(room){
    if(Math.abs(p[0])>room.x-.05){const s=p[0]>0?1:-1;p[0]=s*(room.x-.05);v[0]*=-.2;ev&&ev('wall',0,1)}
    if(p[2]<-room.z0+.05){p[2]=-room.z0+.05;v[2]*=-.2;ev&&ev('wall',0,1)}
    if(p[2]>room.z1-.05){p[2]=room.z1-.05;v[2]*=-.2;ev&&ev('wall',0,1)}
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
// art 'v': Tempo v ist fest, gesucht ist der Winkel (Smash, Drive). art 'e': Winkel e ist fest, gesucht ist das Tempo (Clear, Lob).
// art 'n': so flach wie möglich, aber mindestens m über dem Netz (Drop, Netzdrop, Aufschlag)
function loese(ball,dir,o){
  const m=o.m??.05,w=o.w||[0,0,0];let az=Math.atan2(o.x-ball.p[0],Math.max(.25,(o.z-ball.p[2])*dir));
  const D=o.z*dir,G1=.008,G2=NH;
  const flug=(e,v,dt)=>{const l=land({p:ball.p,v:richtung(dir,e,az,v),w},dt);l.d=l.z*dir;return l};
  const tempo=(e,dt,n)=>{let a=1.5,b=95,l;for(let i=0;i<n;i++){const v=(a+b)/2;l=flug(e,v,dt);if(l.d<D)a=v;else b=v}return(a+b)/2};
  let e=o.e??0,v=o.v??20,l;
  const los=(dt,fein)=>{
    if(o.art=='v'){v=o.v;let a=-1.15,b=.62;for(let i=0;i<(fein?15:11);i++){const q=(a+b)/2;l=flug(q,v,dt);if(l.d<D||l.net<m)a=q;else b=q}e=b;l=flug(e,v,dt)}
    else if(o.art=='e'){v=tempo(e,dt,fein?15:11);l=flug(e,v,dt);let n=0;while(l.net<m&&n++<14&&e<1.4){e+=.07;v=tempo(e,dt,fein?15:11);l=flug(e,v,dt)}}
    else{let a=o.lo??-.5,b=1.42;for(let i=0;i<(fein?11:8);i++){const q=(a+b)/2;v=tempo(q,dt,fein?14:10);l=flug(q,v,dt);if(l.net<m)a=q;else b=q}e=b;v=tempo(e,dt,fein?15:11);l=flug(e,v,dt)}};
  los(G1,0);
  for(let k=0;k<(w[0]?4:2);k++){const f=o.x-l.x;if(Math.abs(f)<.02)break;az=clamp(az+Math.atan2(f,Math.max(.4,Math.abs(l.z-ball.p[2]))),-1.35,1.35);if(!w[0]&&o.art!='v')v=tempo(e,G1,11);l=flug(e,v,G1)}
  los(G2,1);
  return{e,a:az,V:v,w:w.slice(),l,ok:l.net>0&&l.d>0};
}
const abflug=(r,dir,de=0,da=0,q=1)=>richtung(dir,r.e+de,r.a+da,r.V*q);

// Vorausberechnung der Flugbahn als Liste von Punkten
function path(ball,T=3.2,dt=NH*2,room){
  const c=cl(ball),out=[];let hit=-1;const n=Math.round(dt/NH);
  for(let t=0;t<T&&hit<0;t+=dt){for(let i=0;i<n&&hit<0;i++)step(c,NH,room,k=>{if(k=='floor')hit=out.length});out.push([c.p[0],c.p[1],c.p[2],c.v[0],c.v[1],c.v[2],c.w[1]])}
  return{pts:out,bn:hit,dt};
}
// Spur des letzten Schlags für die Zeitlupe: Ballorte und Marken (Netz, Boden)
class Spur{
  constructor(){this.neu()}
  neu(){this.t=0;this.l=[];this.m=[]}
  marke(k,s,x,p){if(this.l.length<1600)this.m.push({k,s,x,p:p&&p.slice(),i:this.l.length})}
  ort(b,h){this.t+=h;if(this.l.length<1600)this.l.push([this.t,...b.p,...b.v])}
}
const NAH=.045; // so knapp (m) muss ein Ball an der Linie landen, damit es eine Zeitlupe gibt
// Grenzen, die beim Aufkommen zählen: [Achse, Wert, Seite auf der drin ist]
function linien(auf,dbl,sx,s){ // s = Hälfte, in der der Ball landet; sx = Seite des Aufschlagfelds (0 = Ballwechsel)
  const X=dbl?CXD:CX,L=[['x',X],['x',-X]];
  if(auf){L.length=0;L.push(['x',sx*X],['x',0],['z',s*SL],['z',s*(dbl?LD:CZ)])}else L.push(['z',s*CZ]);return L}
const imFeld=(p,auf,dbl,sx)=>{const x=p[0],z=Math.abs(p[2]),X=(dbl?CXD:CX)+RF*.5;
  if(auf)return x*sx>=-.02&&Math.abs(x)<=X&&z>=SL-.002&&z<=(dbl?LD:CZ)+RF*.5;return Math.abs(x)<=X&&z<=CZ+RF*.5};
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
// ein = Tempo des ankommenden Balls, streck = 0..1 wie weit du dich strecken musst, B = halbe Feldbreite
const SCHLAG={smash:'Smash',halb:'Halbsmash',drop:'Drop',clear:'Clear',lob:'Lob',drive:'Drive',netz:'Netzdrop',block:'Block',toeten:'Netzkiller',schnitt:'Schnitt-Drop',stechen:'Stechen',kurz:'Kurzer Aufschlag',hoch:'Hoher Aufschlag',swip:'Swip-Aufschlag'};
const smashTempo=(s,hoehe,streck)=>lerp(30,89,Math.pow(clamp((s-4)/12.5,0,1),.85))*clamp(.55+(hoehe-1.7)*.52,.6,1)*(1-.34*streck);
function deute({s,dx,dy,hoehe,tief,ein=0,streck=0,auf=0,dbl=false,sx=0,dir=-1,B=CX,x=0,schnitt=0}){
  const rx=dx*clamp(s/2.2,0,1),q=clamp(rx*1.42,-1,1),X=q*B*.93+x*.06*(1-Math.abs(q)),lang=clamp((s-1.8)/9.5,0,1),zuViel=Math.max(0,s-15.5)*.11;
  if(auf){const W=sx*B*.5+q*B*.42,L=dbl?LD:CZ;
    if(s<5.6)return{n:'kurz',art:'n',x:clamp(W,Math.min(.12*sx,sx*B*.93),Math.max(.12*sx,sx*B*.93)),z:SL+.10+s*.09,m:.035+s*.012,lo:.1};
    const steil=clamp((dy-.2)/.8,0,1);return{n:steil>.45?'hoch':'swip',art:'e',e:lerp(.46,.88,steil),x:clamp(W,Math.min(.15*sx,sx*B*.93),Math.max(.15*sx,sx*B*.93)),z:Math.min(L+.9,lerp(L-1.9,L-.32,clamp((s-5.6)/6.5,0,1))+zuViel),m:.5}}
  const oben=hoehe>1.72,nah=tief<3;
  if(schnitt&&Math.abs(dx)>.45&&s>4.5){
    if(oben)return{n:'schnitt',art:'n',x:clamp(X,-B*.9,B*.9),z:lerp(1.55,2.5,clamp((s-5)/9,0,1)),m:.07,lo:-.5,kurve:-Math.sign(dx)*dir*1.05};
    if(nah&&hoehe>.55)return{n:'stechen',art:'n',x:clamp(x+Math.sign(dx)*.35,-B*.95,B*.95),z:.42,m:.035,lo:.1,taumel:1}}
  if(oben&&dy<-.28){const steil=clamp((-dy-.28)/.6,0,1);
    if(s<4.3)return{n:tief<2?'netz':'drop',art:'n',x:X,z:lerp(1.15,2.35,clamp((s-1)/3.3,0,1)),m:.09,lo:-.6};
    const v=smashTempo(s,hoehe,streck);return{n:tief<2.1?'toeten':v<44?'halb':'smash',art:'v',v:tief<2.1?Math.min(v,46):v,x:X,z:lerp(5.75,3.7,steil)+(s>15?.15:0),m:.055}}
  if(dy>.28){
    if(s<3.2&&tief<3.4&&!oben)return{n:'netz',art:'n',x:clamp(x*.8+rx*1.5,-B*.94,B*.94),z:lerp(.55,1.05,clamp((s-.6)/2.6,0,1)),m:lerp(.05,.26,clamp((s-1)/2.2,0,1)),lo:.1};
    const st=clamp((dy-.28)/.6,0,1),e=oben?lerp(.26,.82,st)*(1-.05*Math.max(0,tief-3)):lerp(.55,1.02,st)*(1-.07*Math.max(0,tief-2));
    return{n:oben?'clear':'lob',art:'e',e,x:X,z:lerp(3.6,6.28,Math.pow(lang,.7))*(1-.16*streck)+zuViel,m:.35}}
  if(s<2.7)return{n:oben?(tief<2?'netz':'drop'):ein>10?'block':tief<3.4?'netz':'drop',art:'n',x:clamp(x*.7+rx*1.4,-B*.94,B*.94),z:(ein>10?1.25:tief>3.4?1.7:.75)+s*.22,m:.06+(ein>10?.05:0),lo:-.5};
  // Flach nach vorn: Drive. Ganz unten getroffen wird daraus ein flacher Lob
  if(hoehe<.95)return{n:'lob',art:'e',e:.55,x:X,z:lerp(3.4,6.1,lang)+zuViel,m:.2};
  return{n:'drive',art:'v',v:lerp(17,46,clamp((s-2.7)/11,0,1))*(1-.25*streck),x:X,z:lerp(4.6,6.0,lang),m:.10};
}
// Wie gut ein Schnittschlag gelingt, 0..1: Trefferpunkt, Tempo im richtigen Fenster und wie hart der Ball ankommt
const schnittGuete=(off,s,ein)=>clamp(1.12-Math.pow(off/.75,1.5),0,1)*clamp(s<7?1-(7-s)/4:s>13?1-(s-13)/6:1,0,1)*clamp(1.35-ein*.045,.4,1);

// ===== Match-Logik =====
// Teams: 0 = du (z>0, spielt Richtung -1), 1 = Gegner. Spieler: {team,i,bot,level,name,..., k:{x,z,vx,vz} Körper, pos Schlägerkopf}
const HOCH=2.98, REICH=1.85, DECKEL={7:11,11:15,15:21,21:30};
class Match{
  constructor(o){Object.assign(this,{doubles:false,bestOf:3,target:11,room:{x:7,z0:10,z1:10},on(){},assist:1,rnd:Math.random},o);
    this.cap=DECKEL[this.target]||this.target+4;this.pl=[];const n=this.doubles?2:1;
    for(let t=0;t<2;t++)for(let i=0;i<n;i++){const p={team:t,i,bot:true,level:.5,name:'Bot',hand:1,...(o.players?.[t*n+i]||{}),pos:[0,1.2,0],vel:[0,0,0],plan:null,lean:[0,0]};p.k={x:0,z:(t?-1:1)*4,vx:0,vz:0};this.pl.push(p)}
    this.spur=new Spur;this.score=[0,0];this.sets=[0,0];this.setNo=0;this.b={p:[0,1,3],v:V(),w:V()};this.time=0;this.stats={longest:0,fast:0,smash:0};this.over=false;this.fx=0;
    this.auf={team:this.rnd()<.5?0:1,i:0};this.rechts=[0,0]; // rechts[t] = welcher Spieler im rechten Aufschlagfeld steht
    this.newPoint(1)}
  dir(t){return t?1:-1}
  P(t,i){return this.pl[t*(this.doubles?2:1)+(this.doubles?i:0)]}
  get B(){return this.doubles?CXD:CX}
  // Neuer Punkt. Aufschlag hat, wer den letzten Ballwechsel gewonnen hat; gerade Punktzahl = von rechts
  newPoint(sofort){
    const t=this.auf.team,g=this.score[t]%2==0;this.sx=(g?1:-1)*(t?-1:1); // Seite des Aufschlägers; der Ball muss in die andere
    if(this.doubles)this.auf.i=g?this.rechts[t]:1-this.rechts[t];else this.auf.i=0;
    const r=1-t,ri=this.doubles?(g?this.rechts[r]:1-this.rechts[r]):0;this.sv={team:t,i:this.auf.i};this.server=this.P(t,this.auf.i);this.annahme=this.P(r,ri);
    this.dran=this.server;this.k=0;this.phase='ready';this.t0=this.time;this.rally=0;this.fin=null;this.cool=0;this.last=this.server;this.fx=0;this.schlag=null;
    for(const p of this.pl){p.plan=null;p.dm=null;p.wait=null;p.pk=null;p.tr=0;p.heim=this.stand(p);if(sofort){p.k.x=p.heim[0];p.k.z=p.heim[1];p.k.vx=p.k.vz=0;p.pos=[p.k.x+.3,1.2,p.k.z+(p.team?.5:-.5)]}}
    this.hold();this.on('ready',this.server)}
  // Aufstellung beim Aufschlag
  stand(p){const d=p.team?-1:1,sx=this.sx;if(p==this.server)return[sx*.55,d*2.45];if(p==this.annahme)return this.doubles?[-sx*1.25,d*2.75]:[-sx*1.15,d*3.9];
    return p.team==this.sv.team?[sx*-.35,d*4.7]:[sx*1.35,d*4.3]}
  hold(){const s=this.server,d=s.team?-1:1,b=this.b;b.p=[s.k.x-d*(s.hand||1)*.16,.98,s.k.z-d*.62];b.v=V();b.w=V()}
  get hitter(){return this.dran}
  toss(){if(this.phase!='ready')return;this.phase='toss';this.b.v=[0,1.45,0];this.b.w=V();this.fx=0;this.on('toss',this.server)}
  // Online (net=1): Punkte vergibt nur der Server. Lokal bleibt es bei der Vorahnung 'fin'
  point(team,why,force){if(this.net&&!force){if(this.phase!='fin'){this.phase='fin';this.fin={team,why}}return}
    if(this.phase=='dead')return;this.phase='dead';this.t0=this.time;const T0=this.auf.team;this.score[team]++;this.stats.longest=Math.max(this.stats.longest,this.rally);
    if(team==T0){if(this.doubles)this.rechts[team]=1-this.rechts[team]}else this.auf.team=team;
    const[a,b]=this.score,T=this.target,M=Math.max(a,b);let setWon=-1;if(M>=T&&(Math.abs(a-b)>=2||M>=this.cap)){setWon=a>b?0:1;this.sets[setWon]++}
    this.lastSet=setWon>=0?this.score.slice():null;const done=setWon>=0&&this.sets[setWon]>this.bestOf/2;
    this.pending={setWon,done};this.on('point',{team,why,setWon,done,rally:this.rally})}
  next(){const p=this.pending;if(p.done){this.over=true;this.on('match',{team:p.setWon});return}
    if(p.setWon>=0){this.score=[0,0];this.setNo++;this.rechts=[0,0]}this.newPoint()}
  // Grundstellung nach jedem Schlag. Hängt nur an den Schlägen, nicht an Laufwegen, damit alle Geräte gleich zuteilen
  formation(pl,o){const t=pl.team,d=t?-1:1,b=this.b,hochBall=o.h>3.2,e=1-t,de=-d;
    if(!this.doubles){const hoch=hochBall;pl.heim=[clamp(o.x*(hoch?-.02:.07),-.3,.3),d*(o.n=='netz'||o.n=='stechen'||o.n=='kurz'?3.0:hoch?3.95:3.45)];for(const q of this.pl)if(q.team==e&&!q.heimR)q.heim=[q.heim?q.heim[0]:0,q.heim?q.heim[1]:de*3.8];return}
    const a=this.P(t,0),c=this.P(t,1),mit=pl==a?c:a;
    if(hochBall){const s=(pl.heim[0]-mit.heim[0])*d>=-1e-9?d:-d,sg=Math.abs(b.p[0])>.5?Math.sign(b.p[0]):s;pl.heim=[sg*1.45,d*4.2];mit.heim=[-sg*1.45,d*4.2]}
    else if(Math.abs(b.p[2])>3.1){pl.heim=[clamp(b.p[0]*.35,-.8,.8),d*5.0];mit.heim=[clamp(o.x*.25,-.6,.6),d*2.3]}
    else{pl.heim=[clamp(b.p[0]*.4,-.8,.8),d*2.3];mit.heim=[0,d*4.9]}}
  // Wer nimmt den Ball an? Im Doppel der, dessen Grundstellung näher an der Flugbahn liegt
  zuteilen(t,o){const e=1-t;if(!this.doubles)return this.P(e,0);if(this.rally==1)return this.annahme;
    const s=e?-1:1,pa=path(this.b,3,NH*4,null).pts;let bi=null,bc=99;for(const p of[this.P(e,0),this.P(e,1)])for(const q of pa){if(q[2]*s<.1||q[1]>2.6)continue;const c=Math.abs(q[0]-p.heim[0])*1.15+Math.abs(q[2]-p.heim[1])+(2.6-q[1])*.25;if(c<bc-1e-9){bc=c;bi=p}}return bi||this.P(e,0)}
  // Gemeinsamer Teil jedes Treffers: b.v und b.w stehen schon auf dem neuen Flug
  struck(pl,o){const b=this.b,sp=len(b.v),serve=this.phase=='toss'||o.sv;this.last=pl;this.spur.neu();this.spur.ort(b,0);this.cool=.14;this.rally=serve?1:this.rally+1;this.k++;this.phase='rally';
    const l=land(b);o={off:0,ein:0,...o,serve,x:l.x,z:l.z,h:l.h,t:l.t};this.schlag=o;this.formation(pl,o);this.dran=this.zuteilen(pl.team,o);
    if(pl.eye){this.stats.fast=Math.max(this.stats.fast,sp*3.6);if(o.n=='smash')this.stats.smash++}
    for(const q of this.pl){q.plan=null;q.wait=null;q.dm=null;q.key=null}
    pl.swing={t:this.time,p:b.p.slice(),n:o.n};
    this.on('hit',{pl,speed:sp*3.6,off:o.off,serve,n:o.n,ein:o.ein,o})}
  // Schlag eines anderen Spielers aus dem Netz: Ballzustand direkt nach dem Treffer übernehmen
  remoteHit(pl,h){this.b.p=h.p.slice();this.b.v=h.v.slice();this.b.w=h.w.slice();this.fx=0;if(h.k!=null)this.k=h.k;if(h.r!=null)this.rally=h.r;this.struck(pl,{n:SCHLAG[h.n]?h.n:'clear',off:h.off||0,ein:h.im||0,sv:!!h.sv})}
  event(kind,s,sp,x){
    const b=this.b;if(kind=='net'||kind=='floor')this.spur.marke(kind,s,x,b.p);this.on(kind,{side:s,sp,p:b.p.slice()});
    if(this.phase=='dead'||this.phase=='ready'||this.phase=='fin')return;
    if(this.phase=='toss'){if(kind=='floor'){this.phase='ready';this.t0=this.time;this.hold();this.on('retoss',this.server)}return}
    const T=this.last.team,own=T?-1:1,auf=this.rally==1;
    if(kind=='unter')return this.point(1-T,'Unter dem Netz durch');
    if(kind=='wall')return this.point(1-T,'Aus');
    if(kind=='floor'){const p=b.p,netz=this.spur.m.some(m=>m.k=='net'&&m.s==0);
      if(p[2]*own>0)return this.point(1-T,netz?'Netz':auf?'Aufschlagfehler':'Zu kurz');
      if(!imFeld(p,auf,this.doubles,-this.sx))return this.point(1-T,!auf?'Aus':Math.abs(p[2])<SL?'Aufschlag zu kurz':p[0]*-this.sx<0?'Falsches Feld':'Aufschlag im Aus');
      return this.point(T,auf?'Ass':this.spur.m.some(m=>m.k=='net')?'Netzroller':'Punkt')}
  }
  tick(dt){
    this.time+=dt;this.cool=Math.max(0,this.cool-dt);
    for(const p of this.pl)if(p.bot)this.think(p,dt);else if(!p.fern)this.beine(p,dt);
    if(this.phase=='ready'){if(this.server.bot&&this.time-this.t0>1.15)this.toss();else{this.hold();return}}
    this.fx+=dt*(this.slow??1);
    while(this.fx>=NH&&this.phase!='ready'){this.fx-=NH;step(this.b,NH,this.room,(k,s,sp,x)=>this.event(k,s,sp,x));if(this.phase=='ready')break;this.spur.ort(this.b,NH);this.collide()}
    if(!this.net&&this.phase=='dead'&&this.time-this.t0>1.9)this.next();
  }
  // Kontakt: Bots treffen über ihren Plan, der Mensch, wenn sein Schwung auf dem Bildschirm durch den Ball geht
  collide(){
    if(this.cool||this.phase!='toss'&&this.phase!='rally')return;const h=this.dran,b=this.b,s=h.team?-1:1,toss=this.phase=='toss';
    if(toss){if(b.v[1]>(h.bot?-.3:1.2))return}else if(b.p[2]*s<.03)return;
    if(h.bot)return this.botHit(h);
    if(!h.eye)return;const f=toss?0:this.fern(h);if(f>1)return;
    const D=this.gap(h),RC=[.17,.25,.32][this.assist]*(toss?1.3:1),k=h.pk,swing=k&&k.s>(toss?1.6:1.15)&&this.time-k.t<.11;
    if(swing&&D<RC){ // im nächsten Punkt der Schwungbahn treffen; wer beim Hinfahren am Ball stehen bleibt, spielt ihn sanft
      if(h.dm==null||D<h.dm-.004){h.dm=D;h.dt0=this.time;h.tp=this.versatz(h,RC)}
      if(toss?D==h.dm&&D>.03:D-h.dm<.05&&this.time-h.dt0<.06)return;return this.playerHit(h,h.dm/RC,k,f)}
    if(h.dm!=null&&k)return this.playerHit(h,h.dm/RC,k,f);
    // Ruhig hingehalten = Block. Hohe Bälle fallen dafür erst auf eine gute Höhe, damit Zeit zum Ausholen bleibt
    if(!toss&&D<.09+.03*this.assist&&(len(b.v)>10||b.p[1]<1.25)){h.tp=this.versatz(h,RC);this.playerHit(h,D/RC,null,f)}
  }
  // Wie weit ist der Ball vom Körper weg? 0 = bequem, 1 = gerade noch erreichbar, mehr = zu weit
  fern(h){const b=this.b.p;if(b[1]>HOCH)return 9;const d=Math.sqrt((b[0]-h.k.x)**2+(b[2]-h.k.z)**2);return d<=.95?0:(d-.95)/(REICH-.95)}
  gap(h){const r=[0,1,2].map(i=>this.b.p[i]-h.eye[i]),t=dot(r,h.ray);return t<.3?9:len(cross(r,h.ray))*2.1/t}
  // Wo der Ball auf dem Blatt sitzt, vom Spieler aus gesehen: rechts/oben, 1 = Schlägerrand
  versatz(h,RC){const r=[0,1,2].map(i=>this.b.p[i]-h.eye[i]),t=dot(r,h.ray),f=2.1/t/RC,rt=h.rechts||[1,0,0],up=h.oben||[0,1,0];return[dot(r,rt)*f,dot(r,up)*f]}
  playerHit(h,off,k,streck=0){
    h.dm=null;off=clamp(off,0,1);const b=this.b,d=this.dir(h.team),serve=this.phase=='toss',a=this.assist,ein=serve?0:len(b.v);
    // Es zählt das Tempo im Treffmoment (Mittel der letzten 45 ms). Schnell hinfahren und dann bremsen ist ein sanfter Schlag.
    const hi=h.hi||[],l=hi[hi.length-1],o=hi[0],T=l&&o?l.t-o.t:0,mx=T>.004?(l.x-o.x)/T:0,my=T>.004?(l.y-o.y)/T:0,ms=Math.sqrt(mx*mx+my*my);
    const s=Math.min(20,k?ms*.88+Math.min(k.s,ms*2)*.12:Math.min(ms,1)),dx=ms>.4?mx/ms:0,dy=ms>.4?my/ms:0;
    const q=deute({s,dx,dy,hoehe:b.p[1],tief:Math.abs(b.p[2]),ein,streck:clamp(streck,0,1),auf:serve?1:0,dbl:this.doubles,sx:-this.sx,dir:d,B:this.B,x:b.p[0],schnitt:h.force=='schnitt'});
    this.ausfuehren(h,q,{off,ein,s,streck,d,a,serve})}
  ausfuehren(h,q,{off,ein,s,streck,d,a,serve}){
    const b=this.b,g=q.kurve||q.taumel?schnittGuete(off,s,ein):1,w=[(q.kurve||0)*g,q.taumel?g:0,0];
    let o={...q,z:d*q.z,w},r=loese(b,d,o);
    // Landet der Ball bei diesem Tempo nicht im Feld, nimmt die Schlaghilfe Tempo heraus
    if(q.art=='v')for(let n=0;n<(serve?0:[2,6,9][a])&&Math.abs(r.l.z)>CZ-.1;n++){o.v*=.88;r=loese(b,d,o)}
    // Unsaubere Treffer, harte Bälle und Strecken verreißen den Schlag; die Richtung hängt am Trefferpunkt
    const t=h.tp||[0,0],hart=Math.pow(clamp((ein-5)/16,0,1.2),1.3),voll=clamp((r.V-12)/60,0,1),f=[1,.62,.22][a]*(off*off*(.055+.05*voll)+off*.05*hart+.025*Math.max(0,streck)*(.3+off)),l=len([...t,0])||1;
    let de=f*(t[1]/l||.6),da=f*(t[0]/l||0)*1.2,q2=1-[.3,.2,.07][a]*off*off*(q.art=='v'?1:.55);
    if(g<1){const v=Math.pow(1-g,1.3)*[.34,.26,.16][a];de-=v*.55;da+=v*(t[0]>=0?1:-1)}
    b.v=abflug(r,d,de,da,q2);b.w=w;h.fol=1;h.pk=null;h.show=.16;
    this.struck(h,{n:q.n,off,ein,s})}
  // Schläger des Menschen: liegt immer genau unter dem Zeiger. eye = Kamera, ray = Richtung durch den Zeiger, X/Y = Zeiger auf dem Bildschirm
  aim(h,eye,ray,dt,X,Y,rt,up){
    const l=len(ray);ray=ray.map(v=>v/l);h.eye=eye;h.ray=ray;h.rechts=rt;h.oben=up;
    if(h.qx==null){h.qx=X;h.qy=Y;h.sv=[0,0];h.hi=[]}
    const k=1-Math.exp(-dt/.02);h.sv=[lerp(h.sv[0],(X-h.qx)/dt,k),lerp(h.sv[1],(Y-h.qy)/dt,k)];h.qx=X;h.qy=Y;(h.hi||=[]).push({t:this.time,x:X,y:Y});while(h.hi.length>2&&this.time-h.hi[1].t>=.045)h.hi.shift();
    const s=Math.sqrt(h.sv[0]**2+h.sv[1]**2);if(!h.pk||this.time-h.pk.t>.11||s>h.pk.s)h.pk={s,x:h.sv[0],y:h.sv[1],t:this.time};
    // Tiefe: normal eine Armlänge vor dem Körper, am Ball auf dessen Höhe
    const b=this.b,sd=h.team?-1:1,hot=this.dran==h&&(this.phase=='toss'||this.phase=='rally'&&b.p[2]*sd>.05&&this.fern(h)<1.1);let z=h.k.z-sd*.72;if(hot&&this.gap(h)<.5)z=b.p[2]+sd*.05;
    h.z=lerp(h.z??z,z,1-Math.exp(-dt*(hot?24:14)));const tt=clamp((h.z-eye[2])/(ray[2]||-1e-6),.8,6),o=h.pos;h.pos=[0,1,2].map(i=>eye[i]+ray[i]*tt);h.pos[1]=clamp(h.pos[1],.12,3.3);h.vel=[0,1,2].map(i=>(h.pos[i]-o[i])/dt);
    h.show=Math.max(0,(h.show||0)-dt);
    if(this.dran==h&&this.phase=='rally'&&h.key!=this.k){h.key=this.k;h.path=path(b,3.4);h.pt=this.time}
  }
  // ---- Laufen ----
  lauf(k,x,z,vm,ac,dt){const dx=x-k.x,dz=z-k.z,D=Math.sqrt(dx*dx+dz*dz),v=Math.min(vm,Math.sqrt(2*ac*.62*D),D*9),wx=D>1e-4?dx/D*v:0,wz=D>1e-4?dz/D*v:0,ax=wx-k.vx,az=wz-k.vz,A=Math.sqrt(ax*ax+az*az),m=ac*dt,f=A>m?m/A:1;
    k.vx+=ax*f;k.vz+=az*f;k.x=clamp(k.x+k.vx*dt,-this.room.x+.4,this.room.x-.4);k.z+=k.vz*dt}
  // Beine des Menschen laufen von selbst: zum Ball, wenn du dran bist, sonst zurück in die Grundstellung.
  // Wohin du dabei zeigst, verschiebt die Grundstellung etwas: So kannst du auf eine Ecke spekulieren.
  beine(p,dt){const s=p.team?-1:1;let x,z,vm=5.0,ac=17;
    if(this.dran==p&&this.phase=='rally'){if(p.lz==null||this.time-p.lz>.05||!p.plan){p.lz=this.time;p.plan=this.lies(p,.98)}const q=p.plan;if(q){x=q.kx;z=q.kz}else{x=p.heim[0];z=p.heim[1]}}
    else{p.plan=null;[x,z]=p.heim;if(this.phase=='rally'&&!this.doubles||this.phase=='rally'){x+=p.lean[0]*.62;z+=s*p.lean[1]*.6}}
    if(this.phase=='toss'||this.phase=='ready')vm=3.6;
    if(z*s<.55)z=s*.55;this.lauf(p.k,x,z,vm,ac,dt)}
  // Bester Treffpunkt auf der Flugbahn, den der Spieler noch erreicht. kx/kz = wo der Körper dafür stehen muss
  lies(p,L,pa){const s=p.team?-1:1,b=this.b;pa=pa||path(b,3.4);const vm=3.5+L*(p.bot?1.35:1.45);let best=null;
    for(let i=1;i<pa.pts.length;i++){const q=pa.pts[i],z=q[2]*s;if(z<.12||q[1]>2.86||q[1]<.16)continue;
      const hoch=q[1]>1.75,kx=q[0]-(p.hand||1)*s*(hoch?.28:.62)*(1),kz=q[2]+s*(hoch?.30:.46),D=Math.sqrt((kx-p.k.x)**2+(kz-p.k.z)**2),t=(i+1)*pa.dt,need=Math.max(0,D-.95)/vm+(D>1?.12:0),late=need-t;
      let c=(q[1]>1.75?Math.abs(q[1]-2.6)*.35:.55+(1.75-q[1])*.55)+t*.32+Math.max(0,late)*14+Math.max(0,late+.12)*2;if(z<1.2&&q[1]<NMAX)c-=.05;
      if(!best||c<best.c)best={c,i,q,t,late,kx,kz}}
    return best}
  // ---- Bots: lesen die Flugbahn, laufen, wählen einen Schlag. Gleiche Physik wie beim Spieler, Fehler kommen aus Zielstreuung ----
  think(p,dt){
    const L=p.level,s=p.team?-1:1,mine=this.dran==p&&this.phase=='rally';let x=p.heim[0],z=p.heim[1],vm=3.5+L*1.35,ac=11+L*5;
    if(mine){
      if(!p.plan&&!p.weg){p.wait=(p.wait??(.29-.17*L+(this.schlag?.n=='schnitt'?.26-.12*L:0)+(this.schlag?.n=='smash'||this.schlag?.n=='halb'?-.10:0)))-dt;if(p.wait<=0){p.plan=this.planen(p);if(!p.plan)p.weg=1}}
      if(p.plan){x=p.plan.kx;z=p.plan.kz;const tl=p.plan.at-this.time;if(!p.plan.miss&&tl>0&&tl<.16){const D=Math.sqrt((x-p.k.x)**2+(z-p.k.z)**2);if(D-vm*tl>1.05+L*.12)p.plan.miss=1}}
    }else{p.plan=null;p.weg=0;
      if(this.phase=='rally'&&!this.doubles&&L>.45&&this.schlag&&this.last.team==p.team){ // gute Bots stellen sich in den Winkel, aus dem der Gegner schlagen kann
        x=clamp(p.heim[0]+this.schlag.x*.07*L,-.5,.5)}}
    if(this.phase=='ready'||this.phase=='toss')vm=3.2;this.lauf(p.k,x,z,vm,ac,dt);
    // Schlägerkopf in Bereitschaft, beim Schlag zum Treffpunkt
    const q=p.plan,tl=q?q.at-this.time:9,k=clamp(1-tl/.3,0,1);const r=[p.k.x+.28*s*(p.hand||1),1.35,p.k.z-s*.55];p.pos=q&&!q.miss?r.map((v,i)=>lerp(v,q.p[i],k*k)):r}
  planen(p){const L=p.level,s=p.team?-1:1,pa=path(this.b,3.4),e=pa.pts[pa.bn]||pa.pts[pa.pts.length-1],R=this.rnd;
    // Geht er ins Aus? Bessere Bots schätzen das genauer ein und lassen ihn fallen
    const auf=this.rally==1,F=[e[0]+this.gauss()*(.30-.2*L),0,e[2]+this.gauss()*(.42-.28*L)],m=.10+.18*(1-L),z=Math.abs(F[2]),X=this.B;
    if(!auf&&(Math.abs(F[0])>X+m||z>CZ+m)||auf&&(z>(this.doubles?LD:CZ)+m||z<SL-m||F[0]*-this.sx<-m))if(R()<.55+.45*L)return null;
    const q=this.lies(p,L,pa);if(!q)return null;const c=cl(this.b);for(let i=0;i<(q.i+1)*2;i++)step(c,NH,null);
    const P={at:this.time+q.t,p:c.p.slice(),kx:q.kx+this.gauss()*.05,kz:q.kz,late:q.late,ein:len(c.v),n:null};
    // Zu schnell, zu spät oder taumelnd für das eigene Können? Dann verfehlt er ihn sichtbar
    const v=P.ein+Math.max(0,q.late+.03)*34+(c.p[1]<.55?2.2:0)+(c.w[1]>.2?6*c.w[1]:0);if(R()<clamp((v-9.8-L*6.6)/(11+L*5),0,.97)||R()<.15*Math.pow(1-L,3)+.012)P.miss=1;
    P.q=this.waehle(p,c,P);P.w1=c.w[1];return P}
  waehle(p,c,P){ // Schlagwahl, Rückgabe wie deute()
    const L=p.level,R=this.rnd,s=p.team?-1:1,h=c.p[1],tief=Math.abs(c.p[2]),B=this.B,O=this.pl.filter(q=>q.team!=p.team),ox=O.reduce((a,q)=>a+q.k.x,0)/O.length,oz=O.reduce((a,q)=>a+Math.abs(q.k.z),0)/O.length,spaet=P.late>-.06,streck=clamp((P.late+.12)*5,0,1);
    const weg=(b=1)=>{const w=B*(.35+.5*L)*b;let x=(R()*2-1)*w;if(R()<L*.8)x=-(Math.sign(ox)||(R()<.5?1:-1))*w*(.55+.45*R());return x},hin=oz<3.3,hinten=oz>4.6;
    if(this.doubles){}
    if(h>1.75){
      if(tief<2.2&&!spaet)return{n:'toeten',art:'v',v:26+16*L,x:weg(),z:3.6+R(),m:.07};
      const sm=(tief<5.4?.30:.13)+L*(tief<5.4?.32:.18)-(spaet?.3:0)+(this.doubles?.12:0),r=R();
      if(r<sm&&h>2.1){if(L>.6&&R()<(L-.55)*.35)return{n:'schnitt',art:'n',x:weg(.95),z:1.7+R()*.6,m:.08,lo:-.5,kurve:(R()<.5?-1:1)*1.0};
        const v=lerp(32,82,Math.pow(L,.8))*(.84+.16*R());return{n:v<44?'halb':'smash',art:'v',v:v*clamp(.55+(h-1.7)*.52,.6,1),x:weg(.96),z:3.9+R()*1.5,m:.07}}
      if(r<sm+(hinten?.42:hin?.08:.24)&&!spaet)return{n:'drop',art:'n',x:weg(),z:1.2+R()*(1.4-.7*L),m:.08+.24*(1-L),lo:-.6};
      return{n:'clear',art:'e',e:spaet?.82:R()<L*.45?.42:.62+R()*.18,x:weg(),z:clamp(4.9+L*1.25+R()*.25-streck*1.1,3.5,6.25),m:.3}}
    if(P.ein>10.5&&tief>2){const r=R();if(r<.42+.1*L)return{n:'block',art:'n',x:weg(),z:1.0+R()*.8,m:.09,lo:-.4};if(r<.55&&h>1&&L>.4)return{n:'drive',art:'v',v:24+14*L,x:weg(),z:5,m:.1};return{n:'lob',art:'e',e:.8+R()*.15,x:weg(),z:4.8+L*1.35,m:.4}}
    if(tief<3){const r=R();if(h>1.4&&r<.35+.3*L)return{n:'drive',art:'v',v:18+10*L,x:weg(),z:4.6,m:.09};
      if(r<(hin?.3:.55)&&!spaet){if(L>.65&&h>.8&&R()<(L-.6)*.6)return{n:'stechen',art:'n',x:clamp(c.p[0]+(R()-.5)*.6,-B*.9,B*.9),z:.42,m:.045,lo:.1,taumel:1};return{n:'netz',art:'n',x:R()<.5?weg():clamp(c.p[0]+(R()-.5),-B*.9,B*.9),z:.55+R()*.5,m:.07+.24*(1-L),lo:.1}}
      return{n:'lob',art:'e',e:.86+R()*.2,x:weg(),z:5.0+L*1.2,m:.4}}
    if(h>1.15&&R()<.4)return{n:'drive',art:'v',v:20+18*L,x:weg(),z:5.2,m:.12};
    if(R()<.22&&!spaet)return{n:'drop',art:'n',x:weg(),z:1.6,m:.12,lo:-.2};
    return{n:'lob',art:'e',e:.85+R()*.2,x:weg(),z:4.9+L*1.3-streck*.9,m:.4}}
  gauss(){let s=0;for(let i=0;i<4;i++)s+=this.rnd();return(s-2)*1.2}
  botHit(p){
    const b=this.b,d=this.dir(p.team),L=p.level,R=this.rnd;
    if(this.phase=='toss'){if(b.p[1]>1.0)return;const sx=-this.sx,B=this.B,kurz=R()<(this.doubles?.82:.55);
      const q=kurz?{n:'kurz',art:'n',x:sx*(.25+R()*B*(.2+.5*L)),z:SL+.12+(1-L)*.25+R()*.2,m:.06+.2*(1-L),lo:.1}:{n:'hoch',art:'e',e:.68+R()*.2,x:sx*(.3+R()*B*.7),z:(this.doubles?LD:CZ)-.45-R()*.5-(1-L)*.6,m:.5};
      const r=loese(b,d,{...q,z:d*q.z}),e=ERR*(.004+(1-L)*.013);b.v=abflug(r,d,this.gauss()*e,this.gauss()*e*1.4,1+this.gauss()*e*.8);b.w=V();return this.struck(p,{n:q.n})}
    const q=p.plan;if(!q||this.time<q.at-.010||q.done)return;q.done=1;
    if(q.miss){this.on('whiff',{pl:p,speed:len(b.v)});p.swing={t:this.time,p:q.p.slice(),n:'miss'};return}
    if(Math.sqrt((p.k.x-b.p[0])**2+(p.k.z-b.p[2])**2)>REICH+.1)return;
    // Streuung: mehr bei hohem Tempo, Zeitnot und taumelnden Bällen
    const ein=len(b.v),o=q.q,g=o.kurve||o.taumel?clamp(.6+L*.35+this.gauss()*.12,0,1):1,w=[(o.kurve||0)*g,o.taumel?g:0,0],P={...o,z:d*o.z,w};
    let r=loese(b,d,P);if(o.art=='v')for(let n=0;n<8&&Math.abs(r.l.z)>CZ-.15;n++){P.v*=.88;r=loese(b,d,P)}
    const err=ERR*(.012+(1-L)*.024)*(1+Math.max(0,ein-6)*.09+(q.late>0?1.4:0)+(b.w[1]||0)*3+(o.n=='smash'?.3:0));
    b.v=abflug(r,d,this.gauss()*err,this.gauss()*err*2.3,1+this.gauss()*err*1.8);b.w=w;this.struck(p,{n:o.n,ein,off:Math.min(.8,Math.abs(this.gauss())*(1-L)*.6)})}
}
if(typeof module!='undefined')module.exports={G,KD,RF,CX,CXD,CZ,SL,LD,NMAX,NMID,netzHoehe,clamp,lerp,len,fly,step,cl,land,loese,abflug,path,Spur,knapp,linien,imFeld,NAH,NH,NTS,setERR,SCHLAG,deute,schnittGuete,Match,HOCH,REICH};
