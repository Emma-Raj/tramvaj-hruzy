import { cardsByCategory } from "./cards.js";
export const ROLES = Object.freeze({ TEAM_A: "team-a", TEAM_B: "team-b", JUDGE: "judge" });
const VALID_ROLES = new Set(Object.values(ROLES));
export function createPrototypeGame(setup) {
  const innocent = cardsByCategory("innocent");
  const guilty = cardsByCategory("guilty");
  const modifier = cardsByCategory("modifier");
  return {
    setup: { ...setup }, round: 1, phase: "Ukázka soukromých obrazovek",
    activeRole: null, pendingRole: ROLES.TEAM_A,
    scores: { [ROLES.TEAM_A]: 0, [ROLES.TEAM_B]: 0 },
    publicTracks: { [ROLES.TEAM_A]: [], [ROLES.TEAM_B]: [] },
    privateHands: {
      [ROLES.TEAM_A]: [innocent[0], guilty[0], modifier[0]],
      [ROLES.TEAM_B]: [innocent[1], guilty[1], modifier[1]]
    }
  };
}
export function requestRole(game, role) {
  if (!VALID_ROLES.has(role)) throw new Error("Neplatná role.");
  return { ...game, activeRole: null, pendingRole: role };
}
export function revealPendingRole(game) {
  if (!game.pendingRole) throw new Error("Není vybrána žádná role k odhalení.");
  return { ...game, activeRole: game.pendingRole, pendingRole: null };
}
export function getRoleView(game) {
  if (!game.activeRole) return { kind: "handoff", pendingRole: game.pendingRole, round: game.round, setup: { ...game.setup } };
  const view = {
    kind: "role", role: game.activeRole, round: game.round, phase: game.phase,
    setup: { ...game.setup }, scores: { ...game.scores },
    publicTracks: { [ROLES.TEAM_A]: [...game.publicTracks[ROLES.TEAM_A]], [ROLES.TEAM_B]: [...game.publicTracks[ROLES.TEAM_B]] }
  };
  if (game.activeRole !== ROLES.JUDGE) view.privateHand = [...(game.offers ? game.offers[game.activeRole]?.[game.category]?.[0] ?? [] : game.privateHands[game.activeRole])];
  return view;
}
