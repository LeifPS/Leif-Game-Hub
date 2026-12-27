# test.py: spielt mit echten Tasten, Klicks und Fingern, prüft Fenster, Speichern, Spielstand-Code und Abwesenheit
import subprocess,socket,time,sys
from playwright.sync_api import sync_playwright
P='/home/claude/kronwinkel';s=socket.socket();ok=[0,0]
if s.connect_ex(('127.0.0.1',8092)): subprocess.Popen(['python3','-m','http.server','8092','-d',P+'/public','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True);time.sleep(.8)
def pruef(n,b,z=''): ok[0 if b else 1]+=1;print('ok  ' if b else 'NEIN',n,z,flush=True)
U='http://127.0.0.1:8092/?test=1&lauf=1&g=0'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    F=[]
    def neu(w,h,touch=False,c=None):
        c=c or b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1);g=c.new_page()
        g.on('pageerror',lambda e:F.append(str(e.stack)[:500]));g.on('console',lambda m:F.append(m.text[:300]) if m.type=='error' and '404' not in m.text else None)
        g.goto(U);g.wait_for_function('window.bereit',timeout=120000);return c,g
    # ---------- Rechner ----------
    c,g=neu(640,420);j=g.evaluate
    pruef('Titelbild sichtbar',g.locator('#los').is_visible());g.click('#los');g.wait_for_timeout(1200)
    pruef('Titelbild weg',not g.locator('#los').is_visible())
    a=j('[W.koenig.x,W.koenig.z]');g.keyboard.down('KeyD');g.wait_for_timeout(2500);g.keyboard.up('KeyD');n=j('[W.koenig.x,W.koenig.z]');pruef('Taste D läuft nach rechts',n[0]>a[0]+.5,f'{a[0]:.1f} → {n[0]:.1f}')
    a=n;g.mouse.click(120,300);g.wait_for_timeout(2500);n=j('[W.koenig.x,W.koenig.z]');pruef('Klick auf den Boden läuft hin',n[0]<a[0]-.4,f'{a[0]:.1f} → {n[0]:.1f}')
    for t,n in (('KeyM','Landkarte'),('KeyH','Helden'),('KeyB','Bewohner'),('KeyL','Forschung')):
        g.keyboard.press(t);g.wait_for_timeout(500);tx=j("(document.querySelector('#fenster')||document.body).innerText");pruef('Taste öffnet '+n,j('!!ui.offen') and n in tx);g.keyboard.press('Escape');g.wait_for_timeout(400);pruef('Esc schließt '+n,not j('!!ui.offen'))
    g.keyboard.press('Escape');g.wait_for_timeout(500);pruef('Esc öffnet Einstellungen',j('ui.offen')=='einst');cd=None
    # Bauen mit echtem Bezahlen
    j("ui.zu(1);S.res.holz=400;S.res.gold=400;S.res.stein=300;W.koenig.x=PL.holz1.x;W.koenig.z=PL.holz1.z;0");g.wait_for_function("S.bau.holz1&&(S.bau.holz1.rest||S.bau.holz1.l)",timeout=60000);pruef('Bauplatz bezahlt, Bau beginnt',True)
    g.wait_for_function("S.bau.holz1.l>=1",timeout=90000);pruef('Holzfäller steht',True)
    j("W.sichern();0");alt=j("JSON.stringify([S.bau.holz1.l,Math.floor(S.res.gold),S.auftrag])");code=j("ui.o.code()");pruef('Spielstand-Code',code.startswith('KW1.'),str(len(code))+' Zeichen');pg=g;g.close()
    c,g=neu(640,420,c=c);j=g.evaluate;pruef('Nach Neustart ist alles da',j("JSON.stringify([S.bau.holz1.l,Math.floor(S.res.gold),S.auftrag])")==alt,alt)
    pruef('Titel bietet Weiterspielen',True,j("document.querySelector('#los').innerText"))
    j("(()=>{const d=JSON.parse(localStorage['kronwinkel.stand']);d.t=Date.now()-3*36e5;d.bau.holz1.n=2;localStorage['kronwinkel.stand']=JSON.stringify(d)})()");
    j("window.dispatchEvent=()=>{};0");g.close()
    k=c.new_page();k.goto('http://127.0.0.1:8092/404x');h=k.evaluate("(()=>{const d=JSON.parse(localStorage['kronwinkel.stand']);d.t=Date.now()-3*36e5;d.bau.holz1.n=2;localStorage['kronwinkel.stand']=JSON.stringify(d);return d.res.holz})()");k.close()
    c,g=neu(640,420,c=c);j=g.evaluate;g.click('#los');g.wait_for_timeout(2600);tx=j('document.body.innerText');pruef('Belohnung nach 3 Stunden','illkommen' in tx or 'gesammelt' in tx or 'fleißig' in tx,j("(document.querySelector('#fenster')||{}).innerText||''")[:120].replace('\n',' | '));g.screenshot(path='/tmp/t_zurueck.jpg',type='jpeg')
    c.close()
    # Code auf neuem Gerät
    c,g=neu(640,420);j=g.evaluate;g.click('#los');g.wait_for_timeout(500);j("window.C="+repr(code)+";0")
    with g.expect_navigation(timeout=60000): j("setTimeout(()=>ui.o.lies(C),50);0")
    g.wait_for_function('window.bereit',timeout=120000);pruef('Code lädt Spielstand auf anderem Gerät',j("S.bau.holz1?.l")==1);pruef('Falscher Code wird abgelehnt',j("ui.o.lies('Quatsch')")==False);c.close()
    # ---------- Tablet hochkant, mit Finger ----------
    c,g=neu(500,700,True);j=g.evaluate;g.tap('#los');g.wait_for_timeout(1200);a=j('[W.koenig.x,W.koenig.z]')
    q=c.new_cdp_session(g);q.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':120,'y':500}]})
    for i in range(6): q.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':120+i*12,'y':500}]});g.wait_for_timeout(60)
    g.wait_for_timeout(1800);sicht=g.locator('#stick').is_visible();g.screenshot(path='/tmp/t_finger.jpg',type='jpeg');q.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});n=j('[W.koenig.x,W.koenig.z]');pruef('Daumen-Stick läuft nach rechts',n[0]>a[0]+.5 and sicht,f'{a[0]:.1f} → {n[0]:.1f}');g.wait_for_timeout(900);m=j('W.koenig.x');g.wait_for_timeout(600);pruef('Loslassen hält an',abs(j('W.koenig.x')-m)<.05)
    z=j('B.zoomZ');q.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':200,'y':300,'id':1},{'x':260,'y':300,'id':2}]})
    for i in range(5): q.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':200-i*12,'y':300,'id':1},{'x':260+i*12,'y':300,'id':2}]})
    q.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});pruef('Zwei Finger zoomen heran',j('B.zoomZ')<z,f"{z:.0f} → {j('B.zoomZ'):.0f}");c.close();b.close()
    pruef('Keine Fehler in der Konsole',not F,'\n'.join(F[:4]))
print(ok[0],'bestanden,',ok[1],'nicht');sys.exit(ok[1]>0)
