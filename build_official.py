"""Builds official/index.html (no debug menu) from index.html (debug build).
Run from the repo root:  python3 build_official.py"""
import os
root=os.path.dirname(os.path.abspath(__file__))
h=open(os.path.join(root,'index.html'),encoding='utf-8').read()
a=h.index("async function menu(){");b=h.index("return debugJump2(c)}",a)+len("return debugJump2(c)}")
h=h[:a]+"""async function menu(){mode='play';busy=true;$('title').style.display='none';
 const sv=readSave();if(sv){const a=await ask('','!Welcome back.',[sv.v===2?`Continue (saved on Day ${sv.day||1})`:'Continue (after the lunch nap)','New game']);if(a===0)return continueSave(sv)}
 return begin()}"""+h[b:]
a=h.index("window.OLT={");b=h.index("\n",h.index("window.OL={"))
h=h[:a]+h[b+1:]
h=h.replace('<div class="sub">Prologue + Chapter 1</div>','<div class="sub">Chapter 1: Intern</div>')
h=h.replace("<p>Prologue + Chapter 1 (complete, through Ladder Day) · playable prototype</p>","<p>Chapter 1: Intern</p>")
i=h.index('<p class="note">');j=h.index('</p>',i)
h=h[:i]+'<p class="note">Arrows or WASD to move, hold X or Shift to run. Z, Enter or Space to talk, continue and choose. Nap on the cot (top right of the office) to save your game in this browser. On Ladder Day: walk into a block one high to climb it, hold Z + ↓ to pull a drawer or box toward you and Z + ↑ to push it in, ↓ at a ledge lets go, X undoes a move, R resets the floor you\'re on.'+h[j:]
os.makedirs(os.path.join(root,'official'),exist_ok=True)
open(os.path.join(root,'official','index.html'),'w',encoding='utf-8').write(h)
print('wrote official/index.html')
