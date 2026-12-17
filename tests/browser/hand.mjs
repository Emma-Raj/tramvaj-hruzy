// Run from the main menu. Uses real card data and the production hand component.
import { mountHand } from "../../js/hand.js";
import { loadDatabase } from "../../js/database.js";

export async function checkHand() {
  const deck=await loadDatabase();
  const figures=deck.filter(card=>card.category==="positive").slice(0,3);
  const dock=document.createElement("section");
  document.body.append(dock);
  const key="tramvajHruzy.dealt", previous=sessionStorage.getItem(key);
  let plays=0;
  try {
    for(const phase of ["positive","negative","modifier"]){
      const offer=deck.filter(card=>card.category===phase).slice(0,3);
      const hand=mountHand(dock,offer,figures,crypto.randomUUID(),true,()=>{},(id,target)=>{
        if(id!==offer[2].id || target!==(phase==="modifier" ? figures[1].id : null))throw Error("Neplatná volba");
        plays++;
      });
      const cards=dock.querySelectorAll(".hand-card"),confirm=dock.querySelector(".hand-foot button");
      if(cards.length!==3 || !confirm.disabled)throw Error("Chybná nabídka");
      cards[0].click();cards[0].click();
      if(!confirm.disabled)throw Error("Výběr nelze zrušit");
      cards[2].click();
      const toggle=dock.querySelector(".deck-toggle");
      toggle.click();toggle.click();
      if(cards[2].getAttribute("aria-pressed")!=="true" || dock.classList.contains("dealing"))throw Error("Chybná obnova ruky");
      if(phase==="modifier"){
        if(!confirm.disabled || hand.chooseTarget("unknown"))throw Error("Neplatný cíl");
        hand.chooseTarget(figures[1].id);
      }
      confirm.click();
    }
    if(plays!==3)throw Error("Chybí potvrzení");
    return plays;
  } finally {
    dock.remove();
    if(previous===null)sessionStorage.removeItem(key);else sessionStorage.setItem(key,previous);
  }
}
