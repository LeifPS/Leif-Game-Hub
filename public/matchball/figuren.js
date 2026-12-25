// ===== Spielfiguren: Haltung und Schlagbewegung, alles berechnet (keine aufgenommenen Animationen) =====
// Aus Laufweg, Ballbahn und Schlag entstehen Hand- und Fußpunkte, Arme und Beine folgen per Zwei-Knochen-IK.
// Ruhehaltung der Modelle: T-Pose, Blick nach -z. Knochen siehe grafik/matchball/figur.py
const GE=[[0,.95,0],[0,1.10,0],[0,1.50,0],[.19,1.42,0],[.47,1.42,0],[.745,1.42,0],[-.19,1.42,0],[-.47,1.42,0],[-.745,1.42,0],[.10,.90,0],[.105,.49,0],[.105,.085,0],[-.10,.90,0],[-.105,.49,0],[-.105,.085,0]];
const OA=.28,UA=.327,OB=.41,UB=.405,TEN_=SPORT.id=='ten',GRIFF=SPORTEN[SPORT.id].griff; // Oberarm, Unterarm bis Griffmitte, Oberschenkel, Unterschenkel, Kopfmitte bis Hand
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],plus=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],smo=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const ortho=(n,a)=>norm(plus(n,a,-dot(n,a))); // Anteil von n senkrecht zu a
// Knochenmatrix: Gelenk g der Ruhehaltung liegt an Ort p, Achsen X,Y,Z (Spalten)
function knochen(o,i,X,Y,Z,p,s=1){const g=GE[i],k=i*16;for(let r=0;r<3;r++){o[k+r]=X[r]*s;o[k+4+r]=Y[r]*s;o[k+8+r]=Z[r]*s;o[k+12+r]=p[r]-(X[r]*g[0]+Y[r]*g[1]+Z[r]*g[2])*s}o[k+3]=o[k+7]=o[k+11]=0;o[k+15]=1}
// Zwei Knochen von a nach b, Knick zeigt Richtung pol. Rückgabe: Gelenk, erreichtes Ende
function knick(a,b,l1,l2,pol){let d=sub(b,a),D=len(d)||1e-6;const u=d.map(x=>x/D);if(D>l1+l2-.004){D=l1+l2-.004;b=plus(a,u,D)}else if(D<Math.abs(l1-l2)+.02){D=Math.abs(l1-l2)+.02;b=plus(a,u,D)}
  const x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=ortho(sub(pol,a),u);return[plus(plus(a,u,x),n,h),b]}
