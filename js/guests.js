// Includes archived identities so the original database and older saves validate.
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

export const activeGuests = Object.keys(guestModels).filter(id=>!["taylor","klus","lucie"].includes(guestModels[id]));
export const guestSetting = "tramvajHruzy.specialGuests";
export function guestsEnabled(storage=localStorage){try{return storage.getItem(guestSetting)!=="false";}catch{return true;}}
