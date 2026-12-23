// ===== Physik, Regeln und Bots (ohne Grafik, damit alles einzeln testbar bleibt) =====
// Einheiten: Meter, Sekunden, rad/s. x = rechts, y = hoch, z = zum Spieler hin. Platte liegt bei y = 0.76.
const R=.02, M=.0027, G=9.81, RHO=1.2, AREA=Math.PI*R*R, KD=.5*RHO*AREA*.42/M, KL=.5*RHO*AREA/M;
const TY=.76, TX=.7625, TZ=1.37, NETH=.1525, NETX=.915, HEAD=.082;
const V=(x=0,y=0,z=0)=>[x,y,z], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len=a=>Math.hypot(a[0],a[1],a[2]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;

// Flug: Schwerkraft, Luftwiderstand (Cd 0,42) und Magnus-Kraft mit Cl = 1/(2+v/(rω))
function fly(b,dt){
  const v=b.v,w=b.w,s=len(v)||1e-6,om=len(w);
  let ax=-KD*s*v[0],ay=-G-KD*s*v[1],az=-KD*s*v[2];
  if(om>1){const c=cross(w,v),k=KL*s*s/(2+s/(R*om))/(om*s);ax+=k*c[0];ay+=k*c[1];az+=k*c[2]}
  const p=b.p;
  p[0]+=v[0]*dt+.5*ax*dt*dt;p[1]+=v[1]*dt+.5*ay*dt*dt;p[2]+=v[2]*dt+.5*az*dt*dt;
  v[0]+=ax*dt;v[1]+=ay*dt;v[2]+=az*dt;
  const d=1-.12*dt;w[0]*=d;w[1]*=d;w[2]*=d;
}
// Stoß an einer Fläche mit Normale n und Flächengeschwindigkeit u. e = Elastizität, mu = Reibung,
// kt = wie viel der Reibbelag tangential zurückfedert (0 = Platte, >0 = Gummi)
function impact(b,n,u,e,mu,kt){
  const v=b.v,w=b.w,rel=[v[0]-u[0],v[1]-u[1],v[2]-u[2]],vn=dot(rel,n);
  if(vn>=0)return 0;
  const rc=[-R*n[0],-R*n[1],-R*n[2]],wr=cross(w,rc);
  const vt=[0,1,2].map(i=>rel[i]-vn*n[i]+wr[i]),st=len(vt),jn=-(1+e)*vn;
  const j=Math.min(.4*(1+kt)*st,mu*jn),J=st>1e-6?vt.map(a=>-a/st*j):V();
  for(let i=0;i<3;i++)v[i]+=jn*n[i]+J[i];
  const t=cross(rc,J),k=1.5/(R*R);for(let i=0;i<3;i++)w[i]+=t[i]*k;
  return -vn;
}
const onTable=p=>Math.abs(p[0])<=TX+R*.6&&Math.abs(p[2])<=TZ+R*.6;
const DICK=.025,rand=p=>Math.max(Math.abs(p[0])-TX,Math.abs(p[2])-TZ); // Plattendicke; wie weit der Ballmittelpunkt über den Rand ragt (<0 = über dem Tisch)
// Ball am Tischrand: genaue Berührung mit der Kante. Die Normale zeigt von der Kante zum Ballmittelpunkt, je weiter außen er trifft,
// desto stärker springt er weg. Von oben zählt es als Tisch, unterhalb der Oberkante ist es nur die Seite.
function amRand(b,a,ev){
  const p=b.p.slice(),v=b.v,d=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],n=Math.max(1,Math.ceil(len(d)/.0015));
  for(let i=1;i<=n;i++){const c=[a[0]+d[0]*i/n,a[1]+d[1]*i/n,a[2]+d[2]*i/n],q=[clamp(c[0],-TX,TX),clamp(c[1],TY-DICK,TY),clamp(c[2],-TZ,TZ)],e=[c[0]-q[0],c[1]-q[1],c[2]-q[2]],l=len(e);
    if(l>=R||l<1e-6)continue;const m=[e[0]/l,e[1]/l,e[2]/l];if(dot(v,m)>=0)continue;
    for(let k=0;k<3;k++)b.p[k]=q[k]+m[k]*R;const w=rand(c),oben=c[1]>=TY,sp=impact(b,m,[0,0,0],w>0?.78:.925-.012*Math.min(8,-dot(v,m)),.25,0),s=c[2]>0?1:-1;
    if(oben){if(w>0)ev&&ev('kante',s,sp,w);ev&&ev('table',s,sp)}else ev&&ev('seite',s,sp,w);return}
}
// Kleinste Höhe des Ballmittelpunkts, bei der er die Netzkante gerade berührt
const ueberNetz=p=>Math.abs(p[2])<R?Math.max(p[1],TY+NETH+Math.sqrt(R*R-p[2]*p[2])):p[1];
// Ein Zeitschritt. Ereignisse: table (Seite ±1), kante (vor table), seite, net, floor, wall
function step(b,dt,room,ev){
  const a=b.p.slice(),y0=a[1],z0=a[2];fly(b,dt);const p=b.p,v=b.v;
  if(rand(a)<=0&&rand(p)<=0){
    if(y0-R>=TY-.004&&p[1]-R<TY&&v[1]<0){p[1]=TY+R;const sp=impact(b,[0,1,0],[0,0,0],.925-.012*Math.min(8,-v[1]),.25,0);ev&&ev('table',p[2]>0?1:-1,sp)}
  }else if(Math.min(y0,p[1])<TY+R&&Math.max(y0,p[1])>TY-DICK-R&&Math.min(rand(a),rand(p))<R)amRand(b,a,ev);
  if(z0*p[2]<=0&&z0!==p[2]&&Math.abs(p[0])<NETX+R&&p[1]>TY-.1){
    const top=TY+NETH,d=p[1]-top;
    if(d<R){ const s=Math.sign(z0)||-Math.sign(v[2]);
      if(d>-R*.2){ // Netzkante: nur wenn die Ballmitte praktisch über der Kante ist, sonst hält das Netz ihn
        const f=(R-d)/(1.75*R);v[2]*=1-.75*f;v[1]=Math.max(v[1]*.4,.35)+Math.abs(v[2])*.09*f;v[0]*=1-.3*f;b.w=b.w.map(a=>a*.5);p[1]=ueberNetz(p);ev&&ev('net',1,Math.abs(v[2]),d);
      }else{p[2]=s*(R+.002);v[2]=-v[2]*.08;v[0]*=.35;v[1]*=.4;b.w=b.w.map(a=>a*.2);ev&&ev('net',0,1,d)}
    }
  }
  // Nach dem Netzroller rollt der Ball über die Kante ab, statt hindurchzusinken
  else if(Math.abs(p[2])<R&&p[2]*v[2]>0&&Math.abs(p[0])<NETX+R&&p[1]>TY+NETH-R*.3){const y=ueberNetz(p);if(y>p[1]){p[1]=y;if(v[1]<0)v[1]=0}}
  if(p[1]<R&&v[1]<0){p[1]=R;const s=impact(b,[0,1,0],[0,0,0],.72,.4,0);ev&&ev('floor',0,s)}
  if(room){
    if(Math.abs(p[0])>room.x-R){const s=Math.sign(p[0]);p[0]=s*(room.x-R);impact(b,[-s,0,0],[0,0,0],.6,.3,0);ev&&ev('wall',0,1)}
    if(p[2]<-room.z0+R){p[2]=-room.z0+R;impact(b,[0,0,1],[0,0,0],.6,.3,0);ev&&ev('wall',0,1)}
    if(p[2]>room.z1-R){p[2]=room.z1-R;impact(b,[0,0,-1],[0,0,0],.6,.3,0);ev&&ev('wall',0,1)}
  }
}
const cl=b=>({p:b.p.slice(),v:b.v.slice(),w:b.w.slice()});
// Schläger: glatter Noppen-innen-Belag. off = Abstand vom Sweet Spot (0..1)
const RUB={mu:1.15,kt:.45};
function racketHit(b,n,u,off=0){
  const vn=-(dot(b.v,n)-dot(u,n)),e=clamp(.86-.011*vn,.55,.86)*(1-.32*off*off);
  return impact(b,n,u,e,RUB.mu,RUB.kt);
}
// Normale aus Blattneigung (pitch>0 = offen) und Drehung; dir = Spielrichtung in z
const nrm=(pitch,yaw,dir)=>[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),dir*Math.cos(yaw)*Math.cos(pitch)];
// Wo landet der Ball? own = erst eigene Hälfte (Aufschlag)
function land(b,dir,own){
  const c=cl(b);let net=9,need=own?1:0,first=null;
  for(let i=0;i<420;i++){
    const z0=c.p[2],y0=c.p[1];fly(c,.004);
    if(z0*c.p[2]<=0&&z0!==c.p[2]){net=c.p[1]-(TY+NETH+R);}
    if(c.v[1]<0&&c.p[1]<TY+R&&y0>=TY+R-.03){
      if(need){if(c.p[2]*dir>0||!onTable(c.p))return{x:c.p[0],z:c.p[2],net:-1,own:0,first:c.p.slice(),t:i*.004};first=c.p.slice();c.p[1]=TY+R;impact(c,[0,1,0],[0,0,0],.925-.012*Math.min(8,-c.v[1]),.25,0);need=0;continue}
      return{x:c.p[0],z:c.p[2],net,own:1,first,t:i*.004,v:c.v,ok:net>0&&c.p[2]*dir>0&&onTable(c.p)};
    }
    if(c.p[1]<TY-.3)break;
  }
  return{x:c.p[0],z:c.p[2],net,own:!need,first,t:9};
}
// Handgelenk: sucht zu einem gegebenen Schwung die Blattstellung, die das Ziel trifft.
// Der Schwung selbst (Tempo, Richtung, Zeitpunkt) kommt immer vom Spieler oder Bot.
function wrist(ball,u,dir,tg,o={}){
  let best=null,yaw=o.yaw||0;const nom=o.nom||0,see=cl(ball);if(o.spin!=null)see.w=see.w.map(a=>a*o.spin);
  const tryP=(p,y)=>{const b=cl(see);racketHit(b,nrm(p,y,dir),u);if(b.v[2]*dir<.4)return null;const l=land(b,dir,o.own);
    let c=Math.abs(l.z-tg.z)*1.0+Math.abs(p-nom)*.10;{const m=o.own?.03:.012;if(l.net<m)c+=1.2+Math.min(2,(m-l.net)*6)}if(o.own&&!l.own)c+=4;if(Math.abs(l.z)>TZ-.03)c+=.8+Math.abs(l.z)-TZ;c+=Math.max(0,l.net-.35)*.7+Math.max(0,Math.abs(l.x-tg.x)-.12)*.7;if(Math.abs(l.x)>TX)c+=.5;
    return{p,y,c,l,b}};
  const lo=o.lo??-1.25,hi=o.hi??1.0;
  for(let it=0;it<(o.fast?1:2);it++){
    best=null;const N=o.fast?14:20;
    for(let i=0;i<=N;i++){const r=tryP(lo+(hi-lo)*i/N,yaw);if(r&&(!best||r.c<best.c))best=r}
    if(!best)return null;
    let d=(hi-lo)/N/2;for(let k=0;k<(o.fast?3:6);k++){for(const s of[-1,1]){const r=tryP(best.p+s*d,yaw);if(r&&r.c<best.c)best=r}d/=2}
    // seitlich nachstellen
    for(let k=0;k<3;k++){const e=tg.x-best.l.x;if(Math.abs(e)<.03)break;const D=Math.max(.6,Math.abs(best.l.z-ball.p[2]));yaw=clamp(yaw+Math.atan2(e,D)*.55,-.9,.9);const r=tryP(best.p,yaw);if(!r)break;best=r}
  }
  best.ok=!!best.l.ok&&(!o.own||best.l.own);return best;
}
// Kunstschläge: Der Schläger streicht schnell seitlich am Ball vorbei, der Drall kommt allein aus der Reibung am Belag.
// snake = Unterschnitt mit viel Seitendrall: hoch und langsam, springt drüben quer weg. hook = Topspin mit Seitendrall: Kurve in der Luft.
// Gesucht wird die Blattstellung und Schwungrichtung, die das Ziel trifft. sg = Schwungrichtung in x, X = seitliches Tempo.
const KUNST={snake:{Y:3.6,F:9.5,p:1.0,y:-1.02,hoch:.95,w:1,von:4.5,gut:[6.5,11],bis:17},hook:{Y:8.4,F:6,p:.35,y:-.74,hoch:.72,w:-1,von:6,gut:[9,15],bis:20}};
function kunst(ball,art,dir,sg,X,tg){
  const K=KUNST[art];let best=null;const lo=[-2,1,-.5,-1.45],hi=[11,14,1.35,-.3];
  const probe=q=>{const u=[sg*X,q[0],dir*q[1]],b=cl(ball);if(!racketHit(b,nrm(q[2],q[3]*sg,dir),u)||b.v[2]*dir<.8)return null;const l=land(b,dir),w=b.w[0]*-dir*K.w/6.283,vy=Math.max(0,b.v[1]),top=b.p[1]+vy*vy/(2*G)*.86-(TY+NETH);
    let c=Math.abs(l.z-tg.z)*1.1+Math.abs(l.x-tg.x)*.8+Math.max(0,top-K.hoch)*1.2+Math.max(0,12-w)*.05+(l.net<.02?1+Math.min(2,(.02-l.net)*5):0)+(l.ok?0:.6)-Math.min(60,Math.abs(b.w[2])/6.283)*.012;return{q,p:q[2],y:q[3]*sg,u,c,l,b}};
  for(const st of[[K.Y,K.F,K.p,K.y],[K.Y+2,K.F+2,K.p-.15,K.y],[K.Y-1.5,K.F-2,K.p+.05,K.y+.2]]){let m=probe(st),d=[2,2,.2,.2];
    for(let it=0;it<9;it++){let besser=0;for(let i=0;i<4;i++)for(const v of[-1,1]){const q=(m?m.q:st).slice();q[i]=clamp(q[i]+v*d[i],lo[i],hi[i]);const n=probe(q);if(n&&(!m||n.c<m.c)){m=n;besser=1}}if(!besser)d=d.map(x=>x*.5)}
    if(m&&(!best||m.c<best.c))best=m;if(best&&best.l.ok&&best.c<.1)break}
  if(best)best.ok=!!best.l.ok;return best}
