const viewer = document.querySelector('.viewer');
const image = document.querySelector('#viewer-image');
const label = document.querySelector('#viewer-label');
const prev = document.querySelector('#prev-slide');
const next = document.querySelector('#next-slide');
const slides = [...document.querySelectorAll('.slide-image')];
let current = 0;
const stage = document.createElement('div');
stage.className = 'viewer-stage';
stage.tabIndex = 0;
stage.setAttribute('aria-label', 'Slide image. Zoom to read details.');
image.before(stage);
stage.append(image);
const zoom = document.createElement('button');
zoom.type = 'button';
zoom.textContent = 'Zoom in';
zoom.setAttribute('aria-pressed', 'false');
document.querySelector('.viewer-bar').insertBefore(zoom, document.querySelector('#close-viewer'));
function setZoom(enabled) {
  stage.classList.toggle('is-zoomed', enabled);
  zoom.setAttribute('aria-pressed', String(enabled));
  zoom.textContent = enabled ? 'Zoom out' : 'Zoom in';
  stage.scrollTo(0, 0);
}
function show(index) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  const source = slides[current].querySelector('img');
  image.src = source.src;
  image.alt = source.alt;
  label.textContent = source.alt + ' · ' + (current + 1) + ' / ' + slides.length;
  prev.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  setZoom(false);
}
slides.forEach((button, index) => button.addEventListener('click', () => {
  show(index);
  viewer.showModal();
}));
zoom.addEventListener('click', () => setZoom(!stage.classList.contains('is-zoomed')));
document.querySelector('#close-viewer').addEventListener('click', () => viewer.close());
prev.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
viewer.addEventListener('keydown', event => {
  if (event.target === stage && stage.classList.contains('is-zoomed')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
let touchStart = null;
stage.addEventListener('touchstart', event => {
  if (event.touches.length === 1 && !stage.classList.contains('is-zoomed')) {
    touchStart = [event.touches[0].clientX, event.touches[0].clientY];
  } else touchStart = null;
}, {passive:true});
stage.addEventListener('touchend', event => {
  if (!touchStart || !event.changedTouches.length) return;
  const dx = event.changedTouches[0].clientX - touchStart[0];
  const dy = event.changedTouches[0].clientY - touchStart[1];
  if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
  touchStart = null;
}, {passive:true});
const hint = document.createElement('p');
hint.className = 'mobile-hint';
hint.textContent = 'Tap a slide to open it. Use Zoom in to read details or swipe between slides.';
document.querySelector('.disclaimer').after(hint);
document.querySelectorAll('figcaption a').forEach(link => { link.textContent = 'Open full size ↗'; });
const nav = document.querySelector('.chapters');
const chapterLinks = [...nav.querySelectorAll('a')];
const targets = chapterLinks.map(link => document.querySelector(link.getAttribute('href')));
let active = -1;
let scheduled = false;
function updateChapter() {
  scheduled = false;
  const edge = nav.getBoundingClientRect().bottom + 30;
  let nextActive = 0;
  targets.forEach((target, i) => { if (target && target.getBoundingClientRect().top <= edge) nextActive = i; });
  if (nextActive === active) return;
  active = nextActive;
  chapterLinks.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const linkRect = chapterLinks[active].getBoundingClientRect();
  const navRect = nav.getBoundingClientRect();
  if (linkRect.left < navRect.left || linkRect.right > navRect.right) {
    nav.scrollBy({left: linkRect.left - navRect.left - 16, behavior:'smooth'});
  }
}
function scheduleChapter() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updateChapter); }
}
window.addEventListener('scroll', scheduleChapter, {passive:true});
window.addEventListener('resize', scheduleChapter);
updateChapter();

const prototypeLink = document.querySelector('.header-links .pill');
const footer = document.querySelector('footer');
if (prototypeLink && footer) {
  const footerLink = prototypeLink.cloneNode(true);
  footerLink.className = 'footer-prototype';
  footerLink.textContent = 'Open prototype ↗';
  footer.append(footerLink);
}
