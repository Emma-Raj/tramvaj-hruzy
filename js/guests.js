export function randomGuest(cards, random = Math.random) {
  const guests = cards.filter(card => card.category === "bonus");
  return guests.length ? guests[Math.floor(random() * guests.length)] : null;
}
