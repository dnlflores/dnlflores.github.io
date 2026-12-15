const playground = island.querySelector('.playground');
const statusText = island.querySelector('.response');
const weather = sky.querySelector('.weather');

// The same little constellation on every visit.
let seed = 256;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

function particle(parent, name, x, y) {
  const el = document.createElement('i');
  el.className = name;
  el.style.left = `${x}%`;
  el.style.top = `${y}%`;
  parent.append(el);
  return el;
}

for (const [x, y, size] of [[7,43,13],[27,17,18],[45,37,22],[55,25,13],[85,13,17],[92,50,15],[39,68,13],[65,80,14]]) {
  const spark = particle(weather, 'spark', x, y);
  spark.style.width = `${size}px`;
  spark.style.animationDelay = `${-4 * random()}s`;
}
for (let i = 0; i < 74; i++) {
  const star = particle(weather, 'spark star', 100 * random(), 76 * random());
  star.style.width = `${1 + Math.floor(3 * random())}px`;
  star.style.animationDelay = `${-4 * random()}s`;
}
for (const [x, y, size] of [[0,0,1],[2,-2,.73],[3,1,.6]]) {
  const bird = particle(weather, 'bird', x, 21 + y);
  bird.style.scale = size;
  bird.style.animationDelay = '-17s';
}

// Animate the water, petals and chimney at the island's native pixel scale.
const canvas = island.querySelector('canvas');
const ctx = canvas.getContext('2d');
ctx?.translate(48, 42);
function rect(x, y, w, h, color, opacity) {
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function paint(t) {
  ctx.clearRect(-48, -42, canvas.width, canvas.height);
  for (let i = 0; i < 6; i++) {
    const f = (i / 6 + t * .22) % 1;
    const x = 123 - 39 * f + Math.sin(10 * f + t) * 3;
    const y = 30 - 58 * f;
    const r = Math.round(2 + 7 * f);
    rect(x - r, y - r / 2, 2*r, r, '#fffaf0', .76 * (1-f));
    rect(x - r/2, y - r, r, r, '#fffaf0', .6 * (1-f));
  }
  for (let i = 0; i < 40; i++) {
    const f = (i * .637 + t * (.6 + (i % 7) * .04)) % 1;
    const x = 113 + (i * 13) % 23;
    const y = 146 + f * 58;
    rect(x, y, 1, 1 + (i % 6), i % 4 ? '#faffff' : '#6ef4ff', 1 - f * f);
    if (i % 2) rect(x + (x < 124 ? -1 : 1) * f * 12, y + 3, 1, 1, '#eeffff', 1 - f);
  }
  for (let i = 0; i < 21; i++) {
    const f = (i * .328 + t * (.075 + i % 4 * .014)) % 1;
    const x = 145 + (i * 37) % 83 + 14 * Math.sin(i + f * 10) - f * (i%3 === 0 ? 173 : -31);
    const y = 30 + (i * 7) % 31 + 128 * f;
    rect(x, y, 1 + i%3, 1, '#ff608c', Math.sin(Math.PI * f));
    rect(x+1, y + Math.sign(Math.sin(i+t*3)), 2, 1, '#ffc6cb', Math.sin(Math.PI*f));
  }
}
let elapsed = 0;
let last = 0;
let frame;
let visible = false;
function animate(now) {
  if (now - last >= 1000 / 30) {
    elapsed += Math.min(now - last, 100) / 1000;
    paint(elapsed);
    last = now;
  }
  frame = requestAnimationFrame(animate);
}
function syncMotion() {
  cancelAnimationFrame(frame);
  if (moving && visible && !document.hidden) {
    if (!ctx) return;
    last = performance.now();
    frame = requestAnimationFrame(animate);
  } else {
    for (const element of playground.querySelectorAll('.reaction,.blossom')) element.remove();
  }
}
if (ctx) paint(0);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}).observe(sky);
document.addEventListener('visibilitychange', syncMotion);
new MutationObserver(syncMotion).observe(root, { attributes: true, attributeFilter: ['class'] });

let clearResponse;
function say(text) {
  clearTimeout(clearResponse);
  statusText.textContent = text;
  clearResponse = setTimeout(() => { statusText.textContent = ''; }, 1400);
}
function expire(element) {
  element.addEventListener('animationend', () => element.remove(), { once: true });
}
cat.addEventListener('click', () => {
  say(['Mrrp!', 'Purr...', 'Meow!'][Math.floor(random() * 3)]);
  if (!moving || playground.querySelectorAll('.reaction').length >= 15) return;
  for (const x of [-140, 0, 140]) {
    const heart = island.querySelector('.heart').cloneNode();
    heart.className = 'reaction';
    heart.style.setProperty('--x', `${x}%`);
    playground.append(heart);
    expire(heart);
  }
});
tree.addEventListener('click', () => {
  if (!moving) {
    say('Cherry blossoms!');
    return;
  }
  if (playground.querySelectorAll('.blossom').length >= 80) return;
  for (let i = 0; i < 36; i++) {
    const petal = particle(playground, 'blossom', 63 + random()*29, 10 + random()*17);
    petal.style.setProperty('--x', `${(random() - .62) * island.clientWidth * .95}px`);
    petal.style.setProperty('--fall', `${(.35 + random() * .54) * island.clientWidth}px`);
    petal.style.setProperty('--duration', `${1.5 + random() * 2.8}s`);
    expire(petal);
  }
});
house.addEventListener('click', () => setLights(!island.classList.contains('lit')));
playground.hidden = false;

const groves = document.querySelectorAll('.grove');
function parallax(x, y) {
  island.style.translate = `${x * 9}px ${y * 6}px`;
  for (const grove of groves) grove.style.translate = `${-x * 14}px ${-y * 8}px`;
}
sky.addEventListener('pointermove', event => {
  if (moving && event.pointerType === 'mouse') {
    parallax(event.clientX / innerWidth - .5, event.clientY / innerHeight - .5);
  }
});
sky.addEventListener('pointerleave', () => { if (moving) parallax(0, 0); });
