import test from "node:test";
import assert from "node:assert/strict";
import { createPrototypeGame, getRoleView, requestRole, revealPendingRole, ROLES } from "../js/game.js";
import { validateSetup } from "../js/players.js";
const setup = { mode: "classic", teamA: "Modří", teamB: "Červení", judge: "Eliška" };
test("validace odmítne prázdné a shodné názvy", () => {
  assert.equal(validateSetup({ teamA: "", teamB: "B", judge: "R" }).errors.length, 1);
  assert.ok(validateSetup({ teamA: "Stejní", teamB: "stejní", judge: "R" }).errors.some((error) => error.includes("odlišné")));
});
test("nová hra začíná bezpečnou předávací obrazovkou", () => {
  const view = getRoleView(createPrototypeGame(setup));
  assert.equal(view.kind, "handoff");
  assert.equal(view.pendingRole, ROLES.TEAM_A);
  assert.equal("privateHand" in view, false);
});
test("tým vidí pouze svou ruku", () => {
  const game = revealPendingRole(createPrototypeGame(setup));
  const view = getRoleView(game);
  assert.equal(view.role, ROLES.TEAM_A);
  assert.equal(view.privateHand.length, 3);
  assert.equal("privateHands" in view, false);
  assert.ok(view.privateHand.every((card) => game.privateHands[ROLES.TEAM_A].some((own) => own.id === card.id)));
});
test("rozhodčí nikdy nedostane soukromou ruku", () => {
  let game = requestRole(createPrototypeGame(setup), ROLES.JUDGE);
  assert.equal("privateHand" in getRoleView(game), false);
  game = revealPendingRole(game);
  const view = getRoleView(game);
  assert.equal(view.role, ROLES.JUDGE);
  assert.equal("privateHand" in view, false);
  assert.equal("privateHands" in view, false);
});
test("při změně role se obsah nejprve skryje", () => {
  let game = revealPendingRole(createPrototypeGame(setup));
  game = requestRole(game, ROLES.TEAM_B);
  const view = getRoleView(game);
  assert.equal(view.kind, "handoff");
  assert.equal("privateHand" in view, false);
});
