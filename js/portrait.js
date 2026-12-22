// Alternate props are keyed by the card, so saved and freshly drawn copies match.
export const cardProps = Object.freeze({
  positive_031:"laptop", negative_012:"phone", negative_011:"remote",
  positive_032:"spanner", positive_001:"sock", negative_006:"billboard",
  negative_002:"charger", negative_034:"phone"
});
export function portraitKey(card){
  return Object.hasOwn(cardProps,card.id) ? card.id : card.model;
}
