"""Pulls the climb engine (NCE) and floor data (NC_ROUNDS) out of index.html
into tools/engine.gen.js so the Node tools can use exactly what the game uses.
Run from the repo root:  python3 tools/extract_engine.py"""
import os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(os.path.join(root,'index.html'),encoding='utf-8').read()
a=h.index('const NC_FLOORS=');b=h.index(';\nconst NCE=',a)
c=h.index('const NCE=(()=>{');d=h.index('})();',c)+5
out=h[a:b]+';\n'+h[c:d]+'\nmodule.exports={NCE,NC_ROUNDS};\n'
open(os.path.join(root,'tools','engine.gen.js'),'w',encoding='utf-8').write(out)
print('wrote tools/engine.gen.js')
