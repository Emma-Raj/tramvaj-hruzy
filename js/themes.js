export const THEMES={spring:"Jaro",summer:"Léto",autumn:"Podzim",winter:"Zima",prague:"Praha",random:"Náhodné prostředí"};
const environments=Object.keys(THEMES).filter(name=>name!=="random");
export function resolveTheme(value,random=Math.random) {
  return value==="random" ? environments[Math.floor(random()*environments.length)] : Object.hasOwn(THEMES,value) ? value : "spring";
}
export function visualSettings() {
  try {return {season:localStorage.getItem("tramvajHruzy.season")??"spring",quality:localStorage.getItem("tramvajHruzy.quality")??"standard"};} catch {return {season:"spring",quality:"standard"};}
}
export function guestsEnabled() {
  try {return localStorage.getItem("tramvajHruzy.guests")!=="false";} catch {return true;}
}
