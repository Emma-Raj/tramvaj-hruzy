import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createDemo, validateDeck, playCard, decide, figures, draw, endDebate, modelAppearance, renderableFigure } from "../js/demo.js";
import { getRoleView, requestRole, revealPendingRole, ROLES } from "../js/game.js";

const deck = JSON.parse(readFileSync(new URL("../tramvaj-karty.json", import.meta.url), "utf8"));

test("dodaný balíček má platné kategorie, modely a unikátní ID", () => {
  assert.equal(validateDeck(deck).length, 131);
  assert.throws(() => validateDeck(deck.slice(1)));
});

test("celé kolo se třemi kartami na nabídku a s dalšími modifikátory", () => {
  const { TEAM_A, TEAM_B, JUDGE } = ROLES;
  let game = createDemo({ sizeA: 6, sizeB: 6,supportCards:false }, validateDeck(deck), () => .5);
  assert.equal(figures(game).length, 2);
  assert.equal(game.offers[TEAM_A].modifier.length, 4);
  assert.equal(game.offers[TEAM_B].modifier.length, 4);
  const turns = [];
  while (game.category !== "debate") {
    assert.equal("privateHand" in getRoleView(game), false);
    game = revealPendingRole(game);
    while (game.activeRole) {
      const offer = getRoleView(game).privateHand;
      assert.equal(offer.filter(c=>c.category===game.category).length, 3);
      assert.equal(new Set(offer.map(card => card.id)).size, offer.length);
      const [card] = offer;
      const role = game.activeRole;
      turns.push(card.category);
      const other = role === TEAM_A ? TEAM_B : TEAM_A;
      assert.equal(playCard(game, "neexistující", other + "-2"), false);
      assert.equal(playCard(game, card.id, "neplatný cíl"), false);
      const target = card.category === "modifier" ? figures(game)[0].id : undefined;
      if (card.category === "positive") assert.equal(playCard(game, card.id, other + "-1"), false);
      assert.equal(playCard(game, card.id, target), true);
      if (card.category !== "modifier") {
        const track = card.category === "positive" ? role : other;
        assert.ok(game.publicTracks[track].some(figure => figure.id === card.id));
        const slots = figures(game).map(figure => figure.slot);
        assert.equal(new Set(slots).size, slots.length);
      }
      assert.equal(playCard(game, card.id, target), false);
    }
  }
  assert.deepEqual(turns, ["positive", "positive", "negative", "negative", ...Array(8).fill("modifier")]);
  assert.equal(figures(game).length, 6);
  assert.equal(figures(game)[0].modifiers.length, 8);
  assert.equal(game.piles.modifier.discard.length, 16);
  game = revealPendingRole(game);
  assert.equal(game.activeRole, JUDGE);
  assert.equal("privateHand" in getRoleView(game), false);
  assert.equal(decide(game, TEAM_A), false);
  assert.equal(endDebate(game), true);
  assert.equal(decide(game, TEAM_B), true);
  assert.equal(decide(game, TEAM_A), false);
  for (const [category,pile] of Object.entries(game.piles)) assert.equal(pile.deck.length + pile.discard.length, category==="bonus" ? 8 : 40);
});

test("prázdný dobírací balíček znovu zamíchá odhozené karty", () => {
  const pile = { deck: [], discard: ["a", "b", "c"] };
  const cards = Array.from({ length: 3 }, () => draw(pile, () => 0));
  assert.deepEqual(cards, ["a", "c", "b"]);
  assert.deepEqual(pile.discard, []);
});

test("figurky D2 mají stejný model v náhledu karty i na stanovišti", () => {
  for (const model of new Set(deck.filter(card => card.category !== "bonus").map(card => card.model).filter(Boolean))) {
    const card = deck.find(entry => entry.model === model);
    assert.equal(modelAppearance(card).model, model);
    assert.equal(renderableFigure({ ...card, slot: "team-a-0" }).model, model);
  }
});

test("neznámý host ani záměna hosta za herní figurku neprojde kontrolou",()=>{
  const invalid=structuredClone(deck);
  invalid.at(-1).id="bonus_020";
  delete invalid.at(-1).model;
  assert.throws(()=>validateDeck(invalid));
  assert.throws(()=>validateDeck(deck.map(card=>card.id==="positive_001"?{...card,model:"filip"}:card)));
});
