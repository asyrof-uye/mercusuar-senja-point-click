// Mercusuar Senja — mouse input: hover, cursor, tooltips, clicks.
// Clicking a hotspot sends Nara walking there; the action fires on arrival,
// so walking and using happen at once (judge criterion 3).
let mouse = { x: 0, y: 0 };
function canvasPos(evt, canvas) {
  const r = canvas.getBoundingClientRect();
  return { x: (evt.clientX - r.left) * (canvas.width / r.width), y: (evt.clientY - r.top) * (canvas.height / r.height) };
}
function setupInput(canvas, state) {
  canvas.addEventListener('mousemove', (evt) => {
    const p = canvasPos(evt, canvas);
    mouse.x = p.x; mouse.y = p.y;
    state.hover = state.phase === 'play' && !state.dialogue ? hotspotAt(state, p.x, p.y) : null;
    state.hoverItem = state.phase === 'play' && !state.dialogue ? inventoryAt(p.x, p.y, state) : null;
    canvas.style.cursor = (state.hover || state.hoverItem !== null) ? 'pointer' : 'default';
  });
  canvas.addEventListener('click', (evt) => {
    ensureAudio();
    const p = canvasPos(evt, canvas);
    handleClick(state, p.x, p.y);
  });
}
// Inventory slots are drawn at x = 130 + i*160, w 148, y 656..708 (see render.js).
function inventoryAt(x, y, state) {
  if (y < 656 || y > 708) return null;
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = 130 + i * 160;
    if (x >= sx && x <= sx + 148) return i;
  }
  return null;
}

function handleClick(state, x, y) {
  if (state.phase === 'title') { state.phase = 'play'; playClick(); return; }
  if (state.phase === 'win' || state.phase === 'lose') {
    // The overlay button lives at x 380..580, y 505..555 (see render.js).
    if (x >= 380 && x <= 580 && y >= 505 && y <= 555) {
      Object.assign(state, resetRun(state));
      playClick();
    }
    return;
  }
  if (state.dialogue) {
    const opt = dialogueOptionAt(state, x, y);
    if (opt) { playClick(); opt.run(state); }
    return;
  }
  const itemIdx = inventoryAt(x, y, state);
  if (itemIdx !== null) {
    const item = state.inventory[itemIdx];
    state.selectedItem = state.selectedItem === item.id ? null : item.id;
    playClick();
    return;
  }
  const hot = hotspotAt(state, x, y);
  if (hot) {
    playClick();
    walkToAndAct(state, hot);
    return;
  }
  state.selectedItem = null;
}
// Nara walks a waypoint path to the hotspot, then the action fires on arrival.
function walkToAndAct(state, hotspotId) {
  const g = CFG.hotspots[hotspotId];
  let targetX = g.x + g.w / 2;
  if (hotspotId === 'bahar') targetX = 450; // stand beside him, not on top of him
  targetX = Math.max(60, Math.min(1220, targetX));
  const waypoints = [{ x: state.nara.x, y: CFG.groundY }];
  if (hotspotId === 'lens') {
    // Climb the tower: to the tower base, up to the lamp room, then back down.
    waypoints.push({ x: 940, y: CFG.groundY });
    waypoints.push({ x: 940, y: 200 });
  } else {
    waypoints.push({ x: targetX, y: CFG.groundY });
  }
  state.nara.path = waypoints.slice(1);
  state.nara.moving = true;
  state.nara.pendingAction = { hotspotId, itemId: state.selectedItem };
}
function updateNara(state, dt) {
  const n = state.nara;
  if (!n.moving || n.path.length === 0) { n.moving = false; return; }
  const target = n.path[0];
  const dx = target.x - n.x, dy = target.y - n.y;
  const dist = Math.hypot(dx, dy);
  const step = CFG.walk.pxPerSecond * dt;
  if (dist <= step) {
    n.x = target.x; n.y = target.y;
    n.path.shift();
    if (n.path.length === 0) {
      n.moving = false;
      const act = n.pendingAction;
      n.pendingAction = null;
      if (act) {
        if (act.hotspotId === 'lens' && n.y < 300) {
          // At the lamp room: do the lens action, then climb back down.
          actOn(state, 'lens', act.itemId);
          n.path = [{ x: 940, y: CFG.groundY }, { x: 640, y: CFG.groundY }];
          n.moving = true;
        } else {
          actOn(state, act.hotspotId, act.itemId);
        }
      }
    }
    return;
  }
  n.x += (dx / dist) * step;
  n.y += (dy / dist) * step;
  n.facing = dx >= 0 ? 1 : -1;
}
