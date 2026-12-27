# bild.py breite hoehe skript.js : startet das Spiel im Testbrowser und führt ein Skript mit foto('name') aus
import sys,time,subprocess,socket,json
from playwright.sync_api import sync_playwright
w,h=int(sys.argv[1]),int(sys.argv[2]);P='/home/claude/kronwinkel';s=socket.socket()
if '--nobau' not in sys.argv: subprocess.run('npx esbuild src/main.js --bundle --minify --target=es2020 --format=esm --outfile=public/spiel.js --log-level=warning',shell=True,cwd=P,check=True)
if s.connect_ex(('127.0.0.1',8092)): subprocess.Popen(['python3','-m','http.server','8092','-d',P+'/public','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True);time.sleep(.8)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport={'width':w,'height':h});n=[0]
    def log(m):
        if 'ReadPixels' in m.text or '404' in m.text: return
        n[0]+=1
        if n[0]<25: print(m.type,m.text[:1200],flush=True)
    g.on('console',log);g.on('pageerror',lambda e:print('FEHLER',(e.stack or str(e))[:1200],flush=True))
    g.expose_function('knips',lambda name:(g.screenshot(path=f'/tmp/b_{name}.jpg',type='jpeg',quality=86),None)[1])
    g.goto('http://127.0.0.1:8092/'+(next((a[2:] for a in sys.argv if a.startswith('q=')),'')));g.wait_for_function('window.bereit',timeout=25000)
    for z in open(sys.argv[3]).read().split('\n//--\n'):
        t=time.time();name=None
        if z.startswith('//foto '): name,z=z.split('\n',1);name=name[7:].strip()
        r=g.evaluate('(async()=>{'+z+'})()')
        if name: q=g.evaluate('window.foto()');g.screenshot(path=f'/tmp/b_{name}.jpg',type='jpeg',quality=int(__import__('os').environ.get('Q','86')));print(name,r,q,round(time.time()-t,1),'s',flush=True)
        elif r is not None: print(r,flush=True)
    b.close()
