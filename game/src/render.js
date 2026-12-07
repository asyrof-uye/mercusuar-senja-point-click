// Mercusuar Senja — every pixel is painted here in code. No images, no emoji as art.
function lerp(a, b, t) { return a + (b - a) * t; }
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function wrapText(c, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (c.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
const rng = mulberry32(20261207);
const STARS = Array.from({ length: 60 }, () => ({ x: rng() * 1280, y: rng() * 300, r: rng() * 1.4 + 0.4 }));
function drawSky(c, state, t) {
  const P = CFG.palette;
  const dawn = state.phase === 'win' ? 1 : 0;
  const g = c.createLinearGradient(0, 0, 0, CFG.horizonY);
  g.addColorStop(0, dawn ? '#7a9cc6' : P.skyTop);
  g.addColorStop(0.55, dawn ? '#e8b06a' : P.skyMid);
  g.addColorStop(1, dawn ? '#f7d9a0' : P.skyLow);
  c.fillStyle = g;
  c.fillRect(0, 0, 1280, CFG.horizonY);
  if (!dawn) {
    c.fillStyle = 'rgba(255,255,255,0.7)';
    for (const s of STARS) { c.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(t * 0.7 + s.x)); c.fillRect(s.x, s.y, s.r, s.r); }
    c.globalAlpha = 1;
    // Low sun, half-sunk at the horizon.
    const sg = c.createRadialGradient(180, 400, 8, 180, 400, 90);
    sg.addColorStop(0, 'rgba(255,214,130,0.95)');
    sg.addColorStop(1, 'rgba(255,150,70,0)');
    c.fillStyle = sg;
    c.beginPath(); c.arc(180, 400, 90, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffd682';
    c.beginPath(); c.arc(180, 402, 34, 0, Math.PI * 2); c.fill();
  }
  // Violet dusk clouds.
  c.fillStyle = dawn ? 'rgba(255,255,255,0.5)' : 'rgba(90,60,110,0.55)';
  for (let i = 0; i < 5; i++) {
    const cx = 120 + i * 240 + Math.sin(t * 0.05 + i) * 12;
    const cy = 70 + (i % 3) * 46;
    c.beginPath();
    c.ellipse(cx, cy, 110, 20, 0, 0, Math.PI * 2);
    c.fill();
  }
}
function drawSea(c, state, t) {
  const P = CFG.palette;
  const g = c.createLinearGradient(0, CFG.horizonY, 0, 720);
  g.addColorStop(0, P.seaLight);
  g.addColorStop(1, P.seaDeep);
  c.fillStyle = g;
  c.fillRect(0, CFG.horizonY, 1280, 720 - CFG.horizonY);
  c.strokeStyle = 'rgba(191,227,221,0.35)';
  c.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = CFG.horizonY + 24 + row * 34;
    c.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.1 + row * 1.7) * 4;
      if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke();
  }
  // Sun-path glitter on the water.
  c.fillStyle = 'rgba(255,214,130,0.20)';
  for (let i = 0; i < 8; i++) {
    const w = 60 + i * 8;
    c.fillRect(180 - w / 2, CFG.horizonY + 12 + i * 26, w, 3);
  }
}
function drawRocks(c) {
  const P = CFG.palette;
  c.fillStyle = P.rock;
  c.beginPath();
  c.moveTo(980, 560); c.lineTo(1030, 500); c.lineTo(1090, 520); c.lineTo(1130, 560);
  c.closePath(); c.fill();
  c.fillStyle = P.rockLight;
  c.beginPath();
  c.moveTo(60, 560); c.lineTo(110, 512); c.lineTo(170, 530); c.lineTo(210, 560);
  c.closePath(); c.fill();
  // Foam licks at the base of each rock.
  c.strokeStyle = 'rgba(210,235,255,0.55)';
  c.lineWidth = 2;
  for (const x of [95, 130, 1010, 1070, 1115]) {
    c.beginPath();
    c.arc(x, 558, 8 + (x % 7), Math.PI, Math.PI * 2);
    c.stroke();
  }
}
function drawJetty(c, state, t) {
  const P = CFG.palette;
  c.fillStyle = P.wood;
  c.fillRect(1052, 540, 210, 14);
  c.fillStyle = P.woodLight;
  for (let i = 0; i < 7; i++) c.fillRect(1062 + i * 28, 536, 20, 6);
  c.fillStyle = P.wood;
  c.fillRect(1075, 554, 10, 40);
  c.fillRect(1215, 554, 10, 40);
  if (glintVisible(state)) {
    const on = state.beam.overJetty;
    const tw = on ? 0.6 + 0.4 * Math.sin(t * 6) : 0.25;
    c.save();
    c.globalAlpha = tw;
    c.fillStyle = '#fff3b0';
    const gx = 1126, gy = 548;
    c.beginPath();
    c.moveTo(gx, gy - 12); c.lineTo(gx + 4, gy - 4); c.lineTo(gx + 12, gy); c.lineTo(gx + 4, gy + 4);
    c.lineTo(gx, gy + 12); c.lineTo(gx - 4, gy + 4); c.lineTo(gx - 12, gy); c.lineTo(gx - 4, gy - 4);
    c.closePath(); c.fill();
    c.restore();
  }
}
function drawOptionalGlints(c, state, t) {
  const tw = 0.6 + 0.4 * Math.sin(t * 5);
  const star = (gx, gy, alpha) => {
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = '#fff3b0';
    c.beginPath();
    c.moveTo(gx, gy - 12); c.lineTo(gx + 4, gy - 4); c.lineTo(gx + 12, gy); c.lineTo(gx + 4, gy + 4);
    c.lineTo(gx, gy + 12); c.lineTo(gx - 4, gy + 4); c.lineTo(gx - 12, gy); c.lineTo(gx - 4, gy - 4);
    c.closePath(); c.fill();
    c.restore();
  };
  // The beam's optional glints: they twinkle when the beam points at them.
  if (state.flags.lensClean && state.beam.on && !state.flags.buttonFound) {
    star(882, 552, state.beam.overA ? 0.85 * tw : 0.18);
  }
  if (state.flags.lensClean && state.beam.on && !state.flags.bottleFound) {
    star(1022, 532, state.beam.overB ? 0.85 * tw : 0.18);
  }
}
function drawCottage(c, state) {
  const P = CFG.palette;
  c.fillStyle = P.cottageWall;
  c.fillRect(120, 420, 210, 140);
  c.fillStyle = P.cottageRoof;
  c.beginPath();
  c.moveTo(100, 424); c.lineTo(225, 360); c.lineTo(350, 424);
  c.closePath(); c.fill();
  c.fillStyle = '#5a3626';
  c.fillRect(215, 470, 44, 90);
  c.fillStyle = '#ffd97a';
  c.fillRect(150, 452, 34, 40);
  c.fillStyle = '#3a2a1a';
  c.fillRect(150, 452, 34, 4); c.fillRect(165, 452, 4, 40);
  c.fillStyle = '#ffd97a';
  c.fillRect(280, 452, 34, 40);
  c.fillStyle = '#3a2a1a';
  c.fillRect(280, 452, 34, 4); c.fillRect(295, 452, 4, 40);
}
function drawDrum(c) {
  c.fillStyle = '#7a3a2a';
  roundRect(c, 600, 492, 80, 68, 8); c.fill();
  c.fillStyle = '#9a5240';
  c.fillRect(600, 506, 80, 8); c.fillRect(600, 534, 80, 8);
  c.fillStyle = '#3a2a1a';
  c.beginPath(); c.ellipse(640, 492, 40, 8, 0, 0, Math.PI * 2); c.fill();
}
function drawChest(c, state) {
  const P = CFG.palette;
  const open = state.flags.chestOpen;
  c.fillStyle = P.wood;
  roundRect(c, 228, 512, 78, 48, 6); c.fill();
  c.fillStyle = P.woodLight;
  roundRect(c, 228, 512, 78, open ? 10 : 20, 6); c.fill();
  c.fillStyle = '#d9a441';
  c.fillRect(262, 528, 10, 14);
  if (open) {
    c.fillStyle = '#2a2018';
    c.fillRect(236, 500, 62, 14);
  }
}

