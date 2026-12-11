import { validateDeck } from "./demo.js";

let pending;
export function loadDatabase() {
  pending ??= fetch(new URL("../tramvaj-karty.json",import.meta.url), {
    cache: "no-cache", signal: AbortSignal.timeout(20000)
  }).then(async response => {
    if (!response.ok) throw new Error("Databázi karet se nepodařilo načíst.");
    return validateDeck(await response.json());
  }).catch(error => {
    pending = undefined;
    throw error;
  });
  return pending;
}
