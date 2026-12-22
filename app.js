import { missions } from './missions.js';

const storageKey = 'secure-shift:training:v1';
const dialog = document.querySelector('#overlay');
const panel = document.querySelector('#panel');
const windowLabel = document.querySelector('#window-label');
const grid = document.querySelector('#mission-grid');

let saved = loadProgress();
let view;
let run;
let opener;

function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey)) || {};
    return Object.fromEntries(missions.flatMap(mission => {
      const entry = raw[mission.id];
      if (!entry || typeof entry !== 'object') return [];
      const { best, decisions } = entry;
      const validBest = Number.isInteger(best) && best >= 0 && best <= mission.scenarios.length;
      const validDecisions = Array.isArray(decisions) && decisions.length <= mission.scenarios.length &&
        decisions.every((choice, index) => Number.isInteger(choice) && choice >= 0 && choice < mission.scenarios[index].options.length);
      return [[mission.id, { best: validBest ? best : undefined, decisions: validDecisions ? decisions : [] }]];
    }));
  } catch {
    return {};
  }
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    // Training still works in memory if browser storage is unavailable.
  }
  updateDashboard();
}

grid.innerHTML = missions.map((mission, index) => `
  <article class="card ${mission.id}">
    <div class="card-visual" aria-hidden="true">
      <span class="mission-number">${String(index + 1).padStart(2, '0')}</span>
      <span class="token">
        <span class="token-side"></span><span class="token-bottom"></span>
        <span class="token-face"><svg viewBox="0 0 24 24">${mission.icon}</svg></span>
      </span>
    </div>
    <div class="card-body">
      <p class="card-tag">${mission.tag}</p>
      <h3>${mission.title}</h3>
      <p class="card-description">${mission.description}</p>
      <button class="card-action" type="button" data-mission="${mission.id}"><span></span><span aria-hidden="true">→</span></button>
    </div>
  </article>`).join('');

const cardButtons = [...grid.querySelectorAll('[data-mission]')];

function updateDashboard() {
  const complete = missions.filter(mission => saved[mission.id]?.best !== undefined).length;
  const xp = missions.reduce((sum, mission) => sum + (saved[mission.id]?.best ?? 0) * 100, 0);
  document.querySelector('#xp').textContent = `${xp} XP`;
  document.querySelector('#count').textContent = `${complete} / ${missions.length} complete`;
  document.querySelector('#completion').value = complete;
  for (const button of cardButtons) {
    const mission = missions.find(item => item.id === button.dataset.mission);
    const progress = saved[mission.id];
    const state = progress?.decisions.length ? 'Resume mission' :
      progress?.best !== undefined ? 'Replay mission' : 'Play mission';
    button.firstElementChild.textContent = state;
    button.setAttribute('aria-label', `${state}: ${mission.title}`);
  }
}

function show(label, html) {
  windowLabel.textContent = label;
  panel.innerHTML = html;
  if (!dialog.open) {
    opener = document.activeElement;
    dialog.showModal();
  }
  panel.querySelector('#panel-title').focus();
}

function begin(mission) {
  view = 'mission';
  const progress = saved[mission.id];
  const decisions = progress?.decisions ?? [];
  run = { mission, decisions: [...decisions], step: Math.max(0, decisions.length - 1) };
  renderScenario();
}

function renderScenario() {
  const { mission, decisions, step } = run;
  const scenario = mission.scenarios[step];
  const selected = decisions[step];
  show(mission.tag, `
    <p class="panel-meta">${mission.title} · Scenario ${step + 1} of ${mission.scenarios.length}</p>
    <h2 id="panel-title" tabindex="-1">${scenario.title}</h2>
    <div class="scenario">
      <span class="scenario-label">${scenario.kind}</span>
      <p>${scenario.context}</p>
      ${scenario.details ? `<div class="mail">${scenario.details.map(detail =>
        `<span>${detail.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</span>`).join('')}</div>` : ''}
    </div>
    <p id="decision">What’s your safest next move?</p>
    <div class="answers" role="group" aria-labelledby="decision">${scenario.options.map((option, index) =>
      `<button class="answer" type="button" data-choice="${index}" aria-keyshortcuts="${index + 1}">
        <kbd aria-hidden="true">${index + 1}</kbd><span>${option}</span>
      </button>`).join('')}</div>
    <div class="feedback" role="status"></div>
    <div class="panel-actions" id="advance" hidden>
      <button class="button primary" type="button" data-action="next">
        ${step + 1 === mission.scenarios.length ? 'Finish mission' : 'Next scenario'} <span aria-hidden="true">→</span>
      </button>
    </div>`);
  if (selected !== undefined) revealAnswer(selected, false);
}

function revealAnswer(selected, moveFocus) {
  const { mission, step } = run;
  const scenario = mission.scenarios[step];
  for (const button of panel.querySelectorAll('[data-choice]')) {
    const choice = Number(button.dataset.choice);
    if (choice === scenario.answer) button.dataset.result = 'right';
    else if (choice === selected) button.dataset.result = 'wrong';
    button.disabled = true;
  }
  const heading = selected === scenario.answer ? 'Good call. +100 XP' : 'Take another look';
  const correction = selected === scenario.answer ? '' : `The safest move was: ${scenario.options[scenario.answer]} `;
  panel.querySelector('.feedback').innerHTML = `<strong>${heading}</strong><p>${correction}${scenario.lesson}</p>`;
  const advance = panel.querySelector('#advance');
  advance.hidden = false;
  if (moveFocus) advance.querySelector('button').focus();
}

function choose(index) {
  const { mission, decisions, step } = run;
  if (decisions[step] !== undefined || index >= mission.scenarios[step].options.length) return;
  decisions.push(index);
  saved[mission.id] = { best: saved[mission.id]?.best, decisions: [...decisions] };
  saveProgress();
  revealAnswer(index, true);
}

