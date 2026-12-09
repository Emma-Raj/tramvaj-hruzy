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
  if ("names" in input) {
    setup.names = String(input.names).split(/\r?\n/).map(name => name.trim()).filter(Boolean);
    setup.rounds = Number(input.rounds ?? 5);
    if (setup.names.length < 3 || setup.names.length > 13 ||
        new Set(setup.names.map(name => name.toLocaleLowerCase("cs"))).size !== setup.names.length ||
        setup.names.some(name => name.length > 24)) errors.push("Zadejte 3–13 různých jmen do 24 znaků.");
    setup.judge = setup.names[0] ?? "";
    if (setup.mode === MODES.TEAM && (setup.names.length !== setup.sizeA + setup.sizeB + 1 ||
        !Number.isInteger(setup.rounds) || setup.rounds < 1 || setup.rounds > 20)) {
      errors.push("Počet jmen musí odpovídat oběma týmům a rozhodčímu. Zadejte 1–20 kol.");
    }
  }
  if (![setup.sizeA, setup.sizeB].every(size => Number.isInteger(size) && size >= 1 && size <= 11) || setup.sizeA + setup.sizeB > 12) errors.push("Zadejte alespoň jednoho člena na tým a nejvýše 12 členů dohromady.");
  if (!setup.teamA) errors.push("Doplňte název týmu A.");
  if (!setup.teamB) errors.push("Doplňte název týmu B.");
  if (!setup.judge) errors.push("Doplňte jméno rozhodčího.");
  if (setup.teamA && setup.teamA.toLocaleLowerCase("cs") === setup.teamB.toLocaleLowerCase("cs")) errors.push("Týmy musí mít odlišné názvy.");
  return { setup, errors };
}
