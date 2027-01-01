import {
  cut,
  guidePath,
  openingLeft,
  phoneCutMin,
  places,
  wallWidth,
} from '../data/sauna';

// Moves the edge of the hut's outer wall with the slider in the hero.
const input = document.querySelector<HTMLInputElement>('#cut-position');
const cutter = document.querySelector('#cutter');
const opening = document.querySelector('#opening');
const guide = document.querySelector('#guide');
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
  guide?.setAttribute('d', guidePath(position));
  input.setAttribute(
    'aria-valuetext',
    describe(position, Number(input.min), Number(input.max)),
  );
  covered.forEach((part) =>
    part.classList.toggle('covered', position > Number(part.dataset.edge)),
  );
};
// The same width as in cutaway.css, where the left of the drawing is cropped.
const phone = window.matchMedia('(max-width: 700px)');
const setRange = () => {
  if (input) input.min = String(phone.matches ? phoneCutMin : cut.min);
  moveCut();
};
input?.addEventListener('input', moveCut);
phone.addEventListener('change', setRange);
setRange();
