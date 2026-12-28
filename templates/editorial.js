'use strict';
// The HTML contains every entry; this progressively enhances local filtering.
(() => {
  const filters = document.getElementById('filters');
  const query = document.getElementById('query');
  const category = document.getElementById('category');
  const iface = document.getElementById('interface');
  const sections = [...document.querySelectorAll('.category-section')];
  const navLinks = [...document.querySelectorAll('[data-category-link]')];
  const results = document.getElementById('results');
  const empty = document.getElementById('empty');
  const total = document.querySelectorAll('.tool').length;
  const collate = value => value.normalize('NFKC').toLocaleLowerCase('en-US');

  function update() {
    const terms = collate(query.value).trim().split(/\s+/).filter(Boolean);
    let shown = 0;
    const counts = new Map();
    for (const section of sections) {
      let count = 0;
      for (const article of section.querySelectorAll('.tool')) {
        const haystack = collate(article.dataset.search);
        const visible = (!category.value || category.value === section.dataset.category)
          && (!iface.value || article.dataset.interfaces.split(' ').includes(iface.value))
          && terms.every(term => haystack.includes(term));
        article.hidden = !visible;
        if (visible) count++;
      }
      section.hidden = count === 0;
      section.querySelector('.category-count').textContent = count === 1 ? '1 listing' : count + ' listings';
      shown += count;
      counts.set(section.dataset.category, count);
    }
    for (const link of navLinks) {
      const count = counts.get(link.dataset.categoryLink) || 0;
      link.closest('li').hidden = count === 0;
      link.querySelector('.nav-count').textContent = String(count);
    }
    results.textContent = shown === total ? 'Showing all ' + total + ' tools.' : 'Showing ' + shown + ' of ' + total + ' tools.';
    empty.hidden = shown !== 0;
  }
  filters.addEventListener('submit', event => {event.preventDefault();update();});
  query.addEventListener('input', update);
  category.addEventListener('change', update);
  iface.addEventListener('change', update);
  filters.addEventListener('reset', () => queueMicrotask(update));
  document.getElementById('empty-reset').addEventListener('click', () => {filters.reset();query.focus();});
  filters.hidden = false;
  update();
})();
