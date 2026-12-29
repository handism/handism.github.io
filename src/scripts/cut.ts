// Moves the edge of the hut's outer wall with the slider in the hero.
const input = document.querySelector<HTMLInputElement>('#cut-position');
const cutter = document.querySelector('#cutter');
const covered = document.querySelectorAll<HTMLElement | SVGElement>(
  '[data-edge]',
);
// The outer wall is visible from the far left up to the cut position.
const moveCut = () => {
  if (!input || !cutter) return;
  const position = Number(input.value);
  cutter.setAttribute('width', String(position + 2000));
  covered.forEach((part) =>
    part.classList.toggle('covered', position > Number(part.dataset.edge)),
  );
};
input?.addEventListener('input', moveCut);
moveCut();
