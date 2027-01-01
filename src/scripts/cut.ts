import { openingLeft, places, wallWidth } from '../data/sauna';

// Moves the edge of the hut's outer wall with the slider in the hero.
const input = document.querySelector<HTMLInputElement>('#cut-position');
const cutter = document.querySelector('#cutter');
const opening = document.querySelector('#opening');
const covered = document.querySelectorAll<HTMLElement | SVGElement>(
  '[data-edge]',
);
// For screen readers: the slider's own value is only a coordinate.
const describe = (position: number, min: number, max: number) => {
  const place = places.find(({ end }) => position < end)?.name;
  const percent = Math.round(((position - min) / (max - min)) * 100);
  return `${place}、${percent}%`;
};
const moveCut = () => {
  if (!input || !cutter || !opening) return;
  const position = Number(input.value);
  cutter.setAttribute('width', String(wallWidth(position)));
  opening.setAttribute('x', String(openingLeft(position)));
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
