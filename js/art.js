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
  sliders: path('M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6'),
  gear: ring(12, 12, 3) + ring(12, 12, 7) + path('M12 2.5v2.5M12 19v2.5M2.5 12h2.5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8'),
};

/* Angle (0 is up), length, width, strength, word; from back to front */
const PETALS = [
  [-27, 1, .3, .3, 'miaou'], [27, 1, .3, .3, 'pearl'], [-78, 1, .26, .3, 'aura'], [78, 1, .26, .3, 'halo'],
  [-152, .82, .3, .3, 'sprint'], [152, .82, .3, .3, 'strafe'], [-52, .92, .33, .75, 'combo'], [52, .92, .33, .75, 'dodge'],
  [-108, .84, .33, .75, 'chat'], [108, .9, .33, .75, 'pvp'], [0, .84, .36, .85, 'meumy'], [180, .5, .36, .85, 'client'],
];
const STAMENS = [[-84, .52], [-50, .42], [55, .46], [98, .62], [122, .6], [165, .56], [-165, .58], [-140, .62]];

export function flower() {
  let clips = '', petals = '', stamens = '';
  const at = (angle, along, side = 0) => {
    const a = (angle * Math.PI) / 180;
    return [Math.sin(a) * along + Math.cos(a) * side, -Math.cos(a) * along + Math.sin(a) * side].map((v) => v.toFixed(1)).join(' ');
  };
  PETALS.forEach(([angle, length, width, strength, word], i) => {
    const l = length * 470, w = width * 470;
    const d = `M0 0C${at(angle, l * .22, -w)} ${at(angle, l * .68, -w)} ${at(angle, l)}C${at(angle, l * .68, w)} ${at(angle, l * .22, w)} 0 0Z`;
    clips += `<clipPath id="p${i}"><path d="${d}"/></clipPath>`;
    let lines = '';
    for (let y = -470; y < 470; y += 24) lines += `<tspan x="-500" y="${y}">${word.repeat(Math.ceil(92 / word.length))}</tspan>`;
    petals += `<path d="${d}" stroke-opacity="${strength}"/><g clip-path="url(#p${i})"><text opacity="${strength * .55}">${lines}</text></g>`;
  });
  for (const [angle, length] of STAMENS) {
    const [x, y] = at(angle, length * 470).split(' ');
    stamens += `<path class="stamen" d="M0 0Q${at(angle - 8, length * 260)} ${x} ${y}"/><circle cx="${x}" cy="${y}" r="9"/>`;
  }
  return `<defs>${clips}</defs>${petals}<g class="sway">${stamens}</g>`;
}
