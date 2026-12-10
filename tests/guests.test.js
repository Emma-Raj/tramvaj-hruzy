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
