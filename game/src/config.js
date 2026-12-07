// Mercusuar Senja — every tuning value lives in this one file, so iteration is fast.
// Canvas is 1280x720: the judge's contact sheet shrinks it, so shapes must read at a glance.
const CFG = {
  canvas: { width: 1280, height: 720 },
  groundY: 560,
  horizonY: 430,
  // The freighter KM Senja Abadi is the clock: it crosses the horizon in this many seconds.
  shipTimeSeconds: 270,
  ship: {
    startX: 420, startY: 442, startScale: 0.45,
    endX: 965, endY: 448, endScale: 1.0,
  },
  beam: { sweepSeconds: 9, halfWidth: 0.14, length: 560 },
  walk: { pxPerSecond: 260, bobAmp: 3 },
  palette: {
    skyTop: '#2b3a67', skyMid: '#b65c3a', skyLow: '#f2a65a',
    seaDeep: '#123a4d', seaLight: '#2f6f7e', seaFoam: '#bfe3dd',
    rock: '#3a3340', rockLight: '#5a4f5e',
    tower: '#e8ddc9', towerShade: '#b8a888', lampGlass: '#ffd97a',
    cottageWall: '#d9c39a', cottageRoof: '#7a4a3a',
    wood: '#6b4a2f', woodLight: '#8a6a42',
    ink: '#241d18', cream: '#f7ead0', gold: '#ffcf5e',
    baharCoat: '#4a3f55', baharHat: '#2e2620', naraScarf: '#c8372d',
  },
};

// Hotspot geometry lives with the tuning values too, so the scene can be re-laid-out fast.
CFG.hotspots = {
  bahar: { x: 318, y: 398, w: 84, h: 162, label: 'Pak Bahar — the keeper' },
  drum: { x: 596, y: 488, w: 88, h: 72, label: 'Oil drum' },
  lens: { x: 898, y: 108, w: 86, h: 74, label: 'The lamp room — the lens is filthy' },
  lampDoor: { x: 902, y: 452, w: 72, h: 108, label: 'Lamp-room door' },
  chest: { x: 228, y: 500, w: 78, h: 60, label: "Bahar's chest — locked" },
  jetty: { x: 1052, y: 516, w: 200, h: 84, label: 'The jetty' },
  glint: { x: 1104, y: 528, w: 44, h: 40, label: 'Something glints...' },
  glintA: { x: 860, y: 532, w: 44, h: 40, label: 'Something glints by the tower...' },
  glintB: { x: 1000, y: 512, w: 44, h: 40, label: 'Something glints by the rocks...' },
};
CFG.nara = { startX: 200, startY: 560 };
CFG.bahar = { x: 360, y: 560 };
// Seeded RNG so wave phases and star placement are repeatable between runs.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
