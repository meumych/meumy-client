/* Everything that puts itself together: the cat, the dots, the titles, and what appears while scrolling. */
import { shapes, petals } from './art.js?v=2';

const root = document.documentElement;
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.toggle('build', !still);
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => v * v * (3 - 2 * v);

/* ----- Seen once, built once: CSS does the rest from the "in" class ----- */
const eye = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting, boundingClientRect } of entries) {
    if (!isIntersecting && boundingClientRect.top > 0) continue;
    target.classList.add('in');
    target.dispatchEvent(new Event('seen'));
    eye.unobserve(target);
  }
}, { rootMargin: '0px 0px -14% 0px' });
export const seen = (node) => { eye.observe(node); return node; };

/* A title whose letters fly in and lock together */
export function title(node, text = node.textContent) {
  const plain = Object.assign(document.createElement('span'), { className: 'sr', textContent: text });
  const letters = document.createElement('span');
  letters.setAttribute('aria-hidden', 'true');
  let i = 0;
  text.split(' ').forEach((word, n) => {
    if (n) letters.append(' ');
    const box = Object.assign(document.createElement('span'), { className: 'w' });
    for (const letter of word) {
      const one = Object.assign(document.createElement('span'), { className: 'l', textContent: letter });
      const any = (size) => ((Math.random() - 0.5) * size).toFixed(2);
      one.style.cssText = `--dx:${any(2.6)}em;--dy:${any(2.2)}em;--dr:${any(150)}deg;--i:${i++}`;
      box.append(one);
    }
    letters.append(box);
  });
  node.replaceChildren(plain, letters);
}

/* New colors spread in a circle from the place that was pressed */
export function wave(event, change) {
  if (still || !document.startViewTransition) { change(); return; }
  const box = event.currentTarget.getBoundingClientRect();
  const x = event.detail ? event.clientX : box.left + box.width / 2, y = event.detail ? event.clientY : box.top + box.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('swap');
  const swap = document.startViewTransition(change);
  swap.ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
    { duration: 800, easing: 'cubic-bezier(.45, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
  )).catch(() => {});
  swap.finished.finally(() => root.classList.remove('swap'));
}

/* ----- The cat, in pieces: from the black menu to the heart of the flower ----- */
const hero = document.querySelector('.cat'), center = document.querySelector('.orbit-cat');
const air = document.querySelector('.pieces'), brush = air.getContext('2d');
let pieces = [], sheets = null, cell = 0, born = 0, along = 0, shown = '', ends = { a: 0, b: 1 };
export const bloom = { open: still, change() {} };

