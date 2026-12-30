import { reliefHeading, reliefButton } from "./clay-ui.js";
import { loadDatabase } from "./database.js";
import { guestSetting } from "./guests.js";
import { portraitKey } from "./portrait.js";
import { mountHand } from "./hand.js";
import { modifierArt } from "./modifiers.js";
import { showCollection } from "./collection.js";
import { THEMES, visualSettings, resolveTheme } from "./themes.js";
import { archive, history } from "./archive.js";
import { levels, setLevel, effect, atmosphere } from "./result-sound.js";
import { confirmClay } from "./clay-dialog.js";
import { ROLES, getRoleView, revealPendingRole } from "./game.js";
import { MODES, validateSetup } from "./players.js";
import { loadSetup, saveSetup } from "./storage.js";
import { supportSeat, initSupportPile, decide, endDebate, PHASES, figures, playCard, SLOTS, TEAMS } from "./demo.js";
import { activePlayer, loadMatch, nextRound, revealResult, saveMatch } from "./match.js";
import { showFilm, celebrate } from "./finale.js";
import { prepareRevealMusic, unlockSound, playScore, soundButton } from "./result-sound.js";
import { mountBoard } from "./board.js";
import { reducedMotion, saveMotion } from "./settings.js";
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
const roleInfo = (role, setup) => ({
  [ROLES.TEAM_A]: { name: setup.teamA, css: "team-a" },
  [ROLES.TEAM_B]: { name: setup.teamB, css: "team-b" },
  [ROLES.JUDGE]: { name: setup.judge, css: "judge" }
})[role];
const themeOptions=()=>Object.entries(THEMES).map(([id,name])=>`<option value="${id}">${name}</option>`).join("");
export function createUI(root, handlers) {
  const syncMotion = () => document.documentElement.classList.toggle("clay-still", reducedMotion());
  syncMotion();
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", syncMotion);
  let game = null;
  let board;
  let arriving = null;
  let debateTick;
  root.addEventListener("click",event=>{if(event.target.closest("button,summary") && !event.target.closest(".hand-dock")) {effect("click");if(root.querySelector(".cover"))atmosphere("menu");}});
  function returnToProfile() {
    if(game?.activeRole && !game.result && game.category!=="reveal"){
      game.pendingRole=game.activeRole;
      game.activeRole=null;
    }
    renderGame();
  }
  window.addEventListener("pagehide",()=>{
    if(game?.activeRole && root.querySelector(".hand-dock"))returnToProfile();
  });
  function clearBoard() {
    clearInterval(debateTick);
    atmosphere("");
    board?.dispose();
    board = null;
  }
  function bindAction(selector, event, callback) { root.querySelector(selector)?.addEventListener(event, callback); }
  function menu() {
    clearBoard();
    game = null;
    atmosphere("menu");
    arriving = null;
    root.innerHTML = `<section class="screen cover"><div class="cover-art"><img src="assets/krajina.webp" alt="Plastelínová tramvaj na pražské koleji, za ní Karlův most a Hradčany."></div><div class="cover-panel"><h1><img class="wordmark" src="docs/atelier/objets/b-titre.webp" alt="Tramvaj hrůzy"></h1><p class="subtitle">Dvě koleje. Jedno rozhodnutí.</p><nav class="menu" aria-label="Hlavní nabídka"><button class="btn btn--primary" data-action="new">${reliefButton("new","Nová hra")}</button><button class="btn" data-action="continue" ${loadMatch() ? "" : "disabled"}>${reliefButton("resume","Pokračovat ve hře")}</button><div class="menu-links"><button data-action="rules">${reliefButton("rules","Pravidla hry")}</button><button data-action="settings">${reliefButton("settings","Nastavení")}</button><button data-action="stats">${reliefButton("stats","Statistiky")}</button><button data-action="collection">${reliefButton("cards","Kolekce")}</button></div></nav></div></section>`;
    bindAction('[data-action="new"]', "click", async () => { if (!loadMatch() || await confirmClay("Založit novou partii místo uložené?")) setup(loadSetup() ?? {}); });
    bindAction('[data-action="continue"]', "click", async event => {
      const button=event.currentTarget, restored=loadMatch();
      if(!restored)return;
      if(!restored.sharedDraw && !restored.piles.bonus){
        button.disabled=true;
        try{initSupportPile(restored,await loadDatabase());}
        catch{/* Starší uloženou partii lze dohrát i bez připojení. */}
      }
      if(button.isConnected){game=restored;renderGame();}
    });
    bindAction('[data-action="rules"]', "click", () => rules(menu));
    bindAction('[data-action="collection"]', "click", () => { atmosphere(""); showCollection(root,menu); });
    ["settings", "stats"].forEach((action) => bindAction(`[data-action="${action}"]`, "click", () => preferences(action)));
  }
  function ruleSwitches(container,writeImmediately){
    const inputs={};
    for(const [name,title,key] of [["supportCards","Známé osobnosti",guestSetting],["modifiers","Modifikátory","tramvajHruzy.modifiers"]]){
      const label=document.createElement("label"),input=document.createElement("input");
      label.className="motion-option";input.type="checkbox";input.name=name;
      input.checked=localStorage.getItem(key)!=="false";
      if(writeImmediately)input.onchange=()=>localStorage.setItem(key,String(input.checked));
      const copy=document.createElement("span");
      copy.textContent=title;
      if(name==="supportCards"){
        const note=document.createElement("small");
        note.textContent="V některých kolech se může objevit známá osobnost.";
        copy.append(note);
      }
      label.append(input,copy);container.append(label);
      inputs[name]={input,key};
    }
    return ()=>Object.fromEntries(Object.entries(inputs).map(([name,{input,key}])=>{
      localStorage.setItem(key,String(input.checked));return [name,input.checked];
    }));
  }
  function setup(saved = {}) {
    root.innerHTML = `<section class="screen panel">${reliefHeading("nova","Nastavení nové hry")}<p>Zadejte jména po jednom na řádek. První hráč začíná jako rozhodčí. U pevných týmů následují členové A a potom členové B.</p><form id="setup-form"><div class="form-grid"><label class="field field--wide">Herní režim<select name="mode"><option value="classic" ${saved.mode !== MODES.TEAM ? "selected" : ""}>Klasický režim</option><option value="team" ${saved.mode === MODES.TEAM ? "selected" : ""}>Týmový režim – vlastní varianta</option></select></label><label class="field fixed-option">Počet členů A<input type="number" name="sizeA" min="1" max="11" required value="${escapeHtml(saved.sizeA ?? 1)}"></label><label class="field fixed-option">Počet členů B<input type="number" name="sizeB" min="1" max="11" required value="${escapeHtml(saved.sizeB ?? 1)}"></label><label class="field">Název týmu A<input name="teamA" maxlength="24" value="${escapeHtml(saved.teamA ?? "Modré blesky")}" autocomplete="off"></label><label class="field">Název týmu B<input name="teamB" maxlength="24" value="${escapeHtml(saved.teamB ?? "Rudé výhybky")}" autocomplete="off"></label><label class="field field--wide">Jména hráčů<textarea name="names" rows="5" required>${escapeHtml(saved.names?.join("\n") ?? "Alex\nBára\nCyril")}</textarea></label><label class="field fixed-option">Počet kol pevných týmů<input name="rounds" type="number" min="1" max="20" value="${escapeHtml(saved.rounds ?? 5)}"></label></div><p class="notice privacy-note">Při každém předání počítače se soukromé karty skryjí a zobrazí se až po potvrzení nové role.</p><p class="error" id="form-error" role="alert"></p><div class="actions"><button class="btn btn--primary" type="submit">Zahájit partii</button><button class="btn btn--quiet" type="button" data-action="back">Zpět</button></div></form></section>`;
    root.querySelector(".form-grid").insertAdjacentHTML("beforeend",`<label class="field">Prostředí<select name="season">${themeOptions()}</select></label>`);
    root.querySelector("[name=season]").value=saved.season??visualSettings().season;
    const saveRules=ruleSwitches(root.querySelector(".form-grid"),false);
    const setupForm = root.querySelector("#setup-form");
    const updateMode = () => {
      for (const field of setupForm.querySelectorAll(".fixed-option")) field.hidden = setupForm.elements.mode.value !== MODES.TEAM;
    };
    setupForm.elements.mode.addEventListener("change", updateMode);
    updateMode();
    bindAction('[data-action="back"]', "click", menu);
    bindAction("#setup-form", "submit", async (event) => {
      event.preventDefault();
      const { setup: clean, errors } = validateSetup(Object.fromEntries(new FormData(event.currentTarget)));
      if (errors.length) { root.querySelector("#form-error").textContent = errors.join(" "); return; }
      const form = event.currentTarget;
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      submit.textContent = "Načítám karty…";
      form.querySelector("#form-error").textContent = "";
      try {
        const newGame = await handlers.createGame({...clean,...saveRules()});
        if (!form.isConnected) return;
        newGame.setup.season=resolveTheme(form.elements.season.value);
        game = newGame;
        saveSetup(clean);
        renderGame();
      } catch {
        if (!form.isConnected) return;
        form.querySelector("#form-error").textContent = "Databázi karet se nepodařilo načíst. Zkuste to znovu.";
        submit.disabled = false;
        submit.textContent = "Opakovat načtení";
      }
    });
  }
  function preferences(type) {
    const settings = type === "settings";
    const saved = loadMatch();
    const content = settings
      ? '<label class="field">Čas debaty v sekundách (0 = bez limitu)<input name="timer" type="number" min="0" max="3600"></label><div class="volume-settings"></div><label class="motion-option"><input type="checkbox" name="motion"> Omezit pohyb figurek a krajiny</label><p>Systémová předvolba omezeného pohybu má vždy přednost.</p><p role="status"></p>'
      : saved ? `<p>Poslední uložená partie · kolo ${saved.round} z ${saved.match.total}</p>${scoreList(saved)}` : "<p>Po zahájení první partie zde uvidíte její průběžné skóre.</p>";
    root.innerHTML = `<section class="screen panel">${settings ? reliefHeading("volby","Nastavení") : reliefHeading("statistiky","Statistiky")}${content}<button class="btn btn--quiet" data-action="back">Zpět do menu</button></section>`;
    if (!settings) {
      root.querySelector("section").insertAdjacentHTML("beforeend",`<h3>Dokončené partie · ${history().length}</h3>${history().map(row=>`<details><summary>${escapeHtml(new Date(row.date).toLocaleDateString("cs"))} · ${row.rounds.length} kol</summary><p>${row.players.map(p=>escapeHtml(p.name)+" · "+p.points).join(" / ")}</p></details>`).join("")}`);
    }
    if (settings) {
      root.querySelector(".volume-settings").insertAdjacentHTML("beforebegin",`<label class="field">Prostředí<select name="season">${themeOptions()}</select></label><label class="field">Kvalita grafiky<select name="quality"><option value="standard">Standardní</option><option value="low">Úsporná</option></select></label>`);
      for(const name of ["season","quality"]) {
        const input=root.querySelector("[name="+name+"]");
        input.value=visualSettings()[name];
        input.onchange=()=>{localStorage.setItem("tramvajHruzy."+name,input.value);const saved=loadMatch();if(saved&&name==="season"){saved.setup.season=resolveTheme(input.value);saveMatch(saved);}};
      }

      const options=document.createElement("fieldset");
      options.innerHTML="<legend>Pravidla pro nové partie</legend>";
      root.querySelector(".volume-settings").before(options);
      ruleSwitches(options,true);
      const timer=root.querySelector("[name=timer]");
      timer.value=localStorage.getItem("tramvajHruzy.timer")??0;
      timer.onchange=()=>localStorage.setItem("tramvajHruzy.timer",String(Math.max(0,Math.min(3600,Number(timer.value)||0))));
      root.querySelector(".volume-settings").innerHTML=Object.entries({music:"Hudba",environment:"Prostředí",effects:"Efekty"}).map(([key,title])=>`<label class="field">${title}<input type="range" min="0" max="1" step=".05" data-volume="${key}" value="${levels[key]}"></label>`).join("");
      root.querySelectorAll("[data-volume]").forEach(input=>input.oninput=()=>setLevel(input.dataset.volume,input.value));

      const field = root.querySelector("[name=motion]");
      field.checked = reducedMotion();
      field.onchange = () => {
        root.querySelector("[role=status]").textContent = saveMotion(field.checked) ? "Nastavení uloženo." : "Nastavení nelze uložit.";
        field.checked = reducedMotion();
        syncMotion();
      };
    }
    bindAction('[data-action="back"]', "click", menu);
  }
  function renderGame(takeover=false) {
    if(board?.suspend && !game.result && game.category!=="reveal"){
      clearInterval(debateTick);
      atmosphere("");
      board.suspend();
    } else clearBoard();
    const saved = saveMatch(game);
    if (game.result) return results(saved);
    if (game.category === "reveal") return revealScreen();
    const view = getRoleView(game);
    if (view.kind === "handoff") return handoff(view);
    const info = roleInfo(view.role, view.setup);
    const isJudge = view.role === ROLES.JUDGE;
    const roster = TEAMS.map((team, index) => "Tým " + (index ? "B" : "A") + " · " + game.match.teams[team].map(player => player.name).join(", ")).join(" / ");
    root.innerHTML = `<section class="screen panel game-screen"><header class="game-header"><div><span class="role-badge role-badge--${info.css}">${escapeHtml(activePlayer(game, view.role))}</span>${isJudge ? reliefHeading("soudce","Rozhraní rozhodčího") : reliefHeading("tym","Soukromé rozhraní týmu")}<p>Kolo ${view.round} / ${game.match.total} · ${escapeHtml(view.phase)}</p></div><div class="score" ${game.setup.mode === MODES.CLASSIC ? "hidden" : ""}><span class="score-a">${escapeHtml(view.setup.teamA)}: ${view.scores[ROLES.TEAM_A]}</span><span class="score-b">${escapeHtml(view.setup.teamB)}: ${view.scores[ROLES.TEAM_B]}</span></div><p>${escapeHtml(roster)}</p>
      ${game.setup.mode === MODES.CLASSIC ? `<details><summary>Trestné body hráčů</summary><p>${game.match.players.map(player => escapeHtml(player.name) + " · " + player.points).join(" / ")}</p></details>` : ""}</header><div class="dashboard"><section class="board"><div class="tabletop"><div class="live-board"><p role="status">Načítám 3D plochu…</p></div>${isJudge ? "" : '<section class="hand-dock" aria-label="Soukromá ruka" hidden></section>'}</div><button class="btn" data-action="camera">Výchozí pohled role</button><details class="public-figures"><summary>Přehled postav</summary></details><div class="figure-detail" aria-label="Detail figurky" role="region" hidden></div></section>${isJudge ? `<aside class="private-zone"><h3>Pokyny pro rozhodčího</h3><p>${PHASES[game.category][1]}</p><div class="round-actions"></div></aside>` : ""}</div><div class="demo-nav"><button class="btn" data-action="rules">Pravidla</button><button class="btn" data-action="pause">Pauza</button><button class="btn btn--quiet" data-action="menu">Do menu</button></div>${saved ? "" : '<p role="alert">Partii nelze uložit v tomto prohlížeči.</p>'}</section>`;
    connectBoard(isJudge,takeover===true);
    bindAction('[data-action="rules"]', "click", () => rules(returnToProfile));
    bindAction('[data-action="pause"]', "click", pause);
    root.focus();
    bindAction('[data-action="menu"]', "click", menu);
  }
  function connectBoard(isJudge,takeover) {
    const publicCards = figures(game);
    const detail = root.querySelector(".figure-detail");
    const list = root.querySelector(".public-figures");
    const actions = root.querySelector(".round-actions");
    let hand;
    let pinned=false;
    function select(card,pin=true) {
      if (!pin && pinned) return;
      if(pin && card)hand?.chooseTarget(card.id);
      pinned=Boolean(pin && card);
      detail.hidden=!card;
      detail.classList.toggle("pinned",pinned);
      if (!card) { detail.replaceChildren(); return; }
      const modifiers=card.modifiers ?? [];
      detail.innerHTML = `${pinned ? '<button type="button" class="detail-close" aria-label="Zavřít detail">×</button>' : ""}
        <img class="detail-portrait" src="${card.category==="bonus"?"docs/rc72/"+encodeURIComponent(card.model)+"-detail":"assets/portraits/"+encodeURIComponent(portraitKey(card))}.webp" alt="">
        <h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.description)}</p>
        ${modifiers.length ? "<h4>Přidané schopnosti a modifikátory</h4>" : ""}
        ${modifiers.map(item => `<p><img class="modifier-detail" src="${modifierArt(item.id)}" alt=""><strong>${escapeHtml(item.title)}</strong> — ${escapeHtml(item.description)}</p>`).join("")}`;
      detail.querySelector("button")?.addEventListener("click",()=>select(null));
    }
    const dock=root.querySelector(".hand-dock");
    const placeholder=root.querySelector(".live-board");
    board ??= mountBoard(placeholder);
    const support=TEAMS.flatMap(team=>{
      const card=game.support?.[team];
      if(!card)return [];
      const {position,facing}=supportSeat(game,team);
      return [{...card,owner:team,position,facing}];
    });
    board.show(placeholder,{
      support,
      cards:publicCards, select, role:game.activeRole, takeover,
      coverHand(moving){
        if(!dock || dock.inert===moving)return;
        dock.inert=moving;
      },
      ready(){
        const cards=getRoleView(game).privateHand;
        if(!cards?.length)return [];
        const key=[game.id,game.round,game.activeRole,game.category,game.offers[game.turn][game.category].length].join("/");
        hand=mountHand(dock,cards,publicCards,key,reducedMotion(),
          (enabled,target)=>board.targets(enabled,target),(id,target)=>{
            if(playCard(game,id,target)){
              effect(target ? "modifier" : "confirm");
              arriving=target ? null : id;
              renderGame();
            }
          });
        return hand.previews;
      },
      arriving,reduced:reducedMotion(),season:game.setup.season ?? (game.setup.season=resolveTheme(visualSettings().season))
    });
    if(arriving)effect("step");
    atmosphere(game.setup.season==="prague" ? "prague" : "nature");
    arriving = null;
    const viewport=root.querySelector(".live-board");
    viewport.append(detail);
    const toolbar=document.createElement("div");
    toolbar.className="board-tools";
    toolbar.setAttribute("role","group");
    toolbar.setAttribute("aria-label","Prostředí");
    const icons={spring:"✿",summer:"☀",autumn:"❧",winter:"❄",prague:"♜"};
    const active=resolveTheme(game.setup.season??visualSettings().season);
    for (const [season,icon] of Object.entries(icons)) {
      const button=document.createElement("button");
      button.className="btn season-button";
      button.dataset.season=season;
      button.textContent=icon;
      button.title=THEMES[season];
      button.setAttribute("aria-label",THEMES[season]);
      button.setAttribute("aria-pressed",String(season===active));
      button.onclick=()=>{
        game.setup.season=season;
        try { localStorage.setItem("tramvajHruzy.season",season); } catch {}
        saveMatch(game);
        board.setSeason(season);
        atmosphere(season==="prague" ? "prague" : "nature");
        for (const item of toolbar.children) item.setAttribute("aria-pressed",String(item===button));
      };
      toolbar.append(button);
    }
    viewport.append(toolbar);
    const audio=document.createElement("button");
    audio.className="btn";
    audio.dataset.sound="";
    soundButton(audio);
    viewport.parentElement.insertAdjacentElement("afterend",audio);
    if (document.fullscreenEnabled && viewport.requestFullscreen) {
      const fullscreen=document.createElement("button");
      fullscreen.className="btn";
      fullscreen.dataset.action="fullscreen";
      fullscreen.textContent="Celá obrazovka";
      fullscreen.onclick=()=>{
        if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
        else viewport.parentElement.requestFullscreen().catch(()=>{});
      };
      viewport.parentElement.insertAdjacentElement("afterend",fullscreen);
    }
    bindAction('[data-action="camera"]', "click", () => board.reset());
    for (const card of [...publicCards,...support]) {
      const row = document.createElement("div");
      const location = SLOTS.find(slot => slot.id === card.slot);
      row.innerHTML = `<button class="btn" type="button">${escapeHtml(card.title)}</button>
        <span>${card.category==="bonus"?"Podpora · ":""}${(location?.team??card.owner) === TEAMS[0] ? "Tým A" : "Tým B"}</span>`;
      row.querySelector("button").onclick = () => {
        select(card);
        detail.querySelector("button").focus();
      };
      list.append(row);
    }
    if (isJudge) {
      const admin=document.createElement("details");
      admin.innerHTML='<summary>Správa rozhodčího</summary><p>Oprava trestných bodů</p>';
      const rows=game.setup.mode==="team"?TEAMS.map(id=>({id,name:roleInfo(id,game.setup).name,points:game.scores[id]})):game.match.players;
      for(const row of rows) {
        const label=document.createElement("label");label.className="field";label.textContent=row.name;
        const input=document.createElement("input");input.type="number";input.min="0";input.max="999";input.value=row.points;
        input.onchange=async()=>{const n=Number(input.value);if(!Number.isInteger(n)||n<0||n>999)return;if(!await confirmClay("Potvrdit opravu skóre?")){input.value=row.points;return;}if(game.setup.mode==="team")game.scores[row.id]=n;else game.match.players[row.id].points=n;renderGame();};
        label.append(input);admin.append(label);
      }
      actions.append(admin);

      if (game.category === "debate") {
        const seconds=Number(localStorage.getItem("tramvajHruzy.timer"))||0;
        if(seconds>0) {
          game.debateEnd ??= Date.now()+seconds*1000;
          saveMatch(game);
          const clock=document.createElement("p");clock.setAttribute("role","timer");actions.append(clock);
          const update=()=>{const left=Math.max(0,Math.ceil((game.debateEnd-Date.now())/1000));clock.textContent=left ? "Debata · zbývá "+left+" s" : "Čas debaty uplynul. Rozhodčí může debatu ukončit.";};
          update();debateTick=setInterval(update,1000);
        }

        const button = document.createElement("button");
        button.className = "btn btn--primary";
        button.dataset.debate="";
        button.textContent = "Ukončit debatu";
        button.onclick = () => { if(endDebate(game))renderGame(); };
        actions.append(button);
        return;
      }
      for (const team of TEAMS) {
        const button = document.createElement("button");
        button.className = "btn btn--primary";
        button.textContent = "Zachránit kolej týmu " + roleInfo(team, game.setup).name;
        button.onclick = async () => { if (await confirmClay("Potvrdit tajnou volbu?") && decide(game, team)) renderGame(); };
        actions.append(button);
      }
    }
  }
  function standings(match) {
    const scores = match.setup.mode === MODES.TEAM
      ? TEAMS.map(team => ({name: roleInfo(team, match.setup).name, points: match.scores[team]}))
      : match.match.players;
    return [...scores].sort((a,b) => a.points-b.points);
  }
  function scoreList(match) {
    return `<ol class="standings" aria-label="Trestné body">${standings(match).map(row =>
      `<li><span>${escapeHtml(row.name)}</span><strong>${row.points}</strong></li>`).join("")}</ol>`;
  }
  function results(saved, musical = false) {
    const final = game.round === game.match.total;
    archive(game);
    const ranking = standings(game);
    const winners = ranking.filter(row => row.points === ranking[0].points).map(row => escapeHtml(row.name)).join(", ");
    const team = escapeHtml(roleInfo(game.result, game.setup).name);
    const cast = game.publicTracks[game.result];
    root.innerHTML = `<section class="screen panel podium"><div class="confetti" aria-hidden="true"></div><p class="tag">${final ? "Konec partie" : "Výsledek kola " + game.round}</p><h2>${final ? "Vítězí " + winners : team}</h2><p>${final ? "Zachráněná kolej v posledním kole: " + team : "Rozhodčí zachránil vaši kolej."}</p>${game.history?.at(-1)?.shield ? `<p>${escapeHtml(game.history.at(-1).shield)} · tým ${escapeHtml(roleInfo(game.history.at(-1).protectedTeam,game.setup).name)} je v tomto kole bez trestného bodu.</p>` : ""}<div class="dance-stage" aria-hidden="true"><div class="cup"><i></i></div></div><p class="cast-names">${cast.map(card=>escapeHtml(card.title)).join(" · ")}</p><details><summary>Historie kol</summary><ol>${(game.history??[]).map(row=>`<li>Kolo ${row.round} · ${escapeHtml(row.judge)} · zachráněn ${escapeHtml(roleInfo(row.winner,game.setup).name)}</li>`).join("")}</ol></details><h3>Trestné body</h3>${scoreList(game)}${saved ? "" : '<p role="alert">Výsledek se nepodařilo uložit.</p>'}<div class="actions">${final ? "" : '<button class="btn btn--primary" data-action="next">Další kolo</button>'}<button class="btn" data-sound></button><button class="btn" data-action="menu">Do menu</button></div></section>`;
    board = celebrate(root,cast,reducedMotion());
    if(musical) playScore(true);
    bindAction('[data-action="next"]', "click", () => { if (nextRound(game)) renderGame(); });
    bindAction('[data-action="menu"]', "click", menu);
    root.focus();
  }
  function handoff(view) {
    const info = { name: activePlayer(game, view.pendingRole) };
    root.innerHTML = `<section class="screen panel handoff"><div class="handoff__icon" aria-hidden="true"></div><span class="tag">Soukromí chráněno</span>${reliefHeading("predani","Předejte počítač")}<p>Na řadě je <strong>${escapeHtml(info.name)}</strong>. Předchozí soukromé karty jsou skryté.</p><p class="notice">Až bude u počítače správný tým nebo rozhodčí, potvrďte převzetí obrazovky.</p><div class="actions" style="justify-content:center"><button class="btn btn--primary" data-action="reveal">Jsem ${escapeHtml(info.name)} – zobrazit obrazovku</button><button class="btn btn--quiet" data-action="menu">Zpět do menu</button></div></section>`;
    bindAction('[data-action="reveal"]', "click", () => { game = revealPendingRole(game); renderGame(true); });
    bindAction('[data-action="menu"]', "click", menu);
  }
  function revealScreen() {
    prepareRevealMusic();
    root.innerHTML = `<section class="screen panel handoff">${reliefHeading("spolecne","Předejte počítač oběma týmům")}<p>Až budou oba týmy připravené, společně odhalte výsledek.</p><button class="btn btn--primary" data-action="result">Odhalit výsledek</button><button class="btn" data-sound></button><button class="btn" data-action="correct">Vrátit volbu rozhodčímu</button><button class="btn" data-action="menu">Do menu</button></section>`;
    soundButton(root.querySelector("[data-sound]"));
    bindAction('[data-action="result"]', "click", () => {
      if (!revealResult(game)) return;
      const saved = saveMatch(game);
      unlockSound();
      if (reducedMotion()) results(saved,true);
      else showFilm(root,()=>results(saved,true),game.setup.season);
    });
    bindAction('[data-action="correct"]', "click", () => {
      delete game.secret;
      game.category = "decision";
      game.phase = PHASES.decision[0];
      game.turn = ROLES.JUDGE;
      game.pendingRole = ROLES.JUDGE;
      renderGame();
    });
    bindAction('[data-action="menu"]', "click", menu);
    root.focus();
  }
  function pause() {
    clearBoard();
    if(game.debateEnd) {game.debateRemaining=Math.max(0,game.debateEnd-Date.now());delete game.debateEnd;saveMatch(game);}
    root.innerHTML = `<section class="screen panel handoff">${reliefHeading("pauza","Partie je pozastavená")}<button class="btn btn--primary" data-action="resume">Pokračovat</button><button class="btn" data-action="menu">Do menu</button><button class="btn" data-action="end">Ukončit partii</button></section>`;
    bindAction('[data-action="end"]', "click",async()=>{if(await confirmClay("Ukončit rozehranou partii a odstranit její uložení?")) {localStorage.removeItem("tramvajHruzy.match.v1");menu();}});
    bindAction('[data-action="resume"]', "click", () => {
      if(game.debateRemaining!=null) {game.debateEnd=Date.now()+game.debateRemaining;delete game.debateRemaining;}
      returnToProfile();
    });
    bindAction('[data-action="menu"]', "click", menu);
    root.focus();
  }
  function rules(back) {
    clearBoard();
    root.innerHTML = `<section class="screen panel">${reliefHeading("pravidla","Pravidla hry")}
      <p>Hrají 3–13 lidí. Jeden rozhoduje a ostatní tvoří dva týmy. Každý hájí svou kolej.</p>
      <ol><li>Oba týmy dostanou po třech nevinných, vinných a modifikačních kartách. V týmu s více než třemi členy přidá každý další člen vlastní trojici modifikátorů. Menší tým role sdílí.</li>
      <li>Při zapnuté volbě Známé osobnosti se osm bonusů zamíchá mezi nevinné karty. Vybíráte jednu ze tří. Zvolená osobnost zůstane mimo kolej a ochrání tým i jeho členy před trestným bodem v tomto kole.</li>
      <li>Na každou kolej přijde náhodná nevinná postava. Týmy zahrají po jedné nevinné na vlastní kolej a po jedné vinné na soupeřovu.</li>
      <li>Při vypnutých modifikátorech pokračujte rovnou debatou. Jinak z každé trojice modifikátorů zahrajte jeden na libovolnou postavu. Po každé volbě odložte zbylé dvě karty. Po kole odložte i zahrané karty. Při vyčerpání balíčku hra zamíchá odhozené karty.</li>
      <li>Oba týmy přednesou argumenty. Rozhodčí tajně zvolí zachráněnou kolej. Oba týmy společně odhalí výsledek. Každý člen druhého týmu dostane jeden trestný bod.</li>
      <li>V klasické partii role rozhodčího postupuje podle pořadí jmen a týmy se sestaví znovu. Partie končí, až rozhodoval každý. Při 3–4 hráčích rozhoduje každý dvakrát. Vyhrává nejnižší skóre, případně více hráčů se stejným minimem.</li></ol>
      <p>V režimu pevných týmů zůstávají sestavy i rozhodčí stejní. Po zadaném počtu kol vyhrává tým s méně trestnými body.</p>
      <button class="btn" data-action="back">Zpět</button></section>`;
    bindAction('[data-action="back"]', "click", back);
    root.focus();
  }
  return { menu };
}
