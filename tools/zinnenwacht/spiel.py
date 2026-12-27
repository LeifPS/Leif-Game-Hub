import sys,time,subprocess,socket,json
from playwright.sync_api import sync_playwright
# spiel.py breite hoehe schritte.txt : Zeilen "js: ..." | "bild name" | "warte sek" | "klick x y" | "sel css"
w,h=int(sys.argv[1]),int(sys.argv[2]); s=socket.socket()
if s.connect_ex(('127.0.0.1',8091)): subprocess.Popen(['python3','-m','http.server','8091','-d','public/zinnenwacht','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True); time.sleep(.8)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']); g=b.new_page(viewport={'width':w,'height':h},has_touch='touch' in sys.argv); z={}
    def log(m):
        t=m.text
        if 'ReadPixels' in t or '404' in t or 'GPU stall' in t: return
        k=t[:70]; z[k]=z.get(k,0)+1
        if z[k]<3 and len(z)<40: print(m.type if m.type!='log' else '',t[:1500],flush=True)
    g.on('console',log); g.on('pageerror',lambda e:print('FEHLER',(e.stack or str(e))[:1200])); g.goto('http://127.0.0.1:8091/index.html'); g.wait_for_function('window.fertig',timeout=120000)
    # Bildschleife von Hand: nur rechnen, wenn ein Bild gebraucht wird
    g.evaluate("""()=>{const a=app;a.auto=false;a.lauf=()=>{};let t=performance.now();a.letzt=t;window.lauf=(sek,n)=>{const z0=a.B.zeichne;a.B.zeichne=()=>{};const k=Math.ceil(sek/.05);for(let i=0;i<k;i++){t+=50;a.letzt=t-50;a.bild(t);}a.B.zeichne=z0;return [a.modus,a.sp?.phase,a.sp?.welle,a.sp?.herzen,a.sp&&Math.round(a.sp.gold)];};window.foto=()=>{for(let i=0;i<40&&a.P.warte.length;i++)a.P.bild(200);t+=16;a.letzt=t-16;a.bild(t);};}""")
    g.add_script_tag(path="tools/zinnenwacht/ui_bot.js");
    for l in open(sys.argv[3]).read().strip().split('\n'):
        l=l.strip()
        if not l or l[0]=='#': continue
        c,_,r=l.partition(' ')
        if c=='js': print('js',str(g.evaluate(r))[:3500],flush=True)
        elif c=='bild': g.evaluate('foto()'); time.sleep(.45); g.screenshot(path=f'/tmp/s_{r}.png',timeout=120000); print('bild',r,flush=True)
        elif c=='lauf': print('lauf',g.evaluate(f'lauf({r})'),flush=True)
        elif c=='warte': time.sleep(float(r))
        elif c=='sel': g.locator(r).first.click(timeout=5000,force=True)
        elif c=='tipp': x,y=map(float,r.split()); g.touchscreen.tap(x,y)
        elif c=='klick': x,y=map(float,r.split()); g.mouse.click(x,y)
        elif c=='maus': x,y=map(float,r.split()); g.mouse.move(x,y)
    b.close()
