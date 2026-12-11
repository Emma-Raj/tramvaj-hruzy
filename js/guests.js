export const guestModels = Object.freeze({
  "bonus_001": "ewa",
  "bonus_002": "pavel",
  "bonus_003": "jagr",
  "bonus_006": "eben",
  "bonus_007": "taylor",
  "bonus_011": "lucie",
  "bonus_014": "ester",
  "bonus_015": "adam",
  "bonus_016": "klus",
  "bonus_021": "filip",
  "bonus_022": "pope"
});

const opening = ["bonus_001","bonus_021","bonus_002"];

export function randomGuest(cards, random = Math.random, seen = []) {
  const active = cards.filter(card => card.category === "bonus" && Object.hasOwn(guestModels,card.id));
  const fresh = active.filter(card => !seen.includes(card.id));
  const available = fresh.length ? fresh : active;
  const featured = available.filter(card => opening.includes(card.id));
  const pool = featured.length ? featured : available;
  return pool.length ? pool[Math.floor(random() * pool.length)] : null;
}

export function assignGuest(game,cards,random = Math.random) {
  const active = cards.filter(card => card.category === "bonus" && Object.hasOwn(guestModels,card.id));
  game.guestSeen = [...new Set((game.guestSeen ?? []).filter(id => Object.hasOwn(guestModels,id)))];
  const current = active.find(card => card.id === game.guest?.id);
  if (current) {
    if (!game.guestSeen.includes(current.id)) game.guestSeen.push(current.id);
    return game.guest = current;
  }
  if (game.guestSeen.length === active.length) game.guestSeen = [];
  game.guest = randomGuest(active,random,game.guestSeen);
  if (game.guest) game.guestSeen.push(game.guest.id);
  return game.guest;
}
