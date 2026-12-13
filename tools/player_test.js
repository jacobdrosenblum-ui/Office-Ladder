// Times three kinds of player against the shredder on each Round 2-3 floor.
// Usage: node tools/player_test.js [round]   (run python3 tools/extract_engine.py first)
// Each player follows the shortest route, with thinking time per move, extra time per pull/drag,
// and wasted moves (wrong steps). Shown: the fastest shredder each player survives, versus the game's speed.
// Target: intermediate survives with at least 40% to spare; amateur survives on a second attempt.
const {NCE:N,NC_ROUNDS}=require('./engine.gen.js');
const src=require('fs').readFileSync(__dirname+'/../index.html','utf8');
const FR=eval(src.match(/const NC_FRATE=(\[[^;]*\]);/)[1]),RT=eval(src.match(/const NC_RATE=(\[[^;]*\]);/)[1]);
// shredder speed-ups from intern deaths already in effect on each floor (Round 2: Ellie .014 on floor 2, Jin .006 on floor 3, Chad .006 on floor 4; Round 3 carries .026 in, Priya .006 floor 1, Marco .006 floor 3)
const BONUS=[[],[0,.014,.020,.026],[.032,.032,.038]];
const AC=[{t:'mv',d:0},{t:'mv',d:1},{t:'mv',d:2},{t:'mv',d:3},{t:'grab',d:0},{t:'grab',d:2},{t:'grab',d:1},{t:'grab',d:3}];
const NM=['U','R','D','L','ZU','ZD','ZR','ZL'];
const DUR={U:.2,D:.19,L:.16,R:.16,ZD:.24,ZU:.22,ZR:.26,ZL:.26};
const P={pro:{think:.35,grab:.3,waste:1.1},intermediate:{think:1.0,grab:1.5,waste:1.5},amateur:{think:1.6,grab:2.5,waste:2.2},'amateur, 2nd try':{think:1.6,grab:2.5,waste:1.4}};
class Heap{constructor(){this.a=[]}push(p,v){const a=this.a;a.push([p,v]);let i=a.length-1;while(i>0){const j=(i-1)>>1;if(a[j][0]<=a[i][0])break;[a[i],a[j]]=[a[j],a[i]];i=j}}
 pop(){const a=this.a,t=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let m=i,L=2*i+1,R=L+1;if(L<a.length&&a[L][0]<a[m][0])m=L;if(R<a.length&&a[R][0]<a[m][0])m=R;if(m===i)break;[a[i],a[m]]=[a[m],a[i]];i=m}}return t[1]}get n(){return this.a.length}}
function route(S,meta,k){const c=N.clone(S),m=meta[k];c.p={x:S.OX+3,y:m.Y,z:m.B+1,f:0,hang:-1};const c0=N.crop(c,meta,k);const tz=c0.p.z+meta[k].h+2,seen=new Set([N.key(c0)]),hp=new Heap();hp.push(0,[c0,0,null]);let n=0;
 while(hp.n){const[s,g,path]=hp.pop();if(++n>400000)return null;for(let a=0;a<8;a++){const t=N.clone(s);const r=N.act(t,AC[a]);if(r==='none'||t.dead)continue;const np=[a,path,t.p.z];
  if(N.floorAt(t)>k){const o=[];let q=np;while(q){o.push([NM[q[0]],q[2]]);q=q[1]}return{z0:c0.p.z,steps:o.reverse()}}const kk=N.key(t);if(seen.has(kk))continue;seen.add(kk);hp.push(g+1+(tz-t.p.z)*3,[t,g+1,np])}}return null}
const only=process.argv[2]!==undefined?+process.argv[2]-1:-1;
NC_ROUNDS.forEach((F,r)=>{if(r===0||(only>=0&&r!==only))return;const {s,meta}=N.build(F);
 F.forEach((f,k)=>{const rate=((FR[r]&&FR[r][k])||RT[r])+(BONUS[r][k]||0);const rt=route(s,meta,k);
  if(!rt){console.log(`Round ${r+1} floor ${k+1}: no route found`);return}
  console.log(`Round ${r+1} floor ${k+1}: ${rt.steps.length} moves, shredder ${rate.toFixed(3)}`);
  for(const [name,m] of Object.entries(P)){let t=0,mx=1e9;for(const [mv,z] of rt.steps){t+=(DUR[mv]+m.think+(mv[0]==='Z'?m.grab:0))*m.waste;mx=Math.min(mx,((z-rt.z0)+3.6)/t)}
   console.log(`   ${name.padEnd(17)} ${Math.round(t)}s, survives up to ${mx.toFixed(3)}: ${mx>=rate?Math.round((mx/rate-1)*100)+'% to spare':'CAUGHT'}`)}})});
