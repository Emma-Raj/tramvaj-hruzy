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
  phrase = context.createGain();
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
