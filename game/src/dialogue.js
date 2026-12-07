// Mercusuar Senja — Pak Bahar's dialogue tree. He remembers everything:
// first meeting, the knee, the page, the lamp. Repeat clicks get memory lines.
const DIALOG_BOX = { x: 560, y: 280, w: 640, h: 360 };
function openBaharDialogue(state) {
  const f = state.flags;
  const m = state.memory;
  if (!f.metBahar) {
    setFlag(state, 'metBahar');
    state.dialogue = {
      speaker: 'Pak Bahar',
      text: 'You walk like someone the sea sent. The lamp is dead, Nak, and that freighter out there — KM Senja Abadi — is coming for the rocks. I cannot climb anymore. Will you?',
      options: [
        { label: 'What does the lamp need?', run: (s) => baharLamp(s) },
        { label: 'Tell me about the ship.', run: (s) => baharShip(s) },
        { label: 'Your knee — what happened?', run: (s) => baharKnee(s) },
        { label: 'Not now.', run: (s) => { s.dialogue = null; } },
      ],
    };
    return;
  }
  const options = [
    { label: 'What does the lamp need?', run: (s) => baharLamp(s) },
    { label: 'Tell me about the ship.', run: (s) => baharShip(s) },
    { label: 'Your knee — what happened?', run: (s) => baharKnee(s) },
  ];
  if (f.pageFound && !f.pageShown) options.push({ label: 'Show him the torn page.', run: (s) => showPageToBahar(s) });
  if (f.buttonFound && !f.buttonShown) options.push({ label: 'Show the brass button.', run: (s) => showButtonToBahar(s) });
  if (f.bottleFound && !f.bottleShown) options.push({ label: 'Show the message in a bottle.', run: (s) => showBottleToBahar(s) });
  options.push({ label: 'Goodbye for now.', run: (s) => { s.dialogue = null; } });
  state.dialogue = {
    speaker: 'Pak Bahar',
    text: m.greeted ? 'Yes, Nak? The sea does not wait, and neither does that ship.' : 'Back again. Good — the lamp is still dark, and the ship is still coming.',
    options,
  };
  m.greeted = true;
}
// Option buttons share one layout between dialogue.js and render.js:
// they start after the wrapped speaker text, so nothing ever overlaps.
let measureCtx = null;
function dialogueTextLines(state) {
  if (!state.dialogue) return [];
  if (!state.dialogue._lines) {
    if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
    measureCtx.font = '17px Georgia, serif';
    state.dialogue._lines = wrapText(measureCtx, state.dialogue.text, DIALOG_BOX.w - 40);
  }
  return state.dialogue._lines;
}
function dialogueOptionsTop(state) {
  return DIALOG_BOX.y + 56 + dialogueTextLines(state).length * 24 + 10;
}
function dialogueOptionAt(state, x, y) {
  if (!state.dialogue) return null;
  const opts = state.dialogue.options;
  const btnH = 34, gap = 8;
  const startY = dialogueOptionsTop(state);
  for (let i = 0; i < opts.length; i++) {
    const by = startY + i * (btnH + gap);
    if (x >= DIALOG_BOX.x + 16 && x <= DIALOG_BOX.x + DIALOG_BOX.w - 16 && y >= by && y <= by + btnH) return opts[i];
  }
  return null;
}

function baharLamp(state) {
  const f = state.flags;
  let text = 'Oil, a clean lens, and a new wick. The drum by the tower still holds oil. The lens is filthy — you have a cloth, yes? And the wick... the spare is in my chest. The key stays with me until I trust a person.';
  if (f.lensClean) text = 'The lens is clean — you did that. Now the wick. The spare is in my chest, and the key stays with me until I trust a person.';
  if (f.wickFitted && f.oilPoured) text = 'Oil, wick — both done. Then light it, Nak. Light it and let the beam do the talking.';
  state.dialogue = {
    speaker: 'Pak Bahar',
    text,
    options: [
      { label: 'Tell me about the ship.', run: (s) => baharShip(s) },
      { label: 'Your knee — what happened?', run: (s) => baharKnee(s) },
      { label: 'Understood.', run: (s) => { s.dialogue = null; } },
    ],
  };
}
function baharShip(state) {
  state.dialogue = {
    speaker: 'Pak Bahar',
    text: 'KM Senja Abadi. She carries salt and schoolbooks for the islands. Her captain is young and her charts are old — she will not see the rocks in this dusk. The lamp is the only voice she will hear.',
    options: [
      { label: 'What does the lamp need?', run: (s) => baharLamp(s) },
      { label: 'Understood.', run: (s) => { s.dialogue = null; } },
    ],
  };
}
function baharKnee(state) {
  const m = state.memory;
  m.kneeAsks += 1;
  let text = 'Forty years of spiral stairs, then one wet step in the storm of ’98. The sea gave me this lighthouse and took my knee as its price. Do not climb like I did — climb like you mean to come back down.';
  if (m.kneeAsks === 2) text = 'I told you about the knee, Nak. Ask me about the lamp instead — the ship is closer than my story.';
  if (m.kneeAsks >= 3) text = 'Lututku, Nak. Sudah kubilang. The knee. Now go — the lamp, the lens, the wick. Those are the things that matter.';
  state.dialogue = {
    speaker: 'Pak Bahar',
    text,
    options: [
      { label: 'What does the lamp need?', run: (s) => baharLamp(s) },
      { label: 'Understood.', run: (s) => { s.dialogue = null; } },
    ],
  };
}
