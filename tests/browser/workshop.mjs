// Run from the application's index with its Three.js import map.
import { createCharacter } from "../../js/3d/characters.js";
import { animateCharacters } from "../../js/3d/animations.js";
import { validateDeck } from "../../js/demo.js";

export async function checkWorkshop() {
  const cards = validateDeck(await (await fetch("./tramvaj-karty.json")).json());
  const separateRigs = new Set(["robot","cat","dog","baby"]);
  for (const card of cards.filter(c => c.model)) {
    const figure = createCharacter({...card,position:[0,0,0],facing:.4});
    const rig = figure.userData.model;
    const humanoid=card.category!=="bonus" && !separateRigs.has(card.model);
    if (Boolean(rig.userData.idle) !== humanoid) throw Error(card.id);
    if (!humanoid) continue;
    const twin = createCharacter({...card,position:[2,0,0]}).userData.model;
    if (twin.children[0].geometry !== rig.children[0].geometry || twin.children[0] === rig.children[0])
      throw Error("Sdílení geometrie nebo polohy");
    animateCharacters([figure],2,false);
    animateCharacters([figure],3,true);
    if (rig.children.at(-1).rotation.y !== 0 || figure.rotation.y !== .4 ||
        rig.userData.legs.some(leg=>leg.rotation.x!==(leg.userData.restAngle??0)))
      throw Error("Omezený pohyb");
  }
  return cards.length;
}
