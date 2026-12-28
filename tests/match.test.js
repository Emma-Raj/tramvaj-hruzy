import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createMatch, activePlayer, nextRound, revealResult, saveMatch, loadMatch } from "../js/match.js";
import { decide, endDebate, figures, playCard, TEAMS } from "../js/demo.js";
import { getRoleView, revealPendingRole } from "../js/game.js";

const deck = JSON.parse(readFileSync(new URL("../tramvaj-karty.json", import.meta.url), "utf8"));
const storage = () => {
  const data = new Map();
  return { setItem: (key, value) => data.set(key, value), getItem: key => data.get(key) };
};

function playThroughDebate(game) {
  while (game.category !== "debate") {
    assert.equal("privateHand" in getRoleView(game), false);
    assert.ok(activePlayer(game, game.pendingRole));
    Object.assign(game, revealPendingRole(game));
    const [card] = getRoleView(game).privateHand;
    const target = card.category === "modifier" ? figures(game)[0].id : undefined;
    assert.equal(playCard(game, card.id, target), true);
  }
  Object.assign(game, revealPendingRole(game));
  assert.equal(endDebate(game), true);
}

test("celá klasická partie se šesti koly, tajnou volbou a obnovou", () => {
  const store = storage();
  let game = createMatch({ names: ["A", "B", "C"], supportCards:false, mode: "classic" }, deck);
  assert.equal(game.match.total, 6);
  for (let round = 1; round <= 6; round++) {
    assert.equal(game.match.judge.name, ["A", "B", "C"][(round - 1) % 3]);
    Object.assign(game, revealPendingRole(game));
    const offer = getRoleView(game).privateHand.map(card => card.id);
    assert.equal(saveMatch(game, store), true);
    game = loadMatch(store);
    assert.equal("privateHand" in getRoleView(game), false);
    assert.deepEqual(getRoleView(revealPendingRole(game)).privateHand.map(card => card.id), offer);
    playThroughDebate(game);
    assert.equal(decide(game, TEAMS[0]), true);
    assert.equal(game.result, null);
    assert.equal(JSON.stringify(getRoleView(game)).includes("secret"), false);
    assert.equal(game.match.players.reduce((sum, player) => sum + player.points, 0), round - 1);
    saveMatch(game, store);
    game = loadMatch(store);
    assert.equal(revealResult(game), true);
    assert.equal(revealResult(game), false);
    assert.equal(nextRound(game), round < 6);
  }
  assert.deepEqual(game.match.players.map(player => player.points), [2, 2, 2]);
});

test("pevné týmy odehrají zadaný počet kol a obnoví balíčky", () => {
  const game = createMatch({
    names: Array.from({ length: 13 }, (_, index) => "Hráč " + index),
    supportCards:false, mode: "team", sizeA: 6, sizeB: 6, rounds: 20
  }, deck);
  for (let round = 1; round <= 20; round++) {
    assert.equal(game.match.judge.id, 0);
    assert.equal(game.match.teams[TEAMS[1]][0].id, 7);
    playThroughDebate(game);
    assert.equal(figures(game)[0].modifiers.length, 8);
    assert.equal(decide(game, TEAMS[0]), true);
    assert.equal(revealResult(game), true);
    assert.equal(nextRound(game), round < 20);
  }
  assert.equal(game.scores[TEAMS[1]], 20);
});

test("obnovení po odhalení vrátí právě jednu sadu bodů a správné figurky", () => {
  const store = storage();
  const game = createMatch({names:["A","B","C"],supportCards:false,mode:"team",sizeA:1,sizeB:1,rounds:2},deck);
  playThroughDebate(game);
  const team = TEAMS[1];
  const cast = game.publicTracks[team].map(card => card.id);
  decide(game,team);
  assert.equal(revealResult(game),true);
  saveMatch(game,store);
  const restored = loadMatch(store);
  assert.equal(revealResult(restored),false);
  assert.deepEqual(restored.scores,{[TEAMS[0]]:1,[team]:0});
  assert.deepEqual(restored.publicTracks[restored.result].map(card => card.id),cast);
  assert.equal(nextRound(restored),true);
  assert.equal(restored.round,2);
});

test("obnova všech čtyř starších karet zachová pořadí, stanoviště a rozehraný tah",()=>{
  const store=storage();
  const game=createMatch({names:["Eva","Karel","Jana"],mode:"classic"},deck);
  const oldCard=id=>({...deck.find(c=>c.id===id),model:"alien",title:"Původní název",description:"Původní popis"});
  game.piles.positive.deck=[oldCard("positive_038"),oldCard("positive_018")];
  game.piles.negative.discard=[oldCard("negative_008")];
  game.offers[TEAMS[0]].negative=[[oldCard("negative_025")]];
  game.publicTracks[TEAMS[0]]=[{...oldCard("negative_008"),slot:"team-a-0",modifiers:[{id:"modifier_001"}]}];
  saveMatch(game,store);
  const restored=loadMatch(store);
  const actual=[...restored.piles.positive.deck,...restored.piles.negative.discard,...restored.offers[TEAMS[0]].negative[0]];
  assert.deepEqual(actual,["positive_038","positive_018","negative_008","negative_025"].map(id=>deck.find(c=>c.id===id)));
  assert.deepEqual(restored.publicTracks[TEAMS[0]][0],{...actual[2],slot:"team-a-0",modifiers:[{id:"modifier_001"}]});
  assert.deepEqual(restored.scores,game.scores);
  assert.equal(restored.pendingRole,game.pendingRole);
  saveMatch(restored,store);
  assert.deepEqual(loadMatch(store),restored);
});
