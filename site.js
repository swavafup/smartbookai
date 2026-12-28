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

// One public portfolio total. The browser stores only a flag, never a visitor ID.
async function showVisitors() {
  const badge = document.querySelector('.visitors');
  if (!badge || location.origin !== 'https://swavafup.github.io' ||
      !location.pathname.startsWith('/smartbookai/')) return;

  const key = 'swavafup_smartbookai_visitors_578479708';
  const flag = 'smartbookai:counted';
  async function update() {
    // Reserve the first visit before fetching so overlapping page loads do not both count.
    let increment = false;
    try {
      if (!localStorage.getItem(flag)) {
        localStorage.setItem(flag, '1');
        increment = true;
      }
    } catch {
      // With storage disabled, read the shared total without inflating it.
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const action = increment ? 'hit' : 'get';
      const response = await fetch('https://countapi.mileshilliard.com/api/v1/' + action + '/' + key, {
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Counter unavailable');
      const {value} = await response.json();
      if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(Number(value))) {
        throw new Error('Invalid visitor count');
      }
      badge.querySelector('strong').textContent = Number(value).toLocaleString('en-US');
      badge.hidden = false;
    } catch {
      // Allow a later page load to retry. Never display a fabricated total.
      if (increment) localStorage.removeItem(flag);
    } finally {
      clearTimeout(timeout);
    }
  }

  // Serialize first visits from simultaneous tabs when Web Locks are available.
  if (navigator.locks) await navigator.locks.request(flag, update);
  else await update();
}

function loadVisitorCount() {
  if (document.visibilityState !== 'visible') return;
  document.removeEventListener('visibilitychange', loadVisitorCount);
  showVisitors().catch(() => {}); // A blocked counter must not interfere with navigation.
}
document.addEventListener('visibilitychange', loadVisitorCount);
loadVisitorCount();
