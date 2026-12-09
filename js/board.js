import { renderableFigure, modelAppearance, SLOTS } from "./demo.js";
import { animateCharacters } from "./3d/animations.js";

export function mountBoard(container, cards, select, move, destinations, previews = []) {
  let world;
  let frame;
  let stopped = false;
  const status = container.querySelector("p");
  import("./3d/scene.js").then(({ createWorld }) => {
    if (stopped) return;
    world = createWorld(container, cards.map(renderableFigure), select, {
      slots: SLOTS, move, destinations
    });
    for (const { card, canvas } of previews) {
      if (card.model) world.preview(modelAppearance(card), canvas);
      else {
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#79549a";
        ctx.font = "96px serif";
        ctx.textAlign = "center";
        ctx.fillText("✦", canvas.width / 2, canvas.height * .68);
      }
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    function render(now) {
      const elapsed = (now - start) / 1000;
      animateCharacters(world.characters, elapsed, reduced);
      if (!reduced) world.animateNature(elapsed);
      world.render();
      frame = requestAnimationFrame(render);
    }
    render(start);
    status.hidden = true;
  }).catch(() => {
    if (!stopped) status.textContent = "3D plochu nelze načíst. Je potřeba WebGL 2 a přístup ke knihovně Three.js. Kolo lze odehrát pomocí tlačítek níže.";
  });
  return {
    reset() { world?.resetCamera(); },
    dispose() {
      stopped = true;
      cancelAnimationFrame(frame);
      world?.dispose();
    }
  };
}
