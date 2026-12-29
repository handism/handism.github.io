// Moves the edge of the hut's outer wall with the slider in the hero.
const input = document.querySelector<HTMLInputElement>('#cut-position');
const cutter = document.querySelector('#cutter');
const covered = document.querySelectorAll<HTMLElement | SVGElement>(
  '[data-edge]',
);
// Where each part of the hut ends in the drawing, for screen readers: the
// slider's own value is only a coordinate.
const places = [
  { name: '更衣室', end: 592 },
  { name: 'サウナ室', end: 848 },
  { name: '水風呂', end: 972 },
  { name: '外のデッキ', end: Infinity },
];
const describe = (position: number, min: number, max: number) => {
  const place = places.find(({ end }) => position < end)?.name;
  const percent = Math.round(((position - min) / (max - min)) * 100);
  return `${place}、${percent}%`;
};
// The outer wall is visible from the far left up to the cut position.
const moveCut = () => {
  if (!input || !cutter) return;
  const position = Number(input.value);
  cutter.setAttribute('width', String(position + 2000));
  input.setAttribute(
    'aria-valuetext',
    describe(position, Number(input.min), Number(input.max)),
  );
  covered.forEach((part) =>
    part.classList.toggle('covered', position > Number(part.dataset.edge)),
  );
};
input?.addEventListener('input', moveCut);
moveCut();
