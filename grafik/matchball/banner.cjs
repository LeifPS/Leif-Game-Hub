// Hub-Banner (2000x400): drei Schläge nebeneinander (hero.cjs), dazu der Titel. node banner.cjs ziel.png  (schreibt auch ziel-ohne.png)
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), { execFileSync } = require('child_process'), fs = require('fs'), T = '/tmp/mbb/', Z = process.argv[2]; fs.mkdirSync(T, { recursive: true });
const K = { tt: { eye: [-1.05, .05, 1.85], at: [-.06, -.10, .1], fov: .50 }, bad: { eye: [-1.35, .25, 2.9], at: [-.22, .42, 0], fov: .56 }, ten: { eye: [-1.7, .15, 2.9], at: [-.12, .44, 0], fov: .60 } };
if (!process.env.NURSATZ) for (const s in K) execFileSync('node', [__dirname + '/hero.cjs', s, T + s + '.png', '700', '400'], { env: { ...process.env, DSF: '2', K: JSON.stringify(K[s]) }, stdio: 'inherit' });
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 2000, height: 400 } }), d = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
  const u = (s) => d(T + s + '.png', 'image/png');
  fs.writeFileSync(T + 'b.html', `<style>@font-face{font-family:A;src:url(${d(__dirname + '/../../public/fonts/anton-400.woff2', 'font/woff2')})}*{margin:0}body{width:2000px;height:400px;overflow:hidden;background:#0a0d14;position:relative}i,b{position:absolute;display:block}
i.p{top:0;height:400px;width:570px;background-size:auto 400px;background-position:50% 50%;clip-path:polygon(84px 0,100% 0,calc(100% - 84px) 100%,0 100%)}
b{left:92px;top:106px;font:400 150px/1 A;letter-spacing:.004em;background:linear-gradient(180deg,#fff 40%,#ffd9c2 100%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #0007) drop-shadow(0 10px 18px #0008)}
i.l{left:94px;top:290px;height:8px;transform:skewX(-12deg)}</style><i style="inset:0;background:linear-gradient(100deg,#141a26 0,#0a0d14 40%)"></i>
<i class=p style="left:640px;width:520px;background-image:url(${u('tt')});background-position:${process.env.X1 || '50%'} 50%"></i><i class=p style="left:1084px;width:520px;background-image:url(${u('bad')});background-position:${process.env.X2 || '50%'} 50%"></i><i class=p style="left:1528px;width:556px;background-image:url(${u('ten')});background-position:${process.env.X3 || '50%'} 50%"></i>
<i style="left:0;top:0;width:1000px;height:400px;background:linear-gradient(90deg,#0a0d14 66%,#0a0d1460 76%,#0a0d1400)"></i><b>Matchball</b><i class=l style="width:164px;background:#22d3ee"></i><i class=l style="left:268px;width:164px;background:#ffcf3f"></i><i class=l style="left:442px;width:164px;background:#e2703a"></i>`); await pg.goto('file://' + T + 'b.html');
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300); await pg.screenshot({ path: Z }); await pg.evaluate(() => document.querySelectorAll('b,i.l').forEach((e) => e.remove())); await pg.screenshot({ path: Z.replace('.png', '-ohne.png') }); await b.close();
})();
