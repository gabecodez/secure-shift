# Secure Shift: Night Patrol

A full-screen third-person cybersecurity game set on a fictional healthcare campus. Walk between seven districts and contain four incidents by inspecting a suspicious notice, confirming a trusted contact, redirecting a sealed records packet, denying an unexpected sign-in prompt, and recovering a misplaced work tablet.

## Play

Click **Play Night Patrol** to enter the game. The browser uses native fullscreen where supported and otherwise fills the viewport.

- **WASD or arrow keys** move. **Shift** runs.
- **Drag the scene or use Z/X** to turn the camera.
- **E** performs the action shown when you approach an active location.
- **J** opens Dispatch. Select a location to track it on the map and in the HUD.
- Touch devices include a directional pad and action buttons. Swipe the scene to look around.

Progress saves in browser storage. Each incident can be tackled in any order, and the shift ends when all four are contained. The replay option resets the patrol.

## Run and publish

Run `python -m http.server 8000` from this directory and open `http://localhost:8000`. The game requires WebGL 2. GitHub Pages serves the static files from the dedicated site's `main` branch. There is no build step, sign-in, personal data entry, or central completion record.

Incident stories and routes live in `incidents.js`. Geometry and locations live in `world.js`. The in-game field guide links to CISA and HHS guidance. Review the game against your workplace's reporting and escalation procedures before assigning it to employees.

Three.js r180 is bundled locally under the [MIT license](vendor/LICENSE). Space Grotesk is distributed under the [SIL Open Font License](assets/OFL-SpaceGrotesk.txt). The title screen uses a screenshot of the game.
