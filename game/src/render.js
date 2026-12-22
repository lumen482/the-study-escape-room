// Draws the room and handles clicks: a canvas scene, a text log, an inventory strip and a
// keypad overlay. No images, no fonts from the network: every shape is drawn in code.

import { ROOM, THINGS, press, look } from './world.js';

const { floor, max, min } = Math;

export function createRenderer(canvas, state, onWin) {
  const ctx = canvas.getContext('2d');
  const scale = { x: 1, y: 1 };
  const logEl = document.getElementById('log');
  const invEl = document.getElementById('inventory');
  const padEl = document.getElementById('keypad');
  let logLines = [];

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = floor(w * dpr);
    canvas.height = floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = min(w / ROOM.width, h / ROOM.height);
    scale.x = k;
    scale.y = k;
    scale.ox = (w - ROOM.width * k) / 2;
    scale.oy = (h - ROOM.height * k) / 2;
    draw();
  }

  function say(line) {
    logLines = [...logLines.slice(-4), line];
    logEl.textContent = logLines.join(' ');
  }

  function draw() {
    ctx.save();
    ctx.translate(scale.ox, scale.oy);
    ctx.scale(scale.x, scale.y);
    // wall
    const g = ctx.createLinearGradient(0, 0, 0, ROOM.height);
    g.addColorStop(0, '#2a3346');
    g.addColorStop(1, '#151b28');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, ROOM.width, ROOM.height);
    // floor
    ctx.fillStyle = '#0f131c';
    ctx.fillRect(0, 470, ROOM.width, ROOM.height - 470);
    // door
    const door = thing('door');
    ctx.fillStyle = state.doorOpen ? '#0a0d14' : '#4a3728';
    ctx.fillRect(door.x, door.y, door.w, door.h);
    if (state.doorOpen) {
      ctx.fillStyle = '#7fd1ff';
      ctx.fillRect(door.x + 12, door.y + 12, door.w - 24, door.h - 24);
    }
    // keypad
    const pad = thing('keypad');
    ctx.fillStyle = '#1b2230';
    ctx.fillRect(pad.x, pad.y, pad.w, pad.h);
    ctx.fillStyle = state.doorOpen ? '#3fb950' : '#f85149';
    ctx.beginPath();
    ctx.arc(pad.x + pad.w / 2, pad.y + 18, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '14px ui-monospace, monospace';
    ctx.fillStyle = '#8b98a9';
    ctx.fillText(state.typed || '----', pad.x + 16, pad.y + 58);
    // painting
    const pt = thing('painting');
    ctx.fillStyle = '#8a6b2f';
    ctx.fillRect(pt.x, pt.y, pt.w, pt.h);
    ctx.fillStyle = '#1d3b2a';
    ctx.fillRect(pt.x + 10, pt.y + 10, pt.w - 20, pt.h - 30);
    ctx.fillStyle = '#d8c07a';
    ctx.fillRect(pt.x + pt.w / 2 - 34, pt.y + pt.h - 16, 68, 10);
    // clock
    const ck = thing('clock');
    ctx.fillStyle = '#e6edf3';
    ctx.beginPath();
    ctx.arc(ck.x + ck.w / 2, ck.y + ck.h / 2, ck.w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ck.x + ck.w / 2, ck.y + ck.h / 2);
    ctx.lineTo(ck.x + ck.w / 2 + 18, ck.y + ck.h / 2 - 10);
    ctx.moveTo(ck.x + ck.w / 2, ck.y + ck.h / 2);
    ctx.lineTo(ck.x + ck.w / 2 - 6, ck.y + ck.h / 2 - 26);
    ctx.stroke();
    // desk + drawer
    const dk = thing('desk');
    ctx.fillStyle = '#3a2a1e';
    ctx.fillRect(dk.x, dk.y, dk.w, dk.h);
    const dr = thing('drawer');
    ctx.fillStyle = state.drawerOpen ? '#10141d' : '#2b2016';
    ctx.fillRect(dr.x, dr.y, dr.w, dr.h);
    ctx.fillStyle = '#d8c07a';
    ctx.fillRect(dr.x + dr.w / 2 - 10, dr.y + dr.h / 2 - 3, 20, 6);
    // plant
    const pl = thing('plant');
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(pl.x + 20, pl.y + 80, pl.w - 40, 60);
    ctx.strokeStyle = '#2f7d4f';
    ctx.lineWidth = 6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(pl.x + pl.w / 2, pl.y + 86);
      ctx.quadraticCurveTo(pl.x + 10 + i * 22, pl.y + 40, pl.x + 20 + i * 16, pl.y);
      ctx.stroke();
    }
    // rug
    const rg = thing('rug');
    ctx.fillStyle = '#5a2430';
    ctx.fillRect(rg.x, rg.y, rg.w, rg.h);
    ctx.strokeStyle = '#8a4a56';
    ctx.lineWidth = 3;
    ctx.strokeRect(rg.x + 6, rg.y + 6, rg.w - 12, rg.h - 12);
    ctx.restore();
  }

  function thing(id) {
    return THINGS.find((t) => t.id === id);
  }

  /** The click in room coordinates, or null outside the room. */
  function hit(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left - scale.ox) / scale.x;
    const y = (event.clientY - rect.top - scale.oy) / scale.y;
    // last drawn on top: search back to front
    for (let i = THINGS.length - 1; i >= 0; i--) {
      const t = THINGS[i];
      if (x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) return t.id;
    }
    return null;
  }

  function refreshInventory() {
    invEl.textContent = state.inventory.length ? state.inventory.join(' · ') : 'empty';
  }

  canvas.addEventListener('click', (event) => {
    const id = hit(event);
    if (id === null) return;
    if (id === 'keypad' && !state.doorOpen) {
      padEl.hidden = false;
      return;
    }
    for (const line of look(id, state)) say(line);
    refreshInventory();
    draw();
    if (state.doorOpen) onWin();
  });

  for (const btn of padEl.querySelectorAll('button[data-digit]')) {
    btn.addEventListener('click', () => {
      for (const line of press(btn.dataset.digit, state)) say(line);
      draw();
      if (state.doorOpen) {
        padEl.hidden = true;
        onWin();
      }
    });
  }
  document.getElementById('pad-close').addEventListener('click', () => { padEl.hidden = true; });

  window.addEventListener('resize', resize);
  refreshInventory();
  resize();
  return { draw, say };
}

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
