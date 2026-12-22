import { activeObjectives, incidents } from './incidents.js';
import { bounds, createWorld, districts } from './world.js';

const movementKeys = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right'
};

function drawMap(ctx, pos, objectives, tracking) {
  const { width, height } = ctx.canvas;
  const mapX = x => (x + bounds.x) / (2 * bounds.x) * width;
  const mapY = z => (z + bounds.z) / (2 * bounds.z) * height;
  ctx.fillStyle = '#192634';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#456072';
  ctx.strokeRect(.5, .5, width - 1, height - 1);
  ctx.fillStyle = '#364b60';
  ctx.fillRect(mapX(-5), 1, mapX(5) - mapX(-5), height - 2);
  ctx.fillRect(1, mapY(-5), width - 2, mapY(3) - mapY(-5));
  for (const district of districts) {
    const x = mapX(district.x - district.width / 2);
    const z = mapY(district.z - district.depth / 2);
    ctx.fillStyle = '#2c4051';
    ctx.fillRect(x, z, district.width * width / (2 * bounds.x), district.depth * height / (2 * bounds.z));
    ctx.fillStyle = district.color;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(district.name, mapX(district.x), z + 9);
  }
  for (const { incident, location } of objectives) {
    const x = mapX(location.x);
    const y = mapY(location.z);
    ctx.fillStyle = incident.color;
    ctx.fillRect(x - 6, y - 6, 12, 12);
    ctx.fillStyle = '#15232e';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(incident.number.at(-1), x, y + 3);
    if (tracking?.incident.id === incident.id) {
      ctx.strokeStyle = incident.color;
      ctx.strokeRect(x - 8, y - 8, 16, 16);
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(mapX(pos.x) - 2.5, mapY(pos.z) - 2.5, 5, 5);
}

export function startGame(options) {
  const frame = document.querySelector('#game');
  const canvas = document.querySelector('#world');
  const map = document.querySelector('#map').getContext('2d');
  const prompt = document.querySelector('#prompt');
  const toast = document.querySelector('#toast');
  const tracker = document.querySelector('#tracker');
  const trackerDirection = document.querySelector('#tracker-direction');
  const trackerName = document.querySelector('#tracker-name');
  const trackerDistance = document.querySelector('#tracker-distance');
  const waypoint = document.querySelector('#waypoint');
  const progress = document.querySelector('#progress');
  const interact = document.querySelector('#interact');
  const touchPad = document.querySelector('#touch-pad');
  const world = createWorld(canvas);
  const keys = new Set();
  const touches = new Map();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const arrows = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
  let near;
  let last;
  let lastTime = 0;
  let mapState;
  let frameDirty = true;
  let toastTimeout;
  let lookPointer;

  function focus() {
    if (!options.paused()) canvas.focus({ preventScroll: true });
  }

  function stop() {
    keys.clear();
    touches.clear();
    frameDirty = true;
  }

  function announce(text) {
    clearTimeout(toastTimeout);
    toast.textContent = text;
    toast.hidden = false;
    toastTimeout = setTimeout(() => { toast.hidden = true; }, 10000);
  }

  function use() {
    if (!near || options.paused()) return;
    const objective = near;
    near = undefined;
    stop();
    prompt.hidden = true;
    focus();
    options.act(objective, () => announce(objective.step.result));
  }

  function updateHud(pos, objectives, candidate, tracking) {
    const contained = incidents.length - objectives.length;
    const summary = `${contained} / ${incidents.length} contained`;
    if (progress.textContent !== summary) progress.textContent = summary;
    tracker.hidden = !tracking;
    if (tracking) {
      const deltaX = tracking.location.x - pos.x;
      const deltaZ = tracking.location.z - pos.z;
      const bearing = (Math.atan2(deltaX, -deltaZ) + world.bearing()) / (Math.PI / 4);
      const direction = arrows[((Math.round(bearing) % 8) + 8) % 8];
      const range = Math.max(1, Math.round(Math.hypot(deltaX, deltaZ)));
      const search = tracking.step.at === 'tablet' && range < 16;
      const distance = search ? `Tablet signal · ${range < 5 ? 'strong' : range < 10 ? 'medium' : 'weak'}` :
        `${range} m · Incident ${tracking.incident.number}`;
      if (trackerDirection.textContent !== direction) trackerDirection.textContent = direction;
      if (trackerName.textContent !== tracking.location.name) trackerName.textContent = tracking.location.name;
      if (trackerDistance.textContent !== distance) trackerDistance.textContent = distance;
    }
    prompt.hidden = !candidate;
    if (candidate && candidate.step !== last) {
      document.querySelector('#prompt-location').textContent = candidate.location.name + ' / ' + candidate.incident.title;
      document.querySelector('#prompt-detail').textContent = candidate.step.detail;
      document.querySelector('#action-label').textContent = candidate.step.action;
    }
    last = candidate?.step;
  }

  function update(now) {
    requestAnimationFrame(update);
    const dt = Math.min(.045, (now - lastTime) / 1000);
    lastTime = now;
    if (document.hidden || options.paused()) return;

    const directions = [...keys].map(code => movementKeys[code]).concat([...touches.values()]);
    const axis = (plus, minus) => Number(directions.includes(plus)) - Number(directions.includes(minus));
    const moving = axis('right', 'left') || axis('down', 'up');
    const turn = Number(keys.has('KeyZ')) - Number(keys.has('KeyX'));
    if (turn) world.rotate(turn * dt * 1.8);
    world.move(axis('right', 'left'), axis('down', 'up'), dt, keys.has('ShiftLeft') || keys.has('ShiftRight'));
    const state = options.state();
    world.update(dt, !reduceMotion.matches, state);
    const { position } = world;
    const objectives = activeObjectives(state).map(objective => ({
      ...objective, location: world.location(objective.step.at, objective.location)
    }));
    const distance = location => Math.hypot(location.x - position.x, location.z + .9 - position.z);
    objectives.sort((a, b) => distance(a.location) - distance(b.location));
    const tracking = objectives.find(item => item.incident.id === options.tracked()) ?? objectives[0];
    near = tracking && distance(tracking.location) < 2.35 ? tracking :
      objectives.find(item => distance(item.location) < 2.35);
    updateHud(position, objectives, near, tracking);
    const nextMap = [
      position.x, position.z, tracking?.incident.id,
      ...objectives.map(item => `${item.step.at}:${Math.round(item.location.x * 3)}`)
    ].join();
    if (frameDirty || moving || turn || nextMap !== mapState || !reduceMotion.matches) {
      world.draw(dt, !reduceMotion.matches, new Set(objectives.map(item => item.step.at)), state);
      const hint = tracking && !near && world.project(tracking.location, 5.35);
      waypoint.hidden = !hint?.visible;
      if (hint?.visible) {
        waypoint.style.transform = `translate(${Math.round(hint.x * canvas.clientWidth)}px, ${Math.round(hint.y * canvas.clientHeight)}px)`;
        const ticket = waypoint.firstElementChild;
        if (ticket.textContent !== tracking.incident.number) ticket.textContent = tracking.incident.number;
      }
    }
    if (nextMap !== mapState) {
      drawMap(map, position, objectives, tracking);
      mapState = nextMap;
    }
    frameDirty = false;
  }

  interact.addEventListener('click', use);
  canvas.addEventListener('click', focus);
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || lookPointer) return;
    lookPointer = { id: event.pointerId, x: event.clientX };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (lookPointer?.id !== event.pointerId) return;
    world.rotate((lookPointer.x - event.clientX) * .007);
    lookPointer.x = event.clientX;
    frameDirty = true;
  });
  canvas.addEventListener('lostpointercapture', () => { lookPointer = undefined; });
  document.addEventListener('keydown', event => {
    if (options.paused() || !frame.contains(document.activeElement) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (movementKeys[event.code] || ['ShiftLeft', 'ShiftRight', 'KeyZ', 'KeyX'].includes(event.code)) {
      keys.add(event.code);
      if (movementKeys[event.code]) event.preventDefault();
    }
    if (event.code === 'KeyE' && !event.repeat && near) {
      event.preventDefault();
      use();
    }
    if (event.code === 'KeyJ' && !event.repeat) {
      event.preventDefault();
      stop();
      options.dispatch();
    }
  });
  document.addEventListener('keyup', event => keys.delete(event.code));
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', stop);
  frame.addEventListener('focusout', event => {
    if (!frame.contains(event.relatedTarget) || event.relatedTarget?.closest('dialog')) stop();
  });

  touchPad.addEventListener('pointerdown', event => {
    const button = event.target.closest('[data-move]');
    if (!button) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    touches.set(event.pointerId, button.dataset.move);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    touchPad.addEventListener(type, event => touches.delete(event.pointerId));
  }
  new ResizeObserver(() => {
    world.resize();
    frameDirty = true;
  }).observe(canvas);

  document.querySelector('#loading').hidden = true;
  document.querySelector('#unavailable').hidden = true;
  world.resize();
  focus();
  if (options.briefing) announce(options.briefing);
  requestAnimationFrame(update);

  return {
    focus,
    stop,
    reset() {
      world.reset();
      stop();
      toast.hidden = true;
    }
  };
}
