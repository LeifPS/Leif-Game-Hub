# Baut public/symbole.webp (Kacheln 128 px) und src/ui/kacheln.js
import subprocess,time,json,base64,io,os
from PIL import Image
from playwright.sync_api import sync_playwright
P='/home/claude/kronwinkel';subprocess.run('mkdir -p /tmp/sy; cp public/modelle.bin /tmp/sy/; npx esbuild src/symbole.js --bundle --format=esm --outfile=/tmp/sy/s.js --log-level=warning; echo "<script type=module src=s.js></script>" > /tmp/sy/index.html',shell=True,cwd=P,check=True)
L={}
for k,m,o in [('holz','i_holz',{}),('stein','i_stein',{}),('brot','i_brot',{}),('eisen','i_eisen',{}),('gold','i_gold',{'ry':.5,'w':.1}),('stern','i_stern',{'ry':.2,'w':.05})]: L[k]={'d':m,'rand':1.02,**o}
for t in ['wohnhaus','holz','speicher','schmiede','gasthaus','schreibstube','kaserne','schiessplatz','markt','muehle','steinbruch','bogenturm','katapult','frostturm','mauer','tor']:
    for s in '123': L['b_'+t+s]={'d':t+s}
for s in '12345': L['b_schloss'+s]={'d':'schloss'+s,'ry':.35}
for s in '12': L['b_mine'+s]={'d':'mine'+s}; L['b_stall'+s]={'d':'stall'+s}
L['b_kapelle1']={'d':'kapelle1'};L['b_hort1']={'d':'hort1','w':.5};L['b_acker1']={'d':'weizen','w':.2}
for z in ['z_beet','z_bank','z_busch','z_brunnen','z_fahnen','z_statue','z_springbrunnen','z_maibaum','truhe','glocke','feuer','ei','bauplatz','haendlerwagen','grenzbanner','orkzelt']: L[z]={'d':z,'w':.4}
for i,w in enumerate(['w_bogen1','w_bogen2','w_armbrust1','w_armbrust2','w_sonne','w_drache']): L[w]={'d':w,'rx':1.35,'ry':.5,'w':0}
for h in ['brunhild','florin','tilda','anselm','eulalius','isolde','wendelin','roderich','koenig','koenigin','pip']: L['k_'+h]={'f':h,'kopf':{'koenig':1.52,'koenigin':1.52,'eulalius':1.5,'roderich':1.42,'florin':1.4}.get(h,1.3),'px':256,'w':.12,'ry':.32,'rand':1.0}
for o in ['orkling','krieger','speer','schild','schamane','haeuptling','kriegsherrin','orkkoenig']: L['o_'+o]={'f':o,'kopf':1.32,'px':128,'w':.1,'ry':.3}
for o in ['troll','steintroll','wolfsreiter','fledermaus','drache','ramme','babydrache','ritter']: L['o_'+o]={'f':o,'w':.2,'ry':.5,**({'clip':'flug'} if o in('fledermaus',) else {})}
for o in ['schwert1','schwert2','schwert3','bogen1','bogen2','bogen3']: L['t_'+o]={'f':o,'w':.2,'ry':.45}
s=subprocess.Popen(['python3','-m','http.server','8093','-d','/tmp/sy','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7);B={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page();g.on('pageerror',lambda e:print('FEHLER',str(e)[:500]));g.goto('http://127.0.0.1:8093/');g.wait_for_function('window.fertig',timeout=90000)
    for k,q in L.items(): B[k]=Image.open(io.BytesIO(base64.b64decode(g.evaluate('(q)=>symbol(q)',q).split(',')[1]))).convert('RGBA')
    b.close()
s.kill();gr=[k for k in B if B[k].width==256];kl=[k for k in B if B[k].width==128];W=16;h=((len(gr)+7)//8)*2+(len(kl)+W-1)//W;im=Image.new('RGBA',(W*128,h*128));K={}
for i,k in enumerate(gr): x,y=(i%8)*2,(i//8)*2;im.paste(B[k],(x*128,y*128));K[k]=[x,y,2]
o=((len(gr)+7)//8)*2
for i,k in enumerate(kl): x,y=i%W,o+i//W;im.paste(B[k],(x*128,y*128));K[k]=[x,y,1]
im.save(P+'/public/symbole.webp',quality=88,method=5);os.makedirs(P+'/src/ui',exist_ok=True);open(P+'/src/ui/kacheln.js','w').write(f'// Von werkzeug/symbole.py erzeugt\nexport const B={W},H={h},K='+json.dumps(K,separators=(',',':'))+';\n');bg=Image.new('RGBA',im.size,(120,150,120,255));bg.alpha_composite(im);bg.convert('RGB').resize((1024,h*64)).save('/tmp/sy.jpg');print(len(B),im.size,os.path.getsize(P+'/public/symbole.webp')//1000,'kB')
