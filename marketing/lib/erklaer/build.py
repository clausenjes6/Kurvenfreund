# Baut ein Erklaervideo-scene.js aus B1 (Helfer, Teilen, Ende, Render) + eigenen Szenen.
import sys, re
src = open('b1-gegenlenken/scene.js').read()
name, key_js, scenes_js, map_js, out, endline = sys.argv[1:7]
head, rest = src.split('  // ---------- Szenen ----------', 1)
share = rest[rest.index('  S.share = '):rest.index('  // Zeile -> Szene')]
render = rest[rest.index('  function sceneAt(t)'):]
head = re.sub(r"  const KEY = \[.*?\];\n", open(key_js).read(), head, flags=re.S)
head = head.replace('// Video B1: "Gegenlenken"', '// Video ' + name)
body = head + '  // ---------- Szenen ----------\n  const S = {};\n  const LAST = L.length - 1;\n' + open(scenes_js).read() + share.replace('L[16]', 'L[LAST]').replace("wordT(16,", "wordT(LAST,")
body += '  // Zeile -> Szene\n' + open(map_js).read() + render.replace('L[16]', 'L[LAST]')
open(out, 'w').write(body)
