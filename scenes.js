// Only explicit chapter choices request playback, always inside the article.
(() => {
  const moments = document.querySelector('#film ul');
  let frame = document.querySelector('#film iframe');
  if (!frame || !moments) return;
  const film = frame.src;
  moments.addEventListener('click', event => {
    const button = event.target.closest('button[data-second]');
    if (!button) return;
    const url = new URL(film);
    url.searchParams.set('start', button.dataset.second);
    url.searchParams.set('autoplay', '1');
    // A fresh frame keeps chapter jumps out of the reader’s Back history.
    const next = frame.cloneNode(false);
    next.src = url.href;
    frame.replaceWith(next);
    frame = next;
    frame.scrollIntoView({block: 'nearest'});
  });
  moments.hidden = false;
})();
