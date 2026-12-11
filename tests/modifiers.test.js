import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { modifierArt } from "../js/modifiers.js";

test("všech 40 modifikátorů odkazuje na jeden z deseti dostupných reliéfů",()=>{
  const deck=JSON.parse(readFileSync(new URL("../tramvaj-karty.json",import.meta.url)));
  const modifiers=deck.filter(card=>card.category==="modifier");
  const urls=new Set(modifiers.map(card=>modifierArt(card.id)));
  assert.equal(modifiers.length,40);
  assert.equal(urls.size,10);
  for(const url of urls) assert.equal(readFileSync(new URL(url)).toString("ascii",8,12),"WEBP");
  assert.equal(modifierArt("bonus_001"),"");
});
