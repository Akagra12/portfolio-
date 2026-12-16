const root = document.documentElement;
const theme = document.querySelector('[data-theme-toggle]');
function updateThemeLabel() {
  const mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
  theme.title = 'Switch to ' + mode + ' mode';
  theme.setAttribute('aria-label', theme.title);
}
updateThemeLabel();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  updateThemeLabel();
  document.dispatchEvent(new Event('themechange'));
});

const menu = document.querySelector('.menu');
const navigation = document.querySelector('nav');
function setOpen(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  if (open) navigation.querySelector('a').focus();
}
menu.addEventListener('click', () => setOpen(!navigation.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setOpen(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setOpen(false);
    menu.focus();
  }
});
matchMedia('(max-width: 940px)').addEventListener('change', () => setOpen(false));

const experience = document.querySelector('#experience');
if (experience) {
  const homeLink = navigation.querySelector('[href="#top"]');
  const experienceLink = navigation.querySelector('[href="#experience"]');
  const projectsLink = navigation.querySelector('[href="projects.html"]');
  const aboutLink = navigation.querySelector('[href="about.html"]');
  const about = document.querySelector('#about-preview');
  const featured = document.querySelector('#featured');
  function markSection() {
    const line = innerHeight * .35;
    const active = about.getBoundingClientRect().top <= line ? aboutLink
      : featured.getBoundingClientRect().top <= line ? projectsLink
      : experience.getBoundingClientRect().top <= line ? experienceLink : homeLink;
    if (active.hasAttribute('aria-current')) return;
    navigation.querySelector('[aria-current]')?.removeAttribute('aria-current');
    active.setAttribute('aria-current', 'location');
  }
  markSection();
  addEventListener('scroll', markSection, {passive: true});
}

const copy = document.querySelector('[data-copy]');
let labelTimeout;
copy?.addEventListener('click', async () => {
  const status = document.querySelector('.copy-status');
  try {
    await navigator.clipboard.writeText(copy.dataset.copy);
    copy.classList.add('copied');
    status.textContent = 'Email copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(copy.previousElementSibling);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    status.textContent = 'Email selected. Use Copy to save it.';
  }
  clearTimeout(labelTimeout);
  labelTimeout = setTimeout(() => {
    copy.classList.remove('copied');
    status.textContent = '';
  }, 3000);
});

const filters = document.querySelector('.filters');
if (filters) {
  const cards = document.querySelectorAll('[data-category]');
  const buttons = filters.querySelectorAll('button');
  for (const button of buttons) {
    const category = button.dataset.filter;
    const matches = card => category === 'all' || card.dataset.category.split(' ').includes(category);
    const count = document.createElement('span');
    count.textContent = Array.from(cards).filter(matches).length;
    button.append(count);
    button.addEventListener('click', () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      cards.forEach(card => { card.hidden = !matches(card); });
      document.querySelector('[data-results]').textContent = count.textContent + ' results shown.';
    });
  }
}

const dialog = document.querySelector('#details');
if (dialog) {
  const content = dialog.querySelector('.detail-body');
  const close = dialog.querySelector('.close');
  function syncDialog() {
    const id = location.hash.slice(1);
    const detail = document.getElementById(id);
    if (!detail?.classList.contains('case')) {
      dialog.close();
      return;
    }
    // Move the case study so IDs remain unique. Restore it after closing.
    if (dialog.open) return;
    const parent = detail.parentNode;
    content.append(detail);
    dialog.setAttribute('aria-labelledby', id + '-heading');
    dialog.addEventListener('close', () => {
      parent.append(detail);
      if (location.hash !== '#' + id) return;
      if (history.state?.project === id) history.back();
      else history.replaceState(null, '', location.pathname + location.search);
    }, {once:true});
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  document.querySelectorAll('[data-detail]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({project: link.dataset.detail}, '', link.hash);
    syncDialog();
  }));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  addEventListener('hashchange', syncDialog);
  syncDialog();
}
