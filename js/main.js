import { categories, scenes, configs, palettes, slug } from './data.js?v=4';
import { icons, flower } from './art.js?v=4';

const $ = (query) => document.querySelector(query);
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const make = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

/* ----- Previews: whatever is in previews/ under the right name, played only while on screen ----- */
const REPO = 'meumych/meumy-client', TYPES = ['mp4', 'webm', 'webp', 'gif', 'png', 'jpg', 'jpeg'];
const isVideo = (file) => /\.(mp4|webm)$/i.test(file);

/* GitHub gives the list of the folder. Without it, js/previews.js, written with the list in previews/README.md, is used */
const files = fetch(`https://api.github.com/repos/${REPO}/contents/previews`, { signal: AbortSignal.timeout?.(4000) })
  .then((answer) => (answer.ok ? answer.json() : Promise.reject(answer.status)))
  .then((list) => list.map((file) => file.name))
  .catch(() => import('./previews.js').then((list) => list.default))
  .then((names) => {
    const found = {};
    for (const name of names) {
      const [, base, type] = name.match(/^(.+)\.(\w+)$/) || [];
      if (!base || !TYPES.includes(type.toLowerCase())) continue;
      const key = slug(base), rank = (file) => TYPES.indexOf(file.split('.').pop().toLowerCase());
      if (!found[key] || rank(name) < rank(found[key])) found[key] = name;
    }
    return found;
  })
  .catch(() => ({}));

const watcher = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) { target.pause(); continue; }
    if (!target.src) target.src = target.dataset.src;
    target.play().catch(() => {});
  }
}, { rootMargin: '80px' });

/* Puts the preview in its place once it is really there; until then the empty place stays */
async function fill(place, key, name, done = () => {}) {
  const file = (await files)[key];
  if (!file || !place) return;
  const source = `previews/${encodeURIComponent(file)}`;
  let node;
  if (isVideo(file)) {
    node = make('video', { muted: true, loop: true, playsInline: true, preload: 'metadata', controls: still });
    node.setAttribute('aria-label', name);
    node.dataset.src = source;
    node.addEventListener('loadeddata', () => { node.classList.add('ready'); done(); }, { once: true });
    if (still) node.src = source;
  } else {
    node = make('img', { alt: name, loading: 'lazy', decoding: 'async' });
    node.addEventListener('load', () => { node.classList.add('ready'); done(); }, { once: true });
    node.src = source;
  }
  node.className = 'preview';
  node.addEventListener('error', () => node.remove());
  place.prepend(node);
  if (isVideo(file) && !still) watcher.observe(node);
}

function slot(key, name, caption = '', empty = 'Preview coming soon') {
  const frame = make('div', { className: 'frame empty' }, make('div', {}, make('b', { textContent: name }), make('span', { textContent: empty })));
  fill(frame, key, name, () => frame.classList.remove('empty'));
  const figure = make('figure', { className: 'slot' }, frame);
  if (caption) figure.append(make('figcaption', { textContent: caption }));
  return figure;
}
for (const place of document.querySelectorAll('[data-slot]')) place.append(slot(place.dataset.slot, scenes[place.dataset.slot]));

