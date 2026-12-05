import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fresh,levelPlan,engine,mechanics} from './dist/engine.js';
import {worlds} from './dist/ui.js';
const fingerprint=p=>JSON.stringify([p.kind,p.columns,p.tiles,p.objective,p.answer,p.gridRule]);
const seen=new Set(), shapes=new Set(), levels=[], coverage=new Set();
const report={generated:0,validated:0,duplicates:0,unsolvable:0,invalidSolutions:0,difficulty:{},categories:{},structuralFamilies:0,mechanics:0};
const write=process.argv.includes('--write');
const existing=write?null:JSON.parse(fs.readFileSync(new URL('./dist/campaign.json',import.meta.url),'utf8'));
for(let id=1;id<=1200;id++){
 const {world,mechanic,difficulty}=levelPlan(id);
 let candidate;
 for(let attempt=0;attempt<100;attempt++){
  const puzzle=fresh(world,mechanic,difficulty,'mindfinity-v1/'+id+'/'+attempt);
  if(!seen.has(fingerprint(puzzle))){candidate=puzzle;break}
 }
 assert(candidate,'Unique puzzle generation exhausted at '+id);
 const item={id,world,mechanic,difficulty,puzzle:candidate};
 if(!write)assert.deepEqual(existing[id-1],item);
 seen.add(fingerprint(candidate));coverage.add(world+'/'+mechanic);
 shapes.add(JSON.stringify([world,mechanic,candidate.columns,candidate.tiles.map(t=>t===null?'?':t==='#'?'#':'.').join('')]));
 assert(engine(world).validate(candidate),'Invalid solution at '+id);
 levels.push(item);report.generated++;report.validated++;
 report.difficulty[difficulty]=(report.difficulty[difficulty]||0)+1;
 report.categories[worlds[world]]=(report.categories[worlds[world]]||0)+1;
}
report.structuralFamilies=shapes.size;report.mechanics=coverage.size;
assert.equal(coverage.size,mechanics.flat().length);
if(write){fs.writeFileSync(new URL('./dist/campaign.json',import.meta.url),JSON.stringify(levels));fs.writeFileSync(new URL('./validation-report.json',import.meta.url),JSON.stringify(report,null,2))}
else {assert.equal(existing.length,1200);assert.deepEqual(report,JSON.parse(fs.readFileSync(new URL('./validation-report.json',import.meta.url))))}
console.log(JSON.stringify(report,null,2));