function sheet(image, filter, fade) {
  const canvas = Object.assign(document.createElement('canvas'), { width: 392, height: 452 }), c = canvas.getContext('2d');
  c.filter = filter;
  c.drawImage(image, 0, 0, 392, 452);
  if (filter !== 'none' && c.filter === undefined) {
    // Browsers without canvas filters: gray by hand
    c.globalCompositeOperation = 'saturation';
    c.fillStyle = '#000';
    c.fillRect(0, 0, 392, 452);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(image, 0, 0, 392, 452);
  }
  if (fade) {
    const g = c.createLinearGradient(0, 452 * 0.72, 0, 452 * 0.97);
    g.addColorStop(0, '#000');
    g.addColorStop(1, 'transparent');
    c.filter = 'none';
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = g;
    c.fillRect(0, 0, 392, 452);
  }
  return canvas;
}
function cut(image) {
  sheets = { gray: sheet(image, 'grayscale(1) contrast(1.05)'), color: sheet(image, 'none'), soft: sheet(image, 'none', true) };
  cell = innerWidth < 860 ? 14 : 10;
  // Read from a copy: a canvas that was read leaves the graphics card
  const data = sheet(image, 'none').getContext('2d').getImageData(0, 0, 392, 452).data;
  for (let y = 0; y < 452; y += cell) for (let x = 0; x < 392; x += cell) {
    let full = false;
    for (let v = 1; v < cell && !full; v += 3) for (let u = 1; u < cell && !full; u += 3) if (x + u < 392 && y + v < 452) full = data[((y + v) * 392 + x + u) * 4 + 3] > 20;
    if (!full) continue;
    const turn = Math.random() * 6.28, far = 0.25 + Math.random();
    pieces.push({ x, y, late: (1 - y / 452) * 0.62 + Math.random() * 0.38, late0: Math.random(), dx: Math.cos(turn) * far, dy: Math.sin(turn) * far, spin: (Math.random() - 0.5) * 7 });
  }
}
/* from and to: { x, y, w } on screen. reach: how far the pieces stray on the way */
function scatter(p, from, to, first, second, reach, order) {
  const spread = 0.55, wide = air.width / innerWidth;
  for (const s of pieces) {
    const e = smooth(clamp(p * (1 + spread) - s[order] * spread));
    const away = Math.sin(e * Math.PI) * reach, k = (from.w + (to.w - from.w) * e) / 392;
    const size = cell * k * (1 - 0.12 * Math.sin(e * Math.PI)) + 0.5;
    const x = from.x + (to.x - from.x) * e + (s.x + cell / 2) * k + s.dx * away;
    const y = from.y + (to.y - from.y) * e + (s.y + cell / 2) * k + s.dy * away * 0.7;
    if (x < -40 || y < -40 || x > innerWidth + 40 || y > innerHeight + 40) continue;
    const a = s.spin * Math.sin(e * Math.PI), c = Math.cos(a) * wide, d = Math.sin(a) * wide;
    brush.setTransform(c, d, -d, c, x * wide, y * wide);
    brush.drawImage(e < 0.5 ? first : second, s.x, s.y, cell, cell, -size / 2, -size / 2, size, size);
  }
}
/* Where things are in the page, measured when the layout changes and not at every frame */
const map = new Map();
let top = scrollY;
addEventListener('scroll', () => { top = scrollY; }, { passive: true });
const spot = (node) => { const box = map.get(node); return { x: box.x, y: box.y - top, w: box.w, h: box.h }; };
function swap(state) {
  if (state === shown) return;
  shown = state;
  root.dataset.cat = state;
  brush.setTransform(1, 0, 0, 1, 0, 0);
  brush.clearRect(0, 0, air.width, air.height);
}
function catFrame(now, step) {
  if (!sheets) return;
  const goal = clamp((top - ends.a) / (ends.b - ends.a));
  along += (goal - along) * (1 - Math.exp(-step * 9));
  if (Math.abs(goal - along) < 0.002) along = goal;
  const open = along > (bloom.open ? 0.4 : 0.62);
  if (open !== bloom.open) { bloom.open = open; bloom.change(); }
  const birth = clamp((now - born) / 1900);
  if (along === 0 && birth === 1) return swap('hero');
  if (along === 1) return swap('orbit');
  swap('air');
  brush.setTransform(1, 0, 0, 1, 0, 0);
  brush.clearRect(0, 0, air.width, air.height);
  if (along === 0) {
    // Arrival: the pieces come out of the dark
    const to = spot(hero), p = 0.5 + smooth(birth) * 0.5;
    brush.globalAlpha = clamp(birth * 2.5);
    scatter(p, to, to, sheets.gray, sheets.gray, Math.min(innerWidth * 0.45, 520), 'late0');
    brush.globalAlpha = 1;
  } else scatter(along, spot(hero), spot(center), hero.getAttribute('aria-pressed') === 'true' ? sheets.color : sheets.gray, sheets.soft, Math.min(innerWidth * 0.3, 250), 'late');
}

