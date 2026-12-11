import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomGuest, assignGuest } from "../js/guests.js";
const cards=JSON.parse(readFileSync(new URL("../tramvaj-karty.json",import.meta.url)));
test("hosté jsou výhradně bonusové osobnosti a výběr nemění databázi",()=>{
  const original=JSON.stringify(cards);
  assert.ok(cards.some(c=>c.title==="Ewa Farna"&&c.category==="bonus"));
  assert.ok(cards.some(c=>c.title==="Petr Pavel"&&c.category==="bonus"));
  for(const random of [()=>0,()=>.5,()=>.999]) assert.equal(randomGuest(cards,random).category,"bonus");
  assert.equal(JSON.stringify(cards),original);
  assert.equal(randomGuest([]),null);
});

test("hosté se v jednom cyklu neopakují",()=>{
 const seen=[];
 for(let i=0;i<11;i++){const guest=randomGuest(cards,()=>0,seen);assert.ok(!seen.includes(guest.id));seen.push(guest.id);}
 assert.equal(seen.length,11);
 assert.ok(randomGuest(cards,()=>0,seen));
});

test("první tři přestávky, obnova výsledku a další cyklus",()=>{
 for(const rand of [0,.45,.999]) {
   const game={guestSeen:["bonus_020"],guest:{id:"bonus_020"}};
   const sequence=[];
   for(let round=0;round<12;round++) {
     const card=assignGuest(game,cards,()=>rand);
     assert.equal(assignGuest(game,cards,()=>0).id,card.id);
     sequence.push(card.id);
     delete game.guest;
   }
   assert.deepEqual(sequence.slice(0,3).sort(),["bonus_001","bonus_002","bonus_021"]);
   assert.equal(new Set(sequence.slice(0,11)).size,11);
   assert.ok(sequence.slice(0,3).includes(sequence[11]));
 }
});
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

test("starší výsledek převezme nový portrét a doplní chybějící historii",()=>{
  const game={guest:{id:"bonus_021",model:null},guestSeen:["bonus_020"]};
  assert.equal(assignGuest(game,cards).model,"filip");
  assert.deepEqual(game.guestSeen,["bonus_021"]);
  delete game.guest;
  assert.notEqual(assignGuest(game,cards).id,"bonus_021");
});
