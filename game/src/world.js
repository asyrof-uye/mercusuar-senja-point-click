// Mercusuar Senja — the scene's data: hotspots, what they say, and the puzzle chain.
// No drawing here; render.js paints, input.js calls actOn.
const HOTSPOTS = [
  { id: 'bahar', label: 'Pak Bahar — the keeper' },
  { id: 'drum', label: 'Oil drum' },
  { id: 'lens', label: 'The lamp room — the lens is filthy' },
  { id: 'lampDoor', label: 'Lamp-room door' },
  { id: 'chest', label: "Bahar's chest — locked" },
  { id: 'jetty', label: 'The jetty' },
  { id: 'glint', label: 'Something glints...' },
  { id: 'glintA', label: 'Something glints by the tower...' },
  { id: 'glintB', label: 'Something glints by the rocks...' },
];
// The glint only exists once the lens is clean and the lamp's beam is sweeping.
function glintVisible(state) {
  return state.flags.lensClean && state.beam.on && !state.flags.pageFound;
}
// Optional beam glints: the beam's best idea, exercised more than twice.
function glintAVisible(state) {
  return state.flags.lensClean && state.beam.on && !state.flags.buttonFound;
}
function glintBVisible(state) {
  return state.flags.lensClean && state.beam.on && !state.flags.bottleFound;
}
function hotspotVisible(state, id) {
  if (id === 'glint') return glintVisible(state);
  if (id === 'glintA') return glintAVisible(state);
  if (id === 'glintB') return glintBVisible(state);
  return true;
}
function hotspotAt(state, x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (!hotspotVisible(state, h.id)) continue;
    const g = CFG.hotspots[h.id];
    if (x >= g.x && x <= g.x + g.w && y >= g.y && y <= g.y + g.h) return h.id;
  }
  return null;
}
const EXAMINE = {
  bahar: 'An old keeper, wide-brim hat, lantern in hand. He watches the sea like it owes him an answer.',
  drum: 'A drum of lamp oil, half full. The cap is stiff but it turns.',
  lens: 'The great lens, filmed with salt and soot. No light gets through that.',
  lampDoor: 'The tower door. Behind it, the lamp waits — dark, cold, out of oil and out of wick.',
  chest: "Bahar's sea chest, padlocked. He keeps the key on him, wherever that is.",
  jetty: 'Old wood, salt-eaten. Something catches the light out here when the beam passes.',
  glint: 'A glint in the boards — paper, wedged under the jetty.',
};

