import { validateDeck } from "./demo.js";
import { createMatch } from "./match.js";
import { createUI } from "./ui.js";
const app = document.querySelector("#app");
createUI(app, { async createGame(setup) {
  const response = await fetch(new URL("../tramvaj-karty.json", import.meta.url), { cache: "no-cache", signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error("Databáze karet je nedostupná.");
  return createMatch(setup, validateDeck(await response.json()));
} }).menu();
