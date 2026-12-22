import { activeObjectives, incidents, storageKey } from './incidents.js';
import { renderWorkbench, workbenchFor } from './workbench.js';
import { campusAudio } from './audio.js';

const game = document.querySelector('#game');
const landing = document.querySelector('#landing');
const dialog = document.querySelector('#overlay');
const panel = document.querySelector('#panel');
const play = document.querySelector('#play');
const audio = campusAudio(document.querySelector('#sound'));
let state = load();
let tracked;
let gameInstance;
let initialization;
let focusReturn;
let panelName;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) ?? {};
    return Object.fromEntries(incidents.map(incident => {
      const value = saved[incident.id];
      return [incident.id, Number.isInteger(value) && value >= 0 && value <= incident.steps.length ? value : 0];
    }));
  } catch {
    return {};
  }
}

function updateState(incident) {
  state[incident.id] = (state[incident.id] ?? 0) + 1;
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // The current shift still works when browser storage is unavailable.
  }
}

function showPanel(name) {
  panelName = name;
  if (name === 'guide') {
    panel.innerHTML = `
      <h2 id="panel-title" tabindex="-1">Field guide</h2>
      <p>Patrol the campus and walk to a marked location. Read what’s happening there and take the action shown. Dispatch lists each incident and its next destination.</p>
      <p>Use your workplace’s approved processes for reporting incidents, verifying recipients and handling protected health information (PHI).</p>
      <ul>
        <li><a href="https://www.cisa.gov/sites/default/files/2024-09/Secure-Our-World-Phishing-Tip-Sheet.pdf">CISA phishing guidance</a></li>
        <li><a href="https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/minimum-necessary-requirement/index.html">HHS minimum necessary guidance</a></li>
        <li><a href="https://www.hhs.gov/hipaa/for-professionals/security/laws-regulations/index.html">HHS HIPAA Security Rule summary</a></li>
      </ul>
      <div class="panel-actions">${game.hidden ? '' : '<button class="button" type="button" data-panel="dispatch">Back to dispatch</button>'}</div>`;
  } else if (name === 'reset') {
    panel.innerHTML = `
      <h2 id="panel-title" tabindex="-1">Start another patrol?</h2>
      <p>This reopens all incidents and clears your saved progress for this patrol.</p>
      <div class="panel-actions"><button class="button" type="button" data-panel="dispatch">Cancel</button>
      <button class="button primary" type="button" data-reset>Restart patrol</button></div>`;
  } else {
    const objectives = activeObjectives(state);
    panel.innerHTML = `
      <h2 id="panel-title" tabindex="-1">${objectives.length ? 'Dispatch log' : 'Campus secured'}</h2>
      <p>${objectives.length ? 'Track a location or explore the campus in any order.' : 'You contained all four incidents. The actions you took during this patrol are below.'}</p>
      <ul class="incident-list">${incidents.map(incident => {
        const objective = objectives.find(item => item.incident === incident);
        return `<li><h3>${incident.number} / ${incident.title}</h3>
          <p>${objective ? incident.story : incident.steps.at(-1).result}</p>${objective ?
          `<p class="case-stage">STEP ${(state[incident.id] ?? 0) + 1} / ${incident.steps.length} · ${objective.location.name}</p>` : ''}${objective ?
          `<button class="button" type="button" data-track="${incident.id}">${tracked === incident.id ? 'Tracking' : 'Track'} ${objective.location.name}</button>` :
          '<p class="contained">✓ Contained</p>'}</li>`;
      }).join('')}</ul>
      <div class="panel-actions"><button class="button" type="button" data-panel="guide">Field guide</button>
      ${!objectives.length ? '<button class="button" type="button" data-panel="reset">Play another patrol</button>' : ''}</div>`;
  }

  openPanel();
}

function openPanel() {
  if (!dialog.open) {
    focusReturn = document.activeElement;
    (game.hidden ? document.body : game).append(dialog);
    dialog.showModal();
  }
  panel.querySelector('h2').focus();
}

function performAction(objective, onComplete) {
  function complete() {
    updateState(objective.incident);
    audio.cue(state[objective.incident.id] === objective.incident.steps.length);
    if (activeObjectives(state).length === 0) showPanel('dispatch');
    else if (dialog.open) dialog.close();
    onComplete();
  }

  const workbench = workbenchFor(objective.step.at);
  if (!workbench) {
    complete();
    return;
  }
  panelName = 'workbench';
  renderWorkbench(panel, workbench, complete);
  openPanel();
}

function enterGame() {
  landing.hidden = true;
  game.hidden = false;
  if (game.requestFullscreen) game.requestFullscreen().catch(() => {});
  audio.start();
  if (!initialization) {
    initialization = import('./game.js').then(({ startGame }) => {
      gameInstance = startGame({
        state: () => state,
        tracked: () => tracked,
        paused: () => dialog.open || game.hidden,
        act: performAction,
        briefing: activeObjectives(state).length ? 'You’re on the clock. Open Dispatch to review the active cases, or follow the tracker to the closest incident.' : '',
        dispatch: () => showPanel('dispatch')
      });
    }).catch(() => {
      document.querySelector('#loading').hidden = true;
      document.querySelector('#unavailable').hidden = false;
      audio.stop();
      document.querySelector('#return').focus();
      initialization = undefined;
    });
  }
  gameInstance?.focus();
}

function exitGame() {
  if (dialog.open) dialog.close();
  if (document.fullscreenElement === game) document.exitFullscreen().catch(() => {});
  game.hidden = true;
  audio.stop();
  landing.hidden = false;
  gameInstance?.stop();
  play.focus();
}

play.addEventListener('click', enterGame);
document.querySelector('#exit').addEventListener('click', exitGame);
document.querySelector('#return').addEventListener('click', exitGame);
document.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  if (game.hidden) focusReturn?.focus();
  else gameInstance?.focus();
});

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.panel) showPanel(button.dataset.panel);
  if (button.dataset.track) {
    tracked = button.dataset.track;
    dialog.close();
  }
  if (button.hasAttribute('data-reset') && panelName === 'reset') {
    state = {};
    tracked = undefined;
    try { localStorage.removeItem(storageKey); } catch { /* Storage is optional. */ }
    gameInstance?.reset();
    dialog.close();
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !game.hidden && !dialog.open && !document.fullscreenElement) exitGame();
});
