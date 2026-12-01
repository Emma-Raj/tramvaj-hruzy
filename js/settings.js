export const DEFAULT_SETTINGS = Object.freeze({ reducedMotion: false, sound: true, argumentTimer: 0 });
export function getSystemSettings() {
  return { ...DEFAULT_SETTINGS, reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches };
}
