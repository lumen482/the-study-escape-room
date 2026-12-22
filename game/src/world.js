// The room: what is in it, what it hides, and what each lock needs.
// A player clicks a thing on the scene: it is read, taken, or opened. Two locks, one clue
// in plain sight (the painting's brass plate is worn to four digits), one keypad.

export const ROOM = {
  width: 960,
  height: 600,
};

/** Everything clickable, drawn by render.js in this order. */
export const THINGS = [
  { id: 'door', label: 'the door', x: 720, y: 150, w: 190, h: 330 },
  { id: 'keypad', label: 'the keypad', x: 760, y: 330, w: 110, h: 90 },
  { id: 'painting', label: 'the painting', x: 120, y: 110, w: 260, h: 190 },
  { id: 'desk', label: 'the desk', x: 430, y: 400, w: 230, h: 120 },
  { id: 'drawer', label: 'the desk drawer', x: 455, y: 470, w: 180, h: 40 },
  { id: 'clock', label: 'the clock', x: 640, y: 90, w: 90, h: 90 },
  { id: 'plant', label: 'the potted fern', x: 80, y: 460, w: 110, h: 140 },
  { id: 'rug', label: 'the rug', x: 300, y: 520, w: 330, h: 70 },
];

/** The code hidden in plain sight: the painting's plate reads 4-7-2-9, the clock is stuck at 4:72, the drawer's label says 29. */
export const KEYPAD_CODE = '4729';

/** What the player says when it clicks something: a first message, and one after the state has moved. */
export function look(id, state) {
  switch (id) {
    case 'door':
      return state.doorOpen
        ? ['The door stands open. Cool air, and the corridor beyond.']
        : ['A heavy door. One deadbolt, thrown. Beside it a keypad glows: four digits.'];
    case 'keypad':
      return state.doorOpen
        ? ['The keypad is dark now: the door took the code.']
        : ['Four digits, a red light. The plate under it is worn where fingers have pressed: 1 2 3 4 5 6 7 8 9 0, but only 4, 7, 2 and 9 are rubbed bright.'];
    case 'painting':
      return ['A landscape in a gilt frame. On its lower edge a brass plate, engraved 4729, then worn smooth by a thumb.'];
    case 'desk':
      return ['A writing desk. Ink, an old ledger, a lamp with no bulb.'];
    case 'drawer':
      if (!state.hasKey) {
        return ['A drawer, locked with a small brass keyhole.'];
      }
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        state.inventory.push('brass key');
        return ['The drawer slides open. Inside, a brass key and a note: "the fern drinks too much".'];
      }
      return ['The drawer is empty now.'];
    case 'plant':
      if (!state.hasCoin) {
        state.hasCoin = true;
        state.inventory.push('tarnished coin');
        return ['The fern is mostly dry leaves. Under the pot, a tarnished coin, and a scrap of paper: the clock was set at 4:72 the night it stopped.'];
      }
      return ['The fern is mostly dry leaves.'];
    case 'clock':
      return ['A stopped wall clock: the hands hold at 4 and 72 minutes, which is to say 5:12. Somebody has written under the face: not the hour, the number.'];
    case 'rug':
      if (!state.hasKeypadHint) {
        state.hasKeypadHint = true;
        return ['You lift the rug. Under it, four worn spots in the floor, like a code written by standing: 4, 7, 2, 9.'];
      }
      return ['The rug, a little less flat now.'];
    default:
      return ['Nothing there.'];
  }
}

/** Pressing a keypad digit: returns the player's line and moves the state. */
export function press(digit, state) {
  if (state.doorOpen) return ['The door is open already.'];
  state.typed = (state.typed + digit).slice(-4);
  if (state.typed === KEYPAD_CODE) {
    state.doorOpen = true;
    return ['The red light turns green. The deadbolt throws back with a clunk: the door is open.'];
  }
  return [`The keypad shows ${state.typed.split('').join(' ')}. The light stays red.`];
}

export function createState() {
  return {
    typed: '',
    doorOpen: false,
    drawerOpen: false,
    hasKey: true,
    hasCoin: false,
    hasKeypadHint: false,
    inventory: [],
  };
}
