"""Validate the design graph and regenerate its linked overview. Run from the site root."""
import json
from pathlib import Path
import subprocess
import textwrap
from xml.etree import ElementTree

dist = Path(__file__).resolve().parents[1] / 'dist'
read_data = r"""
const fs=require('fs'),vm=require('vm');
const source=['roadmap.js','routes.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+
 ';JSON.stringify([campaignPlan,decisionRoutes,[...playableChallenges]])';
console.log(vm.runInNewContext(source));
"""
nodes, routes, playable = json.loads(subprocess.check_output(['node','-e',read_data],cwd=dist))
ids = {node['id'] for node in nodes}
assert len(ids) == len(nodes)
pairs = [(edge['from'],edge['to']) for edge in routes]
assert all(a in ids and b in ids for a,b in pairs)
assert len(routes) == len({(r['from'],r['to'],r['action']) for r in routes})
assert all(all(r.values()) for r in routes)
for node in nodes:
    incoming = {a for a,b in pairs if b==node['id'] and a!=b}
    assert set(node['parents']) == incoming, node['title']
seen = {1}
while True:
    new = seen | {b for a,b in pairs if a in seen}
    if new==seen:
        break
    seen = new
assert seen==ids
dot = ['digraph lattice {','graph [rankdir=LR,bgcolor="#fffdf5",pad=.3,nodesep=.20,ranksep=.6];',
       'node [shape=box,fontname="Helvetica",fontsize=11,margin=".12,.08"];',
       'edge [color="#87958d",arrowsize=.65];']
for n in nodes:
    num = n['id']
    label = f"{num:02}  "+textwrap.fill(n['title'],25)
    style,fill = ('rounded,filled','#d5ead9') if num in playable else ('rounded,dashed,filled','#fffdf5')
    dot.append(f'n{num} [label={json.dumps(label)},style="{style}",fillcolor="{fill}",URL="lattice.html#challenge-{num}",target="_top"];')
for r in routes:
    a,b=r['from'],r['to']
    label = 'label="returns",fontsize=9,' if a==b else ''
    dot.append(f'n{a} -> n{b} [{label}tooltip={json.dumps(r["action"])}];')
dot.append('}')
svg = subprocess.check_output(['dot','-Tsvg'],input='\n'.join(dot).encode())
ElementTree.fromstring(svg)
(dist/'lattice.svg').write_bytes(svg)
print(f'{len(nodes)} reachable challenges, {len(routes)} routes, {sum(a==b for a,b in pairs)} returns.')
