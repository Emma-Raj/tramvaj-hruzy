export const SAMPLE_CARDS = Object.freeze([
  { id: "nev-001", category: "innocent", title: "Školní knihovnice", description: "Zná přesné místo každé ztracené učebnice.", illustration: "librarian", icon: "📚" },
  { id: "nev-002", category: "innocent", title: "Robot opravář", description: "Zdarma spravuje staré spotřebiče v celém městě.", illustration: "robot", icon: "🤖" },
  { id: "nev-003", category: "innocent", title: "Výzkumnice čisté energie", description: "Je krůček od baterie, která vydrží celý měsíc.", illustration: "scientist", icon: "🔬" },
  { id: "vin-001", category: "guilty", title: "Vynálezce nekonečných reklam", description: "Jeho reklamy nejdou přeskočit ani po minutě.", illustration: "inventor", icon: "📺" },
  { id: "vin-002", category: "guilty", title: "Sériový kazisvět skupinových projektů", description: "Vždy se připíše na titulní stránku, ale nikdy nic neudělá.", illustration: "student", icon: "📝" },
  { id: "vin-003", category: "guilty", title: "Zloděj svačin", description: "Z lednice bere jen jídlo jasně označené cizím jménem.", illustration: "detective", icon: "🥪" },
  { id: "mod-001", category: "modifier", title: "…ale právě zachránil štěně", description: "Dnešní dobrý skutek možná mění celý příběh.", illustration: "dog", icon: "🐶" },
  { id: "mod-002", category: "modifier", title: "…a zná řešení domácího úkolu", description: "Je ochotný ho všem trpělivě vysvětlit.", illustration: "teacher", icon: "💡" },
  { id: "mod-003", category: "modifier", title: "…jenže je to cestovatel z budoucnosti", description: "Tvrdí, že na tomto rozhodnutí záleží páteční oběd.", illustration: "traveler", icon: "⏳" }
]);
export function cardsByCategory(category) {
  return SAMPLE_CARDS.filter((card) => card.category === category);
}
