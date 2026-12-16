// Local pointer effects only. Leave touch scrolling and keyboard navigation native.
const desk = document.querySelector('.assemblage');
const interactive = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
let drag;

function releasePhoto() {
  if (!drag) return;
  const {photo, id} = drag;
  drag = null;
  photo.classList.remove('dragging');
  photo.style.removeProperty('translate');
  if (photo.hasPointerCapture(id)) photo.releasePointerCapture(id);
}

function updateMode() {
  releasePhoto();
  desk.classList.toggle('can-drag', interactive.matches);
}
interactive.addEventListener('change', updateMode);
updateMode();

desk.addEventListener('dragstart', event => {
  if (interactive.matches && event.target.closest('.snapshot')) event.preventDefault();
});
desk.addEventListener('pointerdown', event => {
  const photo = event.target.closest('.snapshot');
  if (!interactive.matches || !photo || event.button || event.pointerType !== 'mouse' || drag) return;
  photo.setPointerCapture(event.pointerId);
  drag = {photo, id:event.pointerId, x:event.clientX, y:event.clientY};
  photo.classList.add('dragging');
});
desk.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const x = clamp(event.clientX - drag.x, 85);
  const y = clamp(event.clientY - drag.y, 48);
  drag.photo.style.translate = x + 'px ' + y + 'px';
});
for (const name of ['pointerup','pointercancel','lostpointercapture']) {
  desk.addEventListener(name, event => {
    if (event.pointerId === drag?.id) releasePhoto();
  });
}
window.addEventListener('blur', releasePhoto);

for (const cover of document.querySelectorAll('.project-thumb')) {
  cover.addEventListener('pointermove', event => {
    if (!interactive.matches || event.pointerType !== 'mouse') return;
    const rect = cover.getBoundingClientRect();
    cover.style.setProperty('--x', event.clientX - rect.left + 'px');
    cover.style.setProperty('--y', event.clientY - rect.top + 'px');
  });
}

// Reveal once on entry. Content stays visible if scripting is unavailable.
if ('IntersectionObserver' in window && Element.prototype.animate) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!reduceMotion.matches) {
        entry.target.animate(
          [{opacity: .45, transform: 'translateY(18px)'}, {opacity: 1, transform: 'none'}],
          {duration: 580, easing: 'cubic-bezier(.2,.75,.25,1)', fill:'backwards',
           delay: entry.target.previousElementSibling && innerWidth > 900 ? 100 : 0}
        );
      }
    }
  }, {threshold: .12});
  document.querySelectorAll('.paper, .practice-grid article').forEach(item => observer.observe(item));
}
