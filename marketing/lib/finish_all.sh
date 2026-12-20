#!/bin/bash
# Alle Hooks rendern und alle Videos fertigstellen (TikTok + YouTube).
cd "$(dirname "$0")/.."
python3 - <<'PY'
import json, subprocess
for k, v in json.load(open('lib/hooks.json')).items():
    subprocess.run(['node', 'lib/render.js', 'fx-hook', '--set', json.dumps(v, ensure_ascii=False), '--png', f'fx-out/hook_{k}'], check=True, capture_output=True)
PY
mkdir -p out/final
for k in A2_Eine-Kurve B1_Gegenlenken A3_Gruppe B2_Bremsen-Schraeglage B3_Blickfuehrung C1_Mythos-oder-Fakt C2_Quiz D1_App D2_POV-Sturz D3_Vergleich; do lib/finish.sh out/${k}_9x16.mp4 fx-out/hook_$k tt out/final/${k}_TikTok.mp4; done
for k in A3_Gruppe B2_Bremsen-Schraeglage B3_Blickfuehrung C1_Mythos-oder-Fakt C2_Quiz D1_App D2_POV-Sturz D3_Vergleich; do lib/finish.sh out/${k}_9x16.mp4 fx-out/hook_$k yt out/final/${k}_YouTube.mp4; done
