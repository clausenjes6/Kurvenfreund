"""Packt Screenshots als data.js (window.IMG + window.READY). Aufruf: python3 shots2js.py <ordner> name=pfad ..."""
import base64, io, sys, os
from PIL import Image
out = ['window.SHOTS={};']
for a in sys.argv[2:]:
    k, p = a.split('=', 1)
    b = io.BytesIO(); im = Image.open(p)
    if p.endswith('icon-512.png'): im.save(b, 'PNG'); mt = 'png'
    else: im.convert('RGB').save(b, 'JPEG', quality=92); mt = 'jpeg'
    out.append(f"SHOTS['{k}']='data:image/{mt};base64,{base64.b64encode(b.getvalue()).decode()}';")
out.append("window.IMG={};window.READY=Promise.all(Object.keys(SHOTS).map(k=>new Promise(r=>{const i=new Image();i.onload=()=>{IMG[k]=i;r()};i.src=SHOTS[k];})));")
open(os.path.join(sys.argv[1], 'data.js'), 'w').write('\n'.join(out))
