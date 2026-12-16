(() => {
  const viewer = document.querySelector('#image-viewer');
  const image = document.querySelector('#viewer-image');
  const title = document.querySelector('#viewer-title');
  const zoom = document.querySelector('#viewer-zoom');
  let previousFocus;
  function resetZoom() { viewer.classList.remove('is-zoomed'); zoom.textContent = 'Zoom in'; zoom.setAttribute('aria-pressed', 'false'); }
  document.querySelectorAll('.zoomable').forEach(link => {
    link.addEventListener('click', event => {
      if (!viewer.showModal) return;
      event.preventDefault(); previousFocus = link;
      image.src = link.href; image.alt = link.querySelector('img').alt;
      title.textContent = image.alt; resetZoom(); viewer.showModal();
    });
  });
  document.querySelector('#viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => { if(event.target === viewer) { const rect = viewer.getBoundingClientRect(); if(event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close(); }});
  viewer.addEventListener('close', () => { image.removeAttribute('src'); if(previousFocus) previousFocus.focus({preventScroll:true}); });
  zoom.addEventListener('click', () => { const active = viewer.classList.toggle('is-zoomed'); zoom.textContent = active ? 'Fit to screen' : 'Zoom in'; zoom.setAttribute('aria-pressed', String(active)); });
})();