function drawTower(c, state) {
  const P = CFG.palette;
  c.fillStyle = P.towerShade;
  c.beginPath();
  c.moveTo(892, 560); c.lineTo(912, 180); c.lineTo(968, 180); c.lineTo(988, 560);
  c.closePath(); c.fill();
  c.fillStyle = P.tower;
  c.beginPath();
  c.moveTo(900, 560); c.lineTo(918, 180); c.lineTo(962, 180); c.lineTo(980, 560);
  c.closePath(); c.fill();
  c.fillStyle = '#8a4a3a';
  c.fillRect(906, 300, 68, 22);
  c.fillStyle = '#5a3626';
  c.fillRect(902, 452, 76, 108);
  c.fillStyle = '#d9a441';
  c.beginPath(); c.arc(940, 506, 5, 0, Math.PI * 2); c.fill();
  // Gallery + lamp room + dome.
  c.fillStyle = '#3a3340';
  c.fillRect(890, 168, 100, 14);
  const lit = state.beam.on;
  c.fillStyle = lit ? '#ffe9a8' : '#2e2a33';
  c.fillRect(902, 112, 76, 56);
  c.fillStyle = lit ? 'rgba(255,217,122,0.85)' : 'rgba(255,255,255,0.12)';
  c.fillRect(910, 120, 12, 40); c.fillRect(934, 120, 12, 40); c.fillRect(958, 120, 12, 40);
  c.fillStyle = '#7a4a3a';
  c.beginPath();
  c.moveTo(892, 112); c.lineTo(940, 74); c.lineTo(988, 112);
  c.closePath(); c.fill();
}
function drawBeam(c, state) {
  if (!state.beam.on) return;
  const ox = 940, oy = 140;
  const ang = state.beam.angle;
  const len = CFG.beam.length;
  const w = CFG.beam.halfWidth;
  const alpha = state.beam.bright ? 0.5 : 0.3;
  const g = c.createLinearGradient(ox, oy, ox + Math.cos(ang) * len, oy + Math.sin(ang) * len);
  g.addColorStop(0, `rgba(255,217,122,${alpha})`);
  g.addColorStop(1, 'rgba(255,217,122,0)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(ox, oy);
  c.lineTo(ox + Math.cos(ang - w) * len, oy + Math.sin(ang - w) * len);
  c.lineTo(ox + Math.cos(ang + w) * len, oy + Math.sin(ang + w) * len);
  c.closePath(); c.fill();
  // Dust motes drift inside the beam.
  for (let i = 0; i < 10; i++) {
    const tt = (i * 0.13 + state.elapsed * 0.03) % 1;
    const along = 120 + tt * (len - 160);
    const side = Math.sin(i * 7.3 + state.elapsed * 0.8) * 26 * tt;
    const mx = ox + Math.cos(ang) * along - Math.sin(ang) * side;
    const my = oy + Math.sin(ang) * along + Math.cos(ang) * side;
    c.fillStyle = 'rgba(255,230,160,' + (0.5 * (1 - tt)).toFixed(2) + ')';
    c.beginPath(); c.arc(mx, my, 2.2, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = `rgba(255,233,168,${state.beam.bright ? 0.9 : 0.5})`;
  c.beginPath(); c.arc(ox, oy, 14, 0, Math.PI * 2); c.fill();
}
function shipPos(state) {
  const p = Math.min(1, state.elapsed / CFG.shipTimeSeconds);
  const s = CFG.ship;
  return {
    x: lerp(s.startX, s.endX, p), y: lerp(s.startY, s.endY, p),
    scale: lerp(s.startScale, s.endScale, p), progress: p,
  };
}
function drawShip(c, state, t) {
  const sp = shipPos(state);
  c.save();
  c.translate(sp.x, sp.y);
  c.scale(sp.scale, sp.scale);
  if (state.phase === 'win') c.translate(40, -6);
  c.fillStyle = '#20242e';
  c.beginPath();
  c.moveTo(-52, 0); c.lineTo(52, 0); c.lineTo(38, 18); c.lineTo(-38, 18);
  c.closePath(); c.fill();
  c.fillStyle = '#f7ead0';
  c.fillRect(-30, -20, 56, 20);
  c.fillStyle = '#c8372d';
  c.fillRect(-12, -38, 14, 18);
  c.fillStyle = 'rgba(200,200,200,0.5)';
  c.beginPath(); c.arc(-5, -44 + Math.sin(t * 2) * 2, 6, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffd97a';
  c.fillRect(-24, -14, 8, 8); c.fillRect(-8, -14, 8, 8); c.fillRect(8, -14, 8, 8);
  c.restore();
}
function drawBahar(c, state, t) {
  const P = CFG.palette;
  const x = CFG.bahar.x, gy = CFG.groundY;
  const bob = Math.sin(t * 1.2) * 1.5;
  c.fillStyle = P.baharCoat;
  c.beginPath();
  c.moveTo(x - 26, gy); c.lineTo(x - 18, gy - 96 + bob); c.lineTo(x + 18, gy - 96 + bob); c.lineTo(x + 26, gy);
  c.closePath(); c.fill();
  c.fillStyle = '#d9b48a';
  c.beginPath(); c.arc(x, gy - 108 + bob, 13, 0, Math.PI * 2); c.fill();
  c.fillStyle = P.baharHat;
  c.beginPath(); c.ellipse(x, gy - 116 + bob, 26, 7, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x, gy - 118 + bob, 13, 0, Math.PI, 0); c.fill();
  // Lantern in hand, warm glow.
  c.fillStyle = 'rgba(255,217,122,0.35)';
  c.beginPath(); c.arc(x + 30, gy - 58, 16, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2e2620';
  c.fillRect(x + 24, gy - 66, 12, 16);
  c.fillStyle = '#ffd97a';
  c.fillRect(x + 27, gy - 62, 6, 8);
}
function drawNara(c, state, t) {
  const P = CFG.palette;
  const n = state.nara;
  const bob = n.moving ? Math.abs(Math.sin(t * 10)) * CFG.walk.bobAmp : Math.sin(t * 1.4) * 1;
  const x = n.x, gy = n.y - bob;
  c.fillStyle = '#3a4a6b';
  c.beginPath();
  c.moveTo(x - 12, n.y); c.lineTo(x - 8, gy - 46); c.lineTo(x + 8, gy - 46); c.lineTo(x + 12, n.y);
  c.closePath(); c.fill();
  c.fillStyle = '#e8c39a';
  c.beginPath(); c.arc(x, gy - 54, 9, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2e2620';
  c.beginPath(); c.arc(x, gy - 56, 9, Math.PI, 0); c.fill();
  c.fillStyle = P.naraScarf;
  c.fillRect(x - 10, gy - 48, 20, 6);
  c.fillRect(x + (n.facing >= 0 ? 8 : -14), gy - 48, 8, 14);
}
function drawItemIcon(c, id, x, y) {
  c.save();
  c.translate(x, y);
  if (id === 'cloth') {
    c.fillStyle = '#e8ddc9';
    roundRect(c, -14, -10, 28, 20, 4); c.fill();
    c.strokeStyle = '#b8a888'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-14, -2); c.lineTo(14, -2); c.moveTo(-14, 5); c.lineTo(14, 5); c.stroke();
  } else if (id === 'can') {
    c.fillStyle = '#7a8a99';
    roundRect(c, -10, -12, 20, 24, 3); c.fill();
    c.fillStyle = '#5a6a79';
    c.fillRect(-14, -8, 5, 6);
    c.fillStyle = '#2e2620';
    c.fillRect(-4, -16, 8, 5);
  } else if (id === 'key') {
    c.strokeStyle = '#d9a441'; c.lineWidth = 4;
    c.beginPath(); c.arc(-4, 0, 7, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(3, 0); c.lineTo(14, 0); c.moveTo(10, 0); c.lineTo(10, 6); c.moveTo(14, 0); c.lineTo(14, 6); c.stroke();
  } else if (id === 'wick') {
    c.strokeStyle = '#e8ddc9'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-12, 8); c.quadraticCurveTo(0, -14, 12, 6); c.stroke();
    c.fillStyle = '#c8372d';
    c.beginPath(); c.arc(12, 2, 4, 0, Math.PI * 2); c.fill();
  } else if (id === 'page') {
    c.fillStyle = '#f7ead0';
    roundRect(c, -10, -13, 20, 26, 2); c.fill();
    c.strokeStyle = '#5a4a3a'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-6, -6); c.lineTo(6, -6); c.moveTo(-6, 0); c.lineTo(6, 0); c.moveTo(-6, 6); c.lineTo(2, 6); c.stroke();
  } else if (id === 'button') {
    c.fillStyle = '#d9a441';
    c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8a6a20';
    for (const [dx, dy] of [[-3, -2], [3, -2], [-3, 3], [3, 3]]) {
      c.beginPath(); c.arc(dx, dy, 1.5, 0, Math.PI * 2); c.fill();
    }
  } else if (id === 'bottle') {
    c.fillStyle = '#7ab8a0';
    roundRect(c, -7, -12, 14, 24, 5); c.fill();
    c.fillStyle = '#5a8a78';
    c.fillRect(-3, -17, 6, 6);
    c.fillStyle = '#f7ead0';
    c.fillRect(-5, -4, 10, 8);
  }
  c.restore();
}
function drawHUD(c, state) {
  const P = CFG.palette;
  c.fillStyle = 'rgba(20,16,28,0.72)';
  c.fillRect(0, 0, 1280, 44);
  c.fillStyle = P.cream;
  c.font = 'bold 20px Georgia, serif';
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('Mercusuar Senja', 20, 23);
  c.font = '15px Georgia, serif';
  c.fillStyle = 'rgba(247,234,208,0.75)';
  c.fillText('— The Last Light', 180, 24);
  // The ship is the clock: a miniature horizon with the freighter's marker.
  const sp = shipPos(state);
  c.strokeStyle = 'rgba(247,234,208,0.5)';
  c.lineWidth = 2;
  c.beginPath(); c.moveTo(480, 30); c.lineTo(900, 30); c.stroke();
  c.fillStyle = '#c8372d';
  c.beginPath(); c.arc(480 + sp.progress * 420, 30, 6, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f7ead0';
  c.beginPath();
  c.moveTo(480 + sp.progress * 420 - 4, 24);
  c.lineTo(480 + sp.progress * 420 + 10, 22);
  c.lineTo(480 + sp.progress * 420 + 4, 30);
  c.closePath(); c.fill();
  c.fillStyle = P.cream;
  c.font = '15px Georgia, serif';
  c.fillText('KM Senja Abadi', 920, 24);
  c.fillStyle = state.flags.lampLit ? '#ffd97a' : 'rgba(247,234,208,0.6)';
  c.textAlign = 'right';
  c.fillText(state.flags.lampLit ? 'THE LAMP IS LIT' : 'The lamp is dark', 1260, 24);
  c.textAlign = 'left';
}
function drawInventory(c, state) {
  const P = CFG.palette;
  c.fillStyle = 'rgba(20,16,28,0.78)';
  c.fillRect(0, 644, 1280, 76);
  c.fillStyle = P.cream;
  c.font = 'bold 14px Georgia, serif';
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('Satchel', 40, 682);
  state.inventory.forEach((item, i) => {
    const sx = 130 + i * 160;
    const selected = state.selectedItem === item.id;
    c.fillStyle = selected ? 'rgba(255,207,94,0.25)' : 'rgba(247,234,208,0.08)';
    roundRect(c, sx, 656, 148, 52, 8); c.fill();
    c.strokeStyle = selected ? '#ffcf5e' : 'rgba(247,234,208,0.35)';
    c.lineWidth = selected ? 2.5 : 1;
    roundRect(c, sx, 656, 148, 52, 8); c.stroke();
    drawItemIcon(c, item.id, sx + 26, 682);
    c.fillStyle = P.cream;
    c.font = 'bold 14px Georgia, serif';
    c.fillText(item.name, sx + 48, 676);
    c.font = '12px Georgia, serif';
    c.fillStyle = 'rgba(247,234,208,0.7)';
    c.fillText(item.desc.length > 22 ? item.desc.slice(0, 22) + '…' : item.desc, sx + 48, 694);
  });
  if (state.selectedItem) {
    const item = state.inventory.find((it) => it.id === state.selectedItem);
    c.fillStyle = '#ffcf5e';
    c.font = 'italic 14px Georgia, serif';
    c.textAlign = 'right';
    c.fillText('Using: ' + item.name + ' — click a hotspot', 1240, 682);
    c.textAlign = 'left';
  }
}
function drawDialogue(c, state) {
  const P = CFG.palette;
  const d = state.dialogue;
  const box = DIALOG_BOX;
  c.fillStyle = 'rgba(20,16,28,0.88)';
  roundRect(c, box.x, box.y, box.w, box.h, 12); c.fill();
  c.strokeStyle = '#ffcf5e';
  c.lineWidth = 2;
  roundRect(c, box.x, box.y, box.w, box.h, 12); c.stroke();
  c.fillStyle = '#ffcf5e';
  c.font = 'bold 16px Georgia, serif';
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(d.speaker, box.x + 20, box.y + 26);
  c.fillStyle = P.cream;
  c.font = '17px Georgia, serif';
  const lines = dialogueTextLines(state);
  lines.forEach((ln, i) => c.fillText(ln, box.x + 20, box.y + 56 + i * 24));
  const btnH = 34, gap = 8;
  const startY = dialogueOptionsTop(state);
  d.options.forEach((opt, i) => {
    const by = startY + i * (btnH + gap);
    c.fillStyle = 'rgba(255,207,94,0.14)';
    roundRect(c, box.x + 16, by, box.w - 32, btnH, 8); c.fill();
    c.strokeStyle = 'rgba(255,207,94,0.55)';
    c.lineWidth = 1;
    roundRect(c, box.x + 16, by, box.w - 32, btnH, 8); c.stroke();
    c.fillStyle = P.cream;
    c.font = '15px Georgia, serif';
    c.fillText(opt.label, box.x + 30, by + btnH / 2 + 1);
  });
}
function drawSay(c, state) {
  const P = CFG.palette;
  c.font = 'italic 17px Georgia, serif';
  const w = c.measureText(state.say).width + 36;
  c.fillStyle = 'rgba(20,16,28,0.8)';
  roundRect(c, 640 - w / 2, 606, w, 32, 16); c.fill();
  c.fillStyle = P.cream;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(state.say, 640, 623);
  c.textAlign = 'left';
}
function drawTooltip(c, state) {
  const label = HOTSPOTS.find((h) => h.id === state.hover).label;
  c.font = '14px Georgia, serif';
  const w = c.measureText(label).width + 20;
  const x = Math.min(1280 - w - 8, mouse.x + 14);
  const y = Math.max(48, mouse.y - 14);
  c.fillStyle = 'rgba(20,16,28,0.9)';
  roundRect(c, x, y, w, 26, 6); c.fill();
  c.strokeStyle = '#ffcf5e';
  c.lineWidth = 1;
  roundRect(c, x, y, w, 26, 6); c.stroke();
  c.fillStyle = '#f7ead0';
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(label, x + 10, y + 14);
}
function drawTitle(c, state, t) {
  c.fillStyle = 'rgba(16,12,26,0.55)';
  c.fillRect(0, 0, 1280, 720);
  c.fillStyle = '#f7ead0';
  c.font = 'bold 64px Georgia, serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('Mercusuar Senja', 640, 250);
  c.fillStyle = '#ffcf5e';
  c.font = 'italic 28px Georgia, serif';
  c.fillText('— The Last Light —', 640, 305);
  c.fillStyle = '#f7ead0';
  c.font = '19px Georgia, serif';
  c.fillText('The lamp is dead. A freighter is coming for the rocks.', 640, 380);
  c.fillText('Relight the last light before the ship wrecks.', 640, 410);
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  c.globalAlpha = pulse;
  c.fillStyle = '#ffcf5e';
  c.font = 'bold 22px Georgia, serif';
  c.fillText('Click to begin', 640, 490);
  c.globalAlpha = 1;
  c.fillStyle = 'rgba(247,234,208,0.7)';
  c.font = '15px Georgia, serif';
  c.fillText('Click a hotspot to walk there · Click an item, then a hotspot, to use it', 640, 540);
  c.textAlign = 'left';
}
function drawWin(c, state) {
  c.fillStyle = 'rgba(16,12,26,0.45)';
  c.fillRect(0, 0, 1280, 720);
  c.fillStyle = 'rgba(20,16,28,0.92)';
  roundRect(c, 180, 140, 600, 440, 16); c.fill();
  c.strokeStyle = '#ffcf5e';
  c.lineWidth = 2;
  roundRect(c, 180, 140, 600, 440, 16); c.stroke();
  c.fillStyle = '#ffcf5e';
  c.font = 'bold 40px Georgia, serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('The Last Light', 480, 195);
  c.fillStyle = '#f7ead0';
  c.font = '18px Georgia, serif';
  c.fillText('The beam swept out — and KM Senja Abadi turned away.', 480, 240);
  c.fillText('Dawn breaks over the coast. The keeper is already asleep.', 480, 267);
  // The ledger fits 8 lines at full size, or all 12 (with optional finds) tighter.
  const n = state.log.length;
  const lh = n > 8 ? 15 : 20;
  const fy = n > 8 ? 13 : 15;
  const ly = n > 8 ? 300 : 305;
  c.font = fy + 'px Georgia, serif';
  c.fillStyle = 'rgba(247,234,208,0.8)';
  state.log.slice(0, 12).forEach((ln, i) => c.fillText('✓ ' + ln, 480, ly + i * lh));
  c.fillStyle = '#ffcf5e';
  c.font = 'bold 18px Georgia, serif';
  c.fillText('Time: ' + Math.round(state.elapsed) + 's  ·  Steps: ' + state.log.length, 480, 478);
  c.fillStyle = 'rgba(255,207,94,0.2)';
  roundRect(c, 380, 505, 200, 50, 10); c.fill();
  c.strokeStyle = '#ffcf5e';
  roundRect(c, 380, 505, 200, 50, 10); c.stroke();
  c.fillStyle = '#f7ead0';
  c.font = 'bold 18px Georgia, serif';
  c.fillText('Play again', 480, 531);
  c.textAlign = 'left';
}
function drawLose(c, state) {
  c.fillStyle = 'rgba(10,8,16,0.72)';
  c.fillRect(0, 0, 1280, 720);
  c.fillStyle = '#f7ead0';
  c.font = 'bold 44px Georgia, serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('The ship struck the rocks.', 640, 280);
  c.font = '19px Georgia, serif';
  c.fillText(state.memory.attempts > 0 ? 'Bahar shakes his head. "Lagi, Nak? The sea does not wait."' : 'The lamp stayed dark, and the sea took its price.', 640, 330);
  c.fillStyle = 'rgba(255,207,94,0.2)';
  roundRect(c, 380, 505, 200, 50, 10); c.fill();
  c.strokeStyle = '#ffcf5e';
  roundRect(c, 380, 505, 200, 50, 10); c.stroke();
  c.fillStyle = '#f7ead0';
  c.font = 'bold 18px Georgia, serif';
  c.fillText('Try again', 480, 531);
  c.textAlign = 'left';
}
function draw(c, state, t) {
  drawSky(c, state, t);
  drawSea(c, state, t);
  drawRocks(c);
  drawJetty(c, state, t);
  drawOptionalGlints(c, state, t);
  drawCottage(c, state);
  drawDrum(c);
  drawChest(c, state);
  drawTower(c, state);
  drawBeam(c, state);
  drawShip(c, state, t);
  drawBahar(c, state, t);
  drawNara(c, state, t);
  // Hover glow on the hovered hotspot.
  if (state.hover && state.phase === 'play' && !state.dialogue) {
    const g = CFG.hotspots[state.hover];
    c.save();
    c.strokeStyle = 'rgba(255,207,94,0.85)';
    c.lineWidth = 2.5;
    c.setLineDash([8, 6]);
    c.strokeRect(g.x - 4, g.y - 4, g.w + 8, g.h + 8);
    c.restore();
  }
  drawHUD(c, state);
  drawInventory(c, state);
  if (state.dialogue) drawDialogue(c, state);
  if (state.say && state.elapsed < state.sayUntil) drawSay(c, state);
  if (state.hover && state.phase === 'play' && !state.dialogue) drawTooltip(c, state);
  if (state.phase === 'title') drawTitle(c, state, t);
  if (state.phase === 'win') drawWin(c, state);
  if (state.phase === 'lose') drawLose(c, state);
}
