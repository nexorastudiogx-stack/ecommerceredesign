const viewer = document.querySelector('.viewer');
const image = document.querySelector('#viewer-image');
const label = document.querySelector('#viewer-label');
const prev = document.querySelector('#prev-slide');
const next = document.querySelector('#next-slide');
const slides = [...document.querySelectorAll('.slide-image')];
let current = 0;
function show(index) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  const source = slides[current].querySelector('img');
  image.src = source.src;
  image.alt = source.alt;
  label.textContent = source.alt + ' · ' + (current + 1) + ' / ' + slides.length;
  prev.disabled = current === 0;
  next.disabled = current === slides.length - 1;
}
slides.forEach((button, index) => button.addEventListener('click', () => {
  show(index);
  viewer.showModal();
}));
document.querySelector('#close-viewer').addEventListener('click', () => viewer.close());
prev.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
