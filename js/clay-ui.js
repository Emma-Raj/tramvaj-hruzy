// Pouze pevné české popisky rozhraní. Herní údaje zůstávají živým textem.
const approved = "docs/atelier/objets/b-";
export function reliefButton(key, label) {
  return `<span class="accessible-label">${label}</span><img class="relief-button" src="${approved}${key}.webp" alt="">`;
}
export function reliefHeading(key, label) {
  return `<h2 class="relief-heading"><span class="accessible-label">${label}</span><img src="assets/handcrafted/nadpis-${key}.webp" alt=""></h2>`;
}
