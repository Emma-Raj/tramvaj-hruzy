import { activeGuests, guestModels } from "./guests.js";
import { createPrototypeGame, ROLES } from "./game.js";

export const TEAMS = [ROLES.TEAM_A, ROLES.TEAM_B];
// Camera and figures use the same standpoints in every environment.
export const BOARD_VIEWS = {
  [ROLES.TEAM_A]: { eye:[6.1,4.35,-14.5], aim:[4.7,1.35,-4.5] },
  [ROLES.TEAM_B]: { eye:[3.3,4.35,14.5], aim:[4.7,1.35,4.5] },
  [ROLES.JUDGE]: { eye:[-16.5,8,5.5], aim:[2.3,1.2,0] }
};
// These same three knots define the centre line of each static railway branch.
const railSeats = [[1,3.2],[4.9,4],[8.8,4]];
export const seatHeight = .23;
export const SLOTS = TEAMS.flatMap((team, index) =>
  railSeats.map(([x,offset], slot) => {
    const z = index ? offset : -offset;
    const [eyeX,,eyeZ] = BOARD_VIEWS[team].eye;
    return {
      id: team + "-" + slot, team,
      position: [x,seatHeight,z],
      facing: Math.atan2(eyeX-x,eyeZ-z)
    };
  })
);

const MODELS = "scientist doctor teacher cook farmer firefighter artist student woman man grandmother grandfather child superhero astronaut detective robot cartographer dog cat baby gardener mechanic volunteer musician librarian diplomat astronomer merchant judge executive politician athlete".split(" ");
export function validateDeck(cards) {
  const counts = { positive: 40, negative: 40, modifier: 40, bonus: 11 };
  if (!Array.isArray(cards) || cards.length !== 131 || new Set(cards.map(card => card.id)).size !== 131 ||
      cards.some(card => !["id", "title", "description"].every(key => typeof card[key] === "string" && card[key].trim()) ||
        !Object.hasOwn(counts, card.category) ||
        (card.category === "bonus" ? !Object.hasOwn(guestModels,card.id) || guestModels[card.id] !== card.model : card.category === "modifier" ? card.model !== null : !MODELS.includes(card.model))) ||
      Object.entries(counts).some(([category, count]) => cards.filter(card => card.category === category).length !== count)) {
    throw new Error("Databáze karet má neplatnou strukturu.");
  }
  return cards;
}

export const CATEGORIES = ["positive", "negative", "modifier"];
export const PHASES = {
  positive: ["Nevinné postavy", "Vyberte jednu ze tří karet pro vlastní kolej."],
  negative: ["Vinné postavy", "Vyberte jednu ze tří karet pro soupeřovu kolej."],
  modifier: ["Modifikátory", "Vyberte jednu ze tří karet a přiřaďte ji k libovolné postavě."],
  debate: ["Debata", "Oba týmy představí své argumenty. Poté ukončete debatu."],
  decision: ["Rozhodnutí", "Rozhodčí vybere zachráněnou kolej."],
  reveal: ["Předání týmům", "Společně odhalte výsledek."],
  result: ["Výsledek kola", "Kolo skončilo."]
};

function shuffle(cards, random) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function draw(pile, random = Math.random) {
  if (!pile.deck.length) pile.deck = shuffle(pile.discard.splice(0), random);
  if (!pile.deck.length) throw new Error("V balíčku nezbývá žádná karta.");
  return pile.deck.pop();
}

function setTurn(game, team, category) {
  game.turn = team;
  game.category = category;
  game.phase = PHASES[category][0];
  game.activeRole = null;
  game.pendingRole = team;
}

export function createDemo(setup, cards, random = Math.random) {
  const game = createPrototypeGame(setup);
  game.result = null;
  game.sharedDraw=true;
  game.occasionalGuests=true;
  game.setup.supportCards=setup.supportCards!==false;
  game.setup.modifiers=setup.modifiers!==false;
  game.piles = Object.fromEntries(CATEGORIES.map(category => {
    const pool=cards.filter(card=>card.category===category ||
      (category==="positive" && game.setup.supportCards && activeGuests.includes(card.id)));
    return [category,{deck:shuffle(pool,random),discard:[]}];
  }));
  return dealRound(game, random);
}

export function initSupportPile(game,cards,random=Math.random){
  game.piles.bonus ??= {deck:shuffle(cards.filter(c=>activeGuests.includes(c.id)),random),discard:[]};
}

