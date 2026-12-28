const toggle = document.querySelector('.menu');
toggle.hidden = false;
const nav = document.querySelector('#nav');
const links = [...nav.querySelectorAll('a')];

function setMenu(open) {
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}

toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.querySelector('.top').addEventListener('focusout', e => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false);
});

const sections = links.map(a => document.getElementById(a.hash.slice(1)));
if (sections.every(Boolean)) {
  function highlight() {
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= innerHeight * .32) active = i;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) active = links.length - 1;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  highlight();
  window.addEventListener('scroll', highlight, {passive: true});
}

const filters = document.querySelector('.filters');
if (filters) {
  filters.hidden = false;
  const papers = document.querySelectorAll('[data-type]');
  filters.addEventListener('click', e => {
    const filter = e.target.closest('button');
    if (!filter) return;
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === filter));
    papers.forEach(p => p.hidden = !!filter.value && filter.value !== p.dataset.type);
  });
}

const printButton = document.querySelector('#print');
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}
