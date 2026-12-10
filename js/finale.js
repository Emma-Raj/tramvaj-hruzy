import { playScore, soundButton, stopScore } from "./result-sound.js";

export function showFilm(root,onFinish,season) {
  root.innerHTML='<section class="screen panel cinema"><h2>Odhalení výsledku</h2><div class="film-frame"><div class="film-scene"></div><div class="film-shade"></div></div><div class="actions"><button class="btn" data-sound></button><button class="btn btn--primary" data-skip>Přeskočit animaci</button></div></section>';
  const holder=root.querySelector(".film-scene"), shade=root.querySelector(".film-shade");
  let shot, frame, ended=false, started=false;
  function finish() {
    if(ended) return;
    ended=true;
    clearTimeout(deadline);
    cancelAnimationFrame(frame);
    shot?.dispose();
    stopScore();
    onFinish();
  }
  function start() {
    if(ended || started) return;
    started=true;
    playScore(false);
    const startTime=performance.now();
    let last=-Infinity;
    function tick(now) {
      const t=Math.min(1,(now-startTime)/9000);
      if(t>=1) return finish();
      if(now-last>=40) {
        shot?.draw(t);
        shade.style.opacity=Math.max(0,(t-.65)/.35)**1.4;
        last=now;
      }
      frame=requestAnimationFrame(tick);
    }
    tick(startTime);
  }
  const deadline=setTimeout(start,1800);
  import("./3d/finale.js").then(({tramShot})=>{
    if(ended) return;
    shot=tramShot(holder,season);
  }).catch(()=>{}).finally(start);
  soundButton(root.querySelector("[data-sound]"));
  root.querySelector("[data-skip]").onclick=finish;
  root.querySelector("[data-skip]").focus();
}

export function celebrate(root,cards,still) {
  const holder=root.querySelector(".dance-stage");
  soundButton(root.querySelector("[data-sound]"));
  const confetti=root.querySelector(".confetti");
  if(!still) {
    for(let i=0;i<32;i++) {
      const flake=document.createElement("i");
      flake.style.cssText=`left:${(i*47)%100}%;background:hsl(${(i*43)%360} 45% 70%);animation-delay:-${i%7}s;animation-duration:${3+i%4}s`;
      confetti.append(flake);
    }
  }
  let stage,disposed=false;
  import("./3d/finale.js").then(({danceStage})=>{
    if(disposed) return;
    stage=danceStage(holder,cards,still);
    holder.classList.add("ready");
  }).catch(()=>{});
  return {dispose() {disposed=true;stage?.dispose();stopScore();}};
}
