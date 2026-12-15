const root = document.documentElement;
const sky = document.querySelector('.sky');
const island = document.querySelector('.island');
const house = island.querySelector('.house');
const tree = island.querySelector('.tree');
const cat = island.querySelector('.cat');
const motion = document.querySelector('.motion');
const times = document.querySelectorAll('[data-time]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clock = document.querySelector('#local');
const baltimore = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit'
});

function showTime() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = baltimore.format(now);
}
showTime();
setInterval(showTime, 10000);

let moving = false;
function setMotion(enabled) {
  moving = enabled;
  root.classList.toggle('moving', enabled);
  motion.title = enabled ? 'Pause motion' : 'Play motion';
  motion.setAttribute('aria-label', motion.title);
}
setMotion(!reduce.matches);
reduce.addEventListener('change', () => setMotion(!reduce.matches));
motion.addEventListener('click', () => setMotion(!moving));

function setLights(on) {
  island.classList.toggle('lit', on);
  house.setAttribute('aria-pressed', on);
}

function setSky(time) {
  if (time === root.dataset.sky) return;
  // Fade the previous sky behind the scenery without freezing the controls.
  if (moving) {
    const fade = document.createElement('div');
    fade.className = 'fade';
    fade.style.backgroundImage = getComputedStyle(sky).backgroundImage;
    sky.prepend(fade);
    fade.animate([{opacity: 1}, {opacity: 0}], { duration: 650, easing: 'ease-out' })
      .finished.then(() => fade.remove());
  }
  root.dataset.sky = time;
  setLights(time === 'night');
  for (const button of times) {
    button.setAttribute('aria-pressed', button.dataset.time === time);
  }
  for (const sprite of document.querySelectorAll('.cloud, .bank')) {
    const name = sprite.classList.contains('cloud') ? 'cloud' : 'bank';
    sprite.src = `assets/sky/${name}${time === 'day' ? '' : '-' + time}.png`;
  }
  document.querySelector('meta[name="theme-color"]').content =
    getComputedStyle(sky).getPropertyValue('--zenith').trim();
}
for (const button of times) {
  button.addEventListener('click', () => setSky(button.dataset.time));
}
document.querySelector('.controls').hidden = false;
