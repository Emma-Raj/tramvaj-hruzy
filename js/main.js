import { createPrototypeGame } from "./game.js";
import { createUI } from "./ui.js";
const app = document.querySelector("#app");
createUI(app, { createGame: createPrototypeGame }).menu();
