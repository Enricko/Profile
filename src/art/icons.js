// Pixel icons, each row by row.
export const ICONS = {
  github: ['....XXXX....', '..XXXXXXXX..', '.XX.XXXX.XX.', '.XX......XX.', 'XXX......XXX', 'XXX......XXX', 'XXX......XXX', 'XXXX....XXXX', '.X.XX..XXXX.', '.XX....XXXX.', '..XX...XXX..', '....X..X....'],
  linkedin: ['XX.......', 'XX.......', '.........', 'XX.XXXXX.', 'XX.XX..XX', 'XX.XX..XX', 'XX.XX..XX', 'XX.XX..XX', 'XX.XX..XX'],
  coffee: ['..X..X...', '...X..X..', '.........', 'XXXXXXX..', 'XXXXXXXXX', 'XXXXXXX.X', 'XXXXXXXXX', 'XXXXXXX..', '.XXXXX...'],
  file: ['XXXXXX...', 'X....XX..', 'X.XX.XXX.', 'X......X.', 'X.XXXX.X.', 'X......X.', 'X.XXXX.X.', 'X......X.', 'XXXXXXXX.'],
  mail: ['XXXXXXXXXXX', 'XX.......XX', 'X.X.....X.X', 'X..X...X..X', 'X...X.X...X', 'X....X....X', 'X.........X', 'XXXXXXXXXXX'],
  pin: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
  eye: ['...XXXXX...', '.XX.....XX.', 'X...XXX...X', 'X...X.X...X', 'X...XXX...X', '.XX.....XX.', '...XXXXX...'],
  out: ['...XXXXX', '.....XXX', '....XX.X', '...XX..X', '..XX...X', '.XX.....', 'XX......', 'X.......'],
  down: ['...XX...', '...XX...', '...XX...', '...XX...', 'XX.XX.XX', '.XXXXXX.', '..XXXX..', '...XX...'],
  up: ['...XX...', '..XXXX..', '.XXXXXX.', 'XX.XX.XX', '...XX...', '...XX...', '...XX...', '...XX...'],
  copy: ['XXXXXX...', 'X....X...', 'X..XXXXXX', 'X..X....X', 'X..X....X', 'XXXX....X', '...X....X', '...X....X', '...XXXXXX'],
  check: ['........XX', '.......XXX', '......XXX.', 'XX...XXX..', 'XXX.XXX...', '.XXXXX....', '..XXX.....', '...X......'],
  lock: ['..XXXX..', '.XX..XX.', '.XX..XX.', 'XXXXXXXX', 'XXXXXXXX', 'XXX..XXX', 'XXX..XXX', 'XXXXXXXX'],
  close: ['XX....XX', 'XXX..XXX', '.XXXXXX.', '..XXXX..', '..XXXX..', '.XXXXXX.', 'XXX..XXX', 'XX....XX'],
  menu: ['XXXXXXXXXX', 'XXXXXXXXXX', '..........', '..........', 'XXXXXXXXXX', 'XXXXXXXXXX', '..........', '..........', 'XXXXXXXXXX', 'XXXXXXXXXX'],
  pause: ['XXX..XXX', 'XXX..XXX', 'XXX..XXX', 'XXX..XXX', 'XXX..XXX', 'XXX..XXX', 'XXX..XXX', 'XXX..XXX'],
  play: ['XX......', 'XXXX....', 'XXXXXX..', 'XXXXXXXX', 'XXXXXXXX', 'XXXXXX..', 'XXXX....', 'XX......'],
  cloud: ['....XXXX....', '...XXXXXX...', '.XXXXXXXXXX.', 'XXXXXXXXXXXX', 'XXXXXXXXXXXX', '.XXXXXXXXXX.', '............', '.X..X..X..X.', 'X..X..X..X..'],
  phone: ['.XXXXXXX.', '.X.....X.', '.X.....X.', '.X.....X.', '.X.....X.', '.X.....X.', '.XXXXXXX.', '.XXX.XXX.', '.XXXXXXX.'],
  globe: ['..XXXXX..', '.X..X..X.', 'X..X.X..X', 'XXXXXXXXX', 'X..X.X..X', 'XXXXXXXXX', 'X..X.X..X', '.X..X..X.', '..XXXXX..'],
  star: ['....X....', '....X....', '...XXX...', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '..XXXXX..', '.XXX.XXX.', '.X.....X.'],
};

/** An icon as the path of an SVG, one unit a pixel. */
export function outline(name) {
  let d = '';
  ICONS[name].forEach((row, y) => { for (const run of row.matchAll(/X+/g)) d += `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`; });
  return { w: ICONS[name][0].length, h: ICONS[name].length, d };
}
