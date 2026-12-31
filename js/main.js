import { categories, videos, configs, palettes } from './data.js';
import { icons, stamens } from './art.js?v=2';
import { still, seen, title, wave, bloom, recolor, start } from './build.js?v=2';

const $ = (query) => document.querySelector(query);
const root = document.documentElement;
const make = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

/* ----- Videos: loaded and played only while they are on screen ----- */
const watcher = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) target.pause();
    else {
      if (!target.src) target.src = target.dataset.src;
      target.play().catch(() => {});
    }
  }
}, { rootMargin: '80px' });

function video(file, name) {
  const node = make('video', { muted: true, loop: true, playsInline: true, preload: 'none', controls: still });
  node.dataset.src = `videos/${file}`;
  node.setAttribute('aria-label', name);
  if (!still) watcher.observe(node);
  else node.src = node.dataset.src;
  return node;
}

function slot(name, file, caption = '', empty = 'Video coming soon') {
  const frame = make('div', { className: 'frame' });
  if (file) frame.append(video(file, name));
  else {
    frame.classList.add('empty');
    frame.append(make('div', {}, make('b', { textContent: name }), make('span', { textContent: empty })));
  }
  seen(frame);
  const figure = make('figure', { className: 'slot' }, frame);
  if (caption) figure.append(make('figcaption', { textContent: caption }));
  return figure;
}
for (const place of document.querySelectorAll('[data-slot]')) place.append(slot(place.dataset.slot, videos[place.dataset.slot]));

/* ----- Color: everything follows two values ----- */
const swatches = $('#swatches');
function paint(first, second = shift(first)) {
  root.style.setProperty('--accent', first);
  root.style.setProperty('--accent2', second);
  const light = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  recolor('#' + [1, 3, 5].map((i) => Math.round(parseInt(first.slice(i, i + 2), 16) * 0.5 + 127).toString(16).padStart(2, '0')).join(''));
  root.style.setProperty('--on', (light(first) + light(second)) / 2 > 0.3 ? '#17101f' : '#fff');
  for (const button of document.querySelectorAll('[data-paint]')) button.setAttribute('aria-pressed', button.dataset.paint === first + second);
}
/* The same color, a little further on the wheel */
function shift(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b), s = max && d / max;
  let h = !d ? 0 : max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d;
  h = (h - 0.55 + 6) % 6;
  const part = (n) => { const k = (n + h) % 6; return max * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))); };
  return '#' + [5, 3, 1].map((n) => Math.round(part(n) * 255).toString(16).padStart(2, '0')).join('');
}
for (const [name, color] of [['Purple', '#9a33f5'], ['Pink', '#f5409f'], ['Red', '#f0364a'], ['Orange', '#ff8a2a'], ['Green', '#22c47a'], ['Blue', '#2f8cff']]) {
  const button = make('button', { type: 'button', title: name, onclick: (e) => wave(e, () => paint(color)) });
  button.setAttribute('aria-label', name);
  button.dataset.paint = color + shift(color);
  button.style.setProperty('--c', color);
  swatches.append(button);
}
const picker = make('input', { type: 'color', value: '#9a33f5', oninput: () => paint(picker.value) });
picker.setAttribute('aria-label', 'Any color');
swatches.append(make('label', { title: 'Any color' }, picker));
paint('#9a33f5');

/* ----- Hero cat ----- */
const cat = $('.cat');
const aim = (e) => {
  const box = cat.getBoundingClientRect();
  cat.style.setProperty('--x', `${e.clientX - box.left}px`);
  cat.style.setProperty('--y', `${e.clientY - box.top}px`);
};
cat.addEventListener('pointerenter', aim);
cat.addEventListener('click', (e) => {
  if (e.detail) aim(e);
  cat.setAttribute('aria-pressed', cat.getAttribute('aria-pressed') !== 'true');
});

