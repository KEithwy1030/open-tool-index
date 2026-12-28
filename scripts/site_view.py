"""Generate a dependency-free, fully indexable editorial landing page."""
from collections import defaultdict
from html import escape
from pathlib import Path
from string import Template
import re

ROOT = Path(__file__).resolve().parents[1]
COPY = {
    'public-source': 'Public source', 'hosted-product': 'Hosted product',
    'other': 'Other',
    'check-provider': 'Check provider', 'check-repository': 'Check repository',
    'unknown': 'Not specified',
    'public-nonarchived-repository': 'Public, non-archived repository',
    'official-product-site': 'Official product site',
    'maintainer-reviewed': 'Maintainer-reviewed source'
}


def label(value):
    return COPY.get(value, value)


def slug(value):
    return re.sub(r'[^a-z0-9]+', '-', value.lower()).strip('-')


def render_site(entries, base_url):
    """Return generated docs paths and text; entries are prevalidated by build.py."""
    h = escape
    cats = defaultdict(list)
    interfaces = set()
    for entry in entries:
        cats[entry['category']].append(entry)
        interfaces.update(entry['interfaces'])
    nav, cards, options, sections = [], [], [], []
    for index, (category, group) in enumerate(cats.items(), 1):
        key = slug(category)
        n = len(group)
        nav.append(f'<li><a data-category-link="{h(key)}" href="#category-{h(key)}"><span>{h(category)}</span><span class="nav-count">{n}</span></a></li>')
        cards.append(f'<li><a data-category-link="{h(key)}" href="#category-{h(key)}"><span class="subject-number">{index:02d} /</span><strong>{h(category)}</strong><span class="subject-meta"><span class="nav-count">{n}</span> { "listing" if n == 1 else "listings" } <span class="subject-arrow" aria-hidden="true">↗</span></span></a></li>')
        options.append(f'<option value="{h(key)}">{h(category)}</option>')
        articles = []
        for e in group:
            search = h(' '.join([e['name'], e['category'], e['summary'], *e['tags'], *e['interfaces'],
                e['kind'], e['pricing'], e['license'], e['url'], e['source'], e['verification']]))
            tags = ''.join(f'<li>{h(t)}</li>' for t in e['tags'])
            article = f'''<article class="tool" id="tool-{h(e['id'])}" data-search="{search}" data-interfaces="{h(' '.join(e['interfaces']))}">
  <h4 class="tool-title"><a href="{h(e['url'])}"><span>{h(e['name'])}</span><span class="arrow" aria-hidden="true">↗</span></a></h4>
  <p class="tool-summary">{h(e['summary'])}</p>
  <ul class="tags" aria-label="Tags">{tags}</ul>
  <dl class="metadata">
    <div><dt>Interface</dt><dd>{h(', '.join(e['interfaces']))}</dd></div>
    <div><dt>Type</dt><dd>{h(label(e['kind']))}</dd></div>
    <div><dt>Pricing</dt><dd>{h(label(e['pricing']))}</dd></div>
    <div><dt>License</dt><dd>{h(label(e['license']))}</dd></div>
    <div><dt>Checked</dt><dd><time datetime="{h(e['checked'])}">{h(e['checked'])}</time> · {h(label(e['verification']))}</dd></div>
    <div><dt>Source</dt><dd><a href="{h(e['source'])}" aria-label="Official source for {h(e['name'])}">View source ↗</a></dd></div>
  </dl>
</article>'''
            articles.append(article)
        sections.append(f'''<section class="category-section" tabindex="-1" id="category-{h(key)}" data-category="{h(key)}" aria-labelledby="title-{h(key)}">
  <div class="category-heading"><div class="category-title"><span class="category-index" aria-hidden="true">{index:02d}.</span><h3 id="title-{h(key)}">{h(category)}</h3></div><div class="category-heading-info"><span class="category-count">{n} {'listing' if n == 1 else 'listings'}</span><a href="category/{h(key)}.html" class="category-page">Category page ↗</a></div></div>
  <div class="tool-grid">{''.join(articles)}</div>
</section>''')
    template = Template((ROOT / 'templates/editorial.html').read_text(encoding='utf-8'))
    index_html = template.substitute(
        contribution_url=h(base_url.rstrip('/') + '/blob/main/CONTRIBUTING.md'),
        repository_url=h(base_url), entry_count=len(entries), category_count=len(cats),
        category_options=''.join(options), category_nav=''.join(nav), category_cards=''.join(cards),
        interface_options=''.join(f'<option value="{h(value)}">{h(value)}</option>' for value in sorted(interfaces)),
        sections='\n'.join(sections)
    )
    return {
        'docs/index.html': index_html,
        'docs/editorial.css': (ROOT / 'templates/editorial.css').read_text(encoding='utf-8'),
        'docs/editorial.js': (ROOT / 'templates/editorial.js').read_text(encoding='utf-8'),
    }
