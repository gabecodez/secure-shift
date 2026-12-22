const records = {
  inbox: {
    system: 'MERCURY MAIL',
    heading: 'Review the payroll message',
    fields: [
      ['Subject', 'Payroll access expires in ten minutes'],
      ['Display name', 'Campus Payroll'],
      ['Message', 'Use the link in this notice to restore your access.']
    ],
    inspect: 'Reveal sender details',
    evidence: [['Actual sender', 'payroll-notice@external.example'], ['Link destination', 'verification.external.example'], ['Campus directory', 'Payroll is listed on the internal directory.']],
    confirm: 'Flag message and verify separately'
  },
  cart: {
    system: 'COURIER MANIFEST',
    heading: 'Intercept the outgoing packet',
    fields: [['Parcel', 'Sealed patient records'], ['Dispatch lane', 'External carrier']],
    inspect: 'Compare routing labels',
    evidence: [['Cart destination', 'General outgoing mail'], ['Transfer label', 'Internal only · recipient pending verification']],
    confirm: 'Remove sealed packet from cart'
  },
  signIn: {
    system: 'CAMPUS IDENTITY',
    heading: 'Unexpected sign-in approval',
    fields: [['Request', 'Approve a sign-in to your work account'], ['Status', 'Awaiting approval'], ['Staff member', 'I didn’t initiate a sign-in.']],
    inspect: 'Review request activity',
    evidence: [['Origin', 'Unrecognized session'], ['Logged event', 'Time and workstation recorded for Security']],
    confirm: 'Deny request and preserve the event'
  },
  tablet: {
    system: 'ASSET RECOVERY',
    heading: 'Recover the work tablet',
    fields: [['Found at', 'Transit Shelter · north bench'], ['Screen', 'Locked']],
    inspect: 'Check exterior asset label',
    evidence: [['Inventory tag', 'CAMPUS–024'], ['Handoff destination', 'IT Workshop']],
    confirm: 'Secure the tablet for handoff'
  }
};

function rows(fields) {
  return fields.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
}

export function workbenchFor(location) {
  return records[location];
}

export function renderWorkbench(panel, record, confirm) {
  panel.innerHTML = `
    <p class="signal-label"><i></i> ${record.system}</p>
    <h2 id="panel-title" tabindex="-1">${record.heading}</h2>
    <dl class="terminal-record">${rows(record.fields)}</dl>
    <div id="readout" class="terminal-readout" hidden>
      <p class="signal-label">INSPECTION READOUT</p>
      <dl class="terminal-record">${rows(record.evidence)}</dl>
    </div>
    <div class="panel-actions workbench-actions">
      <button class="button" type="button" data-inspect>${record.inspect}</button>
      <button class="button primary" type="button" data-confirm hidden>${record.confirm}</button>
    </div>`;
  const inspect = panel.querySelector('[data-inspect]');
  const accept = panel.querySelector('[data-confirm]');
  inspect.addEventListener('click', () => {
    panel.querySelector('#readout').hidden = false;
    accept.hidden = false;
    inspect.hidden = true;
    accept.focus();
  });
  accept.addEventListener('click', confirm, { once: true });
}
