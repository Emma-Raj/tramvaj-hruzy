// Original short scores synthesized locally. No samples or media downloads.
const key = "tramvajHruzy.resultMuted";
let muted = false, context, volume, phrase;
try { muted = localStorage.getItem(key) === "true"; } catch {}
export function soundButton(button) {
  function label() {
    button.textContent = muted ? "Zapnout zvuk" : "Vypnout zvuk";
  }
  button.onclick = () => {
    muted = !muted;
    try { localStorage.setItem(key,String(muted)); } catch {}
    unlockSound();
    if (volume) volume.gain.setTargetAtTime(muted ? 0 : .55,context.currentTime,.015);
    updateTracks();
    label();
  };
  label();
}
export function unlockSound() {
  try {
    if (!context) {
      context = new (window.AudioContext || window.webkitAudioContext)();
      volume = context.createGain();
      volume.gain.value = muted ? 0 : .55;
      volume.connect(context.destination);
    }
    if (["suspended","interrupted"].includes(context.state)) context.resume().catch(() => {});
  } catch { /* Silent playback when audio is unavailable. */ }
}
export function stopScore() {
  if(typeof tracks!=="undefined")tracks.forEach(a=>a.pause());
  musicName="";
  if (phrase) { phrase.disconnect(); phrase = null; }
}
export function playScore(celebration) {
  stopScore();
  atmosphere("");
  playTrack(celebration?"victory":"suspense",false);
  if(celebration)playTrack("applause",false);
  else effect("bell");
}

const levelsKey="tramvajHruzy.audio";
export let levels={music:.45,environment:.25,effects:.6};
try {Object.assign(levels,JSON.parse(localStorage.getItem(levelsKey))??{});} catch {}
export function setLevel(channel,value) {
  levels[channel]=Math.max(0,Math.min(1,Number(value)));
  try {localStorage.setItem(levelsKey,JSON.stringify(levels));} catch {}
  updateTracks();
  if(phrase) phrase.gain.setTargetAtTime(levels.music,context.currentTime,.03);
}
let ambientTimer,ambientBus,ambientMode="",step=0;
function note(bus,hz,length,gain,type="sine",delay=0,endHz=hz) {
  if(!context||!bus)return;
  const o=context.createOscillator(),g=context.createGain(),t=context.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(hz,t);
  if(endHz!==hz)o.frequency.exponentialRampToValueAtTime(endHz,t+length);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,gain),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  o.connect(g).connect(bus);o.start(t);o.stop(t+length+.02);
  o.onended=()=>{o.disconnect();g.disconnect();};
}
let lastReaction=0;
export function effect(kind) {
  const reaction=["dog","robot","alien"].includes(kind);
  if(reaction && performance.now()-lastReaction<700)return;
  if(reaction)lastReaction=performance.now();
  unlockSound();
  if(!context || muted || !levels.effects)return;
  const bus=context.createGain();bus.connect(volume);
  const gain=levels.effects*.12;
  if(kind==="deal" || kind==="flip"){
    note(bus,kind==="deal"?250:390,.055,gain*.48,"triangle",0,120);
    setTimeout(()=>bus.disconnect(),110);
    return;
  }
  if(kind==="card"){
    note(bus,540,.095,gain*.85,"sine",0,165);
    setTimeout(()=>bus.disconnect(),160);
    return;
  }
  const pitch={click:480,select:660,confirm:784,modifier:523,step:130,bell:988,dog:180,robot:880,alien:1320}[kind]??480;
  note(bus,pitch,kind==="bell"?.65:.14,gain,"triangle");
  if(kind==="confirm"||kind==="modifier")note(bus,pitch*1.5,.20,gain,"sine",.09);
  if(reaction)note(bus,pitch*(kind==="dog"?.72:1.6),.17,gain,"sine",.12);
  setTimeout(()=>bus.disconnect(),1100);
}
const tracks=new Map();
let musicName="";
function mediaTrack(name) {
  if (!tracks.has(name)) {
    const file = name + (name==="suspense" ? ".m4a" : ".ogg");
    const audio = new Audio();
    audio.preload = name==="suspense" ? "auto" : "none";
    audio.src = new URL("../assets/sounds/"+file,import.meta.url);
    tracks.set(name,audio);
  }
  return tracks.get(name);
}
export function prepareRevealMusic() { mediaTrack("suspense"); }
function playTrack(name,loop) {
  if(!context)return;
  const audio=mediaTrack(name);
  audio.muted=muted;
  audio.loop=loop;
  audio.playbackRate=1;
  audio.volume=muted?0:Math.min(1,levels[["birds","prague"].includes(name)?"environment":name==="applause"?"effects":"music"]*.65);
  audio.currentTime=0;
  audio.play().catch(()=>{});
}
function updateTracks() {
  tracks.forEach((a,name)=>{a.muted=muted;a.volume=muted?0:Math.min(1,levels[["birds","prague"].includes(name)?"environment":name==="applause"?"effects":"music"]*.65);});
}
export function atmosphere(mode) {
  const name=mode==="menu"?"menu":["nature","prague"].includes(mode)?mode:"";
  if(name===musicName)return;
  tracks.forEach(a=>a.pause());musicName=name;
  if(name)playTrack(name,true);
  if(mode==="nature")playTrack("birds",true);
}
document.addEventListener("visibilitychange",()=>{
  if(document.hidden)tracks.forEach(a=>a.pause());
  else if(musicName){playTrack(musicName,true);if(musicName==="nature")playTrack("birds",true);}
});

// A short pair of brass strikes. The board releases its bus when leaving the scene.
export function playTramBell() {
  if (muted || !levels.effects) return;
  unlockSound();
  if (!context) return;
  const bus = context.createGain();
  bus.gain.value = levels.effects;
  bus.connect(volume);
  for (const delay of [0,.28]) {
    note(bus,988,.42,.13,"sine",delay);
    note(bus,2385,.22,.036,"sine",delay);
  }
  const timer = setTimeout(()=>bus.disconnect(),800);
  return () => { clearTimeout(timer); bus.disconnect(); };
}
