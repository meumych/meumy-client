/*
 * Everything the page lists lives here.
 *
 * Add a module: one line in the right category.
 *   m('Name', 'What it does')
 * Not working in game yet:
 *   m('Name', 'What it does', { soon: true })
 * Add its video: put the file in videos/ and name it.
 *   m('Sky', 'Twelve living skies above you', { video: 'sky.mp4' })
 */
const m = (name, text, more = {}) => ({ name, text, ...more });

export const categories = [
  { name: 'HUD', icon: 'layout', text: 'Your info, right where you want it', modules: [
    m('FPS', 'Frames per second, with a stability graph'),
    m('Clock', 'The real time, on screen'),
    m('CPU', 'How busy your processor is'),
    m('RAM', 'The memory in use'),
    m('GPU', 'How busy your graphics card is'),
    m('Keystrokes', 'Your keys, live, with the ones you actually bound'),
    m('CPS', 'Clicks per second, left and right'),
    m('Ping', 'Your latency to the server'),
    m('TPS', 'The speed of the server, 20 at best'),
    m('Coordinates', 'Your position and the way you face'),
    m('Compass', 'A strip or a dial, with degrees'),
    m('Potion Effects', 'Your effects and the time they have left'),
    m('Music', 'The song playing on Spotify'),
    m('HUD Style', 'Background, outline and shadow of every element'),
    m('Armor Status', 'The state of your armor and weapon', { soon: true }),
  ] },
  { name: 'Utility', icon: 'wrench', text: 'The small tools you use every day', modules: [
    m('Performance', 'Tests your PC and suggests the fastest settings'),
    m('Discord', 'Shows Meumy Client on your Discord profile'),
    m('Chat', 'A longer chat that reads better', { soon: true }),
    m('Screenshots', 'Find and copy your captures', { soon: true }),
  ] },
  { name: 'World', icon: 'globe', text: 'Play with the world around you', modules: [
    m('Time Changer', 'Pick the time of day, just for you'),
    m('Sky', 'Twelve living skies above you'),
    m('Rain', 'Real rain, and a wet ground that reflects everything'),
    m('Petals', 'Floating petals that drift aside as you pass'),
    m('Snowflakes', 'Snowflakes floating all around you'),
    m('Weather', 'Rain, snow or full sun', { soon: true }),
  ] },
  { name: 'Player', icon: 'user', text: 'Everything about your character', modules: [
    m('Skin Aura', 'An aura of light and liquid ribbons around you'),
    m('Energy Skin', 'Waves of light rolling over your body'),
    m('Name Tags', 'Styled names, with the head of the player'),
    m('Skin Layers', 'The outer layer of your skin in 3D', { soon: true }),
  ] },
  { name: 'Render', icon: 'eye', text: 'See the world in another light', modules: [
    m('X-Ray', 'A glowing skeleton inside the players you see'),
    m('Glass', 'Players, armor and items in glass or crystal'),
    m('Disintegration', 'Defeated enemies leave in glowing particles'),
    m('Entity Glow', 'Flame, vapor, halo or a thin outline around entities'),
    m('Orbit Aura', 'Comets of light circling players and mobs'),
    m('Item Mist', 'A glowing mist follows the item you hold'),
    m('Motes', 'Small orbs of light floating in the air'),
    m('Stardust', 'Stars and pearls of light, everywhere'),
    m('Constellation', 'Large stars, joined by lines, all around you'),
    m('Shockwave', 'A wave through the ground, on landing or to the music'),
    m('Mist', 'The whole world in a mist of your color'),
    m('Haze', 'A very soft veil of color over the distance'),
    m('Light Cubes', 'Small glowing cubes flying around you'),
    m('Light Trails', 'Little shooting lights and their trails'),
    m('Chroma', 'Color only around you, the rest in gray'),
    m('Cyberspace', 'The world redrawn as a network of light'),
    m('Ground Grid', 'A wide grid of light laid on the ground'),
    m('Crosshair', 'Your crosshair, drawn the way you want'),
    m('Fullbright', 'Lights up everything, even caves at night'),
    m('Block Outline', 'A glowing outline on the block you aim at'),
    m('Place Animation', 'Blocks grow into place when you put them down'),
  ] },
  { name: 'Movement', icon: 'wind', text: 'Comfort for the way you move', modules: [
    m('Toggle Sprint', 'Run without holding the key', { soon: true }),
    m('Toggle Sneak', 'Stay crouched with a single press', { soon: true }),
  ] },
  { name: 'Combat', icon: 'swords', text: 'Clear cues in the middle of a fight', modules: [
    m('Hit Glow', 'A glow in the shape of your enemy grows when you hit'),
    m('Ripple', 'A circle spreads over the enemy you hit'),
    m('Crit Sparks', 'Threads of light on every critical hit'),
    m('Sword Slash', 'An arc of light follows your blade'),
    m('Hit Color', 'The color of the players you hit', { soon: true }),
    m('Combo Counter', 'How many hits you chained', { soon: true }),
    m('Reach Display', 'The distance of your last hit', { soon: true }),
  ] },
  { name: 'Cosmetics', icon: 'sparkles', text: 'Your style, from the halo to the butterfly knife', modules: [
    m('Halo', 'A ring or a hat of light above your head'),
    m('Horns', 'Two horns, in four shapes'),
    m('Wings', 'Butterfly, glass shards, rays of light or dragon'),
    m('Karambit', 'An animated claw knife in your hand'),
    m('Butterfly Knife', 'An animated balisong, with tricks and throws'),
    m('Sword Toss', 'Hold a key and your sword spins in the air'),
    m('Player Trail', 'A trail of light that follows you'),
    m('Jump Circle', 'A ring of light on the ground at each jump'),
    m('Magic Circle', 'A circle of glowing runes turning under your feet'),
  ] },
  { name: 'Interface', icon: 'gear', text: 'The client in your colors', modules: [
    m('Theme', 'Color, flower and animations of the menu'),
    m('Opening', 'Reopen the menu exactly where you closed it'),
    m('Inventory', 'A cleaner inventory and cleaner chests'),
    m('Menus', 'Main menu and options in black and white'),
  ] },
];