/* ----- Orbit ----- */
const orbit = $('.orbit');
$('.stamens').innerHTML = stamens;
const count = categories.length, turn = (Math.PI * 2) / count;
let chosen = 2, angle = chosen, moving = 0, last = 0;
const planets = categories.map((category, i) => {
  const node = make('button', { className: 'planet', type: 'button', id: `tab-${i}` });
  node.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[category.icon]}</svg><span>${category.name}</span>`;
  node.setAttribute('role', 'tab');
  node.setAttribute('aria-controls', 'panel');
  node.addEventListener('click', () => { if (!dragged) choose(i); });
  orbit.append(node);
  return node;
});
/* Read once: asking for a size in the middle of a movement makes the browser lay out the page again */
let room = orbit.clientWidth;
function place() {
  const wide = Math.min(room * 0.42, 400) * (0.1 + 0.9 * spread), small = room < 700;
  planets.forEach((node, i) => {
    const a = (i - angle) * turn, near = (Math.cos(a) + 1) / 2;
    const x = Math.sin(a) * wide, y = (small ? 6 : 10) + (near - 0.36) * (small ? 160 : 215) * spread;
    node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${((0.42 + 0.58 * near ** 1.5) * (0.2 + 0.8 * spread)).toFixed(3)})`;
    node.style.opacity = ((0.12 + 0.88 * near ** 1.4) * Math.min(1, spread * 1.4)).toFixed(3);
    node.style.zIndex = near > 0.45 ? 2 + Math.round(near * 10) : 0;
    let off = Math.abs((((i - angle) % count) + count) % count);
    off = Math.min(off, count - off);
    const lit = Math.max(0, 1 - off * 1.6).toFixed(2);
    if (lit !== node.lit) node.style.setProperty('--lit', node.lit = lit);
  });
}
function spin(now) {
  const step = Math.min((now - last) / 1000, 0.05);
  last = now;
  angle += (goal - angle) * (1 - Math.exp(-step * 9));
  if (Math.abs(goal - angle) < 0.001) angle = goal;
  const wanted = bloom.open ? 1 : 0;
  spread += (wanted - spread) * (1 - Math.exp(-step * 5));
  if (Math.abs(wanted - spread) < 0.002) spread = wanted;
  place();
  moving = angle === goal && spread === wanted ? 0 : requestAnimationFrame(spin);
}
let goal = chosen, spread = still ? 1 : 0;
bloom.change = () => {
  orbit.classList.toggle('open', bloom.open);
  // The categories turn as they leave the center
  if (bloom.open) angle = goal - 1.6;
  go();
};
orbit.classList.toggle('open', bloom.open);
function go() {
  if (still) { angle = goal; place(); return; }
  if (!moving) { last = performance.now(); moving = requestAnimationFrame(spin); }
}
function choose(i, focus) {
  let way = (((i - goal) % count) + count) % count;
  if (way > count / 2) way -= count;
  goal = Math.round(goal + way);
  go();
  show(((i % count) + count) % count);
  if (focus) planets[chosen].focus({ preventScroll: true });
}
let grab = null, dragged = false;
orbit.addEventListener('pointerdown', (e) => { grab = { x: e.clientX, from: goal, id: e.pointerId }; dragged = false; });
orbit.addEventListener('pointermove', (e) => {
  if (!grab || e.pointerId !== grab.id) return;
  const move = e.clientX - grab.x;
  if (!dragged && Math.abs(move) > 6) { dragged = true; orbit.setPointerCapture(e.pointerId); orbit.classList.add('drag'); }
  if (dragged) { goal = grab.from - move / 130; go(); }
});
const drop = () => {
  if (!grab) return;
  grab = null;
  orbit.classList.remove('drag');
  if (dragged) { goal = Math.round(goal); go(); show(((goal % count) + count) % count); }
};
orbit.addEventListener('pointerup', drop);
orbit.addEventListener('pointercancel', drop);
orbit.addEventListener('keydown', (e) => {
  const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (way) { e.preventDefault(); choose(chosen + way, true); }
});

