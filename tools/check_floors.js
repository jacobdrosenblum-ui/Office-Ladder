// Checks that every Ladder Day floor can be beaten, using the game's own rules.
// Run from the repo root:  python3 tools/extract_engine.py && node tools/check_floors.js
const {NCE:N,NC_ROUNDS}=require('./engine.gen.js');
let bad=0;
NC_ROUNDS.forEach((F,r)=>{const {s,meta}=N.build(F);
 meta.forEach((m,k)=>{for(let x=0;x<7;x++){const c=N.clone(s),X=s.OX+x;if(N.get(c,X,m.Y,m.B+1)||!N.get(c,X,m.Y,m.B))continue;
  c.p={x:X,y:m.Y,z:m.B+1,f:0,hang:-1};const p=N.solve(c,meta,k,4000000,true);
  if(!p){bad++;console.log(`Round ${r+1} floor ${k+1}: NOT solvable starting at column ${x}`)}
  else if(x===3)console.log(`Round ${r+1} floor ${k+1}: ok, shortest ${p.length} moves`)}})});
console.log(bad?`${bad} problem(s) found`:'All floors solvable.');process.exit(bad?1:0);
