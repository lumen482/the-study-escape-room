// Boot: make the state, the renderer, and the win banner. No loop: the room changes only on a
// click, and every click redraws.
import { createState } from './world.js';
import { createRenderer } from './render.js';

const canvas = document.getElementById('game');
const state = createState();
const won = document.getElementById('won');

const renderer = createRenderer(canvas, state, () => {
  won.hidden = false;
});

renderer.say('You wake on the floor of a small room. The door is locked. Click what you see.');
