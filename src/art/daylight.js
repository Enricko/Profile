// The light over Yogyakarta at any hour: colors for sky, mountain, clouds,
// walls and roofs, and where the sun and the moon stand. Looking north from the
// city, the sun comes up on the right and goes down on the left.
import { mix } from './canvas.js';

const NIGHT = {
  sky: ['#070a22', '#0a0f2e', '#0d1440', '#121b52', '#182563', '#223273', '#314482', '#4a5f94', '#6f7fa6'],
  peak: ['#4a5a92', '#33417a', '#253064', '#1a2350', '#2c3f74'], far: ['#44548c', '#35447c', '#253062'],
  near: ['#4a5a94', '#36457e', '#263366'], hill: ['#22305f', '#3b4d85'], mid: ['#1a2450', '#2b3a6c'], low: ['#111838', '#22305a'],
  walls: ['#232a5e', '#2b2a62', '#1f2f5e', '#30285c', '#28305f'], rim: '#7f8fd0', glass: ['#151a42', '#8a5f78', '#d08a5a', '#ffc255', '#fff2b0'],
  tiles: ['#3b2f5c', '#57487c', '#241d42', '#5f4f86', '#8a7ab0'], palm: ['#0c1130', '#0f1638', '#22305a'], smoke: ['#7f8ab8', '#525e92'], dark: 1,
};
const DAWN = {
  sky: ['#10163c', '#18224f', '#243164', '#36437a', '#53568e', '#7f6c9c', '#b587a4', '#e6a89c', '#ffd0a0'],
  peak: ['#a58ab4', '#75699e', '#565488', '#3f4274', '#9a80a4'], far: ['#e0a0a8', '#a883a8', '#69649a'],
  near: ['#ffc8a8', '#d99aa4', '#86709e'], hill: ['#5f5a8c', '#a98aa8'], mid: ['#3f4274', '#665f92'], low: ['#22264f', '#40416f'],
  walls: ['#3a3a6c', '#45406e', '#34406c', '#4c3c6a', '#3e4470'], rim: '#f0a89c', glass: ['#232850', '#94687c', '#d08f5c', '#ffc255', '#fff2b0'],
  tiles: ['#6a4862', '#8f6478', '#3f2c4c', '#9a6c7c', '#d09c9c'], palm: ['#1a1c42', '#1c2048', '#3c4170'], smoke: ['#d9a8b4', '#9580a8'], dark: 0.6,
};
const SUNRISE = {
  sky: ['#2b4a86', '#3a5f9c', '#4f74ae', '#6f8cbc', '#96a3c4', '#c2b4c6', '#ecc4b4', '#ffd5a0', '#ffe6a8'],
  peak: ['#d0a8b0', '#9a8fb0', '#74789e', '#585f8a', '#c0a4b0'], far: ['#ffe0c0', '#f0b4ac', '#b094b8'],
  near: ['#fff0d0', '#ffc8a8', '#d8a0b0'], hill: ['#8a86a4', '#d0b0b0'], mid: ['#566e88', '#86949c'], low: ['#2f4f5c', '#58786c'],
  walls: ['#8a7488', '#9a8490', '#7c748c', '#a07e88', '#827e94'], rim: '#ffe0b0', glass: ['#4a5272', '#b47c60', '#e09c48', '#ffc640', '#fff2a8'],
  tiles: ['#a05a50', '#cc8064', '#6a383e', '#d08c72', '#ffcca0'], palm: ['#4a3c40', '#2c5c4c', '#68a068'], smoke: ['#fbe0d4', '#c8b0c0'], dark: 0.06,
};
const DAY = {
  sky: ['#1f5fac', '#286cb8', '#347bc4', '#438acd', '#569ad6', '#6eabde', '#8abce6', '#a8ceec', '#c8e0f2'],
  peak: ['#8fb4b4', '#6a96a2', '#507e92', '#3f687e', '#98c2d8'], far: ['#ffffff', '#e4eff8', '#b4cee6'],
  near: ['#ffffff', '#e8f2f8', '#bcd4e8'], hill: ['#7fae9c', '#a8cdb0'], mid: ['#4f8f6c', '#7fb878'], low: ['#2f7050', '#5fa060'],
  walls: ['#c4aea4', '#d6c4b0', '#b0a4a6', '#cca894', '#a6acb8'], rim: '#fff4e0', glass: ['#63748c', '#c0825c', '#e69a34', '#ffc42e', '#fff6b4'],
  tiles: ['#b8604a', '#dc8862', '#7d3f3c', '#e0906c', '#ffc9a0'], palm: ['#6a4a3c', '#2f7a4f', '#6fbf62'], smoke: ['#f6f6f8', '#c4cedc'], dark: 0,
};
const GOLDEN = {
  sky: ['#2a5596', '#3b66a2', '#5278ac', '#708ab2', '#949ab4', '#bcaaae', '#e0b698', '#f8bf80', '#ffd288'],
  peak: ['#dcae94', '#a98c94', '#80748e', '#5e5c80', '#d2b09c'], far: ['#fff0d4', '#f0c0a8', '#b498ac'],
  near: ['#fff4d4', '#ffcc9c', '#d49a9c'], hill: ['#8a8a88', '#c8ac90'], mid: ['#5c6e62', '#908f6c'], low: ['#3c4c48', '#6c7450'],
  walls: ['#9c7c80', '#b0908a', '#88788a', '#b0847c', '#8c8490'], rim: '#ffd8a0', glass: ['#4c506c', '#b47458', '#e49440', '#ffc43c', '#fff4a8'],
  tiles: ['#aa564a', '#d07c60', '#6e383e', '#d8866a', '#ffc090'], palm: ['#4c3438', '#3c5848', '#7c8c54'], smoke: ['#ffe4cc', '#c8a8ac'], dark: 0,
};
const DUSK = {
  sky: ['#17123a', '#1f1747', '#2b1b55', '#3a2162', '#48266a', '#5f2f70', '#8a3f76', '#d8685f', '#ffb870'],
  peak: ['#cf7a8c', '#9a5588', '#6c3d78', '#4a2c64', '#b0587e'], far: ['#d8708a', '#94467c', '#5d2f68'],
  near: ['#ffb08a', '#d9697f', '#8f4478'], hill: ['#6a3a72', '#a85a86'], mid: ['#4a2c64', '#6a3a72'], low: ['#2a1d4a', '#452c62'],
  walls: ['#3f2b62', '#37305f', '#4c2f66', '#332a5a', '#462a5c'], rim: '#f08a7c', glass: ['#281d47', '#9a5f6c', '#d98d54', '#ffc255', '#fff2b0'],
  tiles: ['#8a4352', '#b9636a', '#57294a', '#c97a6c', '#f0a58a'], palm: ['#1d1438', '#1d1438', '#3a2858'], smoke: ['#e8a0a0', '#a8628f'], dark: 0.7,
};
const DAYS = [[0, NIGHT], [4.2, NIGHT], [5, DAWN], [5.8, SUNRISE], [7.5, DAY], [15.2, DAY], [16.7, GOLDEN], [17.75, DUSK], [18.3, DUSK], [19.5, NIGHT], [24, NIGHT]];