export function dealRound(game, random = Math.random) {
  game.result = null;
  game.publicTracks = Object.fromEntries(TEAMS.map(team => [team, []]));
  game.support={};
  const setup = game.setup;
  const allowBonus=!game.occasionalGuests || random()<.45;
  function takeTrackCard(){
    const pile=game.piles.positive;
    if(!pile.deck.some(c=>c.category==="positive"))pile.deck=shuffle([...pile.deck,...pile.discard.splice(0)],random);
    return pile.deck.splice(pile.deck.findLastIndex(c=>c.category==="positive"),1)[0];
  }
  for (const team of TEAMS) {
    const card=takeTrackCard();
    game.publicTracks[team].push({ ...card, slot: team + "-0", owner: team, modifiers: [] });
  }
  game.offers = Object.fromEntries(TEAMS.map((team, index) => {
    const size = index ? setup.sizeB : setup.sizeA;
    const take = category => Array.from({ length: 3 }, () => draw(game.piles[category], random));
    const positive=allowBonus ? take("positive") : Array.from({length:3},takeTrackCard);
    if(game.piles.bonus && setup.supportCards!==false)positive.push(draw(game.piles.bonus,random));
    return [team, {
      positive: [positive],
      negative: [take("negative")],
      modifier: setup.modifiers===false ? [] : Array.from({ length: Math.max(1, (size ?? 1) - 2) }, () => take("modifier"))
    }];
  }));
  setTurn(game, TEAMS[0], "positive");
  return game;
}

export function currentOffer(game) {
  if (!game.activeRole || game.activeRole !== game.turn) return [];
  return game.offers[game.turn]?.[game.category]?.[0] ?? [];
}

function advance(game) {
  const { category } = game;
  const next = TEAMS.find(team => game.offers[team][category].length);
  if (next === game.turn && !game.match) return;
  if (next) return setTurn(game, next, category);
  const nextCategory = CATEGORIES.slice(CATEGORIES.indexOf(category)+1).find(c=>TEAMS.some(team=>game.offers[team][c].length));
  setTurn(game, nextCategory ? TEAMS[0] : ROLES.JUDGE, nextCategory ?? "debate");
}

export function endDebate(game) {
  if (game.activeRole !== ROLES.JUDGE || game.category !== "debate") return false;
  game.category = "decision";
  game.phase = PHASES.decision[0];
  return true;
}

export function figures(game) {
  return TEAMS.flatMap(team => game.publicTracks[team]);
}

// A confirmed bonus takes the place of the team's usual positive figure.
export function supportSeat(game,team){
  if(!game.support?.[team])return null;
  const seats=SLOTS.filter(slot=>slot.team===team);
  const free=seats.find(slot=>!game.publicTracks[team].some(card=>card.slot===slot.id));
  if(free)return free;
  // Older saves can have three occupied sleepers plus an optional guest.
  const middle=seats[1], [x,y,z]=middle.position;
  return {...middle,id:null,position:[x,y,z+Math.sign(z)*1.8]};
}

export function allowedSlots(game, card) {
  if (game.result || !TEAMS.includes(game.activeRole)) return [];
  const other = TEAMS.find(team => team !== game.activeRole);
  const team = card.category === "positive" ? game.activeRole : other;
  const reserved=supportSeat(game,team)?.id;
  return SLOTS.filter(slot => slot.team === team && (slot.id!==reserved || !game.sharedDraw) &&
    !figures(game).some(figure => figure.slot === slot.id));
}

export function playCard(game, id, destination) {
  if (game.result || !TEAMS.includes(game.activeRole)) return false;
  const hand = currentOffer(game);
  const card = hand.find(item => item.id === id);
  if (!card) return false;
  if(card.category==="bonus"){
    if(game.category!=="positive" || game.support?.[game.turn] || destination!=null)return false;
    game.support[game.turn]=card;
    if(!game.sharedDraw){hand.splice(hand.indexOf(card),1);return true;}
  } else if (card.category === "modifier") {
    const figure = figures(game).find(item => item.id === destination);
    if (!figure) return false;
    figure.modifiers.push(card);
  } else {
    const free = allowedSlots(game, card);
    const slot = destination == null ? free[0] : free.find(item => item.id === destination);
    if (!slot) return false;
    game.publicTracks[slot.team].push({ ...card, slot: slot.id, owner: game.activeRole, modifiers: [] });
  }
  for(const item of hand)if(item.id!==id)game.piles[game.sharedDraw && item.category==="bonus"?"positive":item.category].discard.push(item);
  game.offers[game.turn][game.category].shift();
  advance(game);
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
      game.category !== "decision") return false;
  if (game.match) {
    game.secret = savedTeam;
    setTurn(game, null, "reveal");
    return true;
  }
  return finishRound(game, savedTeam);
}

export function finishRound(game, savedTeam) {
  game.result = savedTeam;
  game.category = "result";
  game.phase = PHASES.result[0];
  for(const card of Object.values(game.support??{}))game.piles[game.sharedDraw?"positive":"bonus"].discard.push(card);
  for (const { slot, owner, modifiers, ...card } of figures(game)) {
    game.piles[card.category].discard.push(card);
    game.piles.modifier.discard.push(...modifiers);
  }
  return true;
}

export function modelAppearance(figure) {
  const model = MODELS.includes(figure.model) ? figure.model : "person";
  const hue = MODELS.indexOf(figure.model) * 47 % 360;
  return {
    model, color: "hsl(" + hue + ", 42%, 54%)", accent: 0xf0dbaf
  };
}

export function renderableFigure(figure) {
  const { position, facing } = SLOTS.find(slot => slot.id === figure.slot);
  return { ...figure, ...modelAppearance(figure), position, facing };
}
