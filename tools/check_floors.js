// Checks that every Ladder Day floor can be beaten, using the game's own rules.
// Run from the repo root:  python3 tools/extract_engine.py && node tools/check_floors.js
// Small floors get a full search (shortest route). Big furniture walls are too large for that,
// so they get a guided search that heads upward; any route it finds is a real, legal route.
const {NCE:N,NC_ROUNDS}=require('./engine.gen.js');
class Heap{constructor(){this.a=[]}push(p,v){const a=this.a;a.push([p,v]);let i=a.length-1;while(i>0){const j=(i-1)>>1;if(a[j][0]<=a[i][0])break;[a[i],a[j]]=[a[j],a[i]];i=j}}pop(){const a=this.a,t=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let m=i,L=2*i+1,R=L+1;if(L<a.length&&a[L][0]<a[m][0])m=L;if(R<a.length&&a[R][0]<a[m][0])m=R;if(m===i)break;[a[i],a[m]]=[a[m],a[i]];i=m}}return t[1]}get n(){return this.a.length}}
const A=[];for(let d=0;d<4;d++)A.push({t:'mv',d});A.push({t:'grab',d:0});A.push({t:'grab',d:2});
function guided(S,meta,k,lim,w){const c0=N.crop(S,meta,k),tz=c0.p.z+meta[k].h+2,seen=new Set([N.key(c0)]),hp=new Heap();hp.push(0,[c0,0]);let n=0;
 while(hp.n){const[s,g]=hp.pop();if(++n>lim)return 0;for(const a of A){const t=N.clone(s);const r=N.act(t,a);if(r==='none'||t.dead)continue;if(N.floorAt(t)>k)return g+1;const kk=N.key(t);if(seen.has(kk))continue;seen.add(kk);hp.push(g+1+w*(tz-t.p.z)*3,[t,g+1])}}return 0}
let bad=0;
NC_ROUNDS.forEach((F,r)=>{const {s,meta}=N.build(F);
 meta.forEach((m,k)=>{let tag='';for(let x=0;x<7;x++){const c=N.clone(s),X=s.OX+x;if(N.get(c,X,m.Y,m.B+1)||!N.get(c,X,m.Y,m.B))continue;
  c.p={x:X,y:m.Y,z:m.B+1,f:0,hang:-1};let len=0;const big=F[k].h>=5;
  if(!big){const p=N.solve(c,meta,k,4000000,true);len=p?p.length:0;tag='shortest'}
  else{len=guided(c,meta,k,600000,1)||guided(c,meta,k,600000,3);tag='a route of'}
  if(!len){bad++;console.log(`Round ${r+1} floor ${k+1}: NOT solvable starting at column ${x}`)}
  else if(x===3)console.log(`Round ${r+1} floor ${k+1}: ok, ${tag} ${len} moves`)}})});
console.log(bad?`${bad} problem(s) found`:'All floors solvable.');process.exit(bad?1:0);
