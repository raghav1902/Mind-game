import * as early from './early.js';
import * as late from './late.js';
import {expertCrossSums,expertLineup} from './expert.js';

export const mechanics=[...early.mechanics,...late.mechanics];
export const engine=w=>w<5?early:late;
export function hash(value){let n=2166136261;for(const ch of String(value)){n=Math.imul(n^ch.charCodeAt(0),16777619)}return n>>>0}
export function levelPlan(id){const world=Math.floor((id-1)/100),local=(id-1)%100;
 const count=Math.min(mechanics[world].length,2+Math.floor(local/4));
 const mechanic=local<mechanics[world].length?local:(hash('type'+id)%count);
 const difficulty=Math.min(3,1+Math.floor((local+world*3)/38));
 return {world,mechanic,difficulty}}
export function fresh(world,mechanic,difficulty,seed,fallback=[],{allowExpert=false}={}){
 if(mechanic==='expert')return expertCrossSums(seed);
 if(allowExpert&&world===3&&difficulty===3&&[1,5,6].includes(mechanic)){
  return expertLineup(seed,mechanics[world][mechanic]);
 }
 const family=engine(world);
 for(let attempt=0;attempt<48;attempt++){
  const actualSeed=hash(seed+'-'+attempt);
  const puzzle=family.generate(world,mechanic,difficulty,actualSeed);
  if(family.validate(puzzle))return puzzle;
 }
 const safe=fallback.find(x=>x.world===world&&x.mechanic===mechanic&&x.difficulty===difficulty&&family.validate(x.puzzle));
 if(safe)return structuredClone(safe.puzzle);
 throw new Error('Puzzle generation failed');
}

