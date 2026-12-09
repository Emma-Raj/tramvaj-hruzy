import test from "node:test";
import assert from "node:assert/strict";
import { PROTOTYPE_CHARACTERS } from "../js/3d/prototype-data.js";

test("3D prototyp obsahuje právě tři ukázkové postavy", () => {
  assert.equal(PROTOTYPE_CHARACTERS.length, 3);
});

test("ukázkové postavy mají jedinečná ID a úplná česká data", () => {
  const ids = new Set(PROTOTYPE_CHARACTERS.map((card) => card.id));
  assert.equal(ids.size, PROTOTYPE_CHARACTERS.length);
  for (const card of PROTOTYPE_CHARACTERS) {
    assert.ok(card.title && card.description && card.category && card.model);
    assert.equal(card.position.length, 3);
  }
});
