import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomGuest } from "../js/guests.js";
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
 for(let i=0;i<21;i++){const guest=randomGuest(cards,()=>0,seen);assert.ok(!seen.includes(guest.id));seen.push(guest.id);}
 assert.equal(seen.length,21);
 assert.ok(randomGuest(cards,()=>0,seen));
});
