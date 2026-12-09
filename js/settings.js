const motionKey = "tramvajHruzy.reducedMotion";
export function reducedMotion() {
  try {
    if (localStorage.getItem(motionKey) === "true") return true;
  } catch { /* Při nedostupném úložišti platí systémová předvolba. */ }
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
export function saveMotion(value) {
  try { localStorage.setItem(motionKey, String(value)); return true; }
  catch { return false; }
}