function show(i) {
  chosen = i;
  const category = categories[i];
  planets.forEach((node, n) => { node.setAttribute('aria-selected', n === i); node.tabIndex = n === i ? 0 : -1; });
  const ready = category.modules.filter((module) => !module.soon).length, soon = category.modules.length - ready;
  title($('#cat-name'), category.name);
  $('#cat-text').textContent = category.text;
  $('#cat-count').textContent = [ready && `${ready} module${ready > 1 ? 's' : ''}`, soon && `${soon} in progress`].filter(Boolean).join(', ');
  for (const node of $('.orbit-title').children) { node.style.animation = 'none'; void node.offsetWidth; node.style.animation = ''; }
  const list = $('#list');
  list.replaceChildren(...category.modules.map((module, n) => {
    const name = make('b', { textContent: module.name });
    if (module.soon) name.append(make('i', { textContent: 'in progress' }));
    const button = make('button', { type: 'button', className: module.soon ? 'soon' : '' }, name, make('small', { textContent: module.text }));
    const pick = () => {
      if (button.getAttribute('aria-current') === 'true') return;
      for (const other of list.querySelectorAll('button')) other.removeAttribute('aria-current');
      button.setAttribute('aria-current', 'true');
      $('#viewer').replaceChildren(slot(module.name, module.video, module.text, module.soon ? 'Module in progress' : undefined));
    };
    button.addEventListener('click', pick);
    button.addEventListener('focus', pick);
    button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(); });
    button.pick = pick;
    const row = make('li', {}, button);
    row.style.setProperty('--i', Math.min(n, 14));
    return row;
  }));
  list.querySelector('button').pick();
}
show(chosen);
place();
addEventListener('resize', () => { room = orbit.clientWidth; place(); });

/* ----- HUD playground: same rules as the editor in game ----- */
const play = $('#play');
const stats = { fps: 'FPS', clock: '', cps: 'CPS', pointer: 'XY' };
const nodes = Object.fromEntries(Object.entries(stats).map(([key, label]) => {
  const value = make('b', { textContent: '0' });
  const node = make('div', { className: 'stat' }, value);
  if (label) node.append(make('span', { textContent: label }));
  node.dataset.key = key;
  node.value = value;
  return [key, node];
}));
let groups = [];
const clamp = (v, max) => Math.max(8, Math.min(v, max - 8));
function put(group, x, y) {
  group.x = clamp(x, play.clientWidth - group.offsetWidth);
  group.y = clamp(y, play.clientHeight - group.offsetHeight);
  group.style.transform = `translate(${group.x}px, ${group.y}px)`;
}
function group(keys, x, y) {
  const node = make('div', { className: 'group', tabIndex: 0 }, ...keys.map((key) => nodes[key]));
  node.setAttribute('role', 'group');
  node.setAttribute('aria-label', 'HUD element, move with the arrow keys');
  play.append(node);
  groups.push(node);
  put(node, x, y);
  node.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    node.setPointerCapture(e.pointerId);
    node.classList.remove('glide');
    node.classList.add('drag');
    node.hold = { x: e.clientX - node.x, y: e.clientY - node.y };
  });
  node.addEventListener('pointermove', (e) => {
    if (!node.hold) return;
    put(node, e.clientX - node.hold.x, e.clientY - node.hold.y);
    mark(target(node));
  });
  const release = () => {
    if (!node.hold) return;
    node.hold = null;
    node.classList.remove('drag');
    const found = target(node);
    mark(null);
    if (found) merge(node, found);
  };
  node.addEventListener('pointerup', release);
  node.addEventListener('pointercancel', release);
  const pull = (e) => {
    e.preventDefault();
    const box = play.getBoundingClientRect();
    split(node, document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.classList.contains('stat')), e.clientY - box.top);
  };
  node.addEventListener('contextmenu', pull);
  node.addEventListener('dblclick', pull);
  node.addEventListener('keydown', (e) => {
    const move = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (!move) return;
    e.preventDefault();
    put(node, node.x + move[0], node.y + move[1]);
  });
  return node;
}
function target(node) {
  for (const other of groups) {
    if (other === node || Math.abs(other.y - node.y) > 30) continue;
    if (node.offsetWidth + other.offsetWidth > play.clientWidth - 16) continue;
    const gap = Math.max(other.x - node.x - node.offsetWidth, node.x - other.x - other.offsetWidth);
    if (gap < 26) return { other, side: node.x + node.offsetWidth / 2 < other.x + other.offsetWidth / 2 ? 'left' : 'right' };
  }
  return null;
}
function mark(found) {
  for (const node of groups) node.classList.remove('left', 'right');
  if (found) found.other.classList.add(found.side);
}
function merge(node, { other, side }) {
  const x = side === 'left' ? other.x - node.offsetWidth : other.x;
  if (side === 'left') other.prepend(...node.children);
  else other.append(...node.children);
  groups = groups.filter((n) => n !== node);
  node.remove();
  other.classList.add('glide');
  put(other, x, other.y);
}
function split(node, stat, y) {
  if (!stat || node.children.length < 2) return;
  const x = node.x + stat.offsetLeft;
  const free = group([stat.dataset.key], x, y > play.clientHeight / 2 ? node.y - 64 : node.y + 64);
  free.classList.add('glide');
  put(node, node.x, node.y);
}
function reset() {
  for (const node of groups) node.remove();
  groups = [];
  const small = play.clientWidth < 600;
  group(['fps', 'clock'], small ? 16 : 40, 40);
  group(['cps'], small ? 60 : 330, small ? 130 : 110);
  group(['pointer'], small ? 130 : 130, small ? 210 : 220);
}
reset();

