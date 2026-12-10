import { validateDeck } from "./demo.js";

const categories = {positive:"Pozitivní",negative:"Negativní",modifier:"Modifikátory",bonus:"Bonusoví hosté"};
const normalize = value => value.toLocaleLowerCase("cs").normalize("NFD").replace(/\p{Diacritic}/gu,"");

export async function showCollection(root, back) {
  root.innerHTML = `<section class="screen panel collection"><div class="collection-header"><h2>Kolekce</h2><button class="btn" data-action="home">Do menu</button></div><div class="collection-filters"><label class="field">Hledat kartičky<input type="search" placeholder="Název nebo popis"></label><label class="field">Kategorie<select><option value="">Všechny</option>${Object.entries(categories).map(([id,name])=>`<option value="${id}">${name}</option>`).join("")}</select></label></div><p role="status">Načítám kolekci…</p><div class="collection-grid"></div><button class="btn more-cards" hidden>Zobrazit další</button></section>`;
  const panel = root.firstElementChild;
  panel.querySelector("[data-action=home]").onclick = back;
  const status=panel.querySelector("[role=status]");
  const search=panel.querySelector("input"), category=panel.querySelector("select");
  const grid=panel.querySelector(".collection-grid"), more=panel.querySelector(".more-cards");
  try {
    const response=await fetch(new URL("../tramvaj-karty.json",import.meta.url),{signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw Error(response.status);
    const deck=validateDeck(await response.json());
    if (!panel.isConnected) return;
    let visible=[];
    let cursor=0;
    function append() {
      for (const card of visible.slice(cursor,cursor+18)) {
        const article=document.createElement("article");
        article.className="collection-card";
        const model=card.model ?? (card.id==="bonus_021" ? "filip" : null);
        const title=document.createElement("h3");
        title.textContent=card.title;
        const description=document.createElement("p");
        description.textContent=card.description;
        const tag=document.createElement("span");
        tag.className="tag";
        tag.textContent=categories[card.category];
        if (model) {
          const image=document.createElement("img");
          image.src=new URL("../assets/portraits/"+model+".webp",import.meta.url);
          image.alt=""; image.loading="lazy"; image.decoding="async"; image.width=240; image.height=216;
          article.append(image);
        } else {
          const mark=document.createElement("div");
          mark.className="collection-mark";
          mark.setAttribute("aria-hidden","true");
          mark.textContent=card.category==="bonus" ? "✦" : "↻";
          article.append(mark);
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
