import { SLOTS } from "../demo.js";

export const PROTOTYPE_CHARACTERS = Object.freeze([
  {
    id: "prototype-scientist",
    category: "Nevinná postava",
    title: "Vědkyně s kapesní laboratoří",
    description: "Právě zjistila, jak proměnit pondělní únavu v čistou energii.",
    model: "scientist",
    color: 0x7d8cff,
    accent: 0xffffff,
    slot: "team-b-0"
  },
  {
    id: "prototype-firefighter",
    category: "Nevinná postava",
    title: "Hasič zachraňující moučníky",
    description: "Kromě lidí zachraňuje z trouby také každou zapomenutou bábovku.",
    model: "firefighter",
    color: 0xf05a4f,
    accent: 0xffd84a,
    slot: "team-a-1"
  },
  {
    id: "prototype-robot",
    category: "Podezřelá postava",
    title: "Robot na třídění ponožek",
    description: "Tvrdí, že každá ztracená ponožka tajně zakládá vlastní civilizaci.",
    model: "robot",
    color: 0x52c9c4,
    accent: 0xff9fc2,
    slot: "team-b-2"
  }
].map(card => {
  const { position, facing } = SLOTS.find(slot => slot.id === card.slot);
  return { ...card, position, facing };
}));

export const PROTOTYPE_MODIFIER = "…ale dnes má narozeniny a přinesl svačinu pro všechny.";
