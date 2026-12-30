import { reliefHeading } from "./clay-ui.js";
import { activeGuests } from "./guests.js";
import { portraitKey } from "./portrait.js";
import { modifierArt } from "./modifiers.js";
import { guestPortrait } from "./guest-card.js";
import { loadDatabase } from "./database.js";

const categories = {positive:"Pozitivní",negative:"Negativní",modifier:"Modifikátory",bonus:"Podpora týmu"};
const normalize = value => value.toLocaleLowerCase("cs").normalize("NFD").replace(/\p{Diacritic}/gu,"");

export async function showCollection(root, back) {
  root.innerHTML = `<section class="screen panel collection"><div class="collection-header">${reliefHeading("kolekce","Kolekce")}<button class="btn" data-action="home">Do menu</button></div><div class="collection-filters"><label class="field">Hledat kartičky<input type="search" placeholder="Název nebo popis"></label><label class="field">Kategorie<select><option value="">Všechny</option>${Object.entries(categories).map(([id,name])=>`<option value="${id}">${name}</option>`).join("")}</select></label></div><p role="status">Načítám kolekci…</p><div class="collection-grid"></div><button class="btn more-cards" hidden>Zobrazit další</button></section>`;
  const panel = root.firstElementChild;
  panel.querySelector("[data-action=home]").onclick = back;
  const status=panel.querySelector("[role=status]");
  const search=panel.querySelector("input"), category=panel.querySelector("select");
  const grid=panel.querySelector(".collection-grid"), more=panel.querySelector(".more-cards");
  try {
    const deck=(await loadDatabase()).filter(c=>c.category!=="bonus" || activeGuests.includes(c.id));
    if (!panel.isConnected) return;
    let visible=[];
    let cursor=0;
    function append() {
      for (const card of visible.slice(cursor,cursor+18)) {
        const article=document.createElement("article");
        article.className="collection-card";
        const model=card.model;
        const title=document.createElement("h3");
        title.textContent=card.title;
        const description=document.createElement("p");
        description.textContent=card.description;
        const tag=document.createElement("span");
        tag.className="tag";
        tag.textContent=categories[card.category];
        if (card.category === "bonus") article.append(guestPortrait(model));
        else {
          const image=document.createElement("img");
          image.src=card.category==="modifier" ? modifierArt(card.id) : new URL("../assets/portraits/"+portraitKey(card)+".webp",import.meta.url);
          image.alt=""; image.loading="lazy"; image.decoding="async"; image.width=240; image.height=216;
          article.append(image);
        }
        article.append(tag,title,description);
        grid.append(article);
      }
      cursor=Math.min(visible.length,cursor+18);
      more.hidden=cursor>=visible.length;
      status.textContent=visible.length ? `Zobrazeno ${cursor} z ${visible.length} kartiček` : "Žádné odpovídající kartičky.";
    }
    function filter() {
      const query=normalize(search.value.trim());
      visible=deck.filter(card=>(!category.value || card.category===category.value) && normalize(card.title+" "+card.description).includes(query));
      cursor=0;
      grid.replaceChildren();
      append();
    }
    search.oninput=filter;
    category.onchange=filter;
    more.onclick=append;
    filter();
  } catch {
    status.textContent="Kolekci se nepodařilo načíst.";
    more.hidden=false;
    more.textContent="Zkusit znovu";
    more.onclick=()=>showCollection(root,back);
  }
}