/* ----- The flower opens petal by petal. Each petal is painted once, then only moved ----- */
const flower = document.querySelector('.petals'), ink = flower.getContext('2d');
let leaves = [], opened = still ? 1 : 0, side = 0, painted = -1;
function grow() {
  const wanted = Math.round(flower.clientWidth * Math.min(devicePixelRatio, 2));
  if (wanted === side) return;
  side = flower.width = flower.height = wanted;
  leaves = petals.map(({ d, word, strength }) => {
    const leaf = Object.assign(document.createElement('canvas'), { width: side, height: side }), c = leaf.getContext('2d'), shape = new Path2D(d);
    c.setTransform(side / 1000, 0, 0, side / 1000, side / 2, side / 2);
    c.fillStyle = 'rgb(10 5 18 / .8)';
    c.fill(shape);
    c.save();
    c.clip(shape);
    c.fillStyle = `rgb(242 236 255 / ${strength * 0.55})`;
    c.font = '700 19px ui-monospace, Consolas, monospace';
    const line = word.repeat(Math.ceil(98 / word.length));
    for (let y = -470; y < 480; y += 24) c.fillText(line, -500, y);
    c.restore();
    c.strokeStyle = `rgb(242 236 255 / ${strength})`;
    c.lineWidth = 2.6;
    c.stroke(shape);
    return leaf;
  });
  painted = -1;
  petalFrame(0);
}
function petalFrame(step) {
  opened = clamp(opened + (bloom.open ? step / 1.6 : -step / 0.7));
  if (opened === painted) return;
  painted = opened;
  ink.setTransform(1, 0, 0, 1, 0, 0);
  ink.clearRect(0, 0, side, side);
  leaves.forEach((leaf, i) => {
    const t = clamp((opened * 1.6 - i * 0.05) / 1.0), e = 1 - (1 - t) ** 4;
    if (!t) return;
    const turn = (e - 1) * 1.1, c = Math.cos(turn) * e, d = Math.sin(turn) * e;
    ink.globalAlpha = Math.min(1, t * 3);
    ink.setTransform(c, d, -d, c, side / 2, side / 2);
    ink.drawImage(leaf, -side / 2, -side / 2);
  });
}

/* ----- Dots: dust in the air, gathered into a drawing beside each title ----- */
const canvas = document.querySelector('.dust'), pen = canvas.getContext('2d');
const places = [...document.querySelectorAll('.shape')];
let dots = [], loose = 0, active = -1, mouse = { x: -999, y: -999 }, tint = '#fff', width = 0, height = 0;

function sample(d, count) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  line.setAttribute('d', d);
  const long = line.getTotalLength();
  return Array.from({ length: count }, (_, i) => { const p = line.getPointAtLength((i / count) * long); return [p.x / 100 - 1, p.y / 100 - 1]; });
}
const total = innerWidth < 860 ? 300 : 460;
const drawings = places.map((place) => sample(shapes[place.dataset.shape], total));
for (let i = 0; i < total; i++) dots.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 0.9 + Math.random() * 1.3, a: 0.15 + Math.random() * 0.5, vx: 0, vy: 0, up: 3 + Math.random() * 9, t: Math.random() * 7, s: 0, late: (i / total) * 0.6 + Math.random() * 0.25, px: 0, py: 0, k: 0 });
dots.sort(() => Math.random() - 0.5).forEach((dot, i) => { dot.dust = i; });
dots.sort((a, b) => a.late - b.late);
let since = 0;