const blend = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => blend(v, b[i], u)) : typeof a === 'number' ? a + (b - a) * u : mix(a, b, u));

/** Everything about the light at an hour; hours past midnight may go on counting. */
export function daylight(hour) {
  const h = ((hour % 24) + 24) % 24;
  let i = 1;
  while (DAYS[i][0] < h) i++;
  const [h0, a] = DAYS[i - 1], [h1, b] = DAYS[i], light = {};
  for (const key of Object.keys(a)) light[key] = a === b ? a[key] : blend(a[key], b[key], (h - h0) / (h1 - h0));
  const sun = (h - 5.5) / 12.3, moon = ((h < 12 ? h + 24 : h) - 18.4) / 10.8;
  const arc = (q, from, to) => (q > 0 && q < 1 ? { x: from + (to - from) * q, up: Math.sin(q * Math.PI) ** 0.8 } : null);
  return { ...light, hour: h, sun: arc(sun, 0.96, 0.33), moon: arc(moon, 0.95, 0.6), east: h > 3 && h < 12 };
}

/** One word for the hour, for the page's own colors before any picture is drawn. */
export const skyName = (hour) => { const h = hour % 24; return h < 4.6 || h >= 18.9 ? 'night' : h < 6.2 ? 'dawn' : h < 16.4 ? 'day' : 'dusk'; };
