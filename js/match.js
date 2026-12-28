import { restoreCard } from "./legacy-cards.js";
import { createDemo, dealRound, finishRound, TEAMS } from "./demo.js";
import { ROLES } from "./game.js";

export function createMatch(setup, cards) {
  const players = setup.names.map((name, id) => ({ id, name, points: 0 }));
  const match = { players, total: setup.mode === "team" ? setup.rounds : players.length * (players.length <= 4 ? 2 : 1) };
  const game = createDemo(roundSetup(setup, match, 1), cards);
  return Object.assign(game, { match, id: crypto.randomUUID(), history: [] });
}

function roundSetup(setup, match, round) {
  const { players } = match;
  const fixed = setup.mode === "team";
  const judge = fixed ? 0 : (round - 1) % players.length;
  const order = players.slice(judge + 1).concat(players.slice(0, judge));
  const split = fixed ? setup.sizeA : Math.ceil(order.length / 2);
  match.teams = { [TEAMS[0]]: order.slice(0, split), [TEAMS[1]]: order.slice(split) };
  match.judge = players[judge];
  return { ...setup, judge: match.judge.name, sizeA: split, sizeB: order.length - split };
}

export function activePlayer(game, role) {
  if (role === ROLES.JUDGE) return game.match.judge.name;
  const team = game.match.teams[role];
  if (game.category === "positive") return team[0].name;
  if (game.category === "negative") return team[1 % team.length].name;
  const count = game.offers[role].modifier.length;
  return team[(Math.max(1, team.length - 2) - count + 2) % team.length].name;
}

export function revealResult(game) {
  if (game.category !== "reveal" || !TEAMS.includes(game.secret)) return false;
  const winner = game.secret;
  delete game.secret;
  const loser = TEAMS.find(team => team !== winner);
  const shield=game.sharedDraw && game.support?.[loser];
  if(!shield){
    game.scores[loser]++;
    for (const member of game.match.teams[loser]) game.match.players[member.id].points++;
  }
  game.history ??= [];
  game.history.push({round:game.round,winner,judge:game.match.judge.name,...(shield?{shield:shield.title,protectedTeam:loser}:{})});
  finishRound(game, winner);
  game.activeRole = ROLES.JUDGE;
  return true;
}

export function nextRound(game) {
  if (game.category !== "result" || game.round >= game.match.total) return false;
  delete game.guest;
  delete game.guestSkipped;
  delete game.debateEnd;
  delete game.debateRemaining;
  game.round++;
  game.setup = roundSetup(game.setup, game.match, game.round);
  dealRound(game);
  return true;
}

const KEY = "tramvajHruzy.match.v1";
export function saveMatch(game, storage = localStorage) {
  try { storage.setItem(KEY, JSON.stringify(game)); return true; } catch { return false; }
}

export function loadMatch(storage = localStorage) {
  try {
    const game = JSON.parse(storage.getItem(KEY),restoreCard);
    if (!game?.match?.players?.length || !game.piles) return null;
    game.id ??= crypto.randomUUID();
    if (game.category !== "result" && game.category !== "reveal") {
      game.pendingRole = game.activeRole ?? game.pendingRole;
      game.activeRole = null;
    }
    return game;
  } catch { return null; }
}
