import { createWorld, stations } from './world.js';

const movementKeys = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right'
};

function drawMap(ctx, { x, z }, cleared) {
  const { width, height } = ctx.canvas;
  const mapX = worldX => (worldX + 15) * width / 30;
  const mapY = worldZ => (worldZ + 16) * height / 28;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#1b2a3a';
  ctx.fillRect(9, 5, width - 18, height - 10);
  ctx.strokeStyle = '#435c70';
  ctx.strokeRect(9.5, 5.5, width - 19, height - 11);
  ctx.fillStyle = '#6686984f';
  ctx.fillRect(mapX(-1.5), 6, mapX(3) - mapX(0), height - 12);
  for (const [index, station] of stations.entries()) {
    const sx = mapX(station.x);
    const sy = mapY(station.z);
    ctx.fillStyle = cleared(station.id) ? '#b0f8cb' : station.color;
    ctx.fillRect(sx - 7, sy - 7, 14, 14);
    ctx.fillStyle = '#172235';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(cleared(station.id) ? '✓' : index + 1, sx, sy + 3.5);
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(mapX(x) - 3, mapY(z) - 3, 6, 6);
}

export function startGame({ paused, cleared, openMission }) {
  const frame = document.querySelector('#game-frame');
  const canvas = document.querySelector('#world');
  const intro = document.querySelector('#game-intro');
  const start = document.querySelector('#start');
  const hud = document.querySelector('#terminal-hud');
  const interact = document.querySelector('#interact');
  const message = document.querySelector('#nearby-status');
  const touchPad = document.querySelector('#touch-pad');
  const ctx = document.querySelector('#map').getContext('2d');
  const world = createWorld(canvas);
  const keys = new Set();
  const touch = new Map();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  let entered = false;
  let terminal = null;
  let previousMessage;
  let lastFrame = 0;
  let previousMap;
  let redraw = true;

  function updateHud() {
    const status = terminal ? terminal.label + (cleared(terminal.id) ? ' · CLEARED' : '') :
      stations.every(info => cleared(info.id)) ? 'SHIFT COMPLETE · 4 / 4' : 'Walk to a marked terminal.';
    if (status !== previousMessage) {
      message.textContent = status;
      previousMessage = status;
    }
    interact.hidden = !terminal;
  }

  function updateSize() {
    world.resize();
    touchPad.hidden = !entered || !coarse.matches;
    redraw = true;
  }

  function useTerminal() {
    if (!terminal || paused()) return;
    keys.clear();
    touch.clear();
    canvas.focus({ preventScroll: true });
    openMission(terminal.id);
  }

  function frameUpdate(now) {
    requestAnimationFrame(frameUpdate);
    const dt = Math.min(.04, (now - lastFrame) / 1000);
    lastFrame = now;
    if (document.hidden || paused()) return;
    const movement = [...keys].map(code => movementKeys[code]).concat([...touch.values()]);
    const vector = entered ? movement : [];
    const direction = (positive, negative) => Number(vector.includes(positive)) - Number(vector.includes(negative));
    const x = direction('right', 'left');
    const z = direction('down', 'up');
    world.move(x, z, dt);
    terminal = world.nearby();
    if (entered) updateHud();
    const mapState = [world.position.x, world.position.z, ...stations.map(info => cleared(info.id))].join();
    if (redraw || movement.length || mapState !== previousMap || !reduceMotion.matches) {
      world.draw(dt, !reduceMotion.matches, terminal, cleared);
    }
    if (mapState !== previousMap) {
      drawMap(ctx, world.position, cleared);
      previousMap = mapState;
    }
    redraw = false;
  }

  start.disabled = false;
  start.addEventListener('click', () => {
    entered = true;
    intro.hidden = true;
    hud.hidden = false;
    updateSize();
    canvas.focus({ preventScroll: true });
  });
  interact.addEventListener('click', useTerminal);
  document.addEventListener('keydown', event => {
    if (!entered || paused() || !frame.contains(document.activeElement) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (movementKeys[event.code]) {
      keys.add(event.code);
      event.preventDefault();
    }
    if (event.code === 'KeyE' && terminal && !event.repeat) {
      event.preventDefault();
      useTerminal();
    }
  });
  document.addEventListener('keyup', event => keys.delete(event.code));
  frame.addEventListener('focusout', event => {
    if (!frame.contains(event.relatedTarget)) keys.clear();
  });
  const dismissMovement = () => {
    keys.clear();
    touch.clear();
    redraw = true;
  };
  window.addEventListener('blur', dismissMovement);
  document.addEventListener('visibilitychange', dismissMovement);

  touchPad.addEventListener('pointerdown', event => {
    const button = event.target.closest('[data-move]');
    if (!button) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    touch.set(event.pointerId, button.dataset.move);
  });
  for (const eventType of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    touchPad.addEventListener(eventType, event => touch.delete(event.pointerId));
  }

  new ResizeObserver(updateSize).observe(canvas);
  coarse.addEventListener('change', updateSize);
  reduceMotion.addEventListener('change', updateSize);
  updateSize();
  requestAnimationFrame(frameUpdate);
}
