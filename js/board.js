import { renderableFigure, modelAppearance } from "./demo.js";
import { animateCharacters } from "./3d/animations.js";

export function mountBoard(container) {
  const status=container.querySelector("p");
  let world,view,frame,role,season,revision=0;
  let disposed=false;

  function suspend() {
    revision++;
    cancelAnimationFrame(frame);
    view=null;
    container.querySelector(".board-tools")?.remove();
    container.querySelector(".figure-detail")?.remove();
    container.remove();
  }
  async function show(placeholder,next) {
    if(placeholder!==container)placeholder.replaceWith(container);
    view=next;
    status.textContent="Načítám 3D plochu…";
    status.hidden=false;
    const generation=++revision;
    try {
      const {createWorld}=await import("./3d/scene.js");
      if(disposed || revision!==generation)return;
      if(!world){
        season=next.season;
        world=createWorld(container,[],(card,pin)=>view?.select(card,pin),true,season);
      }
      if(next.season!==season){season=next.season;world.setSeason(season);}
      world.syncCards(next.cards.map(renderableFigure));
      for(const {card,canvas} of next.previews){
        if(card.model)world.preview(modelAppearance(card),canvas);
      }
      if(role!==next.role || next.takeover)world.goToRole(next.role,next.reduced);
      role=next.role;
      const started=performance.now();
      let last=-Infinity;
      function render(now){
        frame=requestAnimationFrame(render);
        if(now-last<1000/30-1)return;
        last=now;
        const elapsed=(now-started)/1000;
        animateCharacters(world.characters,elapsed,next.reduced,next.arriving);
        if(!next.reduced)world.animateNature(now/1000);
        world.render(next.reduced);
      }
      render(started);
      status.hidden=true;
    } catch {
      status.hidden=false;
      status.textContent="3D plochu nelze načíst. Kolo lze odehrát pomocí tlačítek níže.";
    }
  }
  return {
    show,suspend,
    setSeason(value){season=value;if(view)view.season=value;world?.setSeason(value);},
    reset(){if(view)world?.goToRole(view.role,view.reduced);},
    dispose(){disposed=true;suspend();world?.dispose();}
  };
}