function dotFrame(now, step) {
  let near = -1, box = null;
  places.forEach((place, i) => {
    const b = spot(place), middle = b.y + b.h / 2;
    if (middle > height * 0.02 && middle < height * 0.86) { near = i; box = b; }
  });
  if (near !== active) {
    // Each dot leaves from where it is now
    for (const p of dots) if (p.s > 0.01) { p.x = p.px; p.y = p.py; p.s = 0; }
    if (near >= 0) tint = getComputedStyle(root).getPropertyValue('--light-now') || '#fff';
    active = near;
    since = now;
  }
  const time = (now - since) / 1000, size = box ? Math.min(box.w, box.h) / 2 : 0;
  const swing = Math.sin(now / 2600) * 0.38, flat = Math.cos(swing), drawing = drawings[active];
  pen.clearRect(0, 0, width, height);
  for (let i = 0; i < dots.length; i++) {
    const p = dots[i];
    p.t += step;
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < 130 && d > 0) { const f = (1 - d / 130) * 240 * step; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
    const calm = Math.exp(-step * 1.8);
    p.vx *= calm; p.vy *= calm;
    p.x = (p.x + (p.vx + Math.sin(p.t * 0.6) * 5) * step + width) % width;
    p.y = (p.y + (p.vy - p.up) * step + height) % height;
    let x = p.x, y = p.y, a = p.dust < loose ? p.a * (0.7 + 0.3 * Math.sin(p.t * 1.3)) : 0, r = p.r;
    if (drawing) {
      p.s = clamp((time - p.late * 1.3) / 0.95);
      const e = 1 - (1 - p.s) ** 3, [u, v] = drawing[i];
      let tx = box.x + box.w / 2 + u * size * flat, ty = box.y + box.h / 2 + v * size + u * size * swing * 0.16;
      const mx = tx - mouse.x, my = ty - mouse.y, m = Math.hypot(mx, my);
      if (m < 80 && m > 0) { const push = (1 - m / 80) ** 2 * 46; tx += (mx / m) * push; ty += (my / m) * push; }
      const bend = Math.sin(e * Math.PI) * 60;
      x += (tx - x) * e + Math.sin(p.t + i) * bend * 0.4;
      y += (ty - y) * e - bend * 0.5;
      a += (0.62 + 0.38 * Math.sin(now / 700 - i * 0.05) - a) * e;
      r += (1.15 - r) * e;
      p.px = x; p.py = y;
    }
    if (a < 0.02 || y < -5 || y > height + 5) continue;
    pen.globalAlpha = a;
    pen.fillStyle = p.s > 0.5 && drawing ? tint : '#fff';
    pen.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
export const recolor = (light) => { tint = light; root.style.setProperty('--light-now', light); };

function measure() {
  top = scrollY;
  for (const node of [hero, center, ...places]) { const b = node.getBoundingClientRect(); map.set(node, { x: b.left, y: b.top + top, w: b.width, h: b.height }); }
  const middle = map.get(center).y + map.get(center).h / 2;
  ends = { a: innerHeight * 0.04, b: Math.max(innerHeight * 0.3, middle - innerHeight * 0.53) };
  grow();
  // The address bar of a phone changes the height all the time: not worth a new canvas
  if (width === innerWidth && Math.abs(height - innerHeight) < 130) return;
  width = innerWidth;
  height = innerHeight;
  const scale = Math.min(devicePixelRatio, 2);
  for (const one of [canvas, air]) {
    // The pieces move too fast for a phone to need every pixel
    const s = one === air && width < 860 ? Math.min(scale, 1.5) : scale;
    one.width = width * s; one.height = height * s; one.style.width = `${width}px`; one.style.height = `${height}px`;
  }
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  loose = Math.min(70, Math.round((width * height) / 17000));
}
export function start() {
  measure();
  addEventListener('resize', measure);
  addEventListener('load', measure);
  new ResizeObserver(measure).observe(document.body);
  if (still) { dotFrame(1e9, 0); return; }
  const image = new Image();
  image.src = 'assets/cat.webp';
  image.decode().then(() => { cut(image); born = performance.now(); }).catch(() => { root.dataset.cat = 'plain'; bloom.open = true; bloom.change(); });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
  let before = performance.now();
  requestAnimationFrame(function loop(now) {
    const step = Math.max(0, Math.min((now - before) / 1000, 0.05));
    before = now;
    catFrame(now, step);
    petalFrame(step);
    dotFrame(now, step);
    requestAnimationFrame(loop);
  });
}
