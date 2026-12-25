// Testspieler: bewegt den Zeiger wie ein Mensch
window.mensch=(o={})=>{const F=FL,st={ph:0,log:[],out:[]};const proj=p=>{const c=F.cam,f=norm(sub(c.at,c.eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f),d=sub(p,c.eye),z=dot(d,f),k=Math.tan(c.fov/2),q=innerWidth/innerHeight;return[dot(d,r)/z/k/q,dot(d,u)/z/k,z]};
 let sw=null;const ev0=F.ev;
 st.tick=dt=>{const M=F.M,me=F.me;if(!M||F.mode!='game')return;const b=M.b,ctrl=F.ctrl;
  if(M.phase=='ready'&&M.server==me&&M.time-M.t0>.6){M.toss();const kurz=Math.random()<.5;sw={t:-.10,dir:kurz?[.15,.9]:[.2,1],v:kurz?3.2:11,off:[0,0]}}
  const pr=proj(b.p);
  if(sw){sw.t+=dt;const z=sw.ziel||pr;const X=(z[0]+sw.off[0]*1)+sw.dir[0]*sw.v*sw.t/(1.777*.84),Y=z[1]+sw.off[1]+sw.dir[1]*sw.v*sw.t/.84;ctrl.tx=X;ctrl.ty=Y;if(sw.t>.09)sw=null;return}
  if(M.dran==me&&M.phase=='rally'){const f=M.fern(me),s=1,h=b.p[1];
    const bereit=b.p[2]>.25&&f<=.85&&(h<2.75&&h>2.2||h<1.5||len(b.v)>9);
    if(bereit&&!me.dm){let dir,v;const r=Math.random();if(h>2){if(r<.5){dir=[Math.random()*1.4-.7,-1];v=9+Math.random()*7}else if(r<.7){dir=[Math.random()*1.4-.7,-1];v=3}else{dir=[Math.random()-.5,1];v=8+Math.random()*4}}else if(b.p[2]<3&&r<.5){dir=[Math.random()-.5,.8];v=2.2}else{dir=[Math.random()-.5,1];v=8+Math.random()*3}
      const l=Math.hypot(...dir);dir=dir.map(x=>x/l);sw={t:-.05,dir,v,off:[(Math.random()-.5)*(o.un??.06),(Math.random()-.5)*(o.un??.06)]};}
    else{ctrl.tx+=(pr[0]-ctrl.tx)*.0;ctrl.tx=ctrl.tx*.9+(pr[0]-.05)*.1;ctrl.ty=ctrl.ty*.9+Math.min(.8,pr[1]+.25)*.1}}
  else{ctrl.tx*=.95;ctrl.ty=ctrl.ty*.95-.2*.05}
  if(sw&&!sw.off)sw.off=[0,0]};return st};