// Wie gut der Kunstschlag gelingt, 0..1: Treffpunkt (off), Tempo im richtigen Fenster und wie hart der Ball ankommt
function kunstGuete(art,off,s,ein){const[a,b]=KUNST[art].gut,t=s<a?1-(a-s)/(a-KUNST[art].von)*.6:s>b?1-(s-b)/(KUNST[art].bis-b)*.9:1;return clamp(1.12-Math.pow(off/.72,1.5),0,1)*clamp(t,0,1)*clamp(1.25-ein*.035,.4,1)}
// Vorausberechnung der Flugbahn als Liste von Punkten
function path(ball,T=1.6,dt=.008,room){
  const c=cl(ball),out=[];let bn=[];
  for(let t=0;t<T;t+=dt){let hit=0;step(c,dt,room,(k,s)=>{if(k=='table')hit=s;if(k=='floor')hit=9});if(hit)bn.push({i:out.length,s:hit});out.push([c.p[0],c.p[1],c.p[2],c.v[2]]);if(hit==9)break}
  return{pts:out,bn,dt};
}
// Spur des letzten Schlags für die Zeitlupe: Ballorte und Marken (Kante, Seite, Netz)
class Spur{
  constructor(){this.neu()}
  neu(){this.t=0;this.l=[];this.m=[]}
  marke(k,s,x){if(this.l.length<1600)this.m.push({k,s,x,i:this.l.length})}
  ort(b,h){this.t+=h;if(this.l.length<1600)this.l.push([this.t,...b.p,...b.w])}
}
const NAH=.015; // so knapp (m) muss ein Ball im Aus sein, damit es eine Zeitlupe gibt
// War der Punkt knapp? Liefert Art, Millimeter, Zeitpunkt, Ballort p und den Punkt q an Tisch oder Netz
function knapp(s,why,wichtig){
  const o=(m,art,mm,q)=>{const a=s.l[Math.min(m.i,s.l.length-1)];if(!a)return null;const p=a.slice(1,4);return{art,mm:Math.max(1,Math.round(mm*1000)),t:a[0],p,q:q||[clamp(p[0],-TX,TX),Math.min(p[1],TY),clamp(p[2],-TZ,TZ)]}},z0=s.l[0]?.[3]||0,f=k=>s.m.findLast(m=>m.k==k&&(k=='net'||m.s*z0<0)); // Kante und Seite nur drüben: die eigene Hälfte beim Aufschlag ist keine Zeitlupe wert
  let m=f('kante');if(m)return o(m,'kante',R-m.x);
  if(why=='Aus'){m=f('seite');if(m)return o(m,'seite',m.x);
    let g=9,r=null;for(let i=1;i<s.l.length;i++){const a=s.l[i-1],b=s.l[i];if(b[2]>TY+.06||a[2]<TY-.05||b[3]*s.l[0][3]>0)continue;
      for(let j=0;j<8;j++){const t=j/8,p=[1,2,3].map(k=>lerp(a[k],b[k],t)),q=[clamp(p[0],-TX,TX),clamp(p[1],TY-DICK,TY),clamp(p[2],-TZ,TZ)],d=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])-R;if(d<g){g=d;r={art:'aus',mm:Math.max(1,Math.round(d*1000)),t:lerp(a[0],b[0],t),p,q}}}}
    if(g<(wichtig?NAH:NAH*.55))return r}
  m=f('net');if(m&&m.s==1){const a=s.l[Math.min(m.i+30,s.l.length-1)],v=s.l[Math.max(0,m.i-3)];if(a&&v){const r=o(m,a[3]*v[3]<0?'roller':'haengt',m.x);if(r){r.q=[r.p[0],TY+NETH,0];if(r.art=='roller'?m.x<R*.5:m.x>-.006)return r}}}
  return null;
}
const NH=.002,NTS=.82; // Schrittweite und Spieltempo online
let ERR=1; const setERR=v=>ERR=v;
const EIN=.45,ANGRIFF=.75; // wie sehr schnelle, gedrehte Bälle die Kontrolle erschweren; wie gern Bots lasche Bälle angreifen
const MISSX=.36,WHIFF=.5; // so weit bleibt ein zu später Bot neben dem Ball
// Balltempo (m/s) nach Zeigertempo im Treffmoment: stillhalten ~14 km/h, ruhig ~19, Schwung ~33, voll durchziehen 60+
const KRAFT=s=>(14+1.0*Math.pow(clamp(s,0,20),1.42))/3.6;
const STROKE={drive:{up:.30,nom:-.12},top:{up:1.05,nom:-.75},cut:{up:-.62,nom:.55}};

