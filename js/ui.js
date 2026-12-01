import { ROLES, getRoleView, requestRole, revealPendingRole } from "./game.js";
import { MODES, validateSetup } from "./players.js";
import { hasSavedSetup, loadSetup, saveSetup } from "./storage.js";
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
const roleInfo = (role, setup) => ({
  [ROLES.TEAM_A]: { name: setup.teamA, icon: "🔵", css: "team-a" },
  [ROLES.TEAM_B]: { name: setup.teamB, icon: "🔴", css: "team-b" },
  [ROLES.JUDGE]: { name: setup.judge, icon: "🎩", css: "judge" }
})[role];
export function createUI(root, handlers) {
  let game = null;
  function bindAction(selector, event, callback) { root.querySelector(selector)?.addEventListener(event, callback); }
  function menu() {
    root.innerHTML = `<section class="screen"><div class="brand"><div class="brand__tram" aria-hidden="true">🚋</div><h1>Tramvaj hrůzy</h1><p class="subtitle">Zapeklité otázky. Dvě koleje. Jedno rozhodnutí.</p></div><nav class="menu" aria-label="Hlavní nabídka"><button class="btn btn--primary" data-action="new">Nová hra</button><button class="btn" data-action="continue" ${hasSavedSetup() ? "" : "disabled"}>Pokračovat ve hře</button><button class="btn" data-action="rules">Pravidla hry</button><button class="btn" data-action="settings">Nastavení</button><button class="btn" data-action="stats">Statistiky</button></nav></section>`;
    bindAction('[data-action="new"]', "click", () => setup());
    bindAction('[data-action="continue"]', "click", () => setup(loadSetup()));
    ["rules", "settings", "stats"].forEach((action) => bindAction(`[data-action="${action}"]`, "click", () => placeholder(action)));
  }
  function setup(saved = {}) {
    root.innerHTML = `<section class="screen panel"><span class="tag">První prototyp</span><h2>Nastavení nové hry</h2><p>V této etapě nastavíte tři demonstrační obrazovky. Klasická rotace jednotlivých hráčů bude doplněna v další etapě.</p><form id="setup-form"><div class="form-grid"><label class="field field--wide">Herní režim<select name="mode"><option value="classic" ${saved.mode !== MODES.TEAM ? "selected" : ""}>Klasický režim (připravujeme pravidla)</option><option value="team" ${saved.mode === MODES.TEAM ? "selected" : ""}>Týmový režim – vlastní varianta</option></select></label><label class="field">Název týmu A<input name="teamA" maxlength="24" value="${escapeHtml(saved.teamA ?? "Modré blesky")}" autocomplete="off"></label><label class="field">Název týmu B<input name="teamB" maxlength="24" value="${escapeHtml(saved.teamB ?? "Rudé výhybky")}" autocomplete="off"></label><label class="field field--wide">Jméno rozhodčího<input name="judge" maxlength="24" value="${escapeHtml(saved.judge ?? "Alex")}" autocomplete="off"></label></div><p class="notice">🔒 Při každém předání počítače se soukromé karty skryjí a zobrazí se až po potvrzení nové role.</p><p class="error" id="form-error" role="alert"></p><div class="actions"><button class="btn btn--primary" type="submit">Vytvořit ukázkovou hru</button><button class="btn btn--quiet" type="button" data-action="back">Zpět</button></div></form></section>`;
    bindAction('[data-action="back"]', "click", menu);
    bindAction("#setup-form", "submit", (event) => {
      event.preventDefault();
      const { setup: clean, errors } = validateSetup(Object.fromEntries(new FormData(event.currentTarget)));
      if (errors.length) { root.querySelector("#form-error").textContent = errors.join(" "); return; }
      saveSetup(clean); game = handlers.createGame(clean); renderGame();
    });
  }
  function placeholder(type) {
    const titles = { rules: "Pravidla hry", settings: "Nastavení", stats: "Statistiky" };
    root.innerHTML = `<section class="screen panel"><h2>${titles[type]}</h2><p>Tato část je naplánována pro pozdější etapu. V první verzi ověřujeme bezpečné předávání soukromých obrazovek.</p><button class="btn btn--quiet" data-action="back">Zpět do menu</button></section>`;
    bindAction('[data-action="back"]', "click", menu);
  }
  function renderGame() {
    const view = getRoleView(game);
    if (view.kind === "handoff") return handoff(view);
    const info = roleInfo(view.role, view.setup);
    const isJudge = view.role === ROLES.JUDGE;
    const cards = (view.privateHand ?? []).map((card) => `<article class="card"><span class="card__icon" aria-hidden="true">${card.icon}</span><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.description)}</p></article>`).join("");
    root.innerHTML = `<section class="screen panel"><header class="game-header"><div><span class="role-badge role-badge--${info.css}">${info.icon} ${escapeHtml(info.name)}</span><h2>${isJudge ? "Rozhraní rozhodčího" : "Soukromé rozhraní týmu"}</h2><p>Kolo ${view.round} · ${escapeHtml(view.phase)}</p></div><div class="score"><span>🔵 ${escapeHtml(view.setup.teamA)}: ${view.scores[ROLES.TEAM_A]}</span><span>🔴 ${escapeHtml(view.setup.teamB)}: ${view.scores[ROLES.TEAM_B]}</span></div></header><div class="dashboard"><section class="board"><h3>Veřejná herní plocha</h3><div class="track track--a"><span class="track__label">Kolej týmu ${escapeHtml(view.setup.teamA)}</span></div><div class="track track--b"><span class="track__label">Kolej týmu ${escapeHtml(view.setup.teamB)}</span></div><p class="notice">V prototypu zatím nejsou zahrány žádné veřejné karty.</p></section><aside class="private-zone"><h3>${isJudge ? "Pokyny pro rozhodčího" : "Vaše soukromé ukázkové karty"}</h3>${isJudge ? '<div class="empty">🎩<br>Rozhodčí nevidí soukromé ruce týmů. Později zde potvrdí své rozhodnutí.</div>' : `<div class="cards">${cards}</div>`}</aside></div><div class="demo-nav"><strong>Předat počítač:</strong><button class="btn btn--blue" data-role="team-a">Tým A</button><button class="btn btn--red" data-role="team-b">Tým B</button><button class="btn" data-role="judge">Rozhodčí</button><button class="btn btn--quiet" data-action="menu">Ukončit ukázku</button></div></section>`;
    root.querySelectorAll("[data-role]").forEach((button) => button.addEventListener("click", () => { game = requestRole(game, button.dataset.role); renderGame(); }));
    bindAction('[data-action="menu"]', "click", menu);
  }
  function handoff(view) {
    const info = roleInfo(view.pendingRole, view.setup);
    root.innerHTML = `<section class="screen panel handoff"><div class="handoff__icon" aria-hidden="true">🔒</div><span class="tag">Soukromí chráněno</span><h2>Předejte počítač</h2><p>Na řadě je <strong>${escapeHtml(info.name)}</strong>. Předchozí soukromé karty jsou skryté.</p><p class="notice">Až bude u počítače správný tým nebo rozhodčí, potvrďte převzetí obrazovky.</p><div class="actions" style="justify-content:center"><button class="btn btn--primary" data-action="reveal">Jsem ${escapeHtml(info.name)} – zobrazit obrazovku</button><button class="btn btn--quiet" data-action="menu">Zpět do menu</button></div></section>`;
    bindAction('[data-action="reveal"]', "click", () => { game = revealPendingRole(game); renderGame(); });
    bindAction('[data-action="menu"]', "click", menu);
  }
  return { menu };
}
