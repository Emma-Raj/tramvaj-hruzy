// Snapshot for synchronous restoration of pre-RC7 saves, including nested hands and discards.
const replacements = {
  "positive_018": {
    "model": "cartographer",
    "title": "Kartografka tichých stezek",
    "description": "Do každé mapy zakresluje také cesty, po kterých se dá projet s vozíkem."
  },
  "positive_038": {
    "model": "athlete",
    "title": "Běžkyně pro dobrou věc",
    "description": "Každý kilometr jejího štafetového běhu zaplatí další litr pitné vody pro vesnici."
  },
  "negative_008": {
    "model": "cartographer",
    "title": "Kartograf slepých uliček",
    "description": "Na svých mapách schválně otáčí šipky, aby lidé museli koupit druhý díl."
  },
  "negative_025": {
    "model": "cartographer",
    "title": "Překreslovač hranic",
    "description": "Vygumoval z mapy obecní zahrady a vydává je za vlastní pozemky."
  }
};

export function restoreCard(key, value) {
  if (value?.model === "alien" && Object.hasOwn(replacements,value.id))
    return {...value,...replacements[value.id]};
  return value;
}
