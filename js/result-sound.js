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
    label();
  };
  label();
}
export function unlockSound() {
  try {
    if (!context) {
      context = new AudioContext();
      volume = context.createGain();
      volume.gain.value = muted ? 0 : .55;
      volume.connect(context.destination);
    }
    if (context.state === "suspended") context.resume().catch(() => {});
  } catch { /* Silent playback when audio is unavailable. */ }
}
export function stopScore() {
  if (phrase) { phrase.disconnect(); phrase = null; }
}
export function playScore(celebration) {
  stopScore();
  if (!context) return;
  atmosphere("");
  phrase = context.createGain();
  phrase.gain.value=levels.music;
  phrase.connect(volume);
  const start = context.currentTime+.035;
  function tone(offset,hz,length,gain,type="sine") {
    const oscillator = context.createOscillator(), envelope = context.createGain();
    oscillator.type=type;
    oscillator.frequency.value=hz;
    const t=start+offset;
    envelope.gain.setValueAtTime(.0001,t);
    envelope.gain.exponentialRampToValueAtTime(gain,t+.018);
    envelope.gain.exponentialRampToValueAtTime(.0001,t+length);
    oscillator.connect(envelope).connect(phrase);
    oscillator.start(t);
    oscillator.stop(t+length+.02);
    oscillator.onended=() => { oscillator.disconnect(); envelope.disconnect(); };
  }
  if (celebration) {
    [392,494,587,784,659,587,494,523,659,784,988,784].forEach((hz,i) => tone(i*.22,hz,.48,.12,"triangle"));
    [196,247,262,196].forEach((hz,i) => tone(i*.68,hz,.82,.13));
  } else {
    for(const beat of [0,.31]) {
      tone(beat,988,.82,.16);
      tone(beat,2580,.40,.038);
    }
    let time=.9;
    for(let i=0;i<16;i++) {
      tone(time,[147,165,175,185][Math.floor(i/4)],.75,.12,"triangle");
      tone(time+.13,[294,330,349,370][Math.floor(i/4)],.38,.05);
      time += .66-i*.021;
    }
  }
}

const levelsKey="tramvajHruzy.audio";
export let levels={music:.45,environment:.25,effects:.6};
try {Object.assign(levels,JSON.parse(localStorage.getItem(levelsKey))??{});} catch {}
export function setLevel(channel,value) {
  levels[channel]=Math.max(0,Math.min(1,Number(value)));
  try {localStorage.setItem(levelsKey,JSON.stringify(levels));} catch {}
  if(phrase) phrase.gain.setTargetAtTime(levels.music,context.currentTime,.03);
}
let ambientTimer,ambientBus,ambientMode="",step=0;
function note(bus,hz,length,gain,type="sine",delay=0) {
  if(!context||!bus)return;
  const o=context.createOscillator(),g=context.createGain(),t=context.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(hz,t);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,gain),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  o.connect(g).connect(bus);o.start(t);o.stop(t+length+.02);
  o.onended=()=>{o.disconnect();g.disconnect();};
}
export function effect(kind) {
  unlockSound();
  if(!context)return;
  const bus=context.createGain();bus.connect(volume);
  const gain=levels.effects*.12;
  const pitch={click:480,select:660,confirm:784,modifier:523,step:130,bell:988}[kind]??480;
  note(bus,pitch,kind==="bell"?.65:.14,gain,"triangle");
  if(kind==="confirm"||kind==="modifier")note(bus,pitch*1.5,.20,gain,"sine",.09);
  setTimeout(()=>bus.disconnect(),1100);
}
export function atmosphere(mode) {
  if(mode===ambientMode && ambientBus)return;
  clearInterval(ambientTimer);ambientBus?.disconnect();ambientBus=null;ambientMode=mode;
  if(!context||!["menu","nature"].includes(mode))return;
  ambientBus=context.createGain();ambientBus.connect(volume);
  function beat() {
    if(document.hidden)return;
    const gain=mode==="menu"?levels.music*.065:levels.environment*.04;
    const hz=mode==="menu"?[262,330,392,330,294,349,440,349][step++%8]:[1568,2093,1760][step++%3];
    note(ambientBus,hz,.65,gain,mode==="menu"?"triangle":"sine");
    if(mode==="nature")note(ambientBus,hz*1.12,.15,gain,"sine",.18);
  }
  beat();ambientTimer=setInterval(beat,mode==="menu"?720:2300);
}
