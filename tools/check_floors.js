// Checks that every Ladder Day floor can be beaten, using the game's own rules.
// Run from the repo root:  python3 tools/extract_engine.py && node tools/check_floors.js
// Small floors: full search (shortest route). Big floors: a guided search that climbs level by level,
// keeping several options per level. Any route it finds is a real, legal route.
// Floors with an open floor in front of the wall are solved from the middle column; every other
// column only has to be able to walk there, since walking on the open floor changes nothing.
const {NCE:N,NC_ROUNDS}=require('./engine.gen.js');
class Heap{constructor(){this.a=[]}push(p,v){const a=this.a;a.push([p,v]);let i=a.length-1;while(i>0){const j=(i-1)>>1;if(a[j][0]<=a[i][0])break;[a[i],a[j]]=[a[j],a[i]];i=j}}pop(){const a=this.a,t=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let m=i,L=2*i+1,R=L+1;if(L<a.length&&a[L][0]<a[m][0])m=L;if(R<a.length&&a[R][0]<a[m][0])m=R;if(m===i)break;[a[i],a[m]]=[a[m],a[i]];i=m}}return t[1]}get n(){return this.a.length}}
const A=[];for(let d=0;d<4;d++)A.push({t:'mv',d});A.push({t:'grab',d:0});A.push({t:'grab',d:2});A.push({t:'grab',d:1});A.push({t:'grab',d:3});
function sub(c0,goal,lim,K,tz){const seen=new Set([N.key(c0)]);const hp=new Heap();hp.push(0,[c0,0]);let n=0;const out=[];
 while(hp.n&&out.length<K){const[s,g]=hp.pop();if(++n>lim)break;for(const a of A){const t=N.clone(s);const r=N.act(t,a);if(r==='none'||t.dead)continue;const k=N.key(t);if(seen.has(k))continue;seen.add(k);
  if(goal(t)){out.push({s:t,g:g+1});continue}hp.push(g+1+(tz-t.p.z)*2,[t,g+1])}}return out}
function beam(S,meta,k,B=8,lim=30000,K=4){const c0=N.crop(S,meta,k),z0=c0.p.z,h=meta[k].h;let bm=[{s:c0,g:0}];
 for(let lv=1;;lv++){const tgt=z0+lv,last=lv>h;const goal=last?(t=>N.floorAt(t)>k):(t=>t.p.hang<0&&t.p.z>=tgt);const nb=[],seen=new Set();
  for(const b of bm)for(const r of sub(b.s,goal,lim,K,tgt+1)){const kk=N.key(r.s);if(seen.has(kk))continue;seen.add(kk);nb.push({s:r.s,g:b.g+r.g})}
  if(!nb.length)return 0;nb.sort((a,b)=>a.g-b.g);if(last)return nb[0].g;bm=[];const st=Math.max(1,Math.floor(nb.length/B));for(let i=0;i<nb.length&&bm.length<B;i+=st)bm.push(nb[i])}}
function narrowOk(S,meta,k,a,lim){const c0=N.crop(S,meta,k),OX=c0.OX,tz=c0.p.z+meta[k].h+2,seen=new Set([N.key(c0)]),hp=new Heap();hp.push(0,[c0,0]);let n=0;
 while(hp.n){const[s,g]=hp.pop();if(++n>lim)return false;for(let i=0;i<8;i++){if(i>=5){const x=s.p.x-OX;if(x<a||x>a+2)continue;if(i>=6){const nx=x+(i===6?1:-1);if(nx<a||nx>a+2)continue}}const t=N.clone(s);const r=N.act(t,A[i]);if(r==='none'||t.dead)continue;if(N.floorAt(t)>k)return true;const kk=N.key(t);if(seen.has(kk))continue;seen.add(kk);hp.push(g+1+(tz-t.p.z)*3,[t,g+1])}}return false}
function astar(S,meta,k,lim){const c0=N.crop(S,meta,k),tz=c0.p.z+meta[k].h+2,seen=new Set([N.key(c0)]),hp=new Heap();hp.push(0,[c0,0]);let n=0;
 while(hp.n){const[s,g]=hp.pop();if(++n>lim)return 0;for(const a of A){const t=N.clone(s);const r=N.act(t,a);if(r==='none'||t.dead)continue;if(N.floorAt(t)>k)return g+1;const kk=N.key(t);if(seen.has(kk))continue;seen.add(kk);hp.push(g+1+(tz-t.p.z)*3,[t,g+1])}}return 0}
function walkTo(c,X,Y){const seen=new Set();let q=[c];while(q.length){const nq=[];for(const s of q){if(s.p.x===X&&s.p.y===Y)return true;for(let d=0;d<4;d++){const t=N.clone(s);const r=N.act(t,A[d]);if(r!=='walk'&&r!=='turn')continue;const kk=t.p.x+','+t.p.y;if(seen.has(kk))continue;seen.add(kk);nq.push(t)}}q=nq}return false}
let bad=0;
const ONLY=process.argv[2]!==undefined?+process.argv[2]:-1;
NC_ROUNDS.forEach((F,r)=>{if(ONLY>=0&&r!==ONLY)return;const {s,meta}=N.build(F);
 meta.forEach((m,k)=>{const f=F[k];const open=f.L.every(l=>l.slice(0,4).every(row=>row==='.......'));
  if(open){const c=N.clone(s);c.p={x:s.OX+3,y:m.Y,z:m.B+1,f:0,hang:-1};const len=beam(c,meta,k)||beam(c,meta,k,14,60000,6)||astar(c,meta,k,300000);
   if(!len){bad++;console.log(`Round ${r+1} floor ${k+1}: NOT solvable from the middle`);return}
   for(let x=0;x<7;x++){const c2=N.clone(s);c2.p={x:s.OX+x,y:m.Y,z:m.B+1,f:0,hang:-1};if(!walkTo(c2,s.OX+3,m.Y)){bad++;console.log(`Round ${r+1} floor ${k+1}: column ${x} can't walk to the middle`)}}
   const narrow=[];for(let a=0;a<=4;a++){const c3=N.clone(s);c3.p={x:s.OX+a+1,y:m.Y,z:m.B+1,f:0,hang:-1};if(narrowOk(c3,meta,k,a,f.h<=5?150000:60000))narrow.push(`${a+1}-${a+3}`)}
   if(narrow.length){bad++;console.log(`Round ${r+1} floor ${k+1}: STRAIGHT CLIMB: can be beaten pulling only in columns ${narrow.join(', ')}`);return}
   console.log(`Round ${r+1} floor ${k+1}: ok, a route of ${len} moves, needs more than 3 neighbouring columns`);return}
  for(let x=0;x<7;x++){const c=N.clone(s),X=s.OX+x;if(N.get(c,X,m.Y,m.B+1)||!N.get(c,X,m.Y,m.B))continue;
   c.p={x:X,y:m.Y,z:m.B+1,f:0,hang:-1};const p=N.solve(c,meta,k,4000000,true);
   if(!p){bad++;console.log(`Round ${r+1} floor ${k+1}: NOT solvable starting at column ${x}`)}
   else if(x===3)console.log(`Round ${r+1} floor ${k+1}: ok, shortest ${p.length} moves`)}})});
console.log(bad?`${bad} problem(s) found`:'All floors solvable.');process.exit(bad?1:0);
