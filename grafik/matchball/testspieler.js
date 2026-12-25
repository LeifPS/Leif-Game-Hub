window.mensch=(o={})=>{const F=MB,st={hits:{},pkt:[]},S=F.S;const proj=p=>{const c=F.cam,f=norm(sub(c.at,c.eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f),d=sub(p,c.eye),z=dot(d,f),k=Math.tan(c.fov/2),q=innerWidth/innerHeight;return[dot(d,r)/z/k/q,dot(d,u)/z/k,z]};let sw=null;const un=o.un??.05,R=Math.random;
 st.tick=dt=>{const M=F.M,me=F.me,c=F.ctrl;if(!M||F.mode!='game'||F.WH?.l)return;const b=M.b,pr=proj(b.p);
  if(M.phase=='ready'&&M.server==me&&M.time-M.t0>.6){M.toss();sw=null;return}
  if(sw){sw.t+=dt;c.tx=pr[0]+sw.off[0]+sw.dir[0]*sw.v*sw.t/1.5;c.ty=pr[1]+sw.off[1]+sw.dir[1]*sw.v*sw.t/.84;if(sw.t>.09)sw=null;return}
  const swing=(dir,v)=>{const l=Math.hypot(...dir);sw={t:-.05,dir:dir.map(x=>x/l),v,off:[(R()-.5)*un,(R()-.5)*un]}};
  if(M.phase=='toss'&&M.server==me){if(S=='ten'?b.v[1]<.6&&b.p[1]<2.75:b.v[1]<.4){if(S=='ten')swing([R()*1.2-.6,-1],M.zwei?5:7+R()*7);else swing([R()*.6-.3,S=='tt'?.3:1],S=='tt'?4:R()<.5?3.2:11)}else{c.tx=c.tx*.8+pr[0]*.2;c.ty=c.ty*.8+(pr[1]+.2)*.2}return}
  const dran=M.hitter==me&&M.phase=='rally';
  if(S=='ten'&&dran){ // plant den Schlag vorher und holt auf der Gegenseite aus
    if(st.k!=M.k){st.k=M.k;const r=R();st.pl=r<.6?[[R()*1.3-.65,.62],8+R()*6]:r<.8?[[R()*1.4-.7,.12],7+R()*5]:r<.93?[[R()-.5,-.7],7+R()*4]:[[R()*.4-.2,1],5]}
    const h=b.p[1],ok=b.p[2]>.4&&M.fern(me)<=.8&&(M.bn&&(h>.5&&h<1.7&&b.v[1]<2.5||h<2.2&&b.v[1]<0)||!M.bn&&M.rally>1&&b.p[2]<7&&h<2.6&&M.fern(me)<=.5);let[d,v]=st.pl;if(h>1.95)d=[d[0],-1];const l=Math.hypot(...d);d=d.map(x=>x/l);
    if(ok){sw={t:-.55/v,dir:d,v,off:[(R()-.5)*un,(R()-.5)*un]};c.tx=pr[0]+sw.off[0]+d[0]*v*sw.t/1.5;c.ty=pr[1]+sw.off[1]+d[1]*v*sw.t/.84;return}
    c.tx=c.tx*.8+(pr[0]-d[0]*.55/1.5)*.2;c.ty=c.ty*.8+(pr[1]-d[1]*.55/.84)*.2;return}
    if(dran){let ok;const h=b.p[1];if(S=='ten')ok=b.p[2]>.4&&M.fern(me)<=.8&&(M.bn&&(h>.5&&h<1.7||b.v[1]<0&&h<2.2)||!M.bn&&M.rally>1&&b.p[2]<7&&h<2.6&&M.fern(me)<=.5);else if(S=='tt')ok=M.bn==1&&b.p[2]>1.0&&b.v[1]<1.2;else ok=b.p[2]>.25&&M.fern(me)<=.85&&(h<2.75&&h>2.2||h<1.5||len(b.v)>9);
   if(ok){const r=R();if(S=='ten'){if(h>1.95)swing([R()*1.4-.7,-1],9+R()*5);else if(r<.65)swing([R()*1.3-.65,.62],8+R()*5);else if(r<.85)swing([R()*1.4-.7,.12],7+R()*5);else swing([R()-.5,-.6],7+R()*4)}else if(S=='tt')swing([R()*1.2-.6,r<.6?.8:.15],4+R()*6);else if(h>2){if(r<.5)swing([R()*1.4-.7,-1],9+R()*7);else swing([R()-.5,1],8+R()*4)}else swing([R()-.5,1],8+R()*3)}
   else{c.tx=c.tx*.86+(pr[0]-.04)*.14;c.ty=c.ty*.86+Math.min(.8,pr[1]+(S=='ten'?(o.nah?-.05:-.22):.1))*.14}}
  else{c.tx*=.95;c.ty=c.ty*.95-.2*.05}};return st};
