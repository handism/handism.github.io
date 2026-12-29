import { formatProjectCount } from '../utils/format';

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
    // The picture and the title are mouse shortcuts; focus returns to the button.
    const button = trigger
      .closest('.project')
      ?.querySelector<HTMLElement>('button[data-project]');
    openProject(trigger.dataset.project, button ?? trigger, true);
  });
});
document
  .querySelectorAll<HTMLDialogElement>('.project-dialog')
  .forEach((dialog) => {
    const id = dialog.id.replace(/^detail-/, '');
    dialog
      .querySelector('.dialog-close')
      ?.addEventListener('click', () => dialog.close());
    // Selecting text and letting go outside also ends in a click on the dialog,
    // so the press must have started on the backdrop too.
    let pressedBackdrop = false;
    dialog.addEventListener('mousedown', (event) => {
      pressedBackdrop = event.target === dialog;
    });
    dialog.addEventListener('click', (event) => {
      if (pressedBackdrop && event.target === dialog) dialog.close();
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
