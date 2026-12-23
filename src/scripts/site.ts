import { formatProjectCount } from '../utils/format';

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle =
  document.querySelector<HTMLButtonElement>('.motion-toggle');
let manualPause = false;
const syncMotion = () => {
  const paused = manualPause || motionQuery.matches;
  document.body.classList.toggle('motion-paused', paused);
  if (!motionToggle) return;
  // The label stays the same; aria-pressed alone tells whether motion is off.
  motionToggle.setAttribute('aria-pressed', String(paused));
  motionToggle.disabled = motionQuery.matches;
  motionToggle.title = motionQuery.matches
    ? '端末の設定により停止中'
    : 'アニメーションの停止・再開';
};
motionToggle?.addEventListener('click', () => {
  manualPause = !manualPause;
  syncMotion();
});
motionQuery.addEventListener('change', syncMotion);
syncMotion();

if ('IntersectionObserver' in window) {
  document.body.classList.add('js-motion');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  document
    .querySelectorAll('.reveal')
    .forEach((element) => observer.observe(element));
}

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
        project.dataset.category === button.dataset.filter;
      project.hidden = !show;
      if (show) {
        count++;
        project.classList.add('visible');
      }
    });
    const result = document.querySelector('.result-count');
    if (result) result.textContent = formatProjectCount(count);
  }),
);

let opener: HTMLElement | null = null;
const dialogFor = (id: string | undefined) => {
  const dialog = id && document.getElementById(`detail-${id}`);
  return dialog instanceof HTMLDialogElement ? dialog : null;
};
const hashId = () => {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    // A malformed hash (e.g. /#%) must not break dialog handling.
    return '';
  }
};
// Each open project gets its own URL hash (e.g. #sauna-simulator) for sharing.
// Opening from the page adds a history entry, so the browser's back button
// closes the dialog; closing it in the page steps back over that entry.
// A dialog opened from a shared link replaces the entry instead, so back
// still leaves the page.
const ownsHistoryEntry = (id: string) => history.state?.dialog === id;
// The close event arrives a moment after close(). A dialog closed because the
// URL changed must not touch history then: after a quick back and forward,
// the hash would match again and history.back() would close the new dialog.
const closedByUrl = new WeakSet<HTMLDialogElement>();
const closeForUrl = (dialog: HTMLDialogElement) => {
  closedByUrl.add(dialog);
  dialog.close();
};
const openProject = (
  id: string | undefined,
  from: HTMLElement | null,
  addHistory: boolean,
) => {
  const dialog = dialogFor(id);
  if (!id || !dialog || dialog.open) return;
  document
    .querySelectorAll<HTMLDialogElement>('.project-dialog[open]')
    .forEach(closeForUrl);
  opener = from;
  dialog.showModal();
  if (addHistory) {
    history.pushState({ dialog: id }, '', `#${id}`);
  } else if (hashId() !== id) {
    history.replaceState(null, '', `#${id}`);
  }
};
document.querySelectorAll<HTMLElement>('[data-project]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    // Title and "Explore" are mouse shortcuts; focus returns to the card's visual button.
    const focusTarget =
      trigger instanceof HTMLButtonElement && trigger.tabIndex >= 0
        ? trigger
        : trigger
            .closest('.project')
            ?.querySelector<HTMLElement>('.project-visual');
    openProject(trigger.dataset.project, focusTarget ?? null, true);
  });
});
document
  .querySelectorAll<HTMLDialogElement>('.project-dialog')
  .forEach((dialog) => {
    const id = dialog.id.replace(/^detail-/, '');
    dialog
      .querySelector('.dialog-close')
      ?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      // Closed in the page while its hash is still showing: undo the hash.
      if (closedByUrl.has(dialog)) {
        closedByUrl.delete(dialog);
      } else if (hashId() === id) {
        if (ownsHistoryEntry(id)) {
          history.back();
        } else {
          history.replaceState(null, '', location.pathname + location.search);
        }
      }
      opener?.focus({ preventScroll: true });
      opener = null;
    });
  });
// Back, forward and links to another hash: show the dialog the URL names.
const syncWithHash = () => {
  const id = hashId();
  document
    .querySelectorAll<HTMLDialogElement>('.project-dialog[open]')
    .forEach((dialog) => {
      if (dialog.id !== `detail-${id}`) closeForUrl(dialog);
    });
  openProject(id, null, false);
};
window.addEventListener('hashchange', syncWithHash);
window.addEventListener('popstate', syncWithHash);
syncWithHash();
