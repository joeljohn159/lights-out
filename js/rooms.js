// The ten places. All share one shell (same size, door, window, lamp and nest), so only what is inside differs.
// Coordinates are metres: x to the window, y up, z away from the back wall. Zones: x0,x1,z0,z1, drop height, count, value, min and max landing height.
export const ROOMS = {
  kitchen: {
    n: 'Kitchen', body: 'm', need: 0, zmin: -1.02,
    obs: [[-2.2, 2.2, -1.9, -1.2], [-.93, .93, 0, 1.1], [-2.2, -1.5, .42, 1.9], [-1.28, -.95, .34, .66], [.95, 1.28, .56, .88], [.75, 1.6, 1.3, 1.8], [.12, .6, 1.36, 1.8], [-1, -.45, 1.28, 1.8]],
    task: [[-1.5, -.75, Math.PI, 1], [1.2, -.9, Math.PI, 1], [.1, -.92, Math.PI, 1], [-.5, -.25, 0], [.6, -.3, 0]],
    hide: [[-1.7, -1.4], [.1, -1.45], [-.8, -1.15], [1.2, -1.15], [1.7, -1.15], [2.06, 1.2], [-1.8, 1.1]],
    zones: [[-1.3, 1.95, -1.05, -.1, .3, 9, 1], [-.8, .8, .1, 1, .3, 4, 1], [1.1, 1.95, .1, 1.1, .3, 3, 1], [-1.25, -.3, -1.6, -1.25, 1.4, 3, 3, .7, .96], [.45, .9, -1.6, -1.25, 1.4, 3, 3, .7, .96], [-.75, .8, .2, .95, 1.5, 6, 3, .7, .96], [-2, -1.6, .6, 1.6, 1.3, 2, 3, .7, .96]],
    babies: [[-1.55, -.7, .4], [.72, -1.32, 1.3], [-.3, .85, 1.3]],
    items: { strawberry: { x: .55, z: .42, c: '#c4161c', r: .011 }, banana: { x: -.68, z: .5, c: '#f0cf62', r: .011 }, sugar: { x: .1, z: .55, c: '#f4f1ea', r: .009 }, cake: { x: .55, z: .42, c: '#e8b9a0', r: .02 } },
    spots: { clock: { p: [-.2, 1.85, 1.74], r: .19 } }, title: [.35, -.42],
    extra: { bowl: [-.05, .6804, .2, 0], mug: [-.3, .9, -1.33, .6], poison: [1.96, 0, .05, -1.35], cable: [-2.1, 0, -.93, 0] },   // things for the revenge missions: x, y, z, turn
    war: { jobs: {
      soup: { t: 'put', items: { pellet: [[1.72, .22], [1.7, -.12]] }, into: [{ e: 'bowl', o: [0, .055, 0], r: .115 }], rest: [0, -.021, 0], use: { at: [-.05, -.2, 0], prop: 'bowl', drink: 1 }, tint: '#5f7a1e', hit: 'sick', s: 'poison the soup', find: 'Find the rat bait', act: 'Drop it in the soup', done: 'Poisoned. Now hide and watch.', wait: 'let them eat' },
      coffee: { t: 'put', items: { fly: [[-1.2, -1.06], [1.5, .95]] }, into: [{ e: 'mug', o: [0, .1, 0], r: .085, lo: -.11, hi: .09 }], rest: [0, -.021, 0], use: { at: [-.3, -.92, Math.PI], prop: 'mug', drink: 1 }, hit: 'sick', s: 'spoil the coffee', find: 'Find the dead fly', act: 'Drop it in the coffee', done: 'Plop. Extra protein. Now hide and watch.' },
      butter: { t: 'floor', items: { butter: [[.76, .25, 1.4], [.8, .6, 1.4], [-.72, .3, 1.4], [1.3, 1]] }, s: 'butter the floor', find: 'Drag butter onto the floor and drop it with F' },
      traps: { t: 'floor', items: { trap: [[1.45, 1], [1.62, .85], [1.6, -.9]] }, s: 'trap their toes', find: 'Drag a trap into their path and drop it with F' },
      dark: { t: 'chew', dark: 1, at: [[-2.09, .42, -.93]], out: [1, 0, 0], s: 'chew the cable', wait: 'scare them', act: 'Chew the light cable', done: 'Lights out. Now call them with E and run at their feet.' }
    } }
  },
  bathroom: {
    n: 'Bathroom', body: 'f', need: 0, zmin: -1.5,
    task: [[.91, -1.04, Math.PI, 1], [-.5, -.66, Math.PI], [1.66, -.8, Math.PI], [-1.36, 1.1, -Math.PI / 2], [-1.1, 1.3, 0], [.4, .2, 0]],
    hide: [[-.5, -1.34], [-.2, -1.5], [.9, -1.55], [2.06, 1.2], [-.55, 1.3], [1.68, -1.55]],
    zones: [[-1.5, 1.95, -.85, .95, .3, 14, 1], [.62, 1.2, -1.72, -1.33, 1.1, 3, 3, .8, .87], [1.14, 1.46, -.66, -.34, .8, 3, 3, .3, .5], [-.72, -.4, 1.2, 1.45, .9, 3, 3, .35, .75], [-2, -1.76, .65, 1.6, 2, 3, 3, 1.3, 1.65], [1.5, 1.86, -1.75, -1.63, 1.1, 2, 3, .77, .84]],
    babies: [[-.9, -1.3, .1], [.35, 1.5, .6], [1.68, -1.66, 1.2]],
    items: { toothpaste: { x: .72, z: -1.4, c: '#bfe9e2', r: .009 }, soap: { x: 1.135, z: -1.42, c: '#e9d9a8', r: .011 }, 'cough drop': { x: 1.72, z: -1.68, c: '#c8361f', r: .009 } },
    spots: { mirror: { p: [.91, 1.5, -1.77], r: .15 }, clock: { p: [.35, 1.8, 1.74], r: .19 }, stool: { p: [1.3, .45, -.5], r: .09 }, basin: { p: [.66, .85, -1.42], r: .1 }, duck: { p: [-.95, .1, -.6], r: .1 }, shelf: { p: [-1.88, 1.49, 1.1], r: .16 } }, title: [.1, -.2],
    extra: { brush: [.68, .835, -1.38, .25], dryer: [1.296, .433, -.5, 0] },
    war: { jobs: {
      gunk: { t: 'put', items: { gunk: [[1.45, -1.25], [-.95, .6]] }, into: [{ e: 'brush', o: [.06, .04, -.015], r: .1, lo: -.07 }], rest: [0, -.024, 0], use: { at: [.91, -1.04, Math.PI], prop: 'brush', T: 5 }, hit: 'sick', s: 'ruin the toothbrush', find: 'Find the drain gunk', act: 'Rub it on the toothbrush', done: 'Minty. Now hide and watch.', wait: 'let them brush' },
      dryer: { t: 'chew', at: [[1.716, .006, -.6]], T: 4, use: { at: [.95, -.55, Math.PI / 2], act: 'work_mid', T: 2.6 }, hit: 'shock', zap: [1.3, .5, -.5], s: 'chew the hairdryer cable', act: 'Chew the hairdryer cable', done: 'Bare wire. Now hide. They will want dry hair.', wait: 'let them use it' },
      soap: { t: 'push', what: 'bottle', from: [[-1.85, 1.465, 1], [-1.85, 1.465, .72]], dir: [1, 0], spill: '#b9a2dc', s: 'spill the shampoo', act: 'Shove the shampoo off the top shelf' }
    } }
  },
  living: {
    n: 'Living room', body: 'm', need: 0, zmin: -1.5,
    task: [[-.2, .8, 0], [-1.15, 1.05, -Math.PI / 2], [-.4, -.64, 0], [.95, -.92, Math.PI], [.9, .7, 0], [.75, .2, -Math.PI / 2]],
    hide: [[-.35, -1.28], [-.7, -1.3], [-.2, 1.5], [1.42, -.1], [.93, -1.55], [2.06, 1.2]],
    zones: [[-1.4, 1.95, -.8, 1, .3, 14, 1], [-.75, .35, -.35, .15, .8, 6, 3, .36, .5], [1.22, 1.6, -.28, .08, 1, 3, 3, .3, .7], [-.9, .5, 1.3, 1.6, 1.8, 3, 3, .88, 1.05], [-1, .3, -1.35, -1, .9, 3, 3, .28, .5], [.75, 1.1, -1.65, -1.35, .62, 1, 3, .4, .6]],
    babies: [[-.35, -1.2, .12], [-.4, 1.5, 1.8], [1.42, -.1, 1]],
    solid: [[-1, .3, .191, .345, -1.47, -1], [-.95, .25, .3, .36, -1.42, -1.05], [-1.06, -.99, .191, .25, -1.45, -1.05], [.29, .35, .191, .25, -1.45, -1.05]],   // fills the hollow sofa
    items: { popcorn: { x: -.55, z: -.12, c: '#f3e6b8', r: .011 }, biscuit: { x: -.36, z: .02, c: '#b9793a', r: .011 }, candy: { x: -.25, z: 1.5, c: '#d32f6a', r: .009, y: 2 }, cake: { x: -.05, z: -.25, c: '#7a4326', r: .02 } },
    spots: { clock: { p: [1, 1.8, 1.74], r: .19 }, painting: { p: [-.9, 1.6, -1.76], r: .22 }, television: { p: [-.25, 1.52, 1.5], r: .22 }, armchair: { p: [1.74, .93, -.03], r: .2 } }, title: [.6, .55],
    extra: { popcorn: [-.55, .404, -.12, 0] },
    war: { jobs: {
      pepper: { t: 'put', items: { pepper: [[.9, 1.2], [1.5, .9]] }, into: [{ e: 'popcorn', o: [0, .06, 0], r: .12 }], use: { at: [-.55, -.64, 0], T: 4.6 }, hit: 'sneeze', s: 'pepper the popcorn', find: 'Find the pepper', act: 'Drop it in the popcorn', done: 'Extra seasoning. Now hide and watch.', wait: 'let them snack' },
      tv: { t: 'smash', p: [-.25, 1.22, 1.284], r: .36, screen: { p: [-.33, 1.23, 1.274], w: .42, h: .32, a: Math.PI }, s: 'get the TV smashed', act: 'Sit on the TV screen and let them throw a slipper at you. Then move!' },
      music: { t: 'ring', p: [1.05, .22, 1.5], r: .2, near: 1.7, snd: 'riff', hit: 'deaf', s: 'blast the boombox', act: 'Stand on the boombox. When they are close, press E' }
    } }
  },
  bedroom: {
    n: 'Bedroom', body: 'f', need: 0, zmin: -1.5,
    task: [[-.2, .8, 0, 1], [-1.15, 1.05, -Math.PI / 2, 1], [.98, -.95, Math.PI, 1], [.95, .2, 0], [-1.35, -.8, Math.PI, 1], [.3, .5, Math.PI]],
    hide: [[-.15, -.8], [.2, -1], [-1.79, 1.1], [1.5, -.6], [-1.22, -1.5], [2.06, 1.2]],
    zones: [[-1.4, 1.95, -.95, 1.05, .3, 14, 1], [-.6, .35, -1.25, -.05, 1.1, 4, 3, .4, .9], [-.75, .35, 1.3, 1.65, 1.6, 3, 3, 1.1, 1.3], [-1.42, -1, -1.7, -1.38, 1, 2, 3, .6, .8], [-2, -1.55, .7, 1.5, 1.5, 2, 3, 1, 1.3]],
    babies: [[-.1, -.7, .1], [.05, 1.5, 1.6], [-1.22, -1.5, .3]],
    solid: [[-.774, .53, .0555, .345, -1.6, .215], [-.758, .515, .3, .372, -1.6, .215], [-.738, .49, .3, .398, -1.6, .215], [-.7, .45, .3, .425, -1.6, .215], [-.74, .49, .0555, .39, -1.728, -1.59]],   // fills the hollow bed: x0 x1 y0 y1 z0 z1
    items: { cookie: { x: -1.2, z: -1.4, c: '#b9793a', r: .011, y: 1 }, chocolate: { x: -.15, z: -.55, c: '#4a2412', r: .011, y: 1.1 }, mint: { x: -.2, z: 1.42, c: '#bfe9e2', r: .009, y: 1.6 }, cake: { x: -.2, z: 1.42, c: '#7a4326', r: .02, y: 1.6 } },
    spots: { mirror: { p: [-.2, 1.75, 1.77], r: .2 }, clock: { p: [.95, 1.8, 1.74], r: .19 }, headboard: { p: [-.15, 1.15, -1.7], r: .24 }, painting: { p: [-.15, 1.85, -1.76], r: .24 }, lamp: { p: [-1.32, 1, -1.62], r: .14 }, vase: { p: [-.6, 1.4, 1.5], r: .14 }, suitcase: { p: [1.17, .55, 1.62], r: .16 } }, title: [.6, .3],
    extra: { glass: [-1.35, .7, -1.42, 0] },
    war: { jobs: {
      pill: { t: 'put', items: { pill: [[1.2, 1.2], [1.75, .2]] }, into: [{ e: 'glass', o: [0, .11, 0], r: .09, lo: -.12, hi: .09 }], rest: [0, -.05, 0], use: { at: [-1.2, -.95, Math.PI], prop: 'glass', drink: 1 }, hit: 'sleep', s: 'spike the water', find: 'Find the sleeping pills', act: 'Drop them in the water glass', done: 'Dissolved. Now hide and let them drink.', wait: 'let them drink, then visit their face' },
      scratch: { t: 'scratch', at: [[-.5, .004, -1.2], [.2, .004, -.6], [-.15, .004, -.05]], r: .16, s: 'scratch under the bed', act: 'Go under the bed. When they are here, press E on a glowing spot' },
      lego: { t: 'floor', items: { lego: [[1.3, 1.3], [1.4, 1.05], [-1.3, -.55]] }, s: 'leave a toy brick out', find: 'Drag a toy brick into their path and drop it with F' }
    } }
  },
  office: {
    n: 'Office', body: 'm', need: 0, zmin: -1.5,
    task: [[.4, -.52, Math.PI, 1], [.45, .55, 0, 1], [-1.1, .95, 0, 1], [-1.42, .55, -Math.PI / 2, 1], [.35, 0, 0], [1.2, -1.1, Math.PI]],
    hide: [[-.35, -1.2], [.5, 1.3], [1.42, -.45], [-.35, -.45], [-1.3, 1.55], [2.06, 1.2]],
    zones: [[-1.4, 1.95, -.95, 1.05, .3, 14, 1], [-1.2, .6, -1.65, -.85, 1.3, 6, 3, .74, .9], [-.2, 1.1, .95, 1.5, 1.5, 4, 3, .98, 1.15], [-1.8, -.8, 1.35, 1.7, 2.2, 2, 3, 1.75, 1.95]],
    babies: [[-.35, -1.3, .1], [.5, 1.3, .1], [-1.3, 1.55, .12]],
    items: { muffin: { x: .1, z: 1.2, c: '#b9793a', r: .012, y: 1.4 }, doughnut: { x: .35, z: -1.25, c: '#d97a96', r: .012, y: 1.3 }, mint: { x: -.75, z: -1.3, c: '#bfe9e2', r: .009, y: 1.2 }, cake: { x: .35, z: -1.35, c: '#e8b9a0', r: .02, y: 1.3 } },
    spots: { laptop: { p: [-.35, 1.05, -1.36], r: .2 }, lamp: { p: [-1, 1.25, -1.5], r: .24 }, corkboard: { p: [-.4, 1.62, -1.78], r: .24 }, clock: { p: [.35, 1.95, 1.74], r: .19 }, kettle: { p: [.75, 1.25, 1.32], r: .16 }, chair: { p: [-.35, .9, -.6], r: .28 }, bookshelf: { p: [-1.95, 1.45, .75], r: .26 } }, title: [.6, .1],
    extra: { mug: [.38, .787, -1.15, .6] },
    war: { jobs: {
      salt: { t: 'put', items: { salt: [[1.2, .9], [-.9, .9]] }, into: [{ e: 'mug', o: [0, .1, 0], r: .085, lo: -.11, hi: .09 }], rest: [0, -.021, 0], use: { at: [.4, -.52, Math.PI], prop: 'mug', drink: 1 }, hit: 'spit', s: 'salt the coffee', find: 'Find the salt', act: 'Tip it in the coffee', done: 'Four spoons of salt. Now hide and watch.', wait: 'let them sip' },
      crash: { t: 'chew', at: [[-.2, .012, -1.62], [.4, .19, -1.7], [1.3, .012, -1.7]], T: 2.4, use: { at: [.3, -.42, -2.6], act: 'work_table', T: 3.4 }, hit: 'rage', s: 'chew the computer cables', act: 'Chew the computer cables', done: 'Ten hours of work, gone. Now hide.', wait: 'let them find out' },
      weight: { t: 'push', what: 'weight', from: [[.62, .787, -1.0], [.12, .787, -.98]], dir: [0, 1], s: 'drop a trophy on their foot', act: 'Call them to the desk, then shove a trophy off the edge' }
    } }
  },
  workshop: {
    n: 'Workshop', body: 'm', need: 0, zmin: -1.5,
    task: [[-.1, -.82, Math.PI, 1], [.6, -.82, Math.PI, 1], [-.9, .75, 0, 1], [.45, .85, 0, 1], [1, -.35, Math.PI / 2, 1], [-.9, 0, 0]],
    hide: [[0, -1.45], [-.9, 1.39], [.42, 1.48], [1.62, -.42], [1.72, -1.44], [2.06, 1.2]],
    zones: [[-1.4, 1.95, -.95, 1.05, .3, 14, 1], [-.9, .9, -1.7, -1.2, 1.35, 6, 3, .85, 1], [-.85, .85, -1.65, -1.2, .8, 2, 3, .2, .7], [-1.4, -.4, 1.1, 1.65, 1.4, 3, 3, .6, 1.05], [.1, .75, 1.3, 1.65, 2.2, 2, 3, 1.6, 1.95]],
    babies: [[.35, -1.4, .1], [1.72, -1.44, .9], [-.9, 1.4, .12]],
    items: { doughnut: { x: .05, z: -1.42, c: '#d97a96', r: .012, y: 1.3 }, 'apple core': { x: -1.25, z: 1.4, c: '#d8c27a', r: .011, y: 1.4 }, cheese: { x: .3, z: 1.5, c: '#e8b83c', r: .011, y: 2.2 }, cake: { x: .08, z: -1.3, c: '#c78a4a', r: .02, y: 1.3 } },
    spots: { saw: { p: [-.75, 1.72, -1.75], r: .22 }, drill: { p: [.62, 1.45, -1.4], r: .24 }, ladder: { p: [-1.62, 1.2, -1.26], r: .24 }, tyres: { p: [1.72, .5, -1.44], r: .26 }, clock: { p: [-.85, 1.85, 1.74], r: .19 }, generator: { p: [1.62, .56, -.42], r: .24 }, toolbox: { p: [-.3, 1.1, -1.5], r: .2 } }, title: [.75, .35],
    extra: { socket: [.18, .9, -1.37, 0] },
    war: { jobs: {
      glue: { t: 'floor', items: { glue: [[-1.3, .95], [1.5, 1], [.9, -1]] }, s: 'glue their shoes down', find: 'Drag the glue into their path and spill it with F' },
      paint: { t: 'push', what: 'paint', from: [[.42, 1.805, 1.41]], dir: [0, -1], s: 'drop paint on their head', act: 'Climb the tall rack, call them with E, then shove the paint when they are below' },
      nail: { t: 'put', items: { nail: [[.95, -.15], [-.3, .75]] }, into: [{ e: 'socket', o: [-.016, .036, 0], r: .1 }], rest: [0, 0, 0], keep: 1, snd: 'click2', use: { at: [.1, -.82, Math.PI], act: 'work_mid', T: 3 }, zap: [.18, .95, -1.37], hit: 'shock', s: 'nail the power strip', find: 'Find the loose nail', act: 'Drop it across the power strip', done: 'Live metal. Do not touch it. Hide and watch.', wait: 'let them reach for it' }
    } }
  },
  laundry: {
    n: 'Laundry room', body: 'f', need: 0, zmin: -1.5,
    task: [[-1.05, -.82, Math.PI, 1], [-.4, -.82, Math.PI, 1], [.42, -.9, Math.PI, 1], [-.45, .68, 0, 1], [1.02, -.42, Math.PI / 2, 1], [.9, .7, 0]],
    hide: [[-.45, 1.12], [1.58, -.42], [.35, -.25], [-1.75, -1.2], [1.62, -1.35], [2.06, 1.2]],
    zones: [[-1.4, 1.95, -.95, 1.05, .3, 14, 1], [-1.3, -.15, -1.72, -1.2, 1.4, 4, 3, .88, 1.02], [-.95, .05, 1.02, 1.22, 1.3, 3, 3, .85, .9], [-1.3, .7, -1.76, -1.6, 1.95, 2, 3, 1.46, 1.52], [1.35, 1.8, -.75, -.1, .9, 1, 3, .3, .7]],
    babies: [[-.66, -1.4, 1.3], [-1.75, -1.2, .3], [.42, 1.6, .2]],
    items: { lollipop: { x: -.66, z: -1.3, c: '#e23a5e', r: .011, y: 1.3 }, raisin: { x: -.85, z: 1.12, c: '#5a2b3a', r: .009, y: 1.2 }, gum: { x: .62, z: -1.68, c: '#f08bb4', r: .009, y: 1.8 }, cake: { x: -.66, z: -1.42, c: '#d9a95a', r: .02, y: 1.3 } },
    spots: { iron: { p: [-.2, .96, 1.12], r: .16 }, tap: { p: [.41, 1.08, -1.72], r: .17 }, shelf: { p: [-.3, 1.5, -1.62], r: .17 }, clock: { p: [1.15, 1.85, -1.74], r: .19 }, 'washing line': { p: [-.1, 1.8, 1.62], r: .26 }, stool: { p: [-1.75, .53, -1.2], r: .17 }, bucket: { p: [1.62, .27, -1.35], r: .26 } }, title: [.7, .15],
    extra: { whites: [-.95, 1.085, -1.42, 0] },
    war: { jobs: {
      itch: { t: 'put', items: { itch: [[.9, 1.2], [-1.6, .6]] }, into: [{ p: [-.45, 1.036, -1.5], r: .13 }], rest: [0, .001, 0], keep: 1, snd: 'pick', use: { at: [-.45, -.82, Math.PI], act: 'work_table', T: 3 }, hit: 'itch', s: 'dust the clean clothes', find: 'Find the itching powder', act: 'Dust the folded clothes with it', done: 'Fresh, soft and terrible. Now hide.', wait: 'let them fold it' },
      sock: { t: 'put', items: { sock: [[1.1, .3], [-.2, -.6]] }, into: [{ e: 'whites', o: [0, .075, 0], r: .15 }], rest: [0, -.02, 0], keep: 1, stay: 1, snd: 'pick', use: { at: [-1.05, -.82, Math.PI], act: 'work_table', T: 3.6 }, onuse: 'It is all pink!', hit: 'rage', s: 'hide a red sock in the whites', find: 'Find the red sock', act: 'Drag it onto the white shirts', done: 'One red sock, all white wash. Now hide.', wait: 'let them see it' },
      suds: { t: 'put', items: { tablet: [[1.15, -1.3], [-1.5, .2], [.7, 1.3]] }, n: 3, into: [{ p: [.41, .83, -1.5], r: .17, hi: .3 }], foam: [[.42, -.86], [.22, -.72], [.58, -.68], [.08, -.5], [.38, -.5]], hit: 'slip', s: 'overflow the sink', find: 'Find soap tablets', act: 'Drop it in the sink', done: 'It is foaming over! Call them through it with E.' }
    } }
  },
  classroom: {
    n: 'Classroom', body: 'f', need: 0, zmin: -1.6,
    task: [[-.35, -1.5, Math.PI, 1], [.35, -.35, Math.PI], [.36, .45, -Math.PI / 2, 1], [1.72, .4, 0], [-1.3, .2, 0], [.7, -1.3, Math.PI]],
    hide: [[-.45, -.98], [-.35, -.12], [1.05, -.12], [-.35, .88], [1.05, .88], [2.06, 1.2]],
    zones: [[-1.4, 1.95, -.95, 1.05, .3, 14, 1], [-1.05, .15, -1.2, -.75, 1.3, 4, 3, .8, .9], [-.65, -.05, -.32, .05, 1.2, 2, 3, .78, .95], [.75, 1.35, -.32, .05, 1.2, 2, 3, .78, .95], [.75, 1.35, .7, 1.05, 1.2, 2, 3, .78, .95], [-1.75, -.25, 1.48, 1.72, 1.55, 2, 3, 1.05, 1.2]],
    babies: [[-.45, -.75, .1], [1.05, .9, .12], [-.85, 1.6, 1.6]],
    items: { candy: { x: -.12, z: -.12, c: '#d32f6a', r: .009, y: 1.2 }, cookie: { x: 1.28, z: .8, c: '#b9793a', r: .011, y: 1.2 }, gum: { x: -.775, z: 1.64, c: '#8fd0e8', r: .009, y: 1.5 }, cake: { x: -.02, z: -.8, c: '#e8b9a0', r: .02, y: 1.2 } },
    spots: { blackboard: { p: [-.1, 1.5, -1.76], r: .3 }, microscope: { p: [-.85, 1.05, -1], r: .18 }, clock: { p: [1.2, 1.95, 1.74], r: .19 }, poster: { p: [.5, 1.7, 1.78], r: .26 }, easel: { p: [1.62, .9, -1.32], r: .3 }, projector: { p: [-.45, 1.3, 1.6], r: .2 }, apple: { p: [-.15, .9, -.88], r: .1 } }, title: [.4, .3],
    extra: { stool: [-.97, 0, .42, .3] },
    war: { jobs: {
      tack: { t: 'put', items: { tack: [[.6, 1.4], [1.7, .5]] }, into: [{ p: [-.97, .46, .42], r: .11 }], rest: [0, 0, 0], keep: 1, snd: 'click2', use: { at: [-1.33, .42, -Math.PI / 2], act: 'sit', T: 1.5 }, hit: 'sting', s: 'put a tack on the stool', find: 'Find the red thumbtack', act: 'Put it on the wooden stool', done: 'Point up. Now hide and wait for them to sit.', wait: 'let them sit down' },
      stink: { t: 'floor', items: { stink: [[.3, .7], [1.75, -.5], [-1.1, 1.05]] }, s: 'set off a stink bomb', find: 'Drag a stink bomb into their path and drop it with F' },
      board: { t: 'write', dust: [-.95, .985, -1.758], from: [-.82, 1.16, -1.773], gap: .17, text: 'WE SEE YOU', use: { at: [-1, -.47, 2.49], act: 'idle_look_around_01', T: 2.6 }, hit: 'spook', s: 'write on the blackboard', find: 'Dip your feet in the chalk below the blackboard', act: 'Write the message', done: 'Lovely handwriting. Now hide and let them read it.', wait: 'let them read it' }
    } }
  },
  bakery: {
    n: 'Bakery', body: 'f', need: 0, zmin: -1.5,
    task: [[-.45, -.72, Math.PI, 1], [.55, -.72, Math.PI, 1], [0, .74, Math.PI, 1], [-1.2, .8, 0, 1], [.8, .85, 0, 1], [-1.4, -.55, Math.PI, 1]],
    hide: [[0, 0], [.2, -1.4], [-1.35, 1.5], [.8, 1.5], [-1.5, -1.4], [2.06, 1.2]],
    zones: [[-1.4, 1.95, -.95, 1.05, .3, 14, 1], [-.55, .65, -.28, .28, 1.3, 6, 3, .84, .93], [-.75, 1.2, -1.7, -1.17, 1.4, 6, 3, .88, .99], [.22, 1, 1.3, 1.7, 1.4, 3, 3, .94, 1.06], [-1.55, -.5, 1.35, 1.7, 1.9, 3, 3, 1.4, 1.75]],
    babies: [[-1.5, -1.4, .1], [.1, -1.4, .7], [-.7, 1.5, 2.4]],
    items: { bun: { x: -.02, z: .2, c: '#c98a45', r: .012, y: 1.2 }, sugar: { x: -.5, z: -.2, c: '#f4f1ea', r: .009, y: 1.2 }, cherry: { x: .95, z: 1.38, c: '#c4161c', r: .01, y: 1.4 }, cake: { x: .28, z: .2, c: '#d9a95a', r: .02, y: 1.2 } },
    spots: { oven: { p: [-1.5, 1.73, -1.4], r: .26 }, register: { p: [1.15, 1.2, 1.5], r: .24 }, menu: { p: [1.08, 1.8, 1.77], r: .24 }, clock: { p: [.35, 1.95, 1.74], r: .19 }, painting: { p: [.35, 1.85, -1.76], r: .24 }, 'flour sacks': { p: [1.65, .36, -1.4], r: .24 }, 'strawberry cake': { p: [.72, 1, -1.42], r: .17 } }, title: [1, .2],
    extra: { pie: [.12, .86, .255, 0] },
    war: { jobs: {
      chili: { t: 'put', items: { chili: [[-1.6, -.4], [1.3, .9]] }, into: [{ e: 'pie', o: [0, .035, 0], r: .1 }], rest: [0, -.02, 0], use: { at: [.15, .74, Math.PI], prop: 'pie', flat: 1, T: 4.4 }, hit: 'hot', s: 'spice the pie', find: 'Find the chili', act: 'Push it into the pie', done: 'Hidden under the crust. Now hide and watch.', wait: 'let them taste it' },
      flour: { t: 'push', what: 'flour', from: [[-.7, 2.131, 1.43], [-1.32, 2.131, 1.43]], dir: [0, -1], s: 'drop a flour bag on them', act: 'Climb the steel shelf, call them with E, then shove the flour when they are below' },
      flies: { t: 'put', items: { fly: [[-1.5, .9], [1.5, .7], [.3, -.9]] }, into: [{ p: [.35, .99, -1.45], r: .1 }, { p: [-.52, .995, -1.4], r: .1 }, { p: [.45, 1.02, 1.5], r: .1 }], rest: [0, .004, 0], keep: 1, snd: 'pick', use: { at: [.4, -.72, Math.PI], act: 'work_mid', T: 3 }, hit: 'faint', s: 'put flies on the cakes', find: 'Find a dead fly', act: 'Put it on a glowing cake or the dough', done: 'Health inspection failed. Now hide and watch.', wait: 'let them find the flies' }
    } }
  },
  storeroom: {
    n: 'Storeroom', body: 'm', need: 0, zmin: -1.5,
    task: [[-.6, -.8, Math.PI, 1], [.4, -.8, Math.PI, 1], [-1, .3, 0], [.3, .78, 0, 1], [1.25, .5, Math.PI / 2], [-1.2, .85, 0, 1]],
    hide: [[.25, -.1], [-.6, -1.42], [-1.1, 1.6], [1.75, -.3], [-.02, 1.6], [2.06, 1.2]],
    zones: [[-1.4, 1.95, -.95, 1.05, .3, 14, 1], [-.35, .85, -.45, .3, 1.6, 5, 3, .95, 1.3], [.5, .85, 1.3, 1.6, 1.3, 2, 3, .82, .95], [1.1, 1.5, 1.25, 1.55, 1.1, 2, 3, .68, .8], [-1.3, -.4, 1.3, 1.6, 1.4, 2, 3, .2, 1.3], [-1.5, .5, -1.6, -1.2, 1.2, 3, 3, .5, 1.2]],
    babies: [[-.3, -1.4, .12], [.25, -.05, 1.6], [1.62, -1, 1.4]],
    items: { cheese: { x: .72, z: 1.55, c: '#e8b83c', r: .011, y: 1.2 }, fig: { x: .25, z: -.05, c: '#6b3550', r: .011, y: 1.6 }, peanut: { x: 1.32, z: 1.4, c: '#d9a860', r: .01, y: 1.1 }, cake: { x: .5, z: -.2, c: '#c78a4a', r: .02, y: 1.6 } },
    spots: { sign: { p: [.85, 1.7, 1.78], r: .22 }, clock: { p: [-.2, 1.95, 1.74], r: .19 }, 'power box': { p: [1.35, 1.7, -1.7], r: .24 }, 'hand truck': { p: [-1.88, 1.1, .62], r: .28 }, 'top shelf': { p: [-.4, 2.25, -1.3], r: .32 }, 'red barrel': { p: [.66, .88, 1.45], r: .24 }, cart: { p: [.25, 1.17, -.08], r: .3 } }, title: [1, .75],
    extra: {},
    war: { jobs: {
      crates: { t: 'push', what: 'crate', from: [[-.6, 2.301, -1.32], [.1, 2.301, -1.32], [-1.1, 2.301, -1.32]], dir: [0, 1], s: 'drop a crate on them', act: 'Climb to the top shelf, call them with E, then shove a crate when they are below' },
      lights: { t: 'ring', p: [1.35, 1.7, -1.734], r: .17, snd: 'switch', dim: 1, hit: 'spook', s: 'flick the lights', act: 'Climb to the power box. When they are here, press E' },
      family: { t: 'lead', at: [[-.3, -1.4, .12], [.25, -.05, 1.6], [1.62, -1, 1.4], [1.5, .9, .3], [-1.5, 1.05, .3]], n: 5, s: 'lead the family up their legs', find: 'Collect the little ones' }
    } }
  }
};
