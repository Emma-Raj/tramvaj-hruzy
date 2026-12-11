import { playScore, soundButton, stopScore } from "./result-sound.js";

export function showFilm(root,onFinish,season) {
  root.innerHTML='<section class="screen panel cinema"><h2>Odhalení výsledku</h2><div class="film-frame"><div class="film-scene"></div><div class="film-shade"></div><p class="film-question" hidden>KDO BYL ZACHRÁNĚN?</p></div><div class="actions"><button class="btn" data-sound></button><button class="btn btn--primary" data-skip>Přeskočit animaci</button></div></section>';
  const holder=root.querySelector(".film-scene"), shade=root.querySelector(".film-shade");
  const question=root.querySelector(".film-question");
  const words=question.textContent.split(" ");
  question.setAttribute("aria-label",question.textContent);
  question.replaceChildren();
  let index=0;
  for (const word of words) {
    const group=document.createElement("span");
    group.setAttribute("aria-hidden","true");
    for(const letter of word) {
      const glyph=document.createElement("b");
      glyph.textContent=letter;
      glyph.style.setProperty("--index",index++);
      group.append(glyph);
    }
    question.append(group);
  }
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
        const step=Math.round(fade*36)/36;
        shade.style.transform=`translateX(${-105+105*step}%) rotate(${-5+5*step}deg)`;
        if(seconds>=12.76 && !silent) { stopScore(); silent=true; }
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
