const deck = document.querySelector('#deck');
const slides = [...deck.querySelectorAll('.sl')];
const viewport = document.createElement('div');
viewport.className = 'deck-viewport';
const stage = document.createElement('div');
stage.className = 'deck-stage';
deck.before(viewport);
viewport.append(stage);
stage.append(deck);
const reading = document.createElement('details');
reading.className = 'deck-reading';
reading.innerHTML = '<summary>Read slide text</summary><p></p>';
viewport.after(reading);
const select = document.querySelector('#slide-select');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const fit = document.querySelector('#fit');
let index = 0;
let actual = false;
slides.forEach((slide, i) => {
  const title = slide.querySelector('h1, h2')?.textContent.trim().replace(/\s+/g, ' ') || slide.id;
  const option = document.createElement('option');
  option.value = String(i);
  option.textContent = String(i + 1).padStart(2, '0') + ' · ' + title;
  select.append(option);
});
function resizeStage() {
  const scale = actual ? 1 : Math.min(1, viewport.clientWidth / 1600);
  deck.style.transform = 'scale(' + scale + ')';
  stage.style.width = (1600 * scale) + 'px';
  stage.style.height = (900 * scale) + 'px';
}
function show(i, updateHash = true) {
  index = Math.max(0, Math.min(slides.length - 1, i));
  slides.forEach((slide, n) => {
    slide.classList.toggle('is-active', n === index);
    slide.setAttribute('aria-hidden', String(n !== index));
  });
  select.value = String(index);
  previous.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  reading.querySelector('p').textContent = slides[index].innerText;
  viewport.scrollTo(0, 0);
  resizeStage();
  if (updateHash) history.replaceState(null, '', '#' + slides[index].id);
}
function fromHash() {
  const i = slides.findIndex(slide => '#' + slide.id === location.hash);
  show(i < 0 ? 0 : i, false);
}
select.addEventListener('change', () => show(Number(select.value)));
previous.addEventListener('click', () => show(index - 1));
next.addEventListener('click', () => show(index + 1));
fit.addEventListener('click', () => {
  actual = !actual;
  fit.textContent = actual ? 'Fit screen' : 'Actual size';
  resizeStage();
});
document.addEventListener('keydown', event => {
  if (['SELECT', 'BUTTON', 'INPUT', 'A'].includes(document.activeElement?.tagName)) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
window.addEventListener('resize', resizeStage);
window.addEventListener('hashchange', fromHash);
fromHash();
