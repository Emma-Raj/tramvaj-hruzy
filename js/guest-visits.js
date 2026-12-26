import { guestModels } from "./guests.js";

const biographies = {
  ewa:["Ewa Farna","S mikrofonem v ruce zdraví oba týmy z koncertního pódia."],
  filip:["Filip Kaleta","Zvedá mikrofon a zve oba týmy k debatě."],
  pavel:["Petr Pavel","Zdraví hráče a dává prostor jejich argumentům."],
  ester:["Ester Ledecká","Na snowboardu předvádí přenesení váhy do oblouku."],
  jagr:["Jaromír Jágr","Číslo 68 zdraví hráče krátkým pohybem hokejky."],
  adam:["Adam Ondra","Hledá další chyt a ukazuje pohyb lezecké ruky."],
  eben:["Marek Eben","Moderátor přivítá hráče s mikrofonem a poznámkami."],
  pope:["Papež","Obrací se k hráčům a zdraví je otevřenou dlaní."]
};
export const activeGuests = Object.keys(guestModels).filter(id=>Object.hasOwn(biographies,guestModels[id]));
export const guestSetting = "tramvajHruzy.specialGuests";
const ledgerKey = "tramvajHruzy.guestBag.v1";
const volatileLedgers=new WeakMap();
export function guestsEnabled(storage=localStorage){try{return storage.getItem(guestSetting)!=="false";}catch{return true;}}

// The bag and the current round receipt are written together. Restoring an
// interrupted match between this write and saveMatch reuses the same draw.
export function debateVisit(game, storage=localStorage, random=Math.random){
  if(game.activeRole!=="judge" || game.category!=="debate" || !guestsEnabled(storage))return null;
  let ledger;
  try {ledger=JSON.parse(storage.getItem(ledgerKey));} catch {}
  ledger??=volatileLedgers.get(storage)??{bag:[],last:null};
  const key=game.id+"/"+game.round;
  function draw(){
    if(!ledger.bag.length){
      const bag=[...activeGuests];
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];
      }
      if(bag.at(-1)===ledger.last)[bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]];
      ledger.bag=bag;
    }
    return ledger.last=ledger.bag.pop();
  }
  let visit=game.specialVisit;
  if(visit?.key!==key){
    visit=ledger.visit?.key===key?ledger.visit:{key,ids:[draw()],extra:random()<.5,index:0};
    game.specialVisit=visit;
  }
  if(!visit.ids[visit.index])visit.ids.push(ledger.visit?.key===key && ledger.visit.ids[visit.index] || draw());
  ledger.visit=visit;
  volatileLedgers.set(storage,ledger);
  try{storage.setItem(ledgerKey,JSON.stringify(ledger));}catch{}
  const id=visit.ids[visit.index],model=guestModels[id],[title,description]=biographies[model];
  return {id,model,title,description,category:"bonus",position:[4,.08,.2],facing:-1.38};
}
