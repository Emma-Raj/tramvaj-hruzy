import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const cards=JSON.parse(readFileSync(new URL("../tramvaj-karty.json",import.meta.url)));
test("každý model má portrét a každý host také animaci",()=>{
 const guests=cards.filter(card=>card.category==="bonus");
 assert.equal(new Set(guests.map(card=>card.model)).size,11);
 for(const card of cards.filter(card=>card.model)) {
   for(const suffix of card.category==="bonus"?["","-poses"]:[""]) {
     const bytes=readFileSync(new URL("../assets/portraits/"+card.model+suffix+".webp",import.meta.url));
     assert.equal(bytes.toString("ascii",8,12),"WEBP");
   }
 }
});

import {activeGuests,debateVisit,guestSetting} from "../js/guest-visits.js";
function store(){
 const data=new Map();
 return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
}
test("osm hostů bez opakování napříč koly, uložením a novými partiemi",()=>{
 const storage=store(),draws=[];
 for(let round=1;round<=80;round++){
   const game={id:"partie-"+Math.ceil(round/5),round:(round-1)%5+1,activeRole:"judge",category:"debate"};
   const first=debateVisit(game,storage,()=>round%2?.1:.9);draws.push(first.id);
   assert.equal(debateVisit(structuredClone(game),storage).id,first.id);
   assert.equal(game.specialVisit.extra,round%2===1);
   if(game.specialVisit.extra){
     game.specialVisit.index++;
     const next=debateVisit(game,storage);draws.push(next.id);
     assert.equal(debateVisit(structuredClone(game),storage).id,next.id);
   }
 }
 assert.equal(activeGuests.length,8);
 for(let i=0;i<draws.length;i+=8)assert.equal(new Set(draws.slice(i,i+8)).size,Math.min(8,draws.length-i));
 assert.ok(draws.every((id,i)=>activeGuests.includes(id) && id!==draws[i-1]));
});
test("předání, soukromé fáze a vypnutí nevylosují hosta",()=>{
 const storage=store(),game={id:"test",round:1};
 for(const [role,phase] of [[null,"debate"],["team-a","positive"],["judge","decision"],["judge","result"]]){
   Object.assign(game,{activeRole:role,category:phase});
   assert.equal(debateVisit(game,storage),null);
 }
 storage.setItem(guestSetting,"false");Object.assign(game,{activeRole:"judge",category:"debate"});
 assert.equal(debateVisit(game,storage),null);assert.equal(game.specialVisit,undefined);
});