/* ----- Color: everything follows two values ----- */
const swatches = $('#swatches');
function paint(first, second = shift(first)) {
  root.style.setProperty('--accent', first);
  root.style.setProperty('--accent2', second);
  const light = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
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
  const button = make('button', { type: 'button', title: name, onclick: () => paint(color) });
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
$('.flower').innerHTML = flower();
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
function place() {
  const wide = Math.min(orbit.clientWidth * 0.42, 400), small = orbit.clientWidth < 700;
  planets.forEach((node, i) => {
    const a = (i - angle) * turn, near = (Math.cos(a) + 1) / 2;
    const x = Math.sin(a) * wide, y = (small ? 6 : 10) + (near - 0.36) * (small ? 160 : 215);
    node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(0.42 + 0.58 * near ** 1.5).toFixed(3)})`;
    node.style.opacity = (0.12 + 0.88 * near ** 1.4).toFixed(3);
    node.style.zIndex = near > 0.45 ? 2 + Math.round(near * 10) : 0;
    let off = Math.abs((((i - angle) % count) + count) % count);
    off = Math.min(off, count - off);
    node.style.setProperty('--lit', Math.max(0, 1 - off * 1.6).toFixed(3));
  });
}
function spin(now) {
  const step = Math.min((now - last) / 1000, 0.05);
  last = now;
  angle += (goal - angle) * (1 - Math.exp(-step * 9));
  if (Math.abs(goal - angle) < 0.001) angle = goal;
  place();
  moving = angle === goal ? 0 : requestAnimationFrame(spin);
}
let goal = chosen;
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
  $('#cat-name').textContent = category.name;
  $('#cat-text').textContent = category.text;
  $('#cat-count').textContent = [ready && `${ready} module${ready > 1 ? 's' : ''}`, soon && `${soon} in progress`].filter(Boolean).join(', ');
  for (const node of $('.orbit-title').children) { node.style.animation = 'none'; void node.offsetWidth; node.style.animation = ''; }
  const list = $('#list');
  list.replaceChildren(...category.modules.map((module) => {
    const name = make('b', { textContent: module.name });
    if (module.soon) name.append(make('i', { textContent: 'in progress' }));
    const button = make('button', { type: 'button', className: module.soon ? 'soon' : '' }, name, make('small', { textContent: module.text }));
    const pick = () => {
      if (button.getAttribute('aria-current') === 'true') return;
      for (const other of list.querySelectorAll('button')) other.removeAttribute('aria-current');
      button.setAttribute('aria-current', 'true');
      $('#viewer').replaceChildren(slot(slug(module.name), module.name, module.text, module.soon ? 'Module in progress' : undefined));
    };
    button.addEventListener('click', pick);
    button.addEventListener('focus', pick);
    button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(); });
    button.pick = pick;
    return make('li', {}, button);
  }));
  list.querySelector('button').pick();
}
show(chosen);
place();
addEventListener('resize', place);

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

/* ----- Download: the .jar that is in download/, whatever its name ----- */
fetch(`https://api.github.com/repos/${REPO}/contents/download`)
  .then((answer) => (answer.ok ? answer.json() : answer.status === 404 ? [] : Promise.reject(answer.status)))
  .then((list) => list.filter((file) => /\.jar$/i.test(file.name)).sort((a, b) => b.name.localeCompare(a.name, 'en', { numeric: true }))[0])
  .then((jar) => jar && { url: jar.download_url, text: `${jar.name}, ${(jar.size / 1048576).toFixed(1)} MB` })
  /* GitHub did not answer: the page of the folder always has the right file */
  .catch(() => ({ url: `https://github.com/${REPO}/tree/main/download`, text: 'on GitHub' }))
  .then((jar) => {
    if (!jar) return;
    $('#download').href = jar.url;
    $('#download small').textContent = jar.text;
    $('#download').hidden = false;
  });

/* ----- Configs ----- */
const bands = $('#bands');
configs.forEach((config, i) => {
  const [a, b] = config.colors;
  const node = make('button', { className: 'band', type: 'button' }, make('div', {}, make('b', { textContent: config.name }), make('small', { textContent: config.text })));
  fill(node, `config-${slug(config.name)}`, config.name);
  node.style.setProperty('--a', a);
  node.style.setProperty('--b', b);
  node.setAttribute('aria-expanded', i === 0);
  node.addEventListener('click', () => {
    for (const other of bands.children) other.setAttribute('aria-expanded', other === node);
    paint(b, a);
  });
  bands.append(node);
});
$('#palette-count').textContent = palettes.length;
$('#palettes').append(...palettes.map(([name, a, b]) => {
  const node = make('button', { type: 'button', textContent: name, onclick: () => (a === b ? paint(a) : paint(a, b)) });
  node.dataset.paint = a + (a === b ? shift(a) : b);
  node.setAttribute('aria-pressed', false);
  node.style.setProperty('--a', a);
  node.style.setProperty('--b', b);
  return node;
}));

/* ----- Scroll: black menu to colored world, and the current section ----- */
const links = [...document.querySelectorAll('nav a')];
const parts = links.map((link) => $(link.getAttribute('href')));
let waiting = false;
const onScroll = () => {
  waiting = false;
  root.style.setProperty('--in', Math.max(0, Math.min(1, scrollY / (innerHeight * 0.75) - 0.15)).toFixed(3));
  const at = parts.findLastIndex((part) => part.getBoundingClientRect().top < innerHeight * 0.4);
  links.forEach((link, i) => link.classList.toggle('here', i === at));
};
addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* ----- Dust that drifts away from the pointer ----- */
const canvas = $('.dust'), pen = canvas.getContext('2d');
let motes = [], mouse = { x: -999, y: -999 }, before = 0;
function size() {
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  const wanted = Math.min(70, Math.round((innerWidth * innerHeight) / 17000));
  while (motes.length < wanted) motes.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 0.5 + Math.random() * 1.2, a: 0.15 + Math.random() * 0.5, vx: 0, vy: 0, up: 3 + Math.random() * 9, t: Math.random() * 7 });
  motes.length = wanted;
  if (still) draw(0);
}
function draw(step) {
  pen.clearRect(0, 0, innerWidth, innerHeight);
  pen.fillStyle = '#fff';
  for (const p of motes) {
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < 130 && d > 0) { const f = (1 - d / 130) * 240 * step; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
    const calm = Math.exp(-step * 1.8);
    p.vx *= calm; p.vy *= calm; p.t += step;
    p.x = (p.x + (p.vx + Math.sin(p.t * 0.6) * 5) * step + innerWidth) % innerWidth;
    p.y = (p.y + (p.vy - p.up) * step + innerHeight) % innerHeight;
    pen.globalAlpha = p.a * (0.7 + 0.3 * Math.sin(p.t * 1.3));
    pen.beginPath();
    pen.arc(p.x, p.y, p.r, 0, 7);
    pen.fill();
  }
}
size();
addEventListener('resize', size);
if (!still) {
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
  requestAnimationFrame(function loop(now) {
    draw(Math.min((now - before) / 1000, 0.05));
    before = now;
    requestAnimationFrame(loop);
  });
}
