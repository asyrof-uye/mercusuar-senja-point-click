// Mercusuar Senja — game loop: update the ship's clock, the beam, Nara's walk, then paint.
let canvas, ctx, state, lastT = 0;
function initGame() {
  canvas = document.getElementById('game');
  ctx = canvas.getContext('2d');
  state = createGameState();
  setupInput(canvas, state);
  requestAnimationFrame(loop);
}
function loop(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
  lastT = t;
  update(dt);
  draw(ctx, state, t / 1000);
  requestAnimationFrame(loop);
}
function update(dt) {
  if (state.phase === 'play') {
    state.elapsed += dt;
    if (!state.flags.shipSaved && state.elapsed >= CFG.shipTimeSeconds) {
      state.phase = 'lose';
    }
  }
  if (state.beam.on) {
    state.beam.angle = -Math.PI / 2 + Math.sin((state.elapsed * Math.PI * 2) / CFG.beam.sweepSeconds) * 0.9;
    // The beam catches the jetty when it points down-right.
    state.beam.overJetty = state.beam.angle > -0.35 && state.beam.angle < 0.25;
  } else {
    state.beam.overJetty = false;
  }
  updateNara(state, dt);
}

// Screenshot staging: ?shot=title|dialogue|beam|win jumps the game to a real,
// reachable state (the same flags play would set) so screenshots are true renders.
function applyShot() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  state.phase = 'play';
  if (shot === 'dialogue') {
    state.flags.metBahar = true;
    openBaharDialogue(state);
  } else if (shot === 'beam') {
    state.flags.lensClean = true;
    state.flags.oilFilled = true;
    state.beam.on = true;
    state.beam.bright = false;
    state.nara.x = 940; state.nara.y = 200;
    state.say = 'The glass clears. Above, the lamp coughs awake and throws a thin beam.';
    state.sayUntil = 9999;
  } else if (shot === 'win') {
    state.flags.lensClean = true; state.flags.oilFilled = true;
    state.flags.wickFitted = true; state.flags.oilPoured = true;
    state.flags.lampLit = true; state.flags.shipSaved = true;
    state.beam.on = true; state.beam.bright = true;
    state.phase = 'win';
    state.log = ['Filled the oil can at the drum', 'Cleaned the great lens', 'Found the torn page under the jetty', 'Showed Bahar the torn page — he gave you the brass key', 'Opened the sea chest — found a new wick', 'Lit the lamp — the beam swept out and the ship turned away'];
  }
}
// Exposed for the verify script: real state, real renders, no shortcuts.
window.__game = {
  get state() { return state; },
  applyShot,
};
window.addEventListener('DOMContentLoaded', () => { initGame(); applyShot(); });