class Figur{
  constructor(){this.bo=new Float32Array(240);this.f=[null,null];this.y=0;this.t=0;this.gier=0;this.neig=0;this.dreh=0;this.kopf=[0,0];this.hP=null;this.hA=[0,1,0];this.R=null;this.gest=null;this.gt=0;this.p=null;this.lp=0;this.hop=9;this.rea=null;this.rt=0;this.dreht=0}
  // Kurze Reaktionen: hops() = kleiner Auftaktsprung, wenn der Gegner schlägt; fuehlt('punkt'|'mist', Stärke) = nach einem Ballwechsel
  hops(){this.hop=0}fuehlt(k,st=.5){this.rea=[k,st];this.rt=0}
  // p: Spieler aus Match ({k,team,hand,plan,swing}), z: {t Matchzeit, ball, dran, dt, serve Zeit bis zum Aufschlagtreffer, hand Schlägerhaltung im Tischtennis, halt Ball in der freien Hand, mate Ort des Partners}
  tick(p,z){
    const s=p.team?-1:1,F=[0,0,-s],U=[0,1,0],Rr=[s,0,0],hd=p.hand||1,dt=Math.max(1e-4,z.dt);this.t+=dt;const T=this.t+(p.team*1.7+p.i*.9);
    if(!this.p||Math.abs(this.p[0]-p.k.x)+Math.abs(this.p[2]-p.k.z)>1.2){this.p=[p.k.x,0,p.k.z];this.f=[null,null]}
    this.p=[p.k.x,0,p.k.z];const v=[p.k.vx,0,p.k.vz],V=Math.sqrt(v[0]*v[0]+v[2]*v[2]);
    // ---- Schlagphase: a<0 Ausholen, 0 Treffer, >0 Ausschwung ----
    const sw=p.swing,q=p.plan;let a=9,C=null,art=null,miss=0;if(sw&&z.t-sw.t<.55&&z.t>=sw.t-.02){a=z.t-sw.t;C=sw.p;art=sw.n;miss=art=='miss'}else if(q&&z.dran){a=-Math.max(0,q.at!=null?q.at-z.t:(q.t0??z.t)+q.t-z.t);C=q.p||(q.q?q.q.slice(0,3):null);art='?'}
    if(z.serve){a=z.serve;C=TEN_?z.treff||z.ball:z.ball;art='auf'}
    const TT_=!!z.hand||SPORT.id=='tt',plN=q?.q?.n,kurz=art=='volley'||art=='vstopp'||art=='block'||plN=='volley'||plN=='vstopp',schnitt=art=='slice'||art=='stopp'||plN=='slice'||plN=='stopp';if(TT_)C=null;
    const rel=C?sub(C,this.p):[0,1.4,0],sR=dot(rel,Rr)*hd,sF=dot(rel,F),hoch=C?C[1]>1.68||TEN_&&art=='auf':0,rueck=!hoch&&sR<-.12; // rueck = Rückhand
    const wa=(C||TT_)&&a>-.75&&a<.5?smo(1-Math.max(0,-a-.18)/.5)*(a>.2?1-smo((a-.2)/.3):1):0; // wie sehr der Körper gerade beim Schlag ist
    // ---- Körper: Höhe, Neigung, Drehung ----
    const tief=C&&!hoch?clamp((1.15-C[1])/1.0,0,1):0,sprung=C&&hoch&&(art=='smash'||art=='halb'||TEN_&&art=='auf'||art=='?'&&C[1]>2.5)?Math.max(0,1-Math.pow((a+.02)/.26,2)):0;
    // Laufen: Schrittphase für Arme und Rumpf; bei langen Wegen dreht sich der Körper in Laufrichtung. Warten: federn auf den Fußballen
    this.lp+=V*dt*3.4;const lauf=clamp((V-.8)/2.6,0,1),weg=C&&a>-.42&&a<.3||TT_?0:1,sch=Math.sin(this.lp)*lauf,warte=(1-lauf)*(1-wa)*(this.gest||this.rea?0:1),fed=Math.sin(T*(TT_?6.4:5.2))*warte;this.hop+=dt;const hp=this.hop<.30?Math.sin(this.hop/.30*Math.PI):0,hl=this.hop>=.28&&this.hop<.55?Math.sin((this.hop-.28)/.27*Math.PI):0;
    const rq=this.rea,rw=rq&&!this.gest?smo(this.rt/.20)*(1-smo((this.rt-(rq[1]>.8?1.25:.95))/.40)):0,rp=rq?.[0]=='punkt'?rw:0,rm=rq?.[0]=='mist'?rw:0;if(rq){this.rt+=dt;if(this.rt>1.9)this.rea=null}
    let becken=.90-(TT_?.02:TEN_?.045:.03)*warte-.05*Math.min(1,V/3)-wa*tief*.30+fed*.010+Math.abs(Math.cos(this.lp))*.022*lauf-hl*.055-(z.serve>-.62&&z.serve<-.10&&TEN_?.11*Math.sin((z.serve+.62)/.52*Math.PI):0)+rm*.0-rp*.03*Math.abs(Math.sin(this.rt*9)),sprY=sprung*(C?clamp((C[1]-2.42)*.9,0,TEN_&&art=='auf'?.16:.42):0)+(TT_?.035:.055)*hp*(1-lauf*.5)+(rp&&rq[1]>.8?.16*Math.abs(Math.sin(this.rt*5.4))*rp:0);
    let neigF=.16+(TEN_?.05:.03)*warte+.08*Math.min(1,V/4)+rm*.26-rp*.10+wa*(tief*.55-(hoch&&a<-.02?.30:0)+(hoch&&a>=0?.42*smo(a/.12):0)),gier=(wa*(hoch?(a<0?(TEN_?1.05:.95)*(1-smo((a+.13)/.13)):-.45):(rueck?-1:.88)*(kurz?.45:schnitt?.8:1)*(TEN_?1.12:.85)*(a<-.12?1:a<.16?lerp(1,schnitt||kurz?.35:-.42,smo((a+.12)/.28)):schnitt||kurz?.35:-.42)*(TT_?0:1))+sch*.13)*hd,neigS=clamp(dot(v,Rr)*-.035,-.12,.12)+wa*(hoch?-.10*hd:clamp(sR,-1,1)*hd*.16);
    if(weg&&V>1.6&&!this.gest)gier+=clamp(dot(v,Rr)/V,-1,1)*.62*clamp((V-1.6)/2.4,0,1); // Oberkörper dreht in Laufrichtung
    // Tischtennis: Die Hand ist vorgegeben, Ausholen und Ausschwingen kommen hier dazu und sind im Treffmoment genau null
    let wb=0,wf=0,cut=0,aus=1;if(z.hand){cut=z.art=='cut';aus=z.bh?-1:1;if(a<0&&a>-.5)wb=smo((a+.40)/.20)*(1-smo((a+.13)/.12));else if(a>=0&&a<.5)wf=smo(a/.10)*(1-smo((a-.17)/.27));becken-=z.hocke+.03*wb;neigF+=z.vor;gier+=z.gier+hd*aus*(.52*wb-.36*wf)}
    // Doppel: nach einem gewonnenen Punkt zum Partner drehen und abklatschen
    let mate=null;if(rp&&z.mate){const m=sub(z.mate,this.p),D=Math.hypot(m[0],m[2]);if(D>.2){mate=[m,D];gier+=clamp(Math.atan2(dot(m,Rr),dot(m,F)),-1.25,1.25)*.8*rp}}
    const g=this.gest;if(g){this.gt+=dt;gier*=.2;const w=smo(this.gt/.35);if(g=='jubel'){const h=Math.abs(Math.sin(this.gt*5.2));sprY+=h*.22*w*(this.gt<3.2?1:.35);becken-=.03;neigF=lerp(neigF,-.08,w)}else{neigF=lerp(neigF,.42,w);becken-=.03*w}}
    const kk=1-Math.exp(-dt*16);this.y=lerp(this.y||becken,becken,1-Math.exp(-dt*14));this.neig=lerp(this.neig,neigF,kk);this.seit=lerp(this.seit||0,neigS,kk);this.dreh=lerp(this.dreh,gier,1-Math.exp(-dt*22));this.sp=sprY;
    const o=this.bo,B=[this.p[0],this.y+sprY,this.p[2]],hz=this.dreh*.45;
    // Achsen des Beckens: X rechts (Ruhe +x), Y hoch, Z nach hinten
    const achsen=(gi,ne,se)=>{const cg=Math.cos(gi),sg=Math.sin(gi);let X=[s*cg,0,-s*sg*-1*-1],Z;const f=[F[0]*cg+Rr[0]*sg,0,F[2]*cg+Rr[2]*sg],r=[Rr[0]*cg-F[0]*sg,0,Rr[2]*cg-F[2]*sg];const cn=Math.cos(ne),sn=Math.sin(ne);let Y=[f[0]*sn,cn,f[2]*sn];Y=norm(plus(Y,r,se));Z=norm(cross(r,Y));X=cross(Y,Z);return[X,Y,Z]};
    const[bX,bY,bZ]=achsen(hz,this.neig*.45,this.seit*.4),[cX,cY,cZ]=achsen(this.dreh,this.neig,this.seit);
    knochen(o,0,bX,bY,bZ,B);const br=plus(B,bY,.15);knochen(o,1,cX,cY,cZ,br);const loc=(x,y,zz)=>plus(plus(plus(br,cX,x),cY,y-1.10),cZ,zz);
    // Kopf schaut zum Ball
    const na=loc(0,1.50,0);{const d=z.ball?sub(z.ball,plus(na,U,.15)):F,l=Math.sqrt(d[0]*d[0]+d[2]*d[2]);let gi=Math.atan2(dot(d,Rr),dot(d,F)),ne=-Math.atan2(d[1],l||1e-3);if(rm>.3){gi=Math.sin(this.rt*7)*.22;ne=.45}else if(rp>.3&&mate){gi=Math.atan2(dot(mate[0],Rr),dot(mate[0],F));ne=0}if(g=='trauer'){gi=0;ne=.6}else if(g){gi=Math.sin(this.gt*3)*.2;ne=-.15}gi=clamp(gi,-1.1,1.1);ne=clamp(ne,-.75,.5);const w=1-Math.exp(-dt*12);this.kopf=[lerp(this.kopf[0],gi,w),lerp(this.kopf[1],ne,w)];const[X,Y,Z]=achsen(this.kopf[0],this.kopf[1],0);knochen(o,2,X,Y,Z,na);this.KM=[X,Y,Z,na]}
    // ---- Schlagarm: Handort und Schlägerachse aus Schlüsselhaltungen ----
    const K=(r,f,u)=>plus(plus(plus([this.p[0],sprY,this.p[2]],Rr,r*hd),F,f),U,u),A=(r,f,u)=>norm(plus(plus(Rr.map(x=>x*r*hd),F,f),U,u));
    const drunter=C&&!hoch,Sh=loc(.19*hd,1.42,0);let P0=K(.24,.40+sch*.10*hd,1.06+fed*.012),A0=A(-.34,.52,.74),P,Ax;if(lauf&&weg){P0=mix3(P0,K(.36,.24-sch*.16*hd,1.08),lauf*.8);A0=norm(mix3(A0,A(-.10,.75,.62),lauf*.8))}
    if(z.serve!=null&&z.serve!==0&&z.serve<0){P0=TEN_?K(.20,.36,1.02):K(.32,.02,.86);A0=TEN_?A(.04,.86,.34):A(.35,.25,-.90)}
    if(C){const kopf=C.slice(),aC=hoch?norm(plus(sub(C,plus(Sh,U,.10)),F,.10)):norm(plus(sub(C,plus(Sh,F,.12)),U,C[1]<.7?-.10:.0)),PC=plus(kopf,aC,-GRIFF*1.08);
      // Schlüsselhaltungen: v = ausgeholt, n = ausgeschwungen. Tennis holt weiter aus und schwingt über die Schulter durch, Volley und Slice bleiben kurz
      const gr_=TEN_&&!hoch,Pv=hoch?K(.36,-.18,1.58):rueck?gr_?kurz?K(-.10,.24,1.22):K(-.34,-.06,1.10-tief*.15):K(-.16,.18,1.12):gr_?kurz?K(.44,.12,1.24):schnitt?K(.46,-.12,1.46):K(.52,-.30,1.24-tief*.25):K(.50,-.12,1.10-tief*.2);
      const Av=hoch?A(.10,-.74,.55):rueck?gr_?kurz?A(-.55,.10,.80):schnitt?A(-.45,-.45,.80):A(-.62,-.76,.05):A(-.80,-.35,.35):gr_?kurz?A(.55,.05,.82):schnitt?A(.30,-.45,.85):A(.42,-.86,.22):A(.55,-.62,.30);
      const Pn=hoch?K(-.12,.52,.98):gr_&&kurz?K(rueck?.10:.14,.62,1.16):gr_&&schnitt?K(rueck?.36:-.06,.62,1.02):rueck?gr_?K(.40,.18,1.52):K(.36,.48,1.30):gr_?K(-.20,.20,1.50):K(-.10,.48,1.42);
      const An=hoch?A(-.45,.62,-.62):gr_&&kurz?A(rueck?-.35:.25,.55,.70):gr_&&schnitt?A(rueck?.60:-.35,.75,.20):rueck?gr_?A(.62,-.62,.40):A(.60,.50,.45):gr_?A(-.62,-.66,.34):A(-.45,.35,.78);
      if(a<-.17){const w=smo(1-(-a-.17)/(TEN_?.46:.42));P=mix3(P0,Pv,w);Ax=norm(mix3(A0,Av,w))}
      else if(a<0){const w=1+a/.17,e=w*w*(1.6-.6*w);P=mix3(Pv,PC,e);const M=norm(plus(mix3(Av,aC,e),hoch?U:F,.8*e*(1-e)));Ax=M}
      else if(a<.17){const w=smo(a/.17);P=mix3(PC,Pn,w);Ax=norm(plus(mix3(aC,An,w),F,.9*w*(1-w)))}
      else{const w=smo((a-.17)/.36);P=mix3(Pn,P0,w);Ax=norm(mix3(An,A0,w))}}
    else{P=P0;Ax=A0}
    if(g=='jubel'){const w=smo(this.gt/.4);P=mix3(P,K(.30,.06,2.02+.06*Math.sin(this.gt*10)),w);Ax=norm(mix3(Ax,A(.25*Math.sin(this.gt*7),.05,1),w))}else if(g=='trauer'){const w=smo(this.gt/.5);P=mix3(P,K(.30,.10,.74),w);Ax=norm(mix3(Ax,A(.12,.45,-.85),w))}
    // Gefühle zwischen den Ballwechseln: Schläger hoch bei großen Punkten, hängende Arme nach Fehlern
    const Pg=rp?(rq[1]>.8?K(.30,.10,1.98):K(.30,.26,.98)):K(.30,.14,.80),Ag=rp?(rq[1]>.8?A(.10,.10,1):A(-.20,.70,.50)):A(.10,.62,-.76);if(rw&&!z.hand){P=mix3(P,Pg,rw);Ax=norm(mix3(Ax,Ag,rw))}
    let N=null;if(z.hand&&!g){const dP=plus(plus(plus([0,0,0],F,-.20*wb+.15*wf),U,(cut?.13:-.15)*wb+(cut?-.10:.22)*wf),Rr,hd*aus*(.13*wb-.18*wf));P=plus(z.hand[0],dP);Ax=norm(plus(z.hand[1],U,(cut?.45:-.50)*wb+(cut?-.35:.55)*wf));N=ortho(z.hand[2],Ax);if(rw){P=mix3(P,Pg,rw);Ax=norm(mix3(Ax,Ag,rw));N=ortho(N,Ax)}}else if(p.tp&&z.fern){P=plus(p.pos,this.hA,-GRIFF)} // Mitspieler im Netz: Hand folgt dem gemeldeten Schläger
    const weich=z.hand&&!g?1:1-Math.exp(-dt*(a>-.2&&a<.2?70:16));this.hP=this.hP&&len(sub(this.hP,P))<1.6?mix3(this.hP,P,weich):P;this.hA=norm(mix3(this.hA,Ax,weich));
    // ---- Arme ----
    const arm=(si,Sch,H,Ac,pol,b,Nn,oben)=>{
      if(Nn){ // Tischtennisgriff: Das Blatt liegt in der Verlängerung der Handfläche, der Griff schräg darin. Das Handgelenk folgt dem Unterarm, so weit es kann
        const[,H1]=knick(Sch,H,OA,UA,pol),E1=knick(Sch,H,OA,UA,pol)[0],w0=norm(sub(H1,E1));let Xs=norm(cross(Ac,Nn));if(dot(Xs,w0)-.5*Xs[1]<0)Xs=Xs.map(x=>-x);const wi=clamp(Math.atan2(dot(w0,Xs),dot(w0,Ac)),.45,1.25);this.wi=this.wi==null?wi:lerp(this.wi,wi,1-Math.exp(-dt*14));
        const cw=Math.cos(this.wi),sg=Math.sin(this.wi);let Xh=[0,1,2].map(i=>Ac[i]*cw+Xs[i]*sg);Xh=norm(plus(Xh,w0,.35));const Yh=ortho(Ac,Xh),W=plus(H,Xh,-.052),[E,Hw]=knick(Sch,W,OA,UA-.052,pol),u=norm(sub(E,Sch)),w=norm(sub(Hw,E));let n=cross(u,w);n=len(n)<1e-3?U:norm(n);const na=b==3?1:-1,sp=si*na,mz=v=>v.map(x=>x*na),kr=(p,q)=>cross(p,q).map(x=>x*sp),Yn=n.map(x=>x*si);
        knochen(o,b,mz(u),Yn,kr(mz(u),Yn),Sch);knochen(o,b+1,mz(w),Yn,kr(mz(w),Yn),E);knochen(o,b+2,mz(Xh),Yh,kr(mz(Xh),Yh),Hw);return plus(Hw,Xh,.052)}
      const[E,Hd]=knick(Sch,H,OA,UA,pol),u=norm(sub(E,Sch)),w=norm(sub(Hd,E));let n=cross(u,w);n=len(n)<1e-3?U:norm(n);const na=b==3?1:-1,sp=si*na,mz=v=>v.map(x=>x*na),kr=(p,q)=>cross(p,q).map(x=>x*sp),Yn=n.map(x=>x*si);knochen(o,b,mz(u),Yn,kr(mz(u),Yn),Sch);knochen(o,b+1,mz(w),Yn,kr(mz(w),Yn),E); // Linkshänder: die Schlagarme der Modelle werden gespiegelt
      const gel=plus(Hd,w,-.052);let X,Y,Z;if(Ac){Y=Ac;X=ortho(mz(w),Y)}else{X=mz(w);Y=ortho(oben||plus(U,F,.4),X)}Z=kr(X,Y);knochen(o,b+2,X,Y,Z,gel);return Hd};
    const rb=3,lb=6,Hd=arm(hd,Sh,this.hP,this.hA,plus(plus(plus(Sh,Rr,hd*(hoch?.7:z.hand?z.bh?.9:.30:.35)),U,hoch&&a<.02?.05:z.hand&&z.bh?-.35:-.8),F,z.hand?z.bh?.25:-.35:0),rb,N);
    // Freier Arm: Ausgleich, bei hohen Bällen zeigt er zum Ball
    {const S2=loc(-.19*hd,1.42,0);let H=K(-.36,.34+sch*.24*hd,1.06+.02*Math.sin(T*2.2+1)+lauf*.06),oben=null,Af=null;if(z.hand)H=K(-.34,.30-.14*wb+.02*wf,1.10+.05*wb);
      if(wa&&hoch)H=mix3(H,a<-.05?K(-.30,.42,1.92):K(-.34,.08,1.05),wa);else if(wa&&!TT_)H=mix3(H,K(rueck?.10:-.62,rueck?-.30:a<-.1?.20:-.18,rueck?1.18:1.30),wa);
      // Tennis: In der Grundstellung stützt die freie Hand den Schläger, die Rückhand wird beidhändig geschlagen
      if(TEN_&&!g&&z.serve==null){const zwei=rueck&&!schnitt&&!kurz&&a>-.60&&a<.36?wa:0,st=Math.max(zwei,(1-lauf)*(1-wa)*(1-rw));this.st=lerp(this.st||0,st,1-Math.exp(-dt*(zwei?22:9)));if(this.st>.02){H=mix3(H,plus(Hd,this.hA,zwei?.085:.19),smo(this.st));if(this.st>.6)Af=this.hA}}else this.st=0;
      if(z.halt){H=plus(z.halt,U,-.030);oben=plus(U.map(x=>-x),F,.15)}
      if(rw){if(mate&&mate[1]<1.75)H=mix3(H,plus(plus(plus(this.p,mate[0],.5),U,1.52+.05*Math.sin(this.rt*3)),F,.16),rp*smo((this.rt-.12)/.25));else if(rp)H=mix3(H,K(-.22,.34,1.30+.13*Math.sin(this.rt*9)),rp);else H=mix3(H,K(-.24,.10,.80),rm)}
      if(g=='jubel')H=mix3(H,K(-.42,.05,1.95+.07*Math.sin(this.gt*10+2)),smo(this.gt/.4));else if(g=='trauer')H=mix3(H,K(-.22,.12,.78),smo(this.gt/.5));this.lH=this.lH&&len(sub(this.lH,H))<1.6?mix3(this.lH,H,1-Math.exp(-dt*(this.st>.5||z.halt?34:13))):H;arm(-hd,S2,this.lH,Af,plus(plus(S2,Rr,-hd*.5),U,-.7),lb,null,oben)}
    // ---- Beine: Füße stehen fest und setzen um, sobald der Körper weiterzieht ----
    const breit=(TT_?.24:.19+.03*warte)+.05*wa-.04*lauf,vor=.095;for(let i=0;i<2;i++){const si=i?-1:1,ra=si==hd; // ra = Bein auf der Schlägerseite
      let ziel=plus(plus(this.p,Rr,si*breit),v,vor);if(ra)ziel=plus(ziel,F,-.06+wa*.02);else ziel=plus(ziel,F,.07);
      if(wa&&!hoch&&C&&a<.25){const l=[rel[0],0,rel[2]],L=len(l)||1,w=clamp(L-.35,0,.62)*wa*(.5+.5*Math.max(tief,sF>.3?.6:.2));if(ra)ziel=plus(ziel,l.map(x=>x/L),w)}
      if(wa&&hoch&&ra)ziel=plus(ziel,F,a<0?-.24*wa:.22*wa);
      let f=this.f[i];if(!f)f=this.f[i]={p:ziel.slice(),t:1,von:ziel.slice(),y:0};const an=this.f[1-i],D=Math.sqrt((f.p[0]-ziel[0])**2+(f.p[2]-ziel[2])**2),dau=clamp(.24-V*.022,.13,.24);if(hp&&f.t>=1&&D>.03){f.t=0;f.von=f.p.slice()}
      if(f.t>=1){if(D>(V>.4?.13:.07)&&(!an||an.t>=.62||D>.55)){f.t=0;f.von=f.p.slice()}}
      if(f.t<1){f.t=Math.min(1,f.t+dt/dau);const w=smo(f.t);f.p=[lerp(f.von[0],ziel[0],w),0,lerp(f.von[2],ziel[2],w)];f.y=Math.sin(f.t*Math.PI)*clamp(.05+D*.18,.05,.17)}else f.y=0;
      const Hu=plus(plus(B,bX,si*.10),bY,-.05),y=.085+f.y+sprY*.92+(sprY>.03?.02:0);let kn=[f.p[0],y,f.p[2]];
      const[Kn,Fu]=knick(Hu,kn,OB,UB,plus(plus(Hu,F,1.2),Rr,si*.25)),u=norm(sub(Kn,Hu)),w=norm(sub(Fu,Kn));let n=cross(u,w);n=len(n)<1e-3?Rr.map(x=>-x):norm(n);const b=i?12:9,X=n.map(x=>-x),Yo=u.map(x=>-x),Yu=w.map(x=>-x);knochen(o,b,X,Yo,cross(X,Yo),Hu);knochen(o,b+1,X,Yu,cross(X,Yu),Kn);
      // Fuß: flach auf dem Boden, in der Luft leicht gestreckt
      const ki=f.y*2.4+sprY*1.2,fw=norm(plus(plus(plus([0,0,0],[bZ[0],0,bZ[2]],-1),Rr,si*.22),U,-ki)),Y=ortho(plus(U,fw,0),fw),Zf=fw.map(x=>-x);knochen(o,b+2,cross(Y,Zf),Y,Zf,Fu)}
    // ---- Schläger ----
    const Ha=this.hA,no=ortho(plus(F,U,hoch&&a>-.05&&a<.12?-.35:.06),Ha);this.R={p:plus(Hd,Ha,GRIFF),a:Ha,n:N?ortho(N,Ha):no};return this}
  // Schlägermatrix: y = Achse vom Griff zum Kopf, z = Normale des Blatts
  racket(s=1){const{p,a,n}=this.R,X=cross(a,n);return mat4.basis(X,a,n,p,s)}
  // Matrix für starre Teile am Kopf (Frisur)
  kopfM(){const[X,Y,Z,p]=this.KM,g=GE[2];return mat4.basis(X,Y,Z,[0,1,2].map(r=>p[r]-(X[r]*g[0]+Y[r]*g[1]+Z[r]*g[2])))}
}
// Eigener Arm aus der Sicht über die Schulter: nur Ober-, Unterarm und Hand, alles andere liegt zusammengefaltet in der Schulter.
// Der Arm behält immer seine natürliche Länge und zeigt zur Schulter S unter dem Bildrand. Reicht er nicht bis dorthin, blendet game.js ihn zum Oberarm hin aus
function eigenerArm(bo,S,kopf,achse,hd,gr=1.3){const H=plus(kopf,achse,-GRIFF*gr),U=[0,1,0],q=1.2,D=len(sub(H,S)),L=(OA+UA)*q*.965;if(D>L)S=plus(H,sub(S,H),L/D);const [E,Hd]=knick(S,H,OA*q,UA*q,plus(plus(S,U,-.9),[1,0,0],hd*.55)),u=norm(sub(E,S)),w=norm(sub(Hd,E));let n=norm(cross(u,w));const rb=3;
  for(let i=0;i<15;i++){const k=i*16;for(let j=0;j<16;j++)bo[k+j]=0;bo[k+12]=S[0];bo[k+13]=S[1];bo[k+14]=S[2];bo[k+15]=1}
  const g=hd>0?1:-1,X=u,Y=n.map(x=>x*g),X2=w,kr=(p,q)=>cross(p,q).map(x=>x*g),d=1.2,mm=(x,f)=>x.map(v=>v*f);knochen(bo,rb,mm(X,q),mm(Y,d),mm(kr(X,Y),d),S);knochen(bo,rb+1,mm(X2,q),mm(Y,d),mm(kr(X2,Y),d),E);const Ya=achse,Xa=ortho(X2,Ya);knochen(bo,rb+2,Xa,Ya,kr(Xa,Ya),plus(Hd,w,-.052*1.2),1.2);return bo}
