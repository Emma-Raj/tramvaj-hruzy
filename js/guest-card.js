import { reducedMotion } from "./settings.js";

export function guestPortrait(model, autoplay = false) {
  const panel = document.createElement("div");
  panel.className = "guest-portrait";
  const image = new Image(240,216);
  image.alt = "";
  image.loading = autoplay ? "eager" : "lazy";
  const base = new URL("../assets/portraits/"+model,import.meta.url);
  image.src = base.href+".webp";
  panel.append(image);
  const play = document.createElement("button");
  play.className = "btn";
  play.textContent = "Přehrát gesto";
  const animate = () => {
    if (reducedMotion()) return;
    panel.style.setProperty("--poses",'url("'+base.href+'-poses.webp")');
    panel.classList.remove("playing");
    void panel.offsetWidth;
    panel.classList.add("playing");
  };
  if (!reducedMotion()) {
    play.onclick = animate;
    panel.append(play);
    if (autoplay) requestAnimationFrame(animate);
  }
  return panel;
}
