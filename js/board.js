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
    world?.setTargets(false,"");
    world?.setGuest(null,false);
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
      world.setGuest(next.guest,next.entrance);
      world.syncCards(next.cards.map(renderableFigure));
      if(role!==next.role || next.takeover)world.goToRole(next.role,next.reduced);
      role=next.role;
      const started=performance.now();
      let last=-Infinity, waiting=true, firstFrame=true;
      function render(now){
        frame=requestAnimationFrame(render);
        if(now-last<1000/30-1)return;
        last=now;
        const elapsed=(now-started)/1000;
        animateCharacters(world.characters,elapsed,next.reduced,next.arriving);
        world.poseVisitor(elapsed,next.reduced);
        if(!next.reduced)world.animateNature(now/1000);
        world.render(next.reduced);
        if(firstFrame){firstFrame=false;next.presented?.();}
        next.coverHand(world.cameraMoving);
        if(waiting && !world.cameraMoving){
          waiting=false;
          for(const {card,canvas} of next.ready()){
            try { world.preview({...modelAppearance(card),id:card.id},canvas); }
            catch { canvas.hidden=true; }
          }
          world.render(next.reduced);
        }
      }
      render(started);
      status.hidden=true;
    } catch {
      if(disposed || revision!==generation)return;
      next.ready();
      status.hidden=false;
      status.textContent="3D plochu nelze načíst. Kolo lze odehrát pomocí tlačítek níže.";
    }
  }
  return {
    show,suspend,
    targets(enabled,target){world?.setTargets(enabled,target);},
    setSeason(value){season=value;if(view)view.season=value;world?.setSeason(value);},
    reset(){
      if(!view || !world)return;
      world.goToRole(view.role,view.reduced);
      view.coverHand(world.cameraMoving);
    },
    dispose(){disposed=true;suspend();world?.dispose();}
  };
}
