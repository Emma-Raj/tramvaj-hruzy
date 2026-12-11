// Lookup by stable ID also supplies artwork for cards inside older saved games.
const groups = {
  star:[1,8,22,26], heart:[2,9,23,24], gift:[3,20,29,37], clock:[4,11,27,32,38],
  question:[5,13,15,19,28,30,34,40], clover:[6,7,16,17,21,39], potion:[10,14,36],
  book:[12,25,33,35], bolt:[18], crown:[31]
};
const symbols = new Map(Object.entries(groups).flatMap(([symbol,ids]) =>
  ids.map(id=>["modifier_"+String(id).padStart(3,"0"),symbol])));
export function modifierArt(id) {
  const symbol=symbols.get(id);
  return symbol ? new URL("../assets/modifiers/"+symbol+".webp",import.meta.url).href : "";
}
