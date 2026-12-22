const dialog = document.querySelector('dialog');
const story = document.querySelector('#story');

for (const card of document.querySelectorAll('article')) {
  const button = card.querySelector('button');
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => {
    const section = document.createElement('section');
    const title = document.createElement('h2');
    title.id = 'project-title';
    title.textContent = button.textContent;
    section.append(card.querySelector('small').cloneNode(true), title,
      card.querySelector('template').content.cloneNode(true));
    const cover = card.querySelector('img') || card.querySelector('.emblem');
    story.replaceChildren(cover.cloneNode(true), section);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}

dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const filters = document.querySelector('.filters');
filters.hidden = false;
filters.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target) return;
  for (const button of filters.children) button.setAttribute('aria-pressed', button === target);
  let count = 0;
  for (const card of document.querySelectorAll('article')) {
    card.hidden = target.textContent !== 'All' && !card.dataset.group.split('|').includes(target.textContent);
    if (!card.hidden) count++;
  }
  document.querySelector('sup').textContent = String(count).padStart(2, '0');
});
if (location.hash === '#archive') document.querySelector('#projects').scrollIntoView();
