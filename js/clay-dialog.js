export function confirmClay(message) {
  const dialog = document.createElement("dialog");
  dialog.className = "clay-dialog";
  dialog.innerHTML = '<form method="dialog"><h2 id="confirm-title"></h2><div class="actions"><button class="btn" value="cancel" autofocus>Zrušit</button><button class="btn btn--primary" value="yes">Potvrdit</button></div></form>';
  dialog.setAttribute("aria-labelledby","confirm-title");
  dialog.querySelector("h2").textContent = message;
  document.body.append(dialog);
  return new Promise(resolve => {
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue === "yes");
    };
    dialog.showModal();
  });
}
