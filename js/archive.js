const key="tramvajHruzy.archive";
export function history(storage=localStorage) {
  try { return JSON.parse(storage.getItem(key)) || []; } catch { return []; }
}
export function archive(game,storage=localStorage) {
  if (!game.result || game.round!==game.match.total) return;
  const rows=history(storage).filter(row=>row.id!==game.id);
  rows.unshift({id:game.id,date:new Date().toISOString(),mode:game.setup.mode,players:game.match.players,scores:game.scores,rounds:game.history??[]});
  try {storage.setItem(key,JSON.stringify(rows.slice(0,40)));} catch {}
}