// Every click on a hotspot (or an item on a hotspot) comes here and returns what happens.
// Puzzles are solved from the story, never by combining everything with everything.
function actOn(state, hotspotId, itemId) {
  const f = state.flags;
  const say = (text) => { state.say = text; state.sayUntil = state.elapsed + 4; };
  if (hotspotId === 'bahar') {
    // Only the torn page, the button and the bottle are "show" actions; any
    // other selected item is set aside and the conversation opens.
    if (itemId === 'page') { showPageToBahar(state); return; }
    if (itemId === 'button') { showButtonToBahar(state); return; }
    if (itemId === 'bottle') { showBottleToBahar(state); return; }
    state.selectedItem = null;
    openBaharDialogue(state);
    return;
  }
  if (hotspotId === 'drum') {
    if (itemId === 'can' || (!itemId && hasItem(state, 'can'))) {
      if (f.oilFilled) { say('The can is already full.'); return; }
      setFlag(state, 'oilFilled');
      noteStep(state, 'Filled the oil can at the drum');
      say('The can is full. Heavy, honest work.');
      playPickup();
      return;
    }
    if (itemId === 'cloth') { say('The cloth will not hold oil.'); return; }
    say('A drum of lamp oil. I need the can for this.');
    return;
  }
  if (hotspotId === 'lens') {
    if (itemId === 'cloth') {
      if (f.lensClean) { say('The lens is already clean.'); return; }
      setFlag(state, 'lensClean');
      state.beam.on = true;
      noteStep(state, 'Cleaned the great lens — the lamp coughed awake');
      say('The glass clears. Above, the lamp coughs awake and throws a thin beam.');
      playChime();
      return;
    }
    if (itemId) { say('That will not clean glass.'); return; }
    say('The lens is filthy with salt and soot. It needs a cloth.');
    return;
  }
  if (hotspotId === 'glint') {
    if (f.pageFound) return;
    setFlag(state, 'pageFound');
    addItem(state, { id: 'page', name: 'Torn Page', desc: 'A page from the ship’s log.' });
    noteStep(state, 'Found the torn page under the jetty');
    say('A torn page, wedged under the boards. The writing is careful, loved.');
    playPickup();
    return;
  }
  if (hotspotId === 'glintA') {
    if (f.buttonFound) return;
    setFlag(state, 'buttonFound');
    addItem(state, { id: 'button', name: 'Brass Button', desc: 'A keeper’s uniform button.' });
    noteStep(state, 'Found a brass button in the grass by the tower');
    say('A brass button, green with age. A keeper’s uniform button — Bahar’s, from long ago.');
    playPickup();
    return;
  }
  if (hotspotId === 'glintB') {
    if (f.bottleFound) return;
    setFlag(state, 'bottleFound');
    addItem(state, { id: 'bottle', name: 'Message Bottle', desc: 'A bottle with a note inside.' });
    noteStep(state, 'Found a message in a bottle by the rocks');
    say('A bottle, wedged between the rocks. Something is rolled up inside it.');
    playPickup();
    return;
  }
  if (hotspotId === 'jetty') {
    say(f.lensClean ? 'The beam sweeps the boards. Something glints when the light passes.' : 'Old wood, salt-eaten. Too dark to see anything down here.');
    return;
  }
  if (hotspotId === 'chest') {
    if (itemId === 'key' || (!itemId && hasItem(state, 'key'))) {
      if (f.chestOpen) { say('The chest stands open, empty now.'); return; }
      setFlag(state, 'chestOpen');
      setFlag(state, 'hasWick');
      addItem(state, { id: 'wick', name: 'New Wick', desc: 'A fresh wick, still new.' });
      noteStep(state, 'Opened the sea chest — found a new wick');
      say('Inside: a new wick, wrapped in oilcloth. Bahar kept one spare, always.');
      playPickup();
      return;
    }
    if (itemId) { say('That does not fit the padlock.'); return; }
    say('Locked. Bahar keeps the key on him.');
    return;
  }
  if (hotspotId === 'lampDoor') {
    if (!f.wickFitted && (itemId === 'wick' || (!itemId && hasItem(state, 'wick')))) {
      setFlag(state, 'wickFitted');
      removeItem(state, 'wick');
      noteStep(state, 'Fitted the new wick in the lamp');
      say('The wick seats true. Now it needs oil.');
      playPickup();
      return;
    }
    if (f.wickFitted && !f.oilPoured && (itemId === 'can' || (!itemId && f.oilFilled))) {
      setFlag(state, 'oilPoured');
      noteStep(state, 'Poured oil into the lamp');
      say('Oil glugs into the reservoir. One thing left: a flame.');
      playPickup();
      return;
    }
    if (f.wickFitted && f.oilPoured && !f.lampLit) {
      lightTheLamp(state);
      return;
    }
    if (!f.wickFitted) { say('The lamp has no wick. A flame would have nothing to hold.'); return; }
    if (!f.oilPoured) { say('The wick is in, but the reservoir is dry.'); return; }
    say('The lamp is lit. The beam is already sweeping.');
    return;
  }
}
function showPageToBahar(state) {
  setFlag(state, 'pageShown');
  setFlag(state, 'hasKey');
  addItem(state, { id: 'key', name: 'Brass Key', desc: 'Warm from Bahar’s pocket.' });
  noteStep(state, 'Showed Bahar the torn page — he gave you the brass key');
  state.memory.pageShown = true;
  state.dialogue = {
    speaker: 'Pak Bahar',
    text: 'That is her hand. My wife wrote the ship’s log the year she sailed... You found what the sea kept. Take the key, Nak. The chest holds a spare wick — I always kept one.',
    options: [{ label: 'Thank you, Pak.', run: (s) => { s.dialogue = null; } }],
  };
  playChime();
}
function showButtonToBahar(state) {
  setFlag(state, 'buttonShown');
  noteStep(state, 'Showed Bahar the brass button — he remembered his first year');
  state.dialogue = {
    speaker: 'Pak Bahar',
    text: 'My button. I lost it my first year as keeper, running the lamp in a storm — I was nineteen and terrified of the dark. You have sharp eyes, Nak. The beam shows you what it showed me.',
    options: [{ label: 'Thank you, Pak.', run: (s) => { s.dialogue = null; } }],
  };
  playChime();
}
function showBottleToBahar(state) {
  setFlag(state, 'bottleShown');
  noteStep(state, 'Showed Bahar the message in a bottle — he read it twice');
  state.dialogue = {
    speaker: 'Pak Bahar',
    text: 'A sailor’s note, thrown overboard years ago: "Tell my mother the sea is kind tonight." He never knew if it arrived. It arrived, Nak. You brought it home. Keep the bottle — the sea gives back what it is given.',
    options: [{ label: 'Thank you, Pak.', run: (s) => { s.dialogue = null; } }],
  };
  playChime();
}
function lightTheLamp(state) {
  setFlag(state, 'lampLit');
  state.beam.on = true;
  state.beam.bright = true;
  setFlag(state, 'shipSaved');
  noteStep(state, 'Lit the lamp — the beam swept out and the ship turned away');
  state.phase = 'win';
  playWinChord();
}
