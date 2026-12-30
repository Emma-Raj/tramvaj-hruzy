import { reliefButton } from "./clay-ui.js";
import { modifierArt } from "./modifiers.js";
import { effect } from "./result-sound.js";
import { PHASES } from "./demo.js";

const categories={positive:"Nevinná postava",negative:"Vinná postava",modifier:"Modifikátor",bonus:"Podpora týmu"};
let lastOffer;

export function mountHand(dock, cards, figures, offerKey, reduced, markTargets, play) {
  let selected=null, target="", opened=false;
  const phase=cards[0].category==="bonus"?"positive":cards[0].category;
  dock.classList.toggle("still",reduced);
  dock.innerHTML=`<div class="hand-bar"><button type="button" class="deck-toggle" aria-expanded="false" aria-controls="hand-cards"><i aria-hidden="true"></i><span></span></button><span class="hand-hint"></span></div>
    <div id="hand-cards" hidden><div class="hand-fan"></div><div class="hand-foot"><label hidden>Cílová figurka <select><option value="">Vyberte figurku</option></select></label><button class="btn btn--primary" disabled>${reliefButton("confirm","Potvrdit výběr")}</button></div></div>`;
  const toggle=dock.querySelector(".deck-toggle"), panel=dock.querySelector("#hand-cards");
  const hint=dock.querySelector(".hand-hint"), fan=dock.querySelector(".hand-fan");
  const destination=dock.querySelector("select"), confirm=dock.querySelector(".hand-foot button");
  if(phase==="modifier")for(const figure of figures)destination.add(new Option(figure.title,figure.id));
  const buttons=new Map(),previews=[];
  function update() {
    const targeting=phase==="modifier" && !!selected;
    destination.parentElement.hidden=!targeting;
    destination.value=target;
    confirm.disabled=!selected || (targeting && !target);
    hint.textContent=targeting ? (target ? "Cíl · "+figures.find(f=>f.id===target).title : "Klepněte na figurku na koleji nebo vyberte její jméno.") : PHASES[phase][1];
    if(cards.some(c=>c.category==="bonus"))hint.textContent=cards.length===3?"Vyberte jednu kartu. Osobnost ochrání tým před trestným bodem v tomto kole.":"Chcete podporu? Nejdřív potvrďte osobnost, nebo rovnou zvolte postavu na kolej.";
    markTargets(opened && targeting,target);
    for(const [id,button] of buttons)button.setAttribute("aria-pressed",String(id===selected));
  }
  for(const [i,card] of cards.entries()){
    const button=document.createElement("button");
    button.type="button";button.className="hand-card";button.style.setProperty("--order",i);
    button.innerHTML=`<span class="hand-face"><span class="hand-art"></span><span class="hand-copy"><small></small><strong></strong><span></span></span><i class="hand-check" aria-hidden="true">✓</i></span><span class="hand-back" aria-hidden="true"><i>♢</i></span>`;
    button.querySelector("small").textContent=categories[card.category];
    button.querySelector("strong").textContent=card.title;
    button.querySelector(".hand-copy > span").textContent=card.description;
    const preview3D=card.model && card.category!=="bonus";
    const art=document.createElement(preview3D ? "canvas" : "img");
    art.width=160;art.height=144;
    if(preview3D)previews.push({card,canvas:art});
    else {art.src=card.category==="bonus" ? "assets/portraits/"+card.model+".webp" : modifierArt(card.id);art.alt="";}
    button.querySelector(".hand-art").append(art);
    button.onclick=()=>{
      selected=selected===card.id ? null : card.id;
      target="";
      if(selected)effect("card");
      update();
    };
    button.addEventListener("animationstart",event=>{
      if(event.animationName==="hand-front" && opened)effect("flip");
    });
    buttons.set(card.id,button);fan.append(button);
  }
  function show(value){
    opened=value;panel.hidden=!opened;
    toggle.setAttribute("aria-expanded",String(opened));
    toggle.querySelector("span").textContent=(opened ? "Skrýt ruku" : "Moje ruka")+" · "+cards.length;
    if(!opened)dock.classList.remove("dealing");
    update();
  }
  toggle.onclick=()=>show(!opened);
  function chooseTarget(id){
    if(!opened || phase!=="modifier" || !selected || !figures.some(f=>f.id===id))return false;
    target=id;update();return true;
  }
  destination.onchange=()=>{target=destination.value;update();};
  confirm.onclick=()=>{if(!confirm.disabled)play(selected,target || null);};
  show(true);
  let dealt=lastOffer===offerKey;
  try {dealt ||= sessionStorage.getItem("tramvajHruzy.dealt")===offerKey;} catch {}
  if(!dealt){
    lastOffer=offerKey;
    try {sessionStorage.setItem("tramvajHruzy.dealt",offerKey);} catch {}
    effect("deal");
    if(!reduced)dock.classList.add("dealing");
  }
  dock.hidden=false;
  return {previews,chooseTarget};
}
