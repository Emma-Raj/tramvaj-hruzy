import { createWorld } from "./scene.js";
import { animateCharacters } from "./animations.js";
import { PROTOTYPE_CHARACTERS, PROTOTYPE_MODIFIER } from "./prototype-data.js";

const container = document.querySelector("#scene-container");
const loading = document.querySelector("#scene-loading");
const infoPanel = document.querySelector("#character-info");
const title = document.querySelector("#info-title");
const category = document.querySelector("#info-category");
const description = document.querySelector("#info-description");
const modifier = document.querySelector("#info-modifier");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}

function showCard(card) {
  title.textContent = card.title;
  category.textContent = card.category;
  description.textContent = card.description;
  modifier.textContent = PROTOTYPE_MODIFIER;
  modifier.hidden = false;
  infoPanel.classList.add("info-panel--visible");
}

try {
  if (!supportsWebGL()) throw new Error("WEBGL_UNAVAILABLE");
  const world = createWorld(container, PROTOTYPE_CHARACTERS, showCard);
  const clock = new (await import("three")).Clock();
  function frame() {
    const elapsed = clock.getElapsedTime();
    animateCharacters(world.characters, elapsed, reducedMotion);
    if (!reducedMotion) world.animateNature(elapsed);
    world.render();
    requestAnimationFrame(frame);
  }
  frame();
  requestAnimationFrame(() => loading.classList.add("loading--hidden"));
  document.querySelector("#reset-camera").addEventListener("click", () => world.resetCamera());
  window.addEventListener("pagehide", () => world.dispose(), { once: true });
} catch (error) {
  loading.textContent = error.message === "WEBGL_UNAVAILABLE"
    ? "Tento prohlížeč nemá zapnuté WebGL. Otevři prototyp v běžném Chrome, Firefoxu nebo Edge."
    : "3D scénu se nepodařilo načíst. Zkontroluj připojení k internetu a obnov stránku.";
  console.error(error);
}

document.querySelector("#close-info").addEventListener("click", () => infoPanel.classList.remove("info-panel--visible"));
