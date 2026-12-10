import { playScore, soundButton, stopScore } from "./result-sound.js";

export function showFilm(root,onFinish,season) {
  root.innerHTML='<section class="screen panel cinema"><h2>Odhalení výsledku</h2><div class="film-frame"><div class="film-scene"></div><div class="film-shade"></div><p class="film-question" hidden>KDO BYL ZACHRÁNĚN?</p></div><div class="actions"><button class="btn" data-sound></button><button class="btn btn--primary" data-skip>Přeskočit animaci</button></div></section>';
  const holder=root.querySelector(".film-scene"), shade=root.querySelector(".film-shade");
  const question=root.querySelector(".film-question");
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
    let silent=false;
    function tick(now) {
      const seconds=(now-startTime)/1000;
      if(seconds>=13) return finish();
      if(now-last>=40) {
        if(seconds<10) shot?.draw(Math.min(1,seconds/9.7));
        const fade=Math.max(0,Math.min(1,(seconds-7.4)/2.5));
        shade.style.opacity=fade;
        const red=Math.max(0,1-Math.max(0,(seconds-8.75)/1.15));
        shade.style.backgroundColor=`rgb(${Math.round(109*red)},${Math.round(24*red)},${Math.round(39*red)})`;
        if(seconds>=9.9 && !silent) { stopScore(); silent=true; }
        if(seconds>=10.55) question.hidden=false;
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
