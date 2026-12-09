export const MODES = Object.freeze({ CLASSIC: "classic", TEAM: "team" });
export function validateSetup(input) {
  const setup = {
    mode: input.mode === MODES.TEAM ? MODES.TEAM : MODES.CLASSIC,
    teamA: String(input.teamA ?? "").trim(),
    teamB: String(input.teamB ?? "").trim(),
    sizeA: Number(input.sizeA ?? 1),
    sizeB: Number(input.sizeB ?? 1),
    judge: String(input.judge ?? "").trim()
  };
  const errors = [];
  if (![setup.sizeA, setup.sizeB].every(size => Number.isInteger(size) && size >= 1 && size <= 11) || setup.sizeA + setup.sizeB > 12) errors.push("Zadejte alespoň jednoho člena na tým a nejvýše 12 členů dohromady.");
  if (!setup.teamA) errors.push("Doplňte název týmu A.");
  if (!setup.teamB) errors.push("Doplňte název týmu B.");
  if (!setup.judge) errors.push("Doplňte jméno rozhodčího.");
  if (setup.teamA && setup.teamA.toLocaleLowerCase("cs") === setup.teamB.toLocaleLowerCase("cs")) errors.push("Týmy musí mít odlišné názvy.");
  return { setup, errors };
}
