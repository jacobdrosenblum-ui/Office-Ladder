// Generates candidate Round 2/3 floors with archive boxes and keeps the ones the solver can beat.
// Run from the repo root:  python3 tools/extract_engine.py && node tools/gen_floors.js <round 1|2> <seconds> [seed]
// Writes tools/candidates_<round>.json.
const N=require('./engine.gen.js').NCE;const round=+process.argv[2],budget=+process.argv[3]*1000,seed0=+process.argv[4]||1;
function rnd(seed){return()=>(seed=(seed*16807)%2147483647)/2147483647}
const out=[];const t0=Date.now();let seed=seed0,tried=0,solv=0;
while(Date.now()-t0<budget){const r=rnd(seed++*7919+round*104729+911);tried++;
 const a=r()<.5?2:3,h=Math.min(5,a+2+(r()<.5?1:0)),d=6,r2=4;const g={};const set=(x,y,z,c)=>{if(z>=1)g[x+','+y+','+z]=c};const get=(x,y,z)=>g[x+','+y+','+z]||'.';
 for(let x=0;x<7;x++){for(let z=1;z<=a;z++){set(x,2,z,'R');set(x,3,z,'R')}for(let y=4;y<6;y++)for(let z=1;z<=h;z++)set(x,y,z,'R')}
 const wc=r()<.5?[2,3,4]:[1,2,3,4,5];
 for(const x of wc){for(let z=1;z<=a;z++)if(r()<.35)set(x,2,z,'C');for(let z=a+1;z<=h;z++)if(r()<.35)set(x,4,z,'C')}
 const nb=2+(r()*3|0);let placed=0,tries=0;
 while(placed<nb&&tries<20){tries++;const x=wc[r()*wc.length|0],kind=r();
  if(kind<.3){let z=1;while(get(x,1,z)!=='.'&&z<4)z++;if(z<=3&&!(x===3&&z===1)){set(x,1,z,'B');placed++}}
  else if(kind<.55){let z=a+1;while(get(x,3,z)!=='.'&&z<h)z++;if(z<=h){set(x,3,z,'B');placed++}}
  else if(kind<.75){const z=1+(r()*a|0);if(get(x,2,z)!=='.'){set(x,2,z,'B');set(x,3,z,r()<.6?'C':'R');placed++}}
  else{const z=a+1+(r()*(h-a)|0);if(get(x,4,z)!=='.'){set(x,4,z,'B');set(x,5,z,r()<.6?'C':'R');placed++}}}
 if(round===1&&r()<.4){const x=wc[r()*wc.length|0];if(get(x,1,1)==='.'&&x!==3)set(x,1,1,'K')}
 const L=[];for(let z=1;z<=h;z++){const rows=[];for(let y=0;y<d;y++){let row='';for(let x=0;x<7;x++)row+=get(x,y,z);rows.push(row)}L.push(rows)}
 const F=[{d,h,L}];const {s,meta}=N.build(F);if(N.get(s,s.p.x,s.p.y,s.p.z))continue;
 const path=N.solve(s,meta,0,40000,true);if(!path)continue;solv++;
 const c=N.clone(s);let bm=0,bf=0,pulls=0,max2=0,crum=0,hang=0;for(const mv of path){const a2=mv[0]==='Z'?{t:'grab',d:'URDL'.indexOf(mv[1])}:{t:'mv',d:'URDL'.indexOf(mv)};const rr=N.act(c,a2);if(rr[0]==='b'&&rr!=='bump')bm++;if(rr==='pull'||rr==='pullhang')pulls++;if(rr==='pullhang'||rr==='hang'||rr==='bpullhang')hang=1;for(const e of c.ev){if(e[0]==='bfall')bf++;if(e[0]==='crumble')crum=1}c.ev=[];for(const q of c.cab)if(q.n>=2)max2=1}
 const lo=round===1?12:16,hi=round===1?22:28;if(path.length<lo||path.length>hi)continue;
 if(bm<(round===1?1:2)||bf<1)continue;if(round===2&&pulls<1)continue;
 const key=JSON.stringify(L);if(out.some(o=>o.key===key))continue;
 out.push({key,d,h,L,len:path.length,bm,bf,pulls,max2,crum,hang,path:path.join(' ')})}
require('fs').writeFileSync(__dirname+'/candidates_'+round+'.json',JSON.stringify(out));
console.log('round',round,'tried',tried,'solv',solv,'kept',out.length);
const hist={};for(const o of out){const k=o.len+'b'+o.bm+'f'+(o.bf>2?'3+':o.bf)+'p'+o.pulls+(o.max2?'B':'')+(o.crum?'D':'')+(o.hang?'H':'');hist[k]=(hist[k]||0)+1}
console.log(Object.entries(hist).sort((a,b)=>parseInt(a[0])-parseInt(b[0])).map(e=>e.join(':')).join(' '));
