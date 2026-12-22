export const locations = {
  inbox: { name: 'Admin Office', x: -34, z: 13, color: '#ba9fea', kind: 'computer' },
  directory: { name: 'Information Kiosk', x: 13, z: 11, color: '#c5d9ef', kind: 'computer' },
  security: { name: 'Security Control', x: -30, z: -29, color: '#b5d5ff', kind: 'computer' },
  cart: { name: 'Loading Dock', x: 35, z: 29, color: '#efb57f', kind: 'cart' },
  intake: { name: 'Clinic Intake', x: 31, z: -13, color: '#91e4d0', kind: 'computer' },
  vault: { name: 'Records Vault', x: 29, z: -37, color: '#91e4d0', kind: 'vault' },
  signIn: { name: 'Staff Workroom', x: 43, z: -13, color: '#91e4d0', kind: 'computer' },
  tablet: { name: 'Transit Shelter', x: -22, z: 39, color: '#fdca81', kind: 'tablet' },
  tech: { name: 'IT Workshop', x: -42, z: -10, color: '#fdca81', kind: 'vault' }
};

export const incidents = [
  {
    id: 'mail', number: '01', title: 'False Dispatch', color: '#c2a8ff',
    story: 'A payroll notice in the Admin Office is pushing staff to open an unexpected link.',
    steps: [
      { at: 'inbox', action: 'Inspect message header', detail: 'The sender’s address does not match Payroll. The notice claims access will expire in ten minutes.',
        result: 'You left the link untouched. Use the campus directory to verify the notice through a trusted channel.' },
      { at: 'directory', action: 'Call Payroll from the directory', detail: 'The directory lists a verified internal Payroll extension.',
        result: 'Payroll confirmed the notice was fake. Take the message details to Security Control.' },
      { at: 'security', action: 'Submit phishing report', detail: 'Send the suspicious message details to the approved reporting desk.',
        result: 'Security can review and contain the phishing campaign. You verified the request without using the message’s link.' }
    ]
  },
  {
    id: 'records', number: '02', title: 'Wrong Route', color: '#9df7d7',
    story: 'A courier cart at the Loading Dock has a sealed patient packet routed to general outgoing mail.',
    steps: [
      { at: 'cart', action: 'Pull sealed packet from dispatch', detail: 'The address on the route label does not match the authorized internal transfer.',
        result: 'You intercepted the packet before it left. Keep it sealed and confirm the handoff at Clinic Intake.' },
      { at: 'intake', action: 'Verify the recipient and packet label', detail: 'The intake clerk can confirm the destination against the authorized transfer record.',
        result: 'Intake confirmed the Records Vault is the authorized destination. Take the sealed packet there.' },
      { at: 'vault', action: 'Hand off packet at Records Vault', detail: 'The authorized records custodian is ready to log the transfer.',
        result: 'The packet reached its authorized recipient. You protected the contents throughout the transfer.' }
    ]
  },
  {
    id: 'access', number: '03', title: 'Ghost Sign-In', color: '#ff9c9e',
    story: 'An unexpected sign-in approval request has appeared at the Staff Workroom.',
    steps: [
      { at: 'signIn', action: 'Deny and record the sign-in prompt', detail: 'Nobody at this workstation initiated the sign-in. The approval prompt is still pending.',
        result: 'You denied the request and noted the time. Report the unexpected prompt to Security Control.' },
      { at: 'security', action: 'File account security alert', detail: 'Security needs the time and workstation so the team can investigate.',
        result: 'Security can investigate the account. You refused an unexpected MFA request and reported it promptly.' }
    ]
  },
  {
    id: 'device', number: '04', title: 'Last Stop', color: '#ffcb81',
    story: 'A work tablet was left on a bench at the Transit Shelter.',
    steps: [
      { at: 'tablet', action: 'Secure the unattended tablet', detail: 'The tablet is still at the shelter. Handle it without opening apps or searching for the owner.',
        result: 'You secured the tablet. Bring it to the IT Workshop with the location where you found it.' },
      { at: 'tech', action: 'Log and hand the tablet to IT', detail: 'IT can identify the owner and assess whether any further steps are needed.',
        result: 'You documented the location and handed the device to IT. The team can now assess possible exposure.' }
    ]
  }
];

export const storageKey = 'secure-shift:campus:v1';

export function activeObjectives(state) {
  return incidents.flatMap(incident => {
    const step = incident.steps[state[incident.id] ?? 0];
    return step ? [{ incident, step, location: locations[step.at] }] : [];
  });
}
