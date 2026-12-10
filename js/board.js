import { renderableFigure, modelAppearance } from "./demo.js";
import { animateCharacters } from "./3d/animations.js";

export function mountBoard(container, cards, select, previews, arriving, reduced, season) {
  let world;
  let frame;
  let stopped = false;
  const status = container.querySelector("p");
  import("./3d/scene.js").then(({ createWorld }) => {
    if (stopped) return;
    world = createWorld(container, cards.map(renderableFigure), select, true, season);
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

    const start = performance.now();
    let lastFrame = -Infinity;
    function render(now) {
      frame = requestAnimationFrame(render);
      if (now - lastFrame < 1000 / 30 - 1) return;
      lastFrame = now;
      const elapsed = (now - start) / 1000;
      animateCharacters(world.characters, elapsed, reduced, arriving);
      if (!reduced) world.animateNature(elapsed);
      world.render(reduced);
    }
    render(start);
    status.hidden = true;
  }).catch(() => {
    if (!stopped) status.textContent = "3D plochu nelze načíst. Je potřeba WebGL 2 a přístup ke knihovně Three.js. Kolo lze odehrát pomocí tlačítek níže.";
  });
  return {
    setSeason(value) { season = value; world?.setSeason(value); },
    reset() { world?.resetCamera(); },
    dispose() {
      stopped = true;
      cancelAnimationFrame(frame);
      world?.dispose();
    }
  };
}