function advance() {
  const { mission, decisions, step } = run;
  if (decisions[step] === undefined) return;
  if (step + 1 < mission.scenarios.length) {
    run.step += 1;
    renderScenario();
    return;
  }
  const score = decisions.filter((choice, index) => choice === mission.scenarios[index].answer).length;
  const previous = saved[mission.id]?.best ?? 0;
  const best = Math.max(previous, score);
  saved[mission.id] = { best, decisions: [] };
  saveProgress();
  view = 'debrief';
  const next = missions.find(item => saved[item.id]?.best === undefined);
  show('MISSION DEBRIEF', `
    <p class="panel-meta">${mission.title}</p>
    <h2 id="panel-title" tabindex="-1">Mission complete!</h2>
    <p>You chose the safest action in <strong>${score} of ${mission.scenarios.length}</strong> scenarios. Your best score for this mission is <strong>${best * 100} XP</strong>.</p>
    <p>${next ? 'Take another mission or replay this one to practice the choices you missed.' : 'You’ve completed all four missions. Revisit any mission to practice again.'}</p>
    <div class="panel-actions">
      ${next ? `<button class="button primary" type="button" data-mission="${next.id}">Next mission <span aria-hidden="true">→</span></button>` :
        '<button class="button primary" type="button" data-open="progress">View results</button>'}
      <button class="button secondary" type="button" data-mission="${mission.id}">Replay mission</button>
    </div>`);
}

function showProgress() {
  view = 'progress';
  show('SHIFT LOG', `
    <h2 id="panel-title" tabindex="-1">Your progress</h2>
    <p>Earn 100 XP for each safe decision. Your total uses your best score in each mission. Progress is stored in this browser.</p>
    <ul class="progress-list">${missions.map(mission => {
      const entry = saved[mission.id];
      const score = entry?.best;
      return `<li><strong>${mission.title}</strong>${score !== undefined ? `<span>${score * 100} / ${mission.scenarios.length * 100} XP</span>` :
        `<span data-pending>${entry?.decisions.length ? 'In progress' : 'Ready'}</span>`}</li>`;
    }).join('')}</ul>
    <div class="panel-actions"><button class="button secondary" type="button" data-action="close">Back to missions</button>
      ${Object.keys(saved).length ? '<button class="button secondary" type="button" data-action="confirm-reset">Reset progress</button>' : ''}
    </div>`);
}

function showGuide() {
  view = 'guide';
  show('FIELD GUIDE', `
    <h2 id="panel-title" tabindex="-1">Keep this handy</h2>
    <ul class="guide-list">
      <li><strong>Suspicious message?</strong><p>Pause and verify through a known channel. Use your workplace’s approved phishing-reporting process.</p></li>
      <li><strong>Handling protected health information (PHI)?</strong><p>Verify the recipient and their authorization. Use approved systems and follow your organization’s minimum necessary policies where they apply.</p></li>
      <li><strong>Signing in or stepping away?</strong><p>Use an approved password manager and MFA. Deny unexpected sign-in prompts, lock your screen and apply updates as directed.</p></li>
      <li><strong>Something went wrong?</strong><p>Report promptly to the appropriate IT, Security or Privacy team through your internal channels. Keep relevant details available for responders.</p></li>
    </ul>
    <p>Reference material</p>
    <ul>
      <li><a href="https://www.cisa.gov/sites/default/files/2024-09/Secure-Our-World-4-Easy-Ways-Stay-Safe-Online-Tip-Sheet.pdf">CISA · Secure Our World</a></li>
      <li><a href="https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/minimum-necessary-requirement/index.html">HHS · Minimum necessary guidance</a></li>
      <li><a href="https://www.hhs.gov/hipaa/for-professionals/security/laws-regulations/index.html">HHS · HIPAA Security Rule summary</a></li>
    </ul>`);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.mission) begin(missions.find(mission => mission.id === button.dataset.mission));
  if (button.dataset.open === 'field-guide') showGuide();
  if (button.dataset.open === 'progress') showProgress();
  if (button.id === 'close' || button.dataset.action === 'close') dialog.close();
  if (button.dataset.choice !== undefined) choose(Number(button.dataset.choice));
  if (button.dataset.action === 'next') advance();
  if (button.dataset.action === 'confirm-reset') {
    view = 'reset';
    show('SHIFT LOG', `
      <h2 id="panel-title" tabindex="-1">Reset training progress?</h2>
      <p>This clears all mission scores and answers in this browser.</p>
      <div class="panel-actions">
        <button class="button secondary" type="button" data-open="progress">Cancel</button>
        <button class="button primary" type="button" data-action="reset">Clear progress</button>
      </div>`);
  }
  if (button.dataset.action === 'reset') {
    saved = {};
    saveProgress();
    showProgress();
  }
});

dialog.addEventListener('keydown', event => {
  if (view !== 'mission' || event.altKey || event.ctrlKey || event.metaKey || event.repeat || !/^[1-3]$/.test(event.key)) return;
  event.preventDefault();
  choose(Number(event.key) - 1);
});

dialog.addEventListener('close', () => {
  view = undefined;
  opener?.focus();
});

updateDashboard();

import('./game.js')
  .then(({ startGame }) => startGame({
    paused: () => dialog.open,
    cleared: id => saved[id]?.best !== undefined,
    openMission: id => begin(missions.find(mission => mission.id === id))
  }))
  .catch(() => {
    document.querySelector('#game-fallback').hidden = false;
    document.querySelector('#game-intro').hidden = true;
    document.querySelector('#radar').hidden = true;
    document.querySelector('#world').hidden = true;
  });
