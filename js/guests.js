export function randomGuest(cards, random = Math.random, seen = []) {
  const guests = cards.filter(card => card.category === "bonus");
  const fresh = guests.filter(card => !seen.includes(card.id));
  const pool = fresh.length ? fresh : guests;
  return pool.length ? pool[Math.floor(random() * pool.length)] : null;
}
