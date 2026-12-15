const screenshots = [
  ['bazario-desktop.png', 'Bazario desktop home · full page'],
  ['s01-cover-1.webp', 'Original desktop prototype cover'],
  ['s01-cover-2.webp', 'Mobile prototype home'],
  ['s04-audit-1.webp', 'Original marketplace home audit'],
  ['s04-audit-2.webp', 'Original marketplace mobiles audit'],
  ['s19-cmp-store-1.webp', 'Redesigned product browsing'],
  ['s25-themes-1.webp', 'Light theme'],
  ['s25-themes-2.webp', 'Dark theme'],
  ['s26-sizes-1.webp', 'Size selection'],
  ['s26-sizes-2.webp', 'Size guidance'],
  ['s27-offers-1.webp', 'Home offers'],
  ['s27-offers-2.webp', 'Product offers'],
  ['s28-offers-tab-1.webp', 'Offers tab'],
  ['s28-offers-tab-2.webp', 'Offer details'],
  ['s29-ai-intro-1.webp', 'Shopping assistant'],
  ['s30-ai-how-1.webp', 'Assistant interaction · 01'],
  ['s30-ai-how-2.webp', 'Assistant interaction · 02'],
  ['s30-ai-how-3.webp', 'Assistant interaction · 03']
];
const imagePath = file => './assets/images/' + file;
// Full-page desktop captures show their top viewport in the gallery frame.
// Portrait screens and narrow offer strips remain fully visible.
const desktopCaptures = new Set([
  'bazario-desktop.png', 's01-cover-1.webp', 's04-audit-1.webp', 's19-cmp-store-1.webp',
  's25-themes-1.webp', 's26-sizes-1.webp', 's28-offers-tab-1.webp'
]);
const compare = {
  before: ['s04-audit-1.webp', 'Original marketplace home screen audit', 'Before · Marketplace home audit'],
  after: ['bazario-desktop.png', 'Bazario redesigned desktop shopping home', 'After · Bazario desktop prototype']
};
const tabs = [...document.querySelectorAll('[data-compare]')];
function setComparison(key, focus = false) {
  const [file, alt, caption] = compare[key];
  const image = document.querySelector('#compare-image');
  image.src = imagePath(file);
  image.alt = alt;
  document.querySelector('#compare-full').href = imagePath(file);
  document.querySelector('#compare-caption').textContent = caption;
  for (const tab of tabs) {
    const selected = tab.dataset.compare === key;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected) {
      document.querySelector('#compare-panel').setAttribute('aria-labelledby', tab.id);
      if (focus) tab.focus();
    }
  }
}
tabs.forEach(tab => {
  tab.addEventListener('click', () => setComparison(tab.dataset.compare));
  tab.addEventListener('keydown', event => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      setComparison(event.key === 'Home' ? 'before' : event.key === 'End' ? 'after' : tab.dataset.compare === 'before' ? 'after' : 'before', true);
    }
  });
});
setComparison('before');

let current = 0;
const box = document.querySelector('#lightbox');
const openImage = document.querySelector('#open-image');
const pad = n => String(n).padStart(2, '0');
function showImage(index) {
  current = (index + screenshots.length) % screenshots.length;
  const [file, title] = screenshots[current];
  document.querySelector('#open-image').classList.toggle('desktop-capture', desktopCaptures.has(file));
  const count = pad(current + 1) + ' / ' + screenshots.length;
  for (const id of ['gallery-image', 'lightbox-image']) {
    const image = document.getElementById(id);
    image.src = imagePath(file);
    image.alt = title;
  }
  document.querySelector('#gallery-count').textContent = count;
  document.querySelector('#lightbox-count').textContent = count;
  document.querySelector('#gallery-title').textContent = title;
  document.querySelector('#lightbox-title').textContent = title;
}
document.querySelector('#gallery-prev').addEventListener('click', () => showImage(current - 1));
document.querySelector('#gallery-next').addEventListener('click', () => showImage(current + 1));
document.querySelector('#lightbox-prev').addEventListener('click', () => showImage(current - 1));
document.querySelector('#lightbox-next').addEventListener('click', () => showImage(current + 1));
openImage.addEventListener('click', () => { showImage(current); box.showModal(); });
document.querySelector('#close-image').addEventListener('click', () => box.close());
box.addEventListener('click', event => { if (event.target === box) box.close(); });
box.addEventListener('close', () => openImage.focus());
box.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showImage(current + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
showImage(0);

const progress = document.querySelector('.reading-progress');
let ticking = false;
function updateProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (range > 0 ? Math.min(100, scrollY / range * 100) : 0) + '%';
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
}, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));
  const nav = [...document.querySelectorAll('.nav-sections a')];
  const sections = nav.map(link => document.querySelector(link.getAttribute('href')));
  const sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      nav.forEach(link => {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-20% 0px -55% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}
document.querySelector('#year').textContent = new Date().getFullYear();
