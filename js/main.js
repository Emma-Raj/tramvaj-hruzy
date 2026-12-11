import { loadDatabase } from "./database.js";
import { createMatch } from "./match.js";
import { createUI } from "./ui.js";
const app = document.querySelector("#app");
createUI(app, { async createGame(setup) {
  return createMatch(setup, await loadDatabase());
} }).menu();
