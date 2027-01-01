// Layout of the sauna hut in the hero, in the units of SaunaSection.astro
// (100 to the meter). The drawing, the list of names and the slider share it.

/** Where the slider can cut the hut; it starts at the wall of the sauna room. */
export const cut = { min: 470, max: 1136, start: 592 };
/** Phones crop the drawing here, so cutting further left would show nothing. */
export const phoneCutMin = 560;

/** Left end of the outer wall, far outside the drawing. */
export const wallLeft = -2000;
/** The outer wall is visible from there up to the cut position. */
export const wallWidth = (position: number) => position - wallLeft;
/** The cut faces start just behind the edge of the wall, to leave no gap. */
export const openingLeft = (position: number) => position - 1;
/** Line from the slider above the hut down to the roof where it is cut. */
export const guidePath = (position: number) => {
  // The roof falls 68 units from its right end at 1132 to its left end at 456.
  const roof = 44 + ((1132 - Math.min(position, 1132)) * 68) / 676;
  return `M${position} -30V${roof.toFixed(1)}`;
};

/** Where each place ends, from left to right. */
export const places = [
  { name: '更衣室', end: 592 },
  { name: 'サウナ室', end: 848 },
  { name: '水風呂', end: 972 },
  { name: '外のデッキ', end: Infinity },
];

interface Part {
  name: string;
  note: string;
  /** Where the outer wall starts to cover the part. */
  edge?: number;
  /** Center of the number on narrow screens; the order here is the number. */
  pin: { x: number; y: number };
  /** Top left of the name on wide screens. Without one, it is in the drawing. */
  label?: { x: number; y: number };
  /** Line from the part to its name; `on` is the piece over red or black. */
  lead?: { path: string; on: string; dotY: number; dot: 'key' | 'in' };
}

export const parts: readonly Part[] = [
  {
    name: '上の段',
    note: '90℃でいちばん熱い',
    edge: 640,
    pin: { x: 650, y: 478 },
    label: { x: 594, y: 468 },
    lead: {
      path: 'M650 320V414M650 430V460',
      on: 'M650 414V430',
      dotY: 320,
      dot: 'key',
    },
  },
  {
    name: 'ストーブ',
    note: '石を熱くする',
    edge: 784,
    pin: { x: 794, y: 478 },
    label: { x: 752, y: 468 },
    lead: {
      path: 'M794 406V414M794 430V460',
      on: 'M794 376V406M794 414V430',
      dotY: 376,
      dot: 'in',
    },
  },
  {
    name: '水風呂',
    note: '17℃、深さ90cm',
    edge: 902,
    pin: { x: 914, y: 574 },
    label: { x: 880, y: 564 },
    lead: {
      path: 'M914 484V528M914 540V556',
      on: 'M914 528V540',
      dotY: 484,
      dot: 'key',
    },
  },
  {
    name: '外気浴',
    note: '椅子で休む',
    pin: { x: 1070, y: 478 },
    label: { x: 1020, y: 468 },
    lead: {
      path: 'M1070 387V414M1070 430V460',
      on: 'M1070 414V430',
      dotY: 387,
      dot: 'key',
    },
  },
  {
    name: '蒸気',
    note: '天井から降りてくる',
    edge: 690,
    pin: { x: 716, y: 256 },
  },
];