/* Videos outside the module list. Leave '' until the file exists. */
export const videos = {
  'In-game menu': '',
  'Main menu': '',
  'Live preview': '',
  'HUD editor': '',
};

export const configs = [
  { name: 'Blood Rune', colors: ['#FF9A2A', '#FF3B45'], text: 'Runes, constellations and a red sky', video: '' },
  { name: 'Emerald', colors: ['#C4FFE4', '#2BE08A'], text: 'Glass, horns and a green aura', video: '' },
  { name: 'Winter', colors: ['#E4F5FF', '#7CCBFF'], text: 'Snowflakes, wet ground and ice', video: '' },
  { name: 'Liquid Gold', colors: ['#FFE6A8', '#FFB52E'], text: 'Golden filaments, petals and rain', video: '' },
  { name: 'Silver', colors: ['#DCEBF8', '#93A5B8'], text: 'Waves of light over a ground grid', video: '' },
];

/* The "Colors" collection: name, first color, second color. */
export const palettes = [
  ["Tokyo Night", "#8AA4FF", "#B48CFF"],
  ["Nord", "#A8D4E0", "#6F9AC0"],
  ["Arctic", "#C8F6FF", "#4FC0E8"],
  ["Aqua", "#60FFF0", "#20B8C8"],
  ["Ocean", "#40D8F0", "#2A6BFF"],
  ["Cobalt", "#5C9BFF", "#2A50E8"],
  ["Void", "#A090FF", "#5A38F0"],
  ["Amethyst", "#ECA8FF", "#A850F0"],
  ["Plasma", "#FF7CFF", "#C030E8"],
  ["Royal", "#FFD76A", "#8A5CFF"],
  ["Sakura", "#FFC0D8", "#F0689A"],
  ["Cherry", "#FF8CA8", "#E02860"],
  ["Blood", "#FF5468", "#C01028"],
  ["Lava", "#FFB03A", "#FF3A18"],
  ["Sunset", "#FFC46A", "#FF4A80"],
  ["Amber", "#FFD070", "#F09020"],
  ["Copper", "#FFC898", "#D87838"],
  ["Gold", "#FFF070", "#F0B818"],
  ["Lime", "#D8FF80", "#70E030"],
  ["Matrix", "#70FF98", "#10C848"],
  ["Moss", "#B8D890", "#6A9A48"],
  ["Mint & Charcoal", "#90F8DC", "#30C898"],
  ["Zinc", "#E0E0EA", "#8C8C9C"],
  ["Mono", "#FFFFFF", "#A8A8A8"],
  ["Black & Gold", "#FFD040", "#C09010"],
  ["Crimson & White", "#FFFFFF", "#FF2A50"],
  ["Ice & Fire", "#FFB070", "#FF5A3A"],
  ["Violet & Citron", "#C070FF", "#7A38F0"],
  ["Cotton Candy", "#FF9AD8", "#78C8FF"],
  ["Miami", "#20E8F0", "#FF4AA8"],
  ["Aurora", "#50FFB0", "#9A60FF"],
  ["Lagoon", "#FF9A80", "#FF6A6A"],
  ["Peach & Lilac", "#FFC8A0", "#B888FF"],
  ["Toxic", "#C0FF40", "#50E020"],
  ["Galaxy", "#70A0FF", "#F060D0"],
  ["Rose & Menthe", "#80FFD0", "#30D0A0"],
  ["Berry", "#FF5A98", "#7A48FF"],
  ["Dragon Fruit", "#70FF90", "#FF4098"],
  ["Deep Sea", "#40FFD8", "#2888FF"],
  ["Autumn", "#FFC850", "#E05020"],
  ["Midnight Rose", "#FFA0C0", "#6A78E8"],
  ["Rainbow", "#FF4060", "#4060FF"],
  ["Light", "#70747E", "#18181C"],
  ["Sakura Bloom", "#F888B0", "#E83868"],
  ["Ocean Foam", "#30B0D8", "#0880A0"],
  ["Matcha Latte", "#90B868", "#4A7838"],
  ["Coffee & Cream", "#B07848", "#60381C"],
  ["Navy & Cream", "#5070B8", "#142850"],
];
