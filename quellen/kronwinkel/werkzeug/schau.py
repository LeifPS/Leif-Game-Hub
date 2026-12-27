import sys,time,json,subprocess,socket
from playwright.sync_api import sync_playwright
w,h=int(sys.argv[1]),int(sys.argv[2]);s=socket.socket()
subprocess.run('cp public/modelle.bin /tmp/v/ 2>/dev/null; [ -f /tmp/modelle_teil.bin ] && cp /tmp/modelle_teil.bin /tmp/v/modelle.bin; cp /tmp/schau.html /tmp/v/; npx esbuild src/schau.js --bundle --format=esm --outfile=/tmp/v/schau.js --log-level=warning',shell=True,cwd='/home/claude/kronwinkel')
if s.connect_ex(('127.0.0.1',8091)): subprocess.Popen(['python3','-m','http.server','8091','-d','/tmp/v','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True);time.sleep(.8)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':w,'height':h});n=[0]
    def log(m):
        if 'ReadPixels' in m.text or '404' in m.text: return
        n[0]+=1
        if n[0]<14: print(m.type,m.text[:900])
    g.on('console',log);g.on('pageerror',lambda e:print('FEHLER',(e.stack or str(e))[:800]));g.goto('http://127.0.0.1:8091/schau.html');g.wait_for_function('window.fertig',timeout=90000);A=sys.argv[3:]
    for i in range(0,len(A),2): t=time.time();r=g.evaluate('(q)=>reihe(q)',json.loads(A[i+1]));g.screenshot(path=f'/tmp/s_{A[i]}.jpg',type='jpeg',quality=88);print(A[i],r,round(time.time()-t,1),'s')
    b.close()
