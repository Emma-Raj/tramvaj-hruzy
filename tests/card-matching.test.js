import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {portraitKey} from "../js/portrait.js";
import {validateDeck,renderableFigure} from "../js/demo.js";
const deck=validateDeck(JSON.parse(readFileSync(new URL("../tramvaj-karty.json",import.meta.url))));
test("všech 80 obsazení má vlastní dostupný portrét a shodný vzhled na obou kolejích",()=>{
  const keys=new Set();
  for(const card of deck.filter(c=>["positive","negative"].includes(c.category))){
    const key=portraitKey(card);
    assert.ok(existsSync(new URL("../assets/portraits/"+key+".webp",import.meta.url)));
    assert.ok(!keys.has(key),card.id);
    keys.add(key);
    for(const slot of ["team-a-0","team-b-2"]){
      const figure=renderableFigure({...card,slot});
      assert.equal(figure.model,card.model);
      assert.equal(portraitKey(figure),key);
    }
  }
  assert.equal(keys.size,80);
});
