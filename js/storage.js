const SETUP_KEY = "tramvajHruzy.setup.v1";
export function saveSetup(setup) {
  try { localStorage.setItem(SETUP_KEY, JSON.stringify(setup)); return true; } catch { return false; }
}
export function loadSetup() {
  try { return JSON.parse(localStorage.getItem(SETUP_KEY)) ?? null; } catch { return null; }
}
export function hasSavedSetup() { return Boolean(loadSetup()); }