// ===== Match-Logik =====
// Teams: 0 = du (z>0, spielt Richtung -1), 1 = Gegner. Spieler: {team,i,bot,level,name,skin,pos,vel,pitch,yaw}
class Match{
  constructor(o){Object.assign(this,{doubles:false,bestOf:3,target:11,room:{x:6,z0:6,z1:6},on(){},assist:1,rnd:Math.random},o);
    this.pl=[];const n=this.doubles?2:1;
    for(let t=0;t<2;t++)for(let i=0;i<n;i++)this.pl.push({team:t,i,bot:true,level:.5,name:'Bot',...(o.players?.[t*n+i]||{}),pos:[0,1,t?-1.9:1.9],vel:[0,0,0],pitch:0,yaw:0,plan:null,swing:0,mode:'drive'});
    this.spur=new Spur;this.score=[0,0];this.sets=[0,0];this.firstServer=this.rnd()<.5?0:1;this.setNo=0;this.b={p:[0,1,1.6],v:V(),w:V()};this.time=0;this.stats={longest:0,fast:0,spin:0};this.over=false;
    this.order0=[0,0];this.newPoint();}
  dir(t){return t?1:-1}
  P(t,i){return this.pl[t*(this.doubles?2:1)+(this.doubles?i:0)]}
  serverInfo(){const s=this.score,t=s[0]+s[1],T=this.target-1,deuce=s[0]>=T&&s[1]>=T,k=deuce?t:Math.floor(t/2);
    const team=(this.firstServer+this.setNo+k)%2,round=Math.floor((k)/2)%2;return{team,i:this.doubles?round:0}}
  newPoint(){
    const si=this.serverInfo();this.sv=si;this.server=this.P(si.team,si.i);
    this.seq=this.doubles?[[si.team,si.i],[1-si.team,(si.i+(si.team==this.firstServer?0:1))%2],[si.team,1-si.i],[1-si.team,(1-si.i+(si.team==this.firstServer?0:1))%2]]:[[si.team,0],[1-si.team,0]];
    this.k=0;this.phase='ready';this.t0=this.time;this.rally=0;this.bn=0;this.netTouch=false;this.cool=0;
    for(const p of this.pl){p.plan=null;p.err=null;p.dm=null}
    const d=si.team?-1:1,sx=this.doubles?d*.38:0;this.server.pos=[sx,1.02,d*1.62];this.server.vel=[0,0,0];this.hold();this.on('ready',this.server)}
  hold(){const s=this.server,d=s.team?-1:1;const b=this.b;if(!s.bot&&s.ray){const z=d*1.6,t=(z-s.eye[2])/s.ray[2];b.p=[clamp(s.eye[0]+s.ray[0]*t,this.doubles?.06:-.95,this.doubles?.8:.95),clamp(s.eye[1]+s.ray[1]*t,.86,1.12),z]}else b.p=[clamp(s.pos[0]-.02,-1,1),1.0,d*1.52];b.v=V();b.w=V()}
  get hitter(){const q=this.seq[this.k%this.seq.length];return this.P(q[0],q[1])}
  toss(){if(this.phase!='ready')return;this.phase='toss';this.b.v=[0,this.server.bot?2.35:2.85,0];this.b.w=V();this.on('toss',this.server)}
  // Online (net=1): Punkte vergibt nur der Server. Lokal bleibt es bei der Vorahnung 'fin', der Ball fliegt weiter.
  point(team,why,force){if(this.net&&!force){if(this.phase!='fin'){this.phase='fin';this.fin={team,why}}return}
    if(this.phase=='dead')return;this.phase='dead';this.t0=this.time;this.score[team]++;this.stats.longest=Math.max(this.stats.longest,this.rally);
    const[a,b]=this.score,T=this.target;let setWon=-1;if(Math.max(a,b)>=T&&Math.abs(a-b)>=2){setWon=a>b?0:1;this.sets[setWon]++}
    this.lastSet=setWon>=0?this.score.slice():null;const done=setWon>=0&&this.sets[setWon]>this.bestOf/2;
    this.pending={setWon,done};this.on('point',{team,why,setWon,done,rally:this.rally})}
  next(){const p=this.pending;if(p.done){this.over=true;this.on('match',{team:p.setWon});return}
    if(p.setWon>=0){this.score=[0,0];this.setNo++}this.newPoint()}
  // Treffer ausführen
  strike(pl,n,u,off){const serve=this.phase=='toss',b=this.b,imp=racketHit(b,n,u,off);if(!imp)return;
    this.struck(pl,imp,off,serve)}
  struck(pl,imp,off,serve){const b=this.b,sp=len(b.v),om=len(b.w)/(2*Math.PI);this.last=pl;this.bn=0;this.netTouch=false;this.spur.neu();this.cool=.12;this.rally++;this.k++;this.phase=serve?'serve':'rally';
    if(pl.eye){this.stats.fast=Math.max(this.stats.fast,sp*3.6);this.stats.spin=Math.max(this.stats.spin,om)}
    for(const q of this.pl)q.plan=null;
    this.on('hit',{pl,imp,speed:sp*3.6,rps:om,off,serve,kunst:serve?null:pl.kunst});pl.kunst=null}
  // Schlag eines anderen Spielers aus dem Netz: Ballzustand direkt nach dem Treffer übernehmen
  remoteHit(pl,h){this.b.p=h.p.slice();this.b.v=h.v.slice();this.b.w=h.w.slice();this.fx=0;if(h.k!=null)this.k=h.k;this.struck(pl,h.im||5,h.off||0,!!h.sv)}
  event(kind,s,sp,x){
    const b=this.b;if(kind=='kante'||kind=='seite'||kind=='net')this.spur.marke(kind,s,x);this.on(kind,{side:s,sp,p:b.p.slice()});
    if(this.phase=='dead'||this.phase=='ready'||this.phase=='fin')return;
    if(this.phase=='toss'){if(kind=='table'||kind=='floor'){this.phase='ready';this.t0=this.time;this.hold();this.on('retoss',this.server)}return}
    const T=this.last.team,own=T?-1:1; // Seite des Schlagenden
    if(kind=='net')this.netTouch=true;
    if(kind=='table'){
      if(this.phase=='serve'){
        if(this.bn==0){if(s!=own)return this.point(1-T,'Aufschlagfehler');
          if(this.doubles&&b.p[0]*own<-.01)return this.point(1-T,'Falsches Feld');this.bn=1;return}
        if(this.bn==1){if(s==own)return this.point(1-T,'Aufschlagfehler');
          if(this.netTouch){this.phase='let';this.t0=this.time;this.on('let',{});return}
          if(this.doubles&&b.p[0]*own>.01)return this.point(1-T,'Falsches Feld');this.bn=2;this.phase='rally';this.bn=1;return}
      }else if(this.phase=='rally'){
        if(this.bn==0){if(s==own)return this.point(1-T,this.netTouch?'Netz':'Eigene Seite');this.bn=1;return}
        if(s!=own)return this.point(T,this.rally==1?'Ass':'Doppelt aufgesprungen');return this.point(T,'Punkt');
      }
    }
    if((kind=='floor'||kind=='wall')&&this.phase!='let'){
      if(this.bn>=1&&this.phase=='rally')this.point(T,this.rally==1?'Ass':'Nicht erreicht');else this.point(1-T,this.netTouch?'Netz':(this.phase=='serve'?'Aufschlagfehler':'Aus'))}
  }
  tick(dt){
    this.time+=dt;this.cool=Math.max(0,this.cool-dt);
    const n=4,h=dt/n;
    for(const p of this.pl){if(p.bot)this.think(p,dt)}
    if(this.phase=='ready'){if(this.server.bot){if(this.time-this.t0>1.1)this.toss()}}
    if(this.phase=='ready'){this.hold();return}
    if(this.net){ // feste Schrittweite: alle Geräte und der Server rechnen dieselbe Bahn
      this.fx=(this.fx||0)+dt*(this.slow??1);
      while(this.fx>=NH&&this.phase!='ready'){this.fx-=NH;step(this.b,NH,this.room,(k,s,sp,x)=>this.event(k,s,sp,x));this.spur.ort(this.b,NH);this.collide(null,1,dt)}
      return}
    for(let i=0;i<n;i++){
      const z0=this.b.p.slice();step(this.b,h,this.room,(k,s,sp,x)=>this.event(k,s,sp,x));this.spur.ort(this.b,h);
      this.collide(z0,(i+1)/n,dt)}
    if(this.phase=='dead'&&this.time-this.t0>1.9)this.next();
    if(this.phase=='let'&&this.time-this.t0>1.1)this.newPoint();
  }
  // Kontakt: Bots treffen über ihren Plan, der Mensch, wenn sein Schwung auf dem Bildschirm durch den Ball geht
  collide(p0,f,dt){
    if(this.cool||this.phase=='dead'||this.phase=='let'||this.phase=='fin')return;const h=this.hitter,b=this.b,d=this.dir(h.team);
    if(this.phase=='toss'){if(b.v[1]>(h.bot?.2:.9))return}
    else if(this.phase!='rally'||this.bn!=1)return;
    if(h.bot)return this.botHit(h);
    if(!h.eye)return;const toss=this.phase=='toss',D=this.gap(h),RC=[.17,.25,.31][this.assist]*(toss?1.25:1),k=h.pk,down=k&&k.y<-.35*k.s;
    const swing=k&&k.s>(down?2.4:1.15)&&this.time-k.t<.11;
    if(swing&&D<RC*(down?.8:1)){ // im nächsten Punkt der Schwungbahn treffen
      // Erst schlagen, wenn der Schläger wieder vom Ball weggeht (durchgeschwungen). Bleibt er dort, war es nur das Hinfahren:
      // dann wartet der Treffer, bis die Hand ruhig ist, und wird ein sanfter Schlag.
      if(h.dm==null||D<h.dm-.004){h.dm=D;h.dt0=this.time;h.tp=this.versatz(h,RC)}
      if(toss?D==h.dm&&D>.03:D-h.dm<.05&&this.time-h.dt0<.07)return;return this.playerHit(h,h.dm/RC,k)}
    if(h.dm!=null&&k)return this.playerHit(h,h.dm/RC,k);
    if(!toss&&D<.10+.03*this.assist&&b.p[2]*-d>=Math.abs(h.pos[2])-.02){h.tp=this.versatz(h,RC);this.playerHit(h,D/RC,null)} // ruhig hingehalten = Block
  }
  // Abstand zwischen Zeigerstrahl und Ball, umgerechnet auf Armlänge: entspricht dem, was man auf dem Bildschirm sieht
  gap(h){const r=[0,1,2].map(i=>this.b.p[i]-h.eye[i]),t=dot(r,h.ray);return t<.3?9:len(cross(r,h.ray))*2.1/t}
  // Wo der Ball auf dem Blatt sitzt, vom Spieler aus gesehen: rechts/oben, 1 = Schlägerrand
  versatz(h,RC){const r=[0,1,2].map(i=>this.b.p[i]-h.eye[i]),t=dot(r,h.ray),f=2.1/t/RC;return[(r[0]-h.ray[0]*t)*f,(r[1]-h.ray[1]*t)*f]}
  playerHit(h,off,k){
    h.dm=null;off=clamp(off,0,1);const b=this.b,d=this.dir(h.team),serve=this.phase=='toss',a=this.assist;
    // Es zählt das Tempo im Treffmoment (Mittel der letzten 45 ms). Schnell hinfahren und dann bremsen ist ein sanfter Schlag.
    const hi=h.hi||[],l=hi[hi.length-1],o=hi[0],T=l&&o?l.t-o.t:0,mx=T>.004?(l.x-o.x)/T:0,my=T>.004?(l.y-o.y)/T:0,ms=Math.hypot(mx,my);
    const s=Math.min(20,k?ms*.88+Math.min(k.s,ms*2)*.12:ms),wx=ms>.4?mx/ms:0,ry=ms>.4?my/ms:0,rx=wx*clamp(s/2.5,0,1);
    let mode=h.force||(ry<-.35&&s>1.2?'cut':ry>.45&&s>3?'top':'drive');h.mode=mode;const S=STROKE[mode],inc=Math.abs(b.v[2]);
    const V=KRAFT(s)+(serve?0:(clamp(inc-7,-3,8)*.08+(s<3?clamp(inc-4,0,8)*.16*(1-s/3):0))),f=serve?Math.max(2.7,V/1.7):.3+s*.9*(.62+.38*Math.abs(ry)),sx=clamp(wx*s,-9,9);let u=[sx*(serve?.55:.3),f*S.up,d*f];
    let tg={x:clamp(b.p[0]*.25,-.4,.4)+rx*.95,z:d*(serve?clamp(.74+s*.045,.74,1.12):clamp(.42+(V-3.9)*.085,.5,1.12))};tg.x=clamp(tg.x,-[.8,.66,.62][a],[.8,.66,.62][a]);
    // Snake und Hook: Schnitt oder Topspin halten und schnell zur Seite durchziehen
    const art=!serve&&h.force&&h.force!='drive'&&Math.abs(wx)>.76&&s>KUNST[h.force=='cut'?'snake':'hook'].von?(h.force=='cut'?'snake':'hook'):null;h.kunst=art;
    if(art&&this.kunstHit(h,art,Math.sign(wx),s,off,tg.x))return;
    let r=null,bu=null;const spin=[.8,.9,1][a],own=serve?1:0;
    if(serve){tg.x=this.doubles?-d*-1*.38:tg.x*.8;if(this.doubles)tg.x=(h.team?1:-1)*.38+rx*.15}
    if(serve){for(const q of[1,.9,.8,1.15,.62,1.35,.48,1.8,.36,2.4,.26]){
      const uu=[u[0],(mode=='top'?.25:mode=='cut'?-.75:-.25)*f*q,u[2]*q],rr=wrist(b,uu,d,tg,{own,nom:mode=='cut'?.35:-.25,lo:-1.1,hi:1.1});if(rr&&(!r||rr.c<r.c)){r=rr;bu=uu}if(rr&&rr.ok)break}}
    else{ // Vorschub des Schlägers so wählen, dass der Ball das gewünschte Tempo bekommt; bei sanften Schlägen gibt er nach (negativ)
      let ziel=V,fz=(V-.75*inc)/1.75,bc=1e9;const up=S.up*Math.min(f,8),N=[4,13,15][a],sanft=V<6.4;
      for(let n=0;n<N;n++){fz=clamp(fz,-.72*inc,16);const uu=[u[0],up*Math.min(1,ziel/V),d*fz],rr=wrist(b,uu,d,tg,{nom:S.nom,spin});
        if(!rr){fz+=.9;continue}
        const v=len(rr.b.v),e=v-ziel,c=Math.abs(v-V)+(rr.ok?0:20+rr.c*4);if(c<bc){bc=c;r=rr;bu=uu}
        if(Math.abs(e)<.45){if(rr.ok)break;ziel*=sanft?1.09:.86} // so schnell landet er nicht auf dem Tisch
        fz-=(v-ziel)/1.6}}
    if(serve&&!(r&&r.ok))for(const g of[-.45,0,-1])for(const v of[2.2,3,4]){const uu=[u[0]*.5,g*v,d*v],rr=wrist(b,uu,d,tg,{own,nom:-.1,lo:-1.1,hi:1.1});if(rr&&(!r||rr.c<r.c)){r=rr;bu=uu}if(r.ok)break}
    let p=S.nom,y=rx*.4;if(r){p=r.p;y=r.y;u=bu}
    // Treffer am Rand verreißen den Schlag
    if(!serve){const ein=Math.pow(len(b.v)/9,2)+len(b.w)/330,e=off*[.8,.5,.15][a]*(off*.5*clamp(Math.pow(Math.max(0,V-3)/8,1.5),.12,3.5)+(off*.7+.08)*EIN*ein),q=b.p[0]-h.pos[0];y+=e*(q>0?1:-1);p+=e*(b.p[1]>h.pos[1]?.8:-.8)}
    p+=(h.trim||0);h.pitch=p;h.yaw=y;h.show=.13;h.snap=[0,1,2].map(i=>b.p[i]-h.pos[i]);h.fol=1;h.pk=null;
    this.strike(h,nrm(p,y,d),u,serve?off:off*clamp(V/9,.3,1));
  }
  kunstHit(h,art,sg,s,off,x){
    const b=this.b,d=this.dir(h.team),K=KUNST[art],g=kunstGuete(art,off,s,len(b.v)),X=clamp(s*.8,K.gut[0]*.85,K.gut[1])*(.7+.3*g);
    const r=kunst(b,art,d,sg,X,{x:sg*.28+x*.25,z:d*(art=='snake'?.86:.98)});if(!r){h.kunst=null;return false}
    // Der Ball wird nur gestreift: kleine Fehler verreißen ihn sofort
    const f=.02+Math.pow(1-g,1.35)*.62,t=h.tp||[0,0],l=Math.hypot(...t)||1,p=r.p+f*(t[1]/l||.7)*-.8,y=r.y+f*(t[0]/l||.7)*.8;
    h.pitch=p;h.yaw=y;h.show=.16;h.snap=[0,1,2].map(i=>b.p[i]-h.pos[i]);h.fol=1;h.pk=null;this.strike(h,nrm(p,y,d),r.u,off*.5);return true
  }
  // Schläger des Menschen: liegt immer genau unter dem Zeiger. eye = Kamera, ray = Richtung durch den Zeiger.
  // Unten am Bildschirm ist nah am Körper, oben ist über der Platte bis ans Netz. Nur die Tiefe passt sich dem Ball an.
  aim(h,eye,ray,dt){
    ray=[ray[0],ray[1],ray[2]];const l=len(ray);ray=ray.map(v=>v/l);h.eye=eye;h.ray=ray;
    const at=z=>{const t=(z-eye[2])/ray[2];return[eye[0]+ray[0]*t,eye[1]+ray[1]*t,z]},q=-2.1/ray[2],X=ray[0]*q,Y=ray[1]*q;
    if(h.qx==null){h.qx=X;h.qy=Y;h.sv=[0,0];h.hi=[]}
    const k=1-Math.exp(-dt/.02);h.sv=[lerp(h.sv[0],(X-h.qx)/dt,k),lerp(h.sv[1],(Y-h.qy)/dt,k)];h.qx=X;h.qy=Y;(h.hi||=[]).push({t:this.time,x:X,y:Y});while(h.hi.length>2&&this.time-h.hi[1].t>=.045)h.hi.shift();
    const s=Math.hypot(...h.sv);if(!h.pk||this.time-h.pk.t>.11||s>h.pk.s)h.pk={s,x:h.sv[0],y:h.sv[1],t:this.time};
    const den=ray[1]+.167*ray[2],t=(.80+.167*(2.6-eye[2])-eye[1])/den;let z=den<0&&t>0?eye[2]+ray[2]*t:.12;z=clamp(z,.12,2.75);
    const b=this.b,mine=this.hitter==h,hot=mine&&(this.phase=='toss'||this.phase=='rally'&&this.bn==1);
    if(hot&&this.gap(h)<.4)z=clamp(b.p[2]+.05,.12,2.75);
    h.z=lerp(h.z??z,z,1-Math.exp(-dt*(hot?22:12)));const o=h.pos;h.pos=at(h.z);h.pos[1]=clamp(h.pos[1],.25,2.6);h.vel=[0,1,2].map(i=>(h.pos[i]-o[i])/dt);
    if(h.snap){const m=Math.exp(-dt/.05);h.snap=h.snap.map(v=>v*m)}
    h.show=Math.max(0,(h.show||0)-dt);if(!h.show){h.pitch=lerp(h.pitch,clamp(-h.sv[1]*.07-.08,-.7,.5)+(h.trim||0),Math.min(1,dt*12));h.yaw=lerp(h.yaw,clamp(h.sv[0]*.05,-.5,.5),Math.min(1,dt*12))}
    if(mine&&(this.phase=='serve'||this.phase=='rally')){const key=this.k+'_'+this.bn+'_'+this.phase;if(h.key!=key){h.key=key;h.path=path(this.b,1.8,.008);h.pt=this.time}}
  }
  // Bots: lesen die Flugbahn, laufen, wählen einen Schlag. Gleiche Physik wie beim Spieler, Fehler kommen aus Zielstreuung.
  think(p,dt){
    const L=p.level,d=this.dir(p.team),b=this.b,mine=this.hitter==p;p.t=(p.t||0)+dt;
    const home=[this.doubles?(p.i?-.45:.45)*(p.team?-1:1):0,1.0,-d*(1.95+(L>.7?.15:0))];let goal=home,spd=1.6+L*2.4;
    if(this.phase=='ready'&&this.server==p){p.vel=V();p.mode='drive';return}
    if(this.doubles&&!mine&&this.phase!='dead'){goal=[home[0]*1.9,1,-d*2.35]}
    if(mine&&(this.phase=='serve'||this.phase=='rally')){
      if(!p.plan){p.wait=(p.wait??(.30-.19*L))-dt;if(p.wait<=0){p.plan=this.read(p);p.wait=null}}
      if(p.plan){const q=p.plan,tl=q.at-this.time;goal=q.at?[q.x,q.y,q.z]:home;
        spd=2.2+L*4.2; // Ausholen und Durchschwingen
        const s=clamp(tl/.30,-1,1);goal=[q.x-q.u[0]*.02*s,q.y-q.u[1]*.028*s-(s>0?.05*s:0),q.z-d*Math.abs(q.u[2])*.034*s];
        // Kommt er nicht mehr hin, bleibt er ebenfalls neben der Flugbahn
        if(!q.miss&&tl>0&&tl<.22&&Math.hypot(q.x-p.pos[0],(q.z-p.pos[2])*.6)-spd*(tl+.24)>.20+L*.16)this.lose(p,q);
        if(q.miss){const s2=clamp((tl+.11)/.30,-1,1);goal=[q.x+q.miss*MISSX-q.u[0]*.02*s2,q.y-.03-q.u[1]*.028*s2,q.z-d*Math.abs(q.u[2])*.034*s2]}}
    }else if(!mine)p.wait=null;
    const dx=goal[0]-p.pos[0],dy=goal[1]-p.pos[1],dz=goal[2]-p.pos[2],D=Math.hypot(dx,dy,dz),m=spd*dt*(p.plan&&p.plan.at-this.time<.12?3:1),k=D>m?m/D:1;
    const o=p.pos.slice();p.pos=[p.pos[0]+dx*k,p.pos[1]+dy*k,p.pos[2]+dz*k];p.vel=[0,1,2].map(i=>lerp(p.vel[i],(p.pos[i]-o[i])/dt,.4));
    if(!p.plan||p.plan.at<this.time-.2){p.pitch=lerp(p.pitch,0,dt*6);p.yaw=lerp(p.yaw,0,dt*6)}
    else if(p.plan.r){const t=clamp(1-(p.plan.at-this.time)/.35,0,1);p.pitch=lerp(p.pitch,p.plan.r.p,t);p.yaw=lerp(p.yaw,p.plan.r.y,t)}
  }
  read(p){ // Treffpunkt suchen
    const d=this.dir(p.team),pa=path(this.b,1.7,.008),L=p.level;let bi=-1;const side=-d;
    for(const e of pa.bn)if(e.s==side){bi=e.i;break}
    if(this.bn==1&&this.phase=='rally')bi=0;if(bi<0)return null;
    let best=null;const end=((pa.bn.find(e=>e.i>bi)?.i)??pa.pts.length)-6;
    for(let i=bi+2;i<end;i++){const q=pa.pts[i],z=q[2]*side;if(z<.95||z>3.1||q[1]<.5)continue;
      const reach=Math.hypot(q[0]-p.pos[0],q[2]-p.pos[2])/(2.2+L*4.2),t=i*.008;let c=Math.abs(q[1]-1.02)*1.2+Math.abs(z-1.75)*.35+Math.max(0,reach-t)*9;if(z<TZ+.05&&q[1]<TY+.1)c+=1;
      if(!best||c<best.c)best={c,i,q,late:reach-t}}
    if(!best){const i=Math.min(end-1,bi+12),q=pa.pts[i];if(!q||q[1]<.4)return null;best={c:9,i,q,late:.05}}
    const c=cl(this.b);let ka=0;for(let i=0;i<=best.i;i++)step(c,.008,null,(k,s,sp,x)=>{if(k=='kante')ka=x/R});
    const q=this.choose(p,c,this.time+(best.i+1)*.008,best.late);
    // Zu schnell für das eigene Können? Das steht schon beim Anlauf fest, damit der Schläger den Ball sichtbar verfehlt
    // (zu kurz, Schwung zu spät) und nicht am Ball steht und ihn durchlässt. Weite Bälle und viel Spin machen es schwerer.
    const dreh=Math.hypot(c.w[1],c.w[2]),v=len(c.v)+len(c.w)*.003+WHIFF+Math.max(0,best.late)*6;if(this.rnd()<clamp((v-5.2-L*9)/(2.6+L*1.6),0,.97)||ka&&this.rnd()<.5+.45*ka-.2*L||dreh>170&&this.rnd()<clamp((dreh-170)/170,0,1)*(.8-.52*L))this.lose(p,q); // Kantenbälle springen unerwartet weg
    return q}
  lose(p,q){const dx=p.pos[0]-q.x;q.miss=Math.abs(dx)>.06?Math.sign(dx):this.rnd()<.5?-1:1}
  choose(p,c,at,late){ // Schlagwahl
    const L=p.level,d=this.dir(p.team),R1=this.rnd,h=c.p[1],inc=c.w[0]*-d; // inc>0: ankommender Topspin (aus Sicht des Bots)
    let mode='drive',s;const back=c.w[0]*d>60;
    const lasch=clamp((6.2-len(c.v))/2,0,1)*clamp((L-.25)*1.6,0,1);
    if(R1()<lasch*ANGRIFF){mode=R1()<.5&&h<1.15?'top':'drive';s=6+L*6.5}
    else if(h>1.12&&R1()<.35+L*.6){mode='drive';s=6.5+L*6.5}
    else if(R1()<.18+L*.62){mode='top';s=4+L*5.2}
    else if(R1()<.45){mode='cut';s=2.6+L*1.4}
    else s=2+L*2.6;
    if(L>.62&&late<=0&&len(c.v)<7&&h>.8&&R1()<(L-.62)*.16){const art=R1()<.5?'snake':'hook',K=KUNST[art],sg=R1()<.5?-1:1,g=clamp(.62+L*.3+this.gauss()*.16,0,1),r=kunst(c,art,d,sg,K.gut[1]*.85,{x:sg*.3,z:d*(art=='snake'?.86:.98)});
      if(r&&r.ok){p.mode=art=='snake'?'cut':'top';return{at,x:c.p[0],y:c.p[1],z:c.p[2],u:r.u,r,late,art,sg,g}}}
    s*=(.85+R1()*.3)*.87;if(late>0)s*=.55;
    const wide=.12+L*.5;let x=(R1()*2-1)*wide;if(L>.45){const o=this.pl.filter(q=>q.team!=p.team),ox=o.reduce((a,q)=>a+q.pos[0],0)/o.length;if(R1()<L*.7)x=-Math.sign(ox||.1)*wide*(.6+R1()*.4)}
    const tg={x,z:d*(.72+L*.28+R1()*.16)},S=STROKE[mode];let r=null,u,bu;
    for(const q of[1.15,1,.85,.7,.55,.42,.3]){const v=s*q;u=[(x-c.p[0])*.35*v/3,v*S.up,d*v];const rr=wrist(c,u,d,tg,{nom:S.nom,fast:1});if(rr&&(!r||rr.c<r.c)){r=rr;bu=u}if(rr&&rr.ok)break}
    p.mode=mode;return{at,x:c.p[0],y:c.p[1],z:c.p[2],u:bu||u,r,late}}
  gauss(){let s=0;for(let i=0;i<4;i++)s+=this.rnd();return(s-2)*1.2}
  botHit(p){
    const b=this.b,d=this.dir(p.team),L=p.level;
    if(this.phase=='toss'){
      if(b.p[1]>1.0||b.v[1]>0)return;
      if(!p.sv||p.svT!=this.t0+this.rally){p.svT=this.t0+this.rally;p.sv=1}
      const m=this.rnd()<.4?'cut':this.rnd()<.5?'top':'drive',s=(2.2+L*3.2*this.rnd())*.92;let r=null,u,bu;const x=this.doubles?(p.team?1:-1)*.38:(this.rnd()*2-1)*(.2+.4*L);
      for(const q of[1,.85,.7,.55,1.3,1.7,2.2,.4]){const v=s*q;u=[(this.rnd()-.5)*L*(this.doubles?1.5:3),(m=='top'?.25:m=='cut'?-.75:-.25)*v,d*v];const rr=wrist(b,u,d,{x,z:d*(.6+.5*this.rnd())},{own:1,nom:m=='cut'?.35:-.25,lo:-1.1,hi:1.1});if(rr&&(!r||rr.c<r.c)){r=rr;bu=u}if(rr&&rr.ok)break}
      u=bu||u;if(!r)r={p:0,y:0};const e=ERR*(.002+(1-L)*.009);p.pos=b.p.slice();p.pos[2]-=d*.03;p.vel=u.slice();p.pitch=r.p;p.yaw=r.y;p.swingV=u;return this.strike(p,nrm(r.p+this.gauss()*e,r.y+this.gauss()*e,d),u,0)}
    const q=p.plan;if(!q||this.time<q.at-.012)return;if(q.done)return;q.done=1;
    if(q.miss){this.on('whiff',{pl:p,speed:len(b.v)});return}
    const gap=Math.hypot(p.pos[0]-b.p[0],(p.pos[2]-b.p[2])*.6);if(gap>.20+L*.16&&Math.hypot(p.pos[0]-b.p[0],p.pos[1]-b.p[1])>.16)return; // nicht rechtzeitig dort
    if(!q.r)return;
    if(q.art){const r=kunst(b,q.art,d,q.sg,KUNST[q.art].gut[1]*.85,{x:q.sg*.3,z:d*(q.art=='snake'?.86:.98)});
      if(r){const f=.02+Math.pow(1-q.g,1.35)*.62;p.pos=b.p.slice();p.pos[2]-=d*.025;p.pitch=r.p;p.yaw=r.y;p.swingV=r.u;p.kunst=q.art;return this.strike(p,nrm(r.p+f*this.gauss()*.7,r.y+f*this.gauss()*.7,d),r.u,0)}}
    // Streuung: mehr bei hohem Tempo, viel Spin, Zeitnot
    const inS=len(b.v),inW=len(b.w),err=ERR*(.007+(1-L)*.017)*(1+inS*.045+inW*.0012+(q.late>0?1.2:0)+len(q.u)*.05);
    // Schläger exakt an den Ball setzen, Blattwinkel für echte Ballposition neu rechnen
    const r=wrist(b,q.u,d,{x:q.r.l.x,z:clamp(q.r.l.z*d,.4,1.2)*d},{nom:STROKE[p.mode].nom,yaw:q.r.y,fast:1})||q.r;
    p.pos=b.p.slice();p.pos[2]-=d*.025;p.pitch=r.p;p.yaw=r.y;p.swingV=q.u;
    this.strike(p,nrm(r.p+this.gauss()*err,r.y+this.gauss()*err*1.2,d),q.u,Math.min(.8,Math.abs(this.gauss())*(1-L)*.6));
  }
}
if(typeof module!='undefined')module.exports={kunst,kunstGuete,KUNST,ueberNetz,NETH,Spur,knapp,rand,NH,NTS,clamp,norm3:a=>{const l=len(a);return a.map(x=>x/l)},setERR,Match,wrist,racketHit,nrm,land,path,step,fly,impact,cl,STROKE,R,TY,TZ,TX,len};
