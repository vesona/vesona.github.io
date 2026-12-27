// The music's controls in the desktop and phone views. The music itself is the site's own soundtrack, so it carries on
// across a switch, with one copy and the same volume.
import { music } from './soundtrack';

export { hear, music } from './soundtrack';

export function musicControls() {
  const el = document.createElement('div');
  el.className = 'os-music';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Music');
  el.innerHTML = '<button type="button"></button><button type="button">Next</button><input type="range" min="0" max="100" aria-label="Music volume">';
  const [play, next] = el.querySelectorAll('button');
  const volume = el.querySelector('input')!;
  play.onclick = () => music.toggle();
  next.onclick = () => music.next();
  volume.oninput = () => music.setVolume(volume.valueAsNumber);
  const show = () => {
    if (!el.isConnected) return document.removeEventListener('vesona-music', show);
    play.textContent = music.on ? 'Pause music' : 'Play music';
    // Next and the volume appear once it plays, as in the site's header.
    next.hidden = volume.hidden = !music.on;
    volume.value = String(music.volume);
  };
  document.addEventListener('vesona-music', show);
  queueMicrotask(show);
  return el;
}
