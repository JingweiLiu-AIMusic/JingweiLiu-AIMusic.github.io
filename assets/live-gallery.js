(() => {
  const viewer = document.querySelector('.photo-viewer');
  if (!viewer?.showModal) return;
  const photos = [...document.querySelectorAll('#tecomeko .stage-photo')];
  const image = viewer.querySelector('img');
  const counter = viewer.querySelector('.photo-count');
  let active = 0;

  function show(index) {
    active = (index + photos.length) % photos.length;
    const photo = photos[active];
    image.src = photo.href;
    image.alt = photo.querySelector('img').alt;
    counter.textContent = (active + 1) + ' / ' + photos.length;
  }

  photos.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    });
  });

  viewer.querySelector('.photo-close').onclick = () => viewer.close();
  viewer.querySelector('.photo-prev').onclick = () => show(active - 1);
  viewer.querySelector('.photo-next').onclick = () => show(active + 1);
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(active + 1);
    if (event.key === 'ArrowLeft') show(active - 1);
  });

  let start;
  image.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  image.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) show(active + (dx < 0 ? 1 : -1));
  }, {passive: true});
})();
