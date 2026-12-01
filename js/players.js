export const MODES = Object.freeze({ CLASSIC: "classic", TEAM: "team" });
export function validateSetup(input) {
  const setup = {
    mode: input.mode === MODES.TEAM ? MODES.TEAM : MODES.CLASSIC,
    teamA: String(input.teamA ?? "").trim(),
    teamB: String(input.teamB ?? "").trim(),
    judge: String(input.judge ?? "").trim()
  };
  const errors = [];
  if (!setup.teamA) errors.push("Doplňte název týmu A.");
  if (!setup.teamB) errors.push("Doplňte název týmu B.");
  if (!setup.judge) errors.push("Doplňte jméno rozhodčího.");
  if (setup.teamA && setup.teamA.toLocaleLowerCase("cs") === setup.teamB.toLocaleLowerCase("cs")) errors.push("Týmy musí mít odlišné názvy.");
  return { setup, errors };
}
