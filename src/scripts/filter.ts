import { formatProjectCount } from '../utils/format';

// Shows only the projects of the chosen category.
const projects = [...document.querySelectorAll<HTMLElement>('.project')];
const filters = [
  ...document.querySelectorAll<HTMLButtonElement>('[data-filter]'),
];
filters.forEach((button) =>
  button.addEventListener('click', () => {
    filters.forEach((filter) =>
      filter.setAttribute('aria-pressed', String(filter === button)),
    );
    let count = 0;
    projects.forEach((project) => {
      const show =
        button.dataset.filter === 'All' ||
        project.dataset.categories
          ?.split(' ')
          .includes(button.dataset.filter ?? '');
      project.hidden = !show;
      if (show) count++;
    });
    const result = document.querySelector('.result-count');
    if (result) result.textContent = formatProjectCount(count);
  }),
);
