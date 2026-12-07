// Mercusuar Senja — the whole run's state in one object: flags, memory, inventory, timer.
// Nothing here touches the DOM; render.js reads it, input.js writes it.
function createGameState() {
  return {
    phase: 'title', // title | play | win | lose
    elapsed: 0, // seconds of play (the ship's clock)
    flags: {
      oilFilled: false, lensClean: false, pageFound: false,
      pageShown: false, hasKey: false, chestOpen: false,
      hasWick: false, wickFitted: false, oilPoured: false,
      lampLit: false, shipSaved: false, metBahar: false,
    },
    // The inventory starts with exactly two objects, as the brief's screenshots require.
    inventory: [
      { id: 'cloth', name: 'Lens Cloth', desc: 'Soft, salt-stiff cloth.' },
      { id: 'can', name: 'Oil Can', desc: 'Empty. Smells of kerosene.' },
    ],
    selectedItem: null,
    dialogue: null, // { speaker, text, options: [{label, run}] }
    say: null, // one-line narration from Nara ("The can is full.")
    sayUntil: 0,
    nara: { x: 200, y: 560, path: [], moving: false, facing: 1, pendingAction: null },
    beam: { angle: -Math.PI / 2, on: false, bright: false, overJetty: false },
    memory: { kneeAsks: 0, attempts: 0, greeted: false, pageShown: false },
    hover: null, // hotspot id under the cursor
    hoverItem: null, // inventory index under the cursor
    log: [], // every completed step, for the win ledger
  };
}

function hasItem(state, id) { return state.inventory.some((it) => it.id === id); }
function addItem(state, item) {
  if (hasItem(state, item.id)) return;
  state.inventory.push(item);
}
function removeItem(state, id) {
  state.inventory = state.inventory.filter((it) => it.id !== id);
}
function setFlag(state, name) { state.flags[name] = true; }
function noteStep(state, text) { state.log.push(text); }
// A fresh run after a wreck: Bahar remembers the attempt (memory.attempts survives).
function resetRun(state) {
  const attempts = state.memory.attempts + 1;
  const fresh = createGameState();
  fresh.memory.attempts = attempts;
  fresh.phase = 'play';
  return fresh;
}
