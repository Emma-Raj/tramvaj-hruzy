import { randomGuest } from "./guests.js";
import { ROLES, getRoleView, revealPendingRole } from "./game.js";
import { MODES, validateSetup } from "./players.js";
import { loadSetup, saveSetup } from "./storage.js";
import { decide, endDebate, PHASES, figures, playCard, SLOTS, TEAMS } from "./demo.js";
import { activePlayer, loadMatch, nextRound, revealResult, saveMatch } from "./match.js";
import { showFilm, celebrate } from "./finale.js";
import { unlockSound, playScore, soundButton } from "./result-sound.js";
import { mountBoard } from "./board.js";
import { reducedMotion, saveMotion } from "./settings.js";
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
const roleInfo = (role, setup) => ({
  [ROLES.TEAM_A]: { name: setup.teamA, icon: "🔵", css: "team-a" },
  [ROLES.TEAM_B]: { name: setup.teamB, icon: "🔴", css: "team-b" },
  [ROLES.JUDGE]: { name: setup.judge, icon: "🎩", css: "judge" }
})[role];
export function createUI(root, handlers) {
  let game = null;
  let guestCards = [];
  fetch(new URL("../tramvaj-karty.json",import.meta.url),{cache:"no-cache"}).then(r=>r.json()).then(cards=>{ guestCards=cards.filter(c=>c.category==="bonus"); }).catch(()=>{});
  let board;
  let arriving = null;
  function clearBoard() {
    board?.dispose();
    board = null;
  }
  function bindAction(selector, event, callback) { root.querySelector(selector)?.addEventListener(event, callback); }
  function menu() {
    clearBoard();
    game = null;
    arriving = null;
    root.innerHTML = `<section class="screen cover"><div class="cover-art"><img src="assets/krajina.webp" alt="Červená tramvaj projíždí loukou kolem vědkyně a psa."></div><div class="cover-panel"><h1>Tramvaj<br><em>hrůzy</em></h1><p class="subtitle">Dvě koleje. Jedno rozhodnutí.</p><nav class="menu" aria-label="Hlavní nabídka"><button class="btn btn--primary" data-action="new">Nová hra</button><button class="btn" data-action="continue" ${loadMatch() ? "" : "disabled"}>Pokračovat ve hře</button><div class="menu-links"><button data-action="rules">Pravidla hry</button><button data-action="settings">Nastavení</button><button data-action="stats">Statistiky</button></div></nav></div></section>`;
    bindAction('[data-action="new"]', "click", () => { if (!loadMatch() || confirm("Založit novou partii místo uložené?")) setup(loadSetup() ?? {}); });
    bindAction('[data-action="continue"]', "click", () => { game = loadMatch(); if (game) renderGame(); });
    bindAction('[data-action="rules"]', "click", () => rules(menu));
    ["settings", "stats"].forEach((action) => bindAction(`[data-action="${action}"]`, "click", () => preferences(action)));
  }
  function setup(saved = {}) {
    root.innerHTML = `<section class="screen panel"><h2>Nastavení nové hry</h2><p>Zadejte jména po jednom na řádek. První hráč začíná jako rozhodčí. U pevných týmů následují členové A a potom členové B.</p><form id="setup-form"><div class="form-grid"><label class="field field--wide">Herní režim<select name="mode"><option value="classic" ${saved.mode !== MODES.TEAM ? "selected" : ""}>Klasický režim</option><option value="team" ${saved.mode === MODES.TEAM ? "selected" : ""}>Týmový režim – vlastní varianta</option></select></label><label class="field fixed-option">Počet členů A<input type="number" name="sizeA" min="1" max="11" required value="${escapeHtml(saved.sizeA ?? 1)}"></label><label class="field fixed-option">Počet členů B<input type="number" name="sizeB" min="1" max="11" required value="${escapeHtml(saved.sizeB ?? 1)}"></label><label class="field">Název týmu A<input name="teamA" maxlength="24" value="${escapeHtml(saved.teamA ?? "Modré blesky")}" autocomplete="off"></label><label class="field">Název týmu B<input name="teamB" maxlength="24" value="${escapeHtml(saved.teamB ?? "Rudé výhybky")}" autocomplete="off"></label><label class="field field--wide">Jména hráčů<textarea name="names" rows="5" required>${escapeHtml(saved.names?.join("\n") ?? "Alex\nBára\nCyril")}</textarea></label><label class="field fixed-option">Počet kol pevných týmů<input name="rounds" type="number" min="1" max="20" value="${escapeHtml(saved.rounds ?? 5)}"></label></div><p class="notice">🔒 Při každém předání počítače se soukromé karty skryjí a zobrazí se až po potvrzení nové role.</p><p class="error" id="form-error" role="alert"></p><div class="actions"><button class="btn btn--primary" type="submit">Zahájit partii</button><button class="btn btn--quiet" type="button" data-action="back">Zpět</button></div></form></section>`;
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
        const newGame = await handlers.createGame(clean);
        if (!form.isConnected) return;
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
      ? '<label class="motion-option"><input type="checkbox" name="guests"> Náhodní fiktivní hosté mezi koly</label><label class="motion-option"><input type="checkbox" name="motion"> Omezit pohyb figurek a krajiny</label><p>Systémová předvolba omezeného pohybu má vždy přednost.</p><p role="status"></p>'
      : saved ? `<p>Poslední uložená partie · kolo ${saved.round} z ${saved.match.total}</p>${scoreList(saved)}` : "<p>Po zahájení první partie zde uvidíte její průběžné skóre.</p>";
    root.innerHTML = `<section class="screen panel"><h2>${settings ? "Nastavení" : "Statistiky"}</h2>${content}<button class="btn btn--quiet" data-action="back">Zpět do menu</button></section>`;
    if (settings) {
      const guests = root.querySelector("[name=guests]");
      try { guests.checked=localStorage.getItem("tramvajHruzy.guests")==="true"; } catch {}
      guests.onchange=()=>{try {localStorage.setItem("tramvajHruzy.guests",String(guests.checked));} catch {}};
      const field = root.querySelector("[name=motion]");
      field.checked = reducedMotion();
      field.onchange = () => {
        root.querySelector("[role=status]").textContent = saveMotion(field.checked) ? "Nastavení uloženo." : "Nastavení nelze uložit.";
        field.checked = reducedMotion();
      };
    }
    bindAction('[data-action="back"]', "click", menu);
  }
  function renderGame() {
    clearBoard();
    const saved = saveMatch(game);
    if (game.result) return results(saved);
    if (game.category === "reveal") return revealScreen();
    const view = getRoleView(game);
    if (view.kind === "handoff") return handoff(view);
    const info = roleInfo(view.role, view.setup);
    const isJudge = view.role === ROLES.JUDGE;
    const roster = TEAMS.map((team, index) => "Tým " + (index ? "B" : "A") + " · " + game.match.teams[team].map(player => player.name).join(", ")).join(" / ");
    const cards = (view.privateHand ?? []).map(card => {
      const targets = card.category === "modifier"
        ? figures(game).map(figure => ({ id: figure.id, label: figure.title }))
        : [];
      const category = { positive: "Nevinná postava", negative: "Vinná postava", modifier: "Modifikátor" }[card.category];
      return `<article class="card card--${card.category}"><label class="card-choice"><input type="radio" name="choice" aria-label="Vybrat kartu ${escapeHtml(card.title)}" value="${escapeHtml(card.id)}"><span>Vybrat kartu</span></label><canvas class="card-preview" width="240" height="216" aria-hidden="true"></canvas><span class="tag">${category}</span>
        <h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.description)}</p>
        <form data-play="${escapeHtml(card.id)}">
          ${card.category === "modifier" ? `<label>Cílová postava <select name="destination" required>
            <option value="">Vyberte cíl</option>
            ${targets.map(target => `<option value="${escapeHtml(target.id)}">${escapeHtml(target.label)}</option>`).join("")}
          </select></label>` : ""}
          <button class="btn btn--primary" disabled>Potvrdit kartu</button>
        </form></article>`;
    }).join("");
    root.innerHTML = `<section class="screen panel game-screen"><header class="game-header"><div><span class="role-badge role-badge--${info.css}">${info.icon} ${escapeHtml(activePlayer(game, view.role))}</span><h2>${isJudge ? "Rozhraní rozhodčího" : "Soukromé rozhraní týmu"}</h2><p>Kolo ${view.round} / ${game.match.total} · ${escapeHtml(view.phase)}</p></div><div class="score" ${game.setup.mode === MODES.CLASSIC ? "hidden" : ""}><span>🔵 ${escapeHtml(view.setup.teamA)}: ${view.scores[ROLES.TEAM_A]}</span><span>🔴 ${escapeHtml(view.setup.teamB)}: ${view.scores[ROLES.TEAM_B]}</span></div><p>${escapeHtml(roster)}</p>
      ${game.setup.mode === MODES.CLASSIC ? `<details><summary>Trestné body hráčů</summary><p>${game.match.players.map(player => escapeHtml(player.name) + " · " + player.points).join(" / ")}</p></details>` : ""}</header><div class="dashboard"><section class="board"><div class="live-board"><p role="status">Načítám 3D plochu…</p></div><button class="btn" data-action="camera">Srovnat kameru</button><details class="public-figures"><summary>Přehled postav</summary></details><div class="figure-detail" aria-live="polite"></div></section><aside class="private-zone"><h3>${isJudge ? "Pokyny pro rozhodčího" : "Vaše soukromé karty"}</h3>${isJudge ? '<div class="empty">🎩<br>Rozhodčí nevidí soukromé ruce týmů. Před rozhodnutím dejte prostor oběma týmům.</div>' : `<details class="dealt-deck"><summary class="btn btn--primary">Otevřít balíček · 3 rozdané karty</summary><div class="cards">${cards}</div></details>`}<p>${PHASES[game.category][1]}</p><div class="round-actions"></div></aside></div><div class="demo-nav"><button class="btn" data-action="rules">Pravidla</button><button class="btn" data-action="pause">Pauza</button><button class="btn btn--quiet" data-action="menu">Do menu</button></div>${saved ? "" : '<p role="alert">Partii nelze uložit v tomto prohlížeči.</p>'}</section>`;
    connectBoard(isJudge);
    bindAction('[data-action="rules"]', "click", () => rules(renderGame));
    bindAction('[data-action="pause"]', "click", pause);
    root.focus();
    bindAction('[data-action="menu"]', "click", menu);
  }
  function connectBoard(isJudge) {
    const publicCards = figures(game);
    const detail = root.querySelector(".figure-detail");
    const list = root.querySelector(".public-figures");
    const actions = root.querySelector(".round-actions");
    function select(card) {
      detail.innerHTML = `<h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.description)}</p>
        ${card.modifiers.map(item => `<p><strong>${escapeHtml(item.title)}</strong> — ${escapeHtml(item.description)}</p>`).join("")}`;
    }
    board = mountBoard(root.querySelector(".live-board"), publicCards, select,
      (getRoleView(game).privateHand ?? []).map((card, i) => ({ card, canvas: root.querySelectorAll(".card-preview")[i] })),
      arriving, reducedMotion());
    arriving = null;
    bindAction('[data-action="camera"]', "click", () => board.reset());
    for (const card of publicCards) {
      const row = document.createElement("div");
      const location = SLOTS.find(slot => slot.id === card.slot);
      row.innerHTML = `<button class="btn" type="button">${escapeHtml(card.title)}</button>
        <span>${location.team === TEAMS[0] ? "Tým A" : "Tým B"}</span>`;
      row.querySelector("button").onclick = () => select(card);
      list.append(row);
    }
    const choices = root.querySelectorAll(".card-choice input");
    function selectOffer(input) {
      input.checked = true;
      for (const choice of choices) choice.closest(".card").querySelector("button").disabled = !choice.checked;
    }
    for (const input of choices) {
      input.onchange = () => selectOffer(input);
      const article = input.closest(".card");
      article.addEventListener("click", event => {
        if (!event.target.closest("form, label")) selectOffer(input);
      });
      article.querySelector("select")?.addEventListener("change", () => selectOffer(input));
    }
    root.querySelectorAll("[data-play]").forEach(form => form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.closest(".card").querySelector("input").checked) return;
      const target = new FormData(form).get("destination");
      if (playCard(game, form.dataset.play, target)) {
        arriving = target ? null : form.dataset.play;
        renderGame();
      }
    }));
    if (isJudge) {
      if (game.category === "debate") {
        const button = document.createElement("button");
        button.className = "btn btn--primary";
        button.textContent = "Ukončit debatu";
        button.onclick = () => { if (endDebate(game)) renderGame(); };
        actions.append(button);
        return;
      }
      for (const team of TEAMS) {
        const button = document.createElement("button");
        button.className = "btn btn--primary";
        button.textContent = "Zachránit kolej týmu " + roleInfo(team, game.setup).name;
        button.onclick = () => { if (confirm("Potvrdit tajnou volbu?") && decide(game, team)) renderGame(); };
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
    const ranking = standings(game);
    const winners = ranking.filter(row => row.points === ranking[0].points).map(row => escapeHtml(row.name)).join(", ");
    const team = escapeHtml(roleInfo(game.result, game.setup).name);
    const cast = game.publicTracks[game.result];
    let guest = null;
    try {
      if (!final && localStorage.getItem("tramvajHruzy.guests") === "true") {
        game.guest ??= randomGuest(guestCards);
        saveMatch(game);
        guest = game.guest;
      }
    } catch {}

    root.innerHTML = `<section class="screen panel podium"><div class="confetti" aria-hidden="true"></div><p class="tag">${final ? "Konec partie" : "Výsledek kola " + game.round}</p><h2>${final ? "Vítězí " + winners : team}</h2><p>${final ? "Zachráněná kolej v posledním kole: " + team : "Rozhodčí zachránil vaši kolej."}</p><div class="dance-stage" aria-hidden="true"><div class="cup"><i></i></div></div><p class="cast-names">${cast.map(card=>escapeHtml(card.title)).join(" · ")}</p>${guest ? `<aside class="notice"><strong>Fiktivní host · ${escapeHtml(guest.title)}</strong><p>${escapeHtml(guest.description)}</p></aside>` : ""}<h3>Trestné body</h3>${scoreList(game)}${saved ? "" : '<p role="alert">Výsledek se nepodařilo uložit.</p>'}<div class="actions">${final ? "" : '<button class="btn btn--primary" data-action="next">Další kolo</button>'}<button class="btn" data-sound></button><button class="btn" data-action="menu">Do menu</button></div></section>`;
    board = celebrate(root,cast,reducedMotion());
    if(musical) playScore(true);
    bindAction('[data-action="next"]', "click", () => { if (nextRound(game)) renderGame(); });
    bindAction('[data-action="menu"]', "click", menu);
    root.focus();
  }
  function handoff(view) {
    const info = { name: activePlayer(game, view.pendingRole) };
    root.innerHTML = `<section class="screen panel handoff"><div class="handoff__icon" aria-hidden="true">🔒</div><span class="tag">Soukromí chráněno</span><h2>Předejte počítač</h2><p>Na řadě je <strong>${escapeHtml(info.name)}</strong>. Předchozí soukromé karty jsou skryté.</p><p class="notice">Až bude u počítače správný tým nebo rozhodčí, potvrďte převzetí obrazovky.</p><div class="actions" style="justify-content:center"><button class="btn btn--primary" data-action="reveal">Jsem ${escapeHtml(info.name)} – zobrazit obrazovku</button><button class="btn btn--quiet" data-action="menu">Zpět do menu</button></div></section>`;
    bindAction('[data-action="reveal"]', "click", () => { game = revealPendingRole(game); renderGame(); });
    bindAction('[data-action="menu"]', "click", menu);
  }
  function revealScreen() {
    root.innerHTML = '<section class="screen panel handoff"><h2>Předejte počítač oběma týmům</h2><p>Až budou oba týmy připravené, společně odhalte výsledek.</p><button class="btn btn--primary" data-action="result">Odhalit výsledek</button><button class="btn" data-sound></button><button class="btn" data-action="correct">Vrátit volbu rozhodčímu</button><button class="btn" data-action="menu">Do menu</button></section>';
    soundButton(root.querySelector("[data-sound]"));
    bindAction('[data-action="result"]', "click", () => {
      if (!revealResult(game)) return;
      const saved = saveMatch(game);
      unlockSound();
      if (reducedMotion()) results(saved,true);
      else showFilm(root,()=>results(saved,true));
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
    root.innerHTML = '<section class="screen panel handoff"><h2>Partie je pozastavená</h2><button class="btn btn--primary" data-action="resume">Pokračovat</button><button class="btn" data-action="menu">Do menu</button></section>';
    bindAction('[data-action="resume"]', "click", () => {
      if (game.activeRole && game.category !== "result") {
        game.pendingRole = game.activeRole;
        game.activeRole = null;
      }
      renderGame();
    });
    bindAction('[data-action="menu"]', "click", menu);
    root.focus();
  }
  function rules(back) {
    clearBoard();
    root.innerHTML = `<section class="screen panel"><h2>Pravidla hry</h2>
      <p>Hrají 3–13 lidí. Jeden rozhoduje a ostatní tvoří dva týmy. Každý hájí svou kolej.</p>
      <ol><li>Oba týmy dostanou po třech nevinných, vinných a modifikačních kartách. V týmu s více než třemi členy přidá každý další člen vlastní trojici modifikátorů. Menší tým role sdílí.</li>
      <li>Na každou kolej přijde náhodná nevinná postava. Týmy zahrají po jedné nevinné na vlastní kolej a po jedné vinné na soupeřovu.</li>
      <li>Z každé trojice modifikátorů zahrajte jeden na libovolnou postavu. Po každé volbě odložte zbylé dvě karty. Po kole odložte i zahrané karty. Při vyčerpání balíčku hra zamíchá odhozené karty.</li>
      <li>Oba týmy přednesou argumenty. Rozhodčí tajně zvolí zachráněnou kolej. Oba týmy společně odhalí výsledek. Každý člen druhého týmu dostane jeden trestný bod.</li>
      <li>V klasické partii role rozhodčího postupuje podle pořadí jmen a týmy se sestaví znovu. Partie končí, až rozhodoval každý. Při 3–4 hráčích rozhoduje každý dvakrát. Vyhrává nejnižší skóre, případně více hráčů se stejným minimem.</li></ol>
      <p>V režimu pevných týmů zůstávají sestavy i rozhodčí stejní. Po zadaném počtu kol vyhrává tým s méně trestnými body.</p>
      <button class="btn" data-action="back">Zpět</button></section>`;
    bindAction('[data-action="back"]', "click", back);
    root.focus();
  }
  return { menu };
}
