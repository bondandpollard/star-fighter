# Starfighter: Operation Eclipse

A retro-inspired arcade space combat game by Ian Bond, developed with AI-assisted software engineering. Based on the ideas behind his [1986 Acorn Electron Star Wars game](https://github.com/bondandpollard/star-wars), but developed independently as a new game with a modern, interactive cockpit.

**Dedicated to Alan and Pamela Bond**, who gave Ian an Acorn Electron for Christmas in 1983 and inspired his lifelong interest in computing.

## Current release: v0.1 — Combat prototype

This first development milestone is a complete, playable ten-enemy combat exercise. It is not yet the full Operation Eclipse mission. The original Star Wars restoration remains unchanged in its own repository.

## Run locally

Extract the complete repository or clone it once published. Open `web/index.html` in a modern web browser and select **Launch combat**. No installation, local server, external graphics library or audio files are required. Keep the directory structure intact. Node.js is required only for automated tests.

## Controls

| Action | Keyboard | Touch screen |
| --- | --- | --- |
| Steer left/right/up/down | Arrow keys or WASD | Eight-direction pad |
| Fire lasers | Hold Space | Hold FIRE |
| Pause/resume | P or Pause button | Pause button |
| Mute/unmute | Sound button | Sound button |
| Start again | Restart / Fly again | Restart / Fly again |

The game pauses automatically when the browser loses focus. On mobile, steering and firing may be held simultaneously; landscape places them on opposite sides of the cockpit. Sound starts after user interaction.

## Combat rules

- Destroy ten enemy interceptors, one at a time. Each requires two laser hits and awards 100 points. Aim at the target until the targeting display indicates a lock, then fire. Enemies remain inside the playable area.
- **L — Laser:** temperature increases by 16 percentage points per shot and cools continuously at 18 points per second. Minimum interval between shots is 0.18 seconds. When heat reaches 100%, firing is locked until temperature drops to 50% or below. Use controlled bursts.
- **S — Shields:** begin at 100%. A successful enemy hit removes 20 percentage points. Reaching zero does not immediately destroy the ship; the next hit does. Move the sight outside the red incoming-fire circle before the pulse arrives (0.85-second warning). Destroying the attacking enemy also cancels the attack.
- **E — Energy:** represents fuel; 100% corresponds to 15 minutes of active simulation. It is consumed continuously during combat, not while paused. Fuel exhaustion ends the game.
- Completing the ten-enemy objective or losing the fighter displays a debrief with score, kills, accuracy and remaining fuel.

These are initial tuning values. Difficulty and gameplay balance will be assessed during acceptance testing. The sight represents simplified two-dimensional arcade steering; the radar shows the current enemy's position relative to the sight, not a physical three-dimensional sensor range.

## Architecture

All graphics are generated from code. The cockpit uses HTML/CSS, SVG instrument dials and Canvas artwork. The engine has no DOM, graphics or audio dependencies. The renderer uses logical screen coordinates, not yet a 3D model. Audio is synthesised with Web Audio and is optional. The pointer input module and its tests are reused unchanged from the Star Wars restoration.

```text
js/touch-controls.js          Shared pointer-input component
web/index.html                Browser entry point
web/starfighter.css           Responsive cockpit and touch layout
web/starfighter-engine.js     Combat state, timing and rules
web/starfighter-audio.js      Synthesised audio effects
web/starfighter.js            Canvas rendering, live SVG gauges and input
test/test_starfighter.js       Combat engine regression tests
test/test_starfighter_audio.js Audio regression tests
test/test_touch_controls.js   Shared pointer regression tests
README.md                     User and developer documentation
ROADMAP.md                    Planned development milestones
```

## Testing

From the repository root:

```sh
node --test test/test_starfighter.js test/test_starfighter_audio.js test/test_touch_controls.js
```

Initial results: 30/30 automated tests passed under Node.js 22.16.0 (19 combat, 5 audio, 6 touch). Audio tests use a mock AudioContext. The reused audio module retains sound effects for later flight stages; testing those effects does not mean that the flight stages are implemented.

Browser smoke tests passed in Chromium using embedded copies of the actual HTML, CSS and scripts at 1280 × 900 desktop, 390 × 844 portrait and 844 × 390 landscape. Tests checked startup, live gauges, desktop fire/pause/resume and simultaneous mobile pointer activation/release. Direct navigation to a local HTTP server was blocked by the environment; file-path integration, full manual play-through, physical mobile usability and audio quality still require local acceptance testing. No claim is made that the game is balanced or ready for final release.

## Credits

Designed and developed by Ian Bond with AI-assisted development (2026). Independent retro arcade project. No film artwork or recorded film audio is included. See [ROADMAP.md](ROADMAP.md) for planned features.
