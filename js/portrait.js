// Alternate props are keyed by the card, so saved and freshly drawn copies match.
export const cardProps = Object.freeze({
  positive_031:"laptop", negative_012:"phone", negative_011:"remote",
  positive_032:"spanner", positive_001:"sock", negative_006:"billboard",
  negative_002:"charger", negative_034:"phone"
});
export function portraitKey(card){
  return Object.hasOwn(cardProps,card.id) || Object.hasOwn(costumes,card.id) ? card.id : card.model;
}

// Pigments and portable props for cards sharing the same profession.
export const costumes = Object.freeze({
  positive_002:[0xbed8cf,"medical"], positive_004:[0x709a7e,"leaf"],
  positive_026:[0x596c86,"notes"], positive_028:[0x7471a0,"notes"],
  positive_034:[0x47858b,"phone"], positive_036:[0x817592,"photo"],
  positive_037:[0x579474,"bins"], positive_039:[0xa36758,"book"], positive_040:[0x678eaa,"cloud"],
  negative_007:[0xe3aa54,"clock"], negative_008:[0xa06948,"arrow"],
  negative_009:[0x69728d,"keyboard"], negative_010:[0xc98263,"slipper"],
  negative_013:[0xba8350,"notes"], negative_014:[0x9569a0,"sparkles"],
  negative_015:[0x748948,"zucchini"], negative_016:[0x58798a,"book"],
  negative_017:[0x8597ae,"camera"], negative_018:[0x63627c,"notes"],
  negative_019:[0x6a7284,"envelope"], negative_021:[0x827a62,"notes"],
  negative_022:[0xb07c92,"notes"], negative_023:[0xaa8073,"raisins"],
  negative_024:[0x667e90,"book"], negative_025:[0x99717a,"eraser"],
  negative_026:[0xb38a51,"clock"], negative_027:[0x71557b,"baton"],
  negative_028:[0xa76756,"ticket"], negative_029:[0x897265,"ledger"],
  negative_030:[0x66687c,"envelope"], negative_031:[0x839b86,"cup"],
  negative_032:[0x937158,"ledger"], negative_033:[0xb7b9ac,"envelope"],
  negative_035:[0x64879a,"notes"], negative_036:[0x7d789a,"laptop"],
  negative_037:[0x728a94,"plate"], negative_038:[0x786877,"lock"],
  negative_039:[0x658b83,"dice"], negative_040:[0x9c7969,"clock"]
});
