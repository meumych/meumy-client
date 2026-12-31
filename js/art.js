/* Drawings shared with the client: category icons and the flower whose petals are filled with words. */
const path = (d) => `<path d="${d}"/>`;
const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5"/>`;
const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;

export const icons = {
  layout: box(3, 3, 7, 9) + box(14, 3, 7, 5) + box(14, 12, 7, 9) + box(3, 16, 7, 5),
  wrench: path('M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'),
  globe: ring(12, 12, 10) + path('M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'),
  user: path('M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2') + ring(12, 7, 4),
  eye: path('M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z') + ring(12, 12, 3),
  wind: path('M9.59 4.59A2 2 0 1 1 11 8H2M12.59 19.41A2 2 0 1 0 14 16H2M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2'),
  swords: path('M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5L18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2'),
  sparkles: path('M11 3c.8 5 3 7.2 8 8-5 .8-7.2 3-8 8-.8-5-3-7.2-8-8 5-.8 7.2-3 8-8zM19 2v4M17 4h4') + ring(5, 19.5, 1.5),
  gear: ring(12, 12, 3) + ring(12, 12, 7) + path('M12 2.5v2.5M12 19v2.5M2.5 12h2.5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8'),
};

/* Angle (0 is up), length, width, strength, word; from back to front */
const PETALS = [
  [-27, 1, .3, .3, 'miaou'], [27, 1, .3, .3, 'pearl'], [-78, 1, .26, .3, 'aura'], [78, 1, .26, .3, 'halo'],
  [-152, .82, .3, .3, 'sprint'], [152, .82, .3, .3, 'strafe'], [-52, .92, .33, .75, 'combo'], [52, .92, .33, .75, 'dodge'],
  [-108, .84, .33, .75, 'chat'], [108, .9, .33, .75, 'pvp'], [0, .84, .36, .85, 'meumy'], [180, .5, .36, .85, 'client'],
];
const STAMENS = [[-84, .52], [-50, .42], [55, .46], [98, .62], [122, .6], [165, .56], [-165, .58], [-140, .62]];

const at = (angle, along, side = 0) => {
  const a = (angle * Math.PI) / 180;
  return [Math.sin(a) * along + Math.cos(a) * side, -Math.cos(a) * along + Math.sin(a) * side].map((v) => v.toFixed(1)).join(' ');
};
/* In a 1000 x 1000 square around 0 0 */
export const petals = PETALS.map(([angle, length, width, strength, word]) => {
  const l = length * 470, w = width * 470;
  return { word, strength, d: `M0 0C${at(angle, l * .22, -w)} ${at(angle, l * .68, -w)} ${at(angle, l)}C${at(angle, l * .68, w)} ${at(angle, l * .22, w)} 0 0Z` };
});
export const stamens = STAMENS.map(([angle, length]) => {
  const [x, y] = at(angle, length * 470).split(' ');
  return `<path class="stamen" d="M0 0Q${at(angle - 8, length * 260)} ${x} ${y}"/><circle cx="${x}" cy="${y}" r="9"/>`;
}).join('');

/* Drawings made of dots beside the titles, in a 200 x 200 square */
const loop = (x, y, r, q = r) => `M${x - r} ${y}a${r} ${q} 0 1 1 ${r * 2} 0a${r} ${q} 0 1 1 ${-r * 2} 0`;
const card = (x, y, w, h, r, turn = 0) => {
  const a = (turn * Math.PI) / 180, cx = x + w / 2, cy = y + h / 2;
  const at = (px, py) => `${(cx + (px - cx) * Math.cos(a) - (py - cy) * Math.sin(a)).toFixed(1)} ${(cy + (px - cx) * Math.sin(a) + (py - cy) * Math.cos(a)).toFixed(1)}`;
  return `M${at(x + r, y)}L${at(x + w - r, y)}Q${at(x + w, y)} ${at(x + w, y + r)}L${at(x + w, y + h - r)}Q${at(x + w, y + h)} ${at(x + w - r, y + h)}L${at(x + r, y + h)}Q${at(x, y + h)} ${at(x, y + h - r)}L${at(x, y + r)}Q${at(x, y)} ${at(x + r, y)}`;
};
export const shapes = {
  // The orbit and its categories, around two ears
  menus: loop(100, 112, 92, 40) + loop(100, 152, 21) + loop(26, 136, 14) + loop(174, 136, 14) + loop(20, 92, 8) + loop(180, 92, 8) + 'M66 92L62 34L88 54Q100 50 112 54L138 34L134 92',
  // A merged bar and four keys
  hud: card(6, 26, 188, 42, 16) + 'M70 26L70 68M132 26L132 68' + card(80, 92, 40, 40, 10) + card(34, 138, 40, 40, 10) + card(80, 138, 40, 40, 10) + card(126, 138, 40, 40, 10),
  // Three cards, fanned out
  configs: card(18, 50, 72, 108, 12, -16) + card(110, 50, 72, 108, 12, 16) + card(61, 30, 78, 118, 12) + loop(100, 78, 17) + 'M80 118L120 118M88 130L112 130',
  // The Shift key
  setup: card(14, 22, 172, 150, 26) + card(36, 34, 128, 112, 18) + 'M100 54L134 90L115 90L115 122L85 122L85 90L66 90L100 54',
};