/* The first time, a hand shows how two elements merge */
const hand = make('div', { className: 'hand' });
hand.setAttribute('aria-hidden', 'true');
hand.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 2.5l14 11.2-6.6.9 3.7 6.6-2.9 1.6-3.6-6.7L5 20.6z"/></svg>';
let shown = false;
const glide = (time, frame) => new Promise((done) => {
  const from = performance.now();
  requestAnimationFrame(function run(now) {
    const t = Math.max(0, Math.min(1, (now - from) / time));
    if (!shown) frame(t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
    if (t < 1 && !shown) requestAnimationFrame(run);
    else done();
  });
});
const stop = () => { shown = true; hand.remove(); mark(null); for (const node of groups) if (!node.hold) node.classList.remove('drag'); };
async function demo() {
  await glide(1500, () => {});
  const [bar, node] = groups;
  if (shown || !node) return;
  play.append(hand);
  const at = (x, y) => { hand.style.transform = `translate(${x}px, ${y}px)`; };
  const x0 = play.clientWidth * 0.72, y0 = play.clientHeight * 0.62, x1 = node.x + node.offsetWidth * 0.5, y1 = node.y + 28;
  await glide(900, (t) => at(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t));
  if (shown) return;
  hand.classList.add('press');
  node.classList.add('drag');
  const nx = node.x, ny = node.y, tx = bar.x + bar.offsetWidth + 10, ty = bar.y + 3;
  await glide(1100, (t) => {
    put(node, nx + (tx - nx) * t, ny + (ty - ny) * t);
    at(node.x + node.offsetWidth * 0.5, node.y + 28);
    mark(target(node));
  });
  if (shown) return;
  await glide(260, () => {});
  if (shown) return;
  const found = target(node);
  mark(null);
  node.classList.remove('drag');
  if (found) merge(node, found);
  hand.classList.remove('press');
  hand.classList.add('gone');
  await glide(500, () => {});
  stop();
}
play.addEventListener('pointerdown', stop, { capture: true });
play.addEventListener('keydown', stop, { capture: true });
play.addEventListener('seen', () => { if (!still) demo(); });

$('#reset').addEventListener('click', reset);
addEventListener('resize', () => groups.forEach((node) => put(node, node.x, node.y)));
play.addEventListener('pointermove', (e) => {
  const box = play.getBoundingClientRect();
  nodes.pointer.value.textContent = `${Math.round(e.clientX - box.left)} ${Math.round(e.clientY - box.top)}`;
});
let clicks = [];
play.addEventListener('pointerdown', () => clicks.push(performance.now()));

/* The real layout of the keyboard when the browser tells it */
const keys = { KeyW: 'W', KeyA: 'A', KeyS: 'S', KeyD: 'D', Space: '' };
const caps = Object.fromEntries(Object.entries(keys).map(([code, text]) => [code, make('i', { textContent: text })]));
$('#keys').append(...Object.values(caps));
Object.values(caps).forEach((cap, i) => cap.style.setProperty('--i', i));
navigator.keyboard?.getLayoutMap?.().then((map) => {
  for (const code of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) caps[code].textContent = (map.get(code) || keys[code]).toUpperCase();
}).catch(() => {});
addEventListener('keydown', (e) => caps[e.code]?.classList.add('on'));
addEventListener('keyup', (e) => caps[e.code]?.classList.remove('on'));
addEventListener('blur', () => Object.values(caps).forEach((cap) => cap.classList.remove('on')));

let frames = 0, since = performance.now(), visible = false;
const beat = (now) => { frames++; if (visible) requestAnimationFrame(beat); };
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting && !visible) { visible = true; frames = 0; since = performance.now(); requestAnimationFrame(beat); }
  else visible = entry.isIntersecting;
}).observe(play);
const tick = () => {
  if (!visible) return;
  const now = performance.now();
  nodes.fps.value.textContent = Math.round((frames * 1000) / (now - since));
  frames = 0; since = now;
  clicks = clicks.filter((t) => now - t < 1000);
  nodes.cps.value.textContent = clicks.length;
  clock();
};
const clock = () => { nodes.clock.value.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
clock();
setInterval(tick, 500);

/* ----- Configs ----- */
const bands = $('#bands');
configs.forEach((config, i) => {
  const [a, b] = config.colors;
  const node = make('button', { className: 'band', type: 'button' }, make('div', {}, make('b', { textContent: config.name }), make('small', { textContent: config.video ? config.text : `${config.text}. Video coming soon.` })));
  if (config.video) node.prepend(video(config.video, config.name));
  node.style.setProperty('--a', a);
  node.style.setProperty('--b', b);
  node.setAttribute('aria-expanded', i === 0);
  node.style.setProperty('--i', i);
  node.addEventListener('click', (e) => {
    for (const other of bands.children) other.setAttribute('aria-expanded', other === node);
    wave(e, () => paint(b, a));
  });
  bands.append(node);
});
$('#palette-count').textContent = palettes.length;
$('#palettes').append(...palettes.map(([name, a, b], i) => {
  const node = make('button', { type: 'button', textContent: name, onclick: (e) => wave(e, () => (a === b ? paint(a) : paint(a, b))) });
  node.style.setProperty('--i', i);
  node.dataset.paint = a + (a === b ? shift(a) : b);
  node.setAttribute('aria-pressed', false);
  node.style.setProperty('--a', a);
  node.style.setProperty('--b', b);
  return node;
}));

/* ----- Scroll: black menu to colored world, and the current section ----- */
const links = [...document.querySelectorAll('nav a')];
const parts = links.map((link) => $(link.getAttribute('href')));
const steps = document.querySelectorAll('.setup li');
/* Only what fades with the scroll: on the root, every element would be computed again */
const fading = document.querySelectorAll('.world, .bar, .hero-text');
let waiting = false, inside = -1;
const onScroll = () => {
  waiting = false;
  const now = Math.max(0, Math.min(1, scrollY / (innerHeight * 0.75) - 0.15)).toFixed(3);
  // Sizes first, changes after
  const at = parts.findLastIndex((part) => part.getBoundingClientRect().top < innerHeight * 0.4);
  const reached = [...steps].filter((step) => step.getBoundingClientRect().top < innerHeight * 0.74);
  for (const step of reached) step.classList.add('lit');
  if (now !== inside) for (const node of fading) node.style.setProperty('--in', inside = now);
  links.forEach((link, i) => link.classList.toggle('here', i === at));
};
addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* ----- Everything that builds itself ----- */
for (const node of document.querySelectorAll('.intro h2')) title(node);
for (const node of document.querySelectorAll('h2, .intro p, .theme, .play, .bands, .colors, .list, .orbit-title, .setup dl, footer .word')) seen(node);
document.querySelectorAll('.swatches > *').forEach((node, i) => node.style.setProperty('--i', i));
document.querySelectorAll('.setup dl div').forEach((node, i) => node.style.setProperty('--i', i));
start();
