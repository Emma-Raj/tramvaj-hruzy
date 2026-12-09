import { createPrototypeGame, ROLES } from "./game.js";

export const TEAMS = [ROLES.TEAM_A, ROLES.TEAM_B];
export const SLOTS = TEAMS.flatMap((team, index) =>
  [1.9, 4.25, 6.6].map((x, slot) => ({
    id: team + "-" + slot, team, label: "Stanoviště " + (index ? "B" : "A") + " · " + (slot + 1),
    position: [x, .15, index ? 6.3 : -6.3]
  }))
);

const MODELS = "scientist doctor teacher cook farmer firefighter artist student woman man grandmother grandfather child superhero astronaut detective robot alien dog cat".split(" ");
export function validateDeck(cards) {
  const counts = { positive: 40, negative: 40, modifier: 40, bonus: 20 };
  if (!Array.isArray(cards) || cards.length !== 140 || new Set(cards.map(card => card.id)).size !== 140 ||
      cards.some(card => !["id", "title", "description"].every(key => typeof card[key] === "string" && card[key].trim()) ||
        !Object.hasOwn(counts, card.category) ||
        (["modifier", "bonus"].includes(card.category) ? card.model !== null : !MODELS.includes(card.model))) ||
      Object.entries(counts).some(([category, count]) => cards.filter(card => card.category === category).length !== count)) {
    throw new Error("Databáze karet má neplatnou strukturu.");
  }
  return cards;
}

export function createDemo(setup, cards, random = Math.random) {
  const game = createPrototypeGame(setup);
  game.phase = "Demonstrační kolo";
  game.result = null;
  for (const team of TEAMS) game.privateHands[team] = [];
  for (const category of ["positive", "negative", "modifier"]) {
    const pool = cards.filter(card => card.category === category);
    for (const team of TEAMS) {
      const [card] = pool.splice(Math.floor(random() * pool.length), 1);
      game.privateHands[team].push(card);
    }
  }
  return game;
}

export function figures(game) {
  return TEAMS.flatMap(team => game.publicTracks[team]);
}

export function allowedSlots(game, card) {
  if (game.result || !TEAMS.includes(game.activeRole)) return [];
  const other = TEAMS.find(team => team !== game.activeRole);
  const team = card.category === "positive" ? game.activeRole : other;
  return SLOTS.filter(slot => slot.team === team &&
    !figures(game).some(figure => figure.slot === slot.id));
}

export function playCard(game, id, destination) {
  if (game.result || !TEAMS.includes(game.activeRole)) return false;
  const hand = game.privateHands[game.activeRole];
  const card = hand.find(item => item.id === id);
  if (!card) return false;
  if (card.category === "modifier") {
    const figure = figures(game).find(item => item.id === destination);
    if (!figure) return false;
    figure.modifiers.push(card);
  } else {
    const slot = allowedSlots(game, card).find(item => item.id === destination);
    if (!slot) return false;
    game.publicTracks[slot.team].push({ ...card, slot: slot.id, owner: game.activeRole, modifiers: [] });
  }
  game.privateHands[game.activeRole] = hand.filter(item => item.id !== id);
  return true;
}

export function moveFigure(game, id, destination) {
  const figure = figures(game).find(item => item.id === id);
  if (!figure || figure.owner !== game.activeRole ||
      !allowedSlots(game, figure).some(slot => slot.id === destination)) return false;
  figure.slot = destination;
  return true;
}

export function decide(game, savedTeam) {
  if (game.result || game.activeRole !== ROLES.JUDGE || !TEAMS.includes(savedTeam) ||
      !TEAMS.every(team => game.publicTracks[team].length)) return false;
  game.result = savedTeam;
  game.phase = "Konec demonstračního kola";
  return true;
}

export function renderableFigure(figure) {
  const model = ["robot", "scientist", "firefighter"].includes(figure.model) ? figure.model : "person";
  const hue = MODELS.indexOf(figure.model) * 47 % 360;
  return {
    ...figure, model, color: "hsl(" + hue + ", 42%, 54%)", accent: 0xf0dbaf,
    position: SLOTS.find(slot => slot.id === figure.slot).position
  };
}
