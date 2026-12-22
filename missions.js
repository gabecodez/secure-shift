export const missions = [
  {
    id: 'phish',
    tag: 'PHISHING DEFENSE',
    title: 'Inbox Intruder',
    description: 'Spot the warning signs in suspicious messages.',
    icon: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
    scenarios: [
      {
        kind: 'SIMULATED EMAIL',
        title: 'The payroll deadline',
        context: 'An email says your direct deposit will be suspended unless you verify your account in the next 30 minutes.',
        details: ['From: Payroll Desk <payroll@staff-services.example>', 'Button label: Verify payroll'],
        options: ['Use the button before the deadline.', 'Report the message and verify through the payroll portal you normally use.', 'Reply and ask the sender whether this is real.'],
        answer: 1,
        lesson: 'A surprise deadline and an unfamiliar sender domain are clues. Use your approved phishing-reporting channel and contact Payroll through a trusted directory or portal.'
      },
      {
        kind: 'SIMULATED TEXT',
        title: 'The message from your manager',
        context: 'An unfamiliar number claims to be your manager. It asks you to buy gift cards and send the codes between patient appointments.',
        options: ['Contact your manager using a known work number, and report the suspicious text.', 'Ask the unfamiliar number to confirm your manager’s name.', 'Buy one card first to see if the request is real.'],
        answer: 0,
        lesson: 'Caller ID, display names and personal details can be faked. Verify through a separate trusted channel. Gift card codes are effectively cash.'
      },
      {
        kind: 'SIMULATED EMAIL',
        title: 'The unexpected document',
        context: 'A message that appears to come from a coworker contains an unexpected scheduling attachment. A preview asks you to enable macros.',
        options: ['Open it because the sender looks familiar.', 'Send the attachment to coworkers to see whether it opens for them.', 'Leave it unopened and report it using the approved channel.'],
        answer: 2,
        lesson: 'A familiar account can be compromised. Keep macros off for unexpected files and let Security review the reported message. Confirm legitimate requests separately.'
      }
    ]
  },
  {
    id: 'phi',
    tag: 'PHI & DATA PRIVACY',
    title: 'Patient Data Vault',
    description: 'Practice sharing patient information safely.',
    icon: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/>',
    scenarios: [
      {
        kind: 'SIMULATED WORK REQUEST',
        title: 'The oversized export',
        context: 'An authorized scheduling teammate needs appointment times and callback numbers. The export also includes diagnoses and clinical notes.',
        options: ['Send the full export because the teammate works here.', 'Upload the export to your personal drive and share a link.', 'Share the permitted fields needed for scheduling through an approved system.'],
        answer: 2,
        lesson: 'Identifiable health information can be PHI. Check the recipient’s authorization, use the approved channel and limit fields when the minimum necessary standard applies. Follow workplace policy for exceptions, including certain treatment disclosures.'
      },
      {
        kind: 'SIMULATED TOOL REQUEST',
        title: 'The quick summary',
        context: 'You could save time by pasting a patient note into a free AI tool. Your workplace has not approved the tool for handling PHI.',
        options: ['Keep the note in an authorized workflow and check policy for approved tools.', 'Paste the note and erase the chat afterward.', 'Remove the patient’s name and assume the note is safe to paste.'],
        answer: 0,
        lesson: 'Clinical details, dates and identifiers can still identify someone even after their name is removed. Use only tools and workflows explicitly authorized for PHI.'
      },
      {
        kind: 'SIMULATED OUTBOX',
        title: 'The wrong recipient',
        context: 'Autocomplete picked the wrong address and you just sent a file containing PHI outside the organization.',
        options: ['Wait to see whether the recipient opens it.', 'Report the mistake immediately through your Privacy or Security incident process.', 'Try recall and move on if it appears to work.'],
        answer: 1,
        lesson: 'Prompt reporting lets the response team assess the disclosure and limit further exposure. Follow its instructions for preserving evidence and any follow-up. A recall attempt may fail.'
      }
    ]
  },
  {
    id: 'accounts',
    tag: 'ACCOUNT & DEVICE SAFETY',
    title: 'Lock & Key',
    description: 'Defend your accounts, devices and work sessions.',
    icon: '<rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
    scenarios: [
      {
        kind: 'SIMULATED ACCOUNT ALERT',
        title: 'The mystery sign-in',
        context: 'Your phone repeatedly asks you to approve a work sign-in. You have not tried to sign in.',
        options: ['Approve once to make the prompts stop.', 'Deny the request and report the unexpected prompts to IT or Security.', 'Read the verification code to anyone who calls about it.'],
        answer: 1,
        lesson: 'Unexpected multifactor authentication (MFA) prompts may mean someone has your password. Deny them, protect your codes and use your approved reporting channel.'
      },
      {
        kind: 'SIMULATED ACCOUNT SETUP',
        title: 'A better password habit',
        context: 'You are setting up a new work account. Your other accounts already use passwords you know by heart.',
        options: ['Use your personal email password to make it easy to remember.', 'Reuse a work password and change its final character.', 'Use an approved password manager to create a long, unique password and enable approved MFA.'],
        answer: 2,
        lesson: 'Unique passwords keep a compromise at one service from opening another. Use your organization’s approved password manager and MFA. Choose a passkey or security key when your organization supports it.'
      },
      {
        kind: 'SIMULATED WORKSTATION',
        title: 'One minute away',
        context: 'A colleague calls you into the hall. The shared workstation shows a record, and an approved security update is due later today.',
        options: ['Lock the screen before stepping away and apply the approved update as scheduled.', 'Leave your session open because you will be right back.', 'Give your colleague your password in case they need the workstation.'],
        answer: 0,
        lesson: 'Lock your session whenever you step away and sign out when finished on a shared device. Install approved updates on schedule to close known security gaps.'
      }
    ]
  },
  {
    id: 'incidents',
    tag: 'INCIDENT RESPONSE',
    title: 'Red Alert',
    description: 'Know what to do when something goes wrong.',
    icon: '<path d="M10.2 4.5 2.6 18a1.5 1.5 0 0 0 1.3 2.2h16.2a1.5 1.5 0 0 0 1.3-2.2L13.8 4.5a2 2 0 0 0-3.6 0ZM12 9v4m0 3.5h.01"/>',
    scenarios: [
      {
        kind: 'SIMULATED SECURITY INCIDENT',
        title: 'You clicked the link',
        context: 'You entered your work password into a page that now looks suspicious. What should you do first?',
        options: ['Report it immediately through the approved channel and follow instructions to secure your account.', 'Wait for a sign-in alert before contacting anyone.', 'Delete the email and web history before reporting.'],
        answer: 0,
        lesson: 'Report what happened quickly, including when it happened and what you entered. Never include the password in the report. Use a trusted device and official channels for account recovery as directed.'
      },
      {
        kind: 'SIMULATED DEVICE INCIDENT',
        title: 'The missing laptop',
        context: 'A work laptop is missing after your commute. You believe it was locked and encrypted.',
        options: ['Look for it for a few days before opening a ticket.', 'Ask a friend to sign into your work account and track it.', 'Report it promptly and share the last known location with the response team.'],
        answer: 2,
        lesson: 'Locking and encryption help reduce exposure. Timely reporting gives your team a chance to assess risk and use approved options such as device lock or remote wipe.'
      },
      {
        kind: 'SIMULATED SECURITY INCIDENT',
        title: 'Files are changing',
        context: 'Files on your workstation suddenly become unreadable and a ransom message appears.',
        options: ['Contact the payment address shown on the screen.', 'Stop using the device and contact Security from a separate device. Follow your incident procedure.', 'Restart and delete the files before contacting anyone.'],
        answer: 1,
        lesson: 'Use your incident process immediately. Follow your organization’s isolation and evidence-preservation instructions. Report what you observed, when it started and which device is affected.'
      }
    ]
  }
];
