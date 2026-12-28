'use strict';
// The static HTML contains every entry. The following controls add local UX;
// no telemetry, remote lookups, storage or dependency downloads.
(() => {
  const progress = document.getElementById('read-progress');
  let scheduleProgress = () => {};
  if (progress) {
    const root = document.documentElement;
    let queued = false;
    function updateProgress() {
      const distance = root.scrollHeight - root.clientHeight;
      const ratio = distance > 0 ? Math.max(0, Math.min(1, window.scrollY / distance)) : 0;
      progress.style.transform = 'scaleX(' + ratio + ')';
      queued = false;
    }
    scheduleProgress = () => {
      if (!queued) {queued = true;window.requestAnimationFrame(updateProgress);}
    };
    progress.hidden = false;
    window.addEventListener('scroll', scheduleProgress, {passive:true});
    window.addEventListener('resize', scheduleProgress, {passive:true});
    updateProgress();
  }

  const filters = document.getElementById('filters');
  if (!filters) return;
  const query = document.getElementById('query');
  const category = document.getElementById('category');
  const iface = document.getElementById('interface');
  const sections = [...document.querySelectorAll('.category-section')];
  const navLinks = [...document.querySelectorAll('[data-category-link]')];
  const results = document.getElementById('results');
  const empty = document.getElementById('empty');
  const entries = document.getElementById('entries');
  const total = document.querySelectorAll('.tool').length;
  const viewChoices = [...document.querySelectorAll('[data-view-choice]')];
  const collate = value => value.normalize('NFKC').toLocaleLowerCase('en-US');

  function update() {
    const terms = collate(query.value).trim().split(/\s+/).filter(Boolean);
    let shown = 0;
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
    }
    // Navigation always retains every category and its full catalog count.
    for (const link of navLinks) {
      if (category.value && category.value === link.dataset.categoryLink) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
    results.textContent = shown === total ? 'Showing all ' + total + ' tools.' : 'Showing ' + shown + ' of ' + total + ' tools.';
    empty.hidden = shown !== 0;
    if (progress) scheduleProgress();
  }
  function clearFilters() {
    query.value = '';
    category.value = '';
    iface.value = '';
    update();
  }
  filters.addEventListener('submit', event => {event.preventDefault();update();});
  query.addEventListener('input', update);
  category.addEventListener('change', update);
  iface.addEventListener('change', update);
  filters.addEventListener('reset', event => {event.preventDefault();clearFilters();});
  document.getElementById('empty-reset').addEventListener('click', () => {clearFilters();query.focus();});
  for (const link of navLinks) {
    link.addEventListener('click', event => {
      // Let modifier-clicks preserve the browser's usual open-in-tab behavior.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      // Native hash scrolling runs after we restore hidden content.
      if (query.value || category.value || iface.value) clearFilters();
    });
  }
  for (const choice of viewChoices) {
    choice.addEventListener('click', () => {
      const view = choice.dataset.viewChoice;
      if (view !== 'list' && view !== 'grid') return;
      entries.dataset.view = view;
      for (const other of viewChoices) other.setAttribute('aria-pressed', String(other === choice));
      if (progress) scheduleProgress();
    });
  }
  document.getElementById('view-toggle').hidden = false;
  filters.hidden = false;
  update();

  // Subtle one-time entrance only; content never starts hidden.
  // Honor reduced-motion, and remain fully functional without the observer.
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(items => {
      for (const item of items) if (item.isIntersecting) {
        item.target.classList.add('reveal-in');
        observer.unobserve(item.target);
      }
    }, {threshold:0.05});
    for (const section of sections) observer.observe(section.querySelector('.category-heading'));
    for (const el of document.querySelectorAll('.subject-heading,.directory-heading,.contribute')) observer.observe(el);
  }
})();
