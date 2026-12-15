// A small music box. No audio or downloads until the visitor opts in.
const sound = document.querySelector('.sound');
let audio;
let master;
let beat;
let step = 0;
const melody = [76, 79, 83, 81, 74, 79, 78, 74, 72, 76, 79, 83, 81, 79, 74, 71];

function chime(note, duration = 1.3, delay = 0) {
  if (!audio || audio.state !== 'running' || sound.getAttribute('aria-pressed') !== 'true') return;
  const start = audio.currentTime + delay;
  const bell = audio.createOscillator();
  const volume = audio.createGain();
  bell.frequency.value = 440 * 2 ** ((note - 69) / 12);
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(1, start + .02);
  volume.gain.exponentialRampToValueAtTime(.0001, start + duration);
  bell.connect(volume).connect(master);
  bell.start(start);
  bell.stop(start + duration);
}
function playBar() {
  const bass = [48, 43, 45, 41][Math.floor(step / 4)];
  chime(bass, 4);
  chime(bass + 7, 3, .42);
  for (let i = 0; i < 4; i++) chime(melody[step+i], 2.6, i * .85);
  step = (step + 4) % melody.length;
}

async function toggleSound() {
  if (sound.disabled) return;
  sound.disabled = true;
  const on = sound.getAttribute('aria-pressed') !== 'true';
  try {
    if (!audio || audio.state === 'closed') {
      audio = new AudioContext();
      master = audio.createGain();
      master.gain.value = .052;
      master.connect(audio.destination);
    }
    if (on) {
      await audio.resume();
      if (document.hidden) {
        await audio.close();
        return;
      }
    } else {
      await audio.close();
    }
    sound.setAttribute('aria-pressed', on);
    sound.title = on ? 'Sound on' : 'Sound off';
    sound.setAttribute('aria-label', sound.title);
    sound.querySelector('.caption').textContent = sound.title;
    clearInterval(beat);
    if (on) {
      playBar();
      beat = setInterval(playBar, 4200);
    }
  } catch {
    clearInterval(beat);
    sound.hidden = true;
  } finally {
    sound.disabled = false;
  }
}
if (window.AudioContext) {
  sound.hidden = false;
  sound.addEventListener('click', toggleSound);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && sound.getAttribute('aria-pressed') === 'true') toggleSound();
  });
  cat.addEventListener('click', () => { chime(83, .32); chime(88, .48, .09); });
  house.addEventListener('click', () => chime(island.classList.contains('lit') ? 79 : 67));
  tree.addEventListener('click', () => [76,79,83,86,88].forEach((note, i) => chime(note, 1, i*.095)));
  times.forEach((button, i) => button.addEventListener('click', () => chime([79,76,72][i])));
}
