import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createDemo, validateDeck, playCard, moveFigure, decide, figures } from "../js/demo.js";
import { getRoleView, requestRole, revealPendingRole, ROLES } from "../js/game.js";

const deck = JSON.parse(readFileSync(new URL("../tramvaj-karty.json", import.meta.url), "utf8"));

test("dodaný balíček má platné kategorie, modely a unikátní ID", () => {
  assert.equal(validateDeck(deck).length, 140);
  assert.throws(() => validateDeck(deck.slice(1)));
});

test("demonstrační kolo od rozdání po rozhodnutí", () => {
  const { TEAM_A, TEAM_B, JUDGE } = ROLES;
  const setup = { teamA: "Modří", teamB: "Červení", judge: "Alex" };
  let game = revealPendingRole(createDemo(setup, validateDeck(deck), () => 0));
  const [positive, negative, modifier] = getRoleView(game).privateHand;
  const foreign = game.privateHands[TEAM_B][0];
  assert.equal(playCard(game, foreign.id, TEAM_A + "-0"), false);
  assert.equal(playCard(game, positive.id, TEAM_B + "-0"), false);
  assert.equal(playCard(game, positive.id, TEAM_A + "-0"), true);
  assert.equal(playCard(game, negative.id, TEAM_B + "-0"), true);
  assert.equal(moveFigure(game, positive.id, TEAM_B + "-1"), false);
  assert.equal(moveFigure(game, positive.id, TEAM_A + "-1"), true);
  assert.equal(playCard(game, modifier.id, positive.id), true);
  game = requestRole(game, TEAM_B);
  assert.equal("privateHand" in getRoleView(game), false);
  assert.equal(playCard(game, foreign.id, TEAM_B + "-1"), false);
  game = revealPendingRole(game);
  assert.equal(moveFigure(game, negative.id, TEAM_B + "-2"), false);
  assert.equal(playCard(game, foreign.id, TEAM_B + "-0"), false);
  assert.equal(playCard(game, foreign.id, TEAM_B + "-1"), true);
  game = revealPendingRole(requestRole(game, JUDGE));
  assert.equal("privateHand" in getRoleView(game), false);
  assert.equal(figures(game)[0].slot, TEAM_A + "-1");
  assert.equal(figures(game)[0].modifiers[0].id, modifier.id);
  assert.equal(decide(game, TEAM_B), true);
  assert.equal(decide(game, TEAM_A), false);
  assert.equal(game.result, TEAM_B);
});
