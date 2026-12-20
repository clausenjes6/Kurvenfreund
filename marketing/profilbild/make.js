// Erzeugt die Profilbilder (PNG, 1080x1080). Aufruf: node make.js
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const root = path.resolve(__dirname, '..');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Anton;src:url('file://${root}/fonts/Anton-Regular.ttf')}
body{margin:0}</style></head><body><canvas id=c width=1080 height=1080></canvas><script>
const LIME='#C8FF1E';
function draw(variant){
  const c=document.getElementById('c'),x=c.getContext('2d');
  x.setTransform(1,0,0,1,0,0);
  const g=x.createRadialGradient(540,520,60,540,540,760);
  g.addColorStop(0,'#1f2326');g.addColorStop(1,'#060708');
  x.fillStyle=g;x.fillRect(0,0,1080,1080);
  // S-Kurve (Draufsicht): kommt von unten, Rechtskurve, Linkskurve, raus oben
  const P=t=>{ // t 0..1
    const y=1180-t*1280;
    return {x:540+250*Math.sin((t-0.08)*Math.PI*2.05)*Math.sin(Math.PI*Math.min(1,t*1.15)),y};
  };
  const raw=[];for(let i=0;i<=200;i++)raw.push(P(i/200));
  const vis=raw.filter(p=>p.y>0&&p.y<1080);const mid=(Math.min(...vis.map(p=>p.x))+Math.max(...vis.map(p=>p.x)))/2;
  const pts=raw.map(p=>({x:p.x-mid+540,y:p.y}));const P2=t=>{const q=P(t);return {x:q.x-mid+540,y:q.y};};
  const yOff = variant==='wort' ? -70 : 0;
  const sc = variant==='wort' ? 0.78 : 1;
  x.save();if(variant==='wort'){x.beginPath();x.rect(0,0,1080,800);x.clip();}
  x.translate(540,540+yOff);x.scale(sc,sc);x.translate(-540,-540);
  const path=()=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));};
  x.lineCap='round';x.lineJoin='round';
  // Glow
  path();x.strokeStyle=LIME;x.lineWidth=230;x.shadowColor=LIME;x.shadowBlur=70;x.stroke();x.shadowBlur=0;
  // Asphalt
  path();x.strokeStyle='#15171a';x.lineWidth=190;x.stroke();
  // Randlinien
  path();x.strokeStyle=LIME;x.lineWidth=200;x.globalCompositeOperation='destination-over';x.stroke();x.globalCompositeOperation='source-over';
  // Mittellinie
  path();x.strokeStyle='#ffffff';x.lineWidth=16;x.setLineDash([46,40]);x.stroke();x.setLineDash([]);
  // Ideallinie-Punkt (Motorrad)
  const b=P2(0.47);
  x.fillStyle=LIME;x.shadowColor=LIME;x.shadowBlur=40;x.beginPath();x.arc(b.x+40,b.y,30,0,Math.PI*2);x.fill();x.shadowBlur=0;
  x.restore();x.setTransform(1,0,0,1,0,0);
  if(variant==='wort'){
    const f=x.createLinearGradient(0,640,0,805);f.addColorStop(0,'rgba(11,12,13,0)');f.addColorStop(1,'rgba(11,12,13,1)');x.fillStyle=f;x.fillRect(0,640,1080,170);
    x.font='118px Anton';x.textAlign='center';x.textBaseline='middle';
    x.fillStyle=LIME;x.shadowColor=LIME;x.shadowBlur=20;x.fillText('KURVENFREUND.',540,905);x.shadowBlur=0;
  }
  return c.toDataURL('image/png');
}
</script></body></html>`;
(async()=>{
  const tmp=path.join(__dirname,'.page.html');fs.writeFileSync(tmp,html);
  const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+tmp);
  await p.evaluate(()=>document.fonts.load('40px Anton'));
  for(const v of ['kurve','wort']){
    const d=await p.evaluate(v=>draw(v),v);
    fs.writeFileSync(path.join(__dirname,`profilbild_${v}.png`),Buffer.from(d.split(',')[1],'base64'));
  }
  await b.close();fs.unlinkSync(tmp);console.log('ok');
})();
