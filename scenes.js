// Playback and the MP4 link remain available without scripting.
(() => {
  const film = document.querySelector('#film video');
  const moments = document.querySelector('#film ul');
  const toggle = document.querySelector('#film .film-toggle');
  const sound = document.querySelector('#film .film-sound');
  if (!film || !moments || !toggle || !sound) return;
  let cue = null;
  function seek() {
    if (cue !== null && film.readyState > 0) {
      film.currentTime = cue;
      cue = null;
    }
  }
  function sync() {
    toggle.textContent = film.ended ? 'Replay film' : film.paused ? (film.currentTime ? 'Resume' : 'Play full film') : 'Pause';
    sound.textContent = film.muted ? 'Unmute' : 'Mute';
  }
  function play() {
    film.play().catch(() => { sync(); film.focus(); });
  }
  film.addEventListener('loadedmetadata', seek);
  film.addEventListener('playing', () => film.classList.add('started'));
  for (const event of ['play', 'pause', 'ended', 'volumechange']) film.addEventListener(event, sync);
  toggle.addEventListener('click', () => film.paused ? play() : film.pause());
  sound.addEventListener('click', () => { film.muted = !film.muted; });
  moments.addEventListener('click', event => {
    const button = event.target.closest('button[data-second]');
    if (!button) return;
    cue = Number(button.dataset.second);
    seek();
    play();
    film.scrollIntoView({block: 'nearest'});
  });
  sync();
  toggle.hidden = sound.hidden = moments.hidden = false;
})();
