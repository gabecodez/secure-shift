# Secure Shift

A browser-based, third-person cybersecurity training game for healthcare workplaces. Walk around a low-poly operations center and approach any of the four terminals. The missions cover phishing, protected health information (PHI), account and device safety, and incident response. Each mission has three fictional scenarios with immediate feedback.

Use WASD or the arrow keys to walk and E to use a terminal within reach. Touch screens show a directional pad and an interaction button. The floor map marks cleared terminals. The 3D floor requires WebGL 2. The mission log below the game offers direct access to every scenario.

## Run locally

From this directory, run `python -m http.server 8000` and open `http://localhost:8000`. The site requires no build step or installed JavaScript packages.

## Hosting and content

GitHub Pages serves this directory from the root of the dedicated site's `main` branch. All application assets are local. The site has no sign-in, analytics, or form for entering PHI. Scores and unfinished missions are kept in browser storage, and there is no central completion record.

Edit the fictional scenarios in `missions.js` and the learner field guide in `app.js`. The field guide links to CISA and HHS guidance. Review the reporting and escalation language against your workplace's internal procedures before assigning the training. Keep any publishing changes free of real patient details, credentials, and private contacts.

The 3D scene uses locally bundled Three.js r180 ([MIT license](vendor/LICENSE)). The fallback CRT artwork was generated for Secure Shift. Space Grotesk is distributed under the [SIL Open Font License](assets/OFL-SpaceGrotesk.txt).
