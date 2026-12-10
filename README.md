# Starfighter: Operation Eclipse

A retro-inspired arcade space combat game by Ian Bond, developed with AI-assisted software engineering. Based on the ideas behind his [1986 Acorn Electron Star Wars game](https://github.com/bondandpollard/star-wars), but developed independently as a new game with a modern, interactive cockpit.

**Dedicated to Alan and Pamela Bond**, who gave Ian an Acorn Electron for Christmas in 1983 and inspired his lifelong interest in computing.

## Current release: v0.3.1 — Player-controlled flight

This release retains the v0.2 cockpit and ten-enemy combat exercise, but fixes the targeting sight at the centre and allows the player to turn the spacecraft in three dimensions. Stars, enemy models, bearing indications and incoming-fire warnings respond to the player's orientation. This is not yet the full Operation Eclipse mission. The original Star Wars restoration remains unchanged in its own repository.

## Run locally

Extract the complete repository or clone it once published. Open `web/index.html` in a modern web browser and select **Launch combat**. No installation, local server, external graphics library or audio files are required. Keep the directory structure intact. Node.js is required only for automated tests.

## Controls

| Action | Keyboard | Touch screen |
| --- | --- | --- |
| Yaw left/right | Left/Right or A/D | Left/right pad |
| Pitch nose down (stick forward) | Up or W | Up arrow |
| Pitch nose up (stick back) | Down or S | Down arrow |
| Roll left/right | Q / E | Not assigned on touch screens |
| Fire lasers | Hold Space | Hold FIRE |
| Pause/resume | P or Pause button | Pause button |
| Mute/unmute | Sound button | Sound button |
| Start again | Restart / Fly again | Restart / Fly again |

The vertical controls follow aircraft joystick convention: pushing forward pitches the nose down and moves the external scene upwards; pulling back pitches the nose up and moves the scene downwards. This applies to diagonal touch and keyboard input as well. To follow a target above the sight, pull back; to follow one below, push forward.

The game pauses automatically when the browser loses focus. On mobile, steering and firing may be held simultaneously; landscape places them on opposite sides of the cockpit. Sound starts after user interaction.

## Combat rules

- Destroy ten enemy interceptors, one at a time. Each requires two laser hits and awards 100 points. Turn the spacecraft until the fixed targeting display indicates a lock, then fire. Enemies patrol within their original local region and may leave the viewing window as you turn. Follow the amber edge arrow and target-bearing display to reacquire them.
- **L — Laser:** temperature increases by 16 percentage points per shot and cools continuously at 18 points per second. Minimum interval between shots is 0.18 seconds. When heat reaches 100%, firing is locked until temperature drops to 50% or below. Use controlled bursts.
- **S — Shields:** begin at 100%. A successful enemy hit removes 20 percentage points. Reaching zero does not immediately destroy the ship; the next hit does. Turn away from the threatened heading before the pulse arrives (0.85-second warning). The red warning circle moves relative to the fixed sight; rolling alone does not evade the attack. Enemies initiate an attack only when visible. Destroying the attacking enemy also cancels the attack.
- **E — Energy:** represents fuel; 100% corresponds to 15 minutes of active simulation. It is consumed continuously during combat, not while paused. Fuel exhaustion ends the game.
- Completing the ten-enemy objective or losing the fighter displays a debrief with score, kills, accuracy and remaining fuel.

These are initial tuning values. Difficulty and gameplay balance will be assessed during acceptance testing. Yaw and pitch use a provisional turn rate of 0.72 radians per second (about 41 degrees per second); roll is 1.15 radians per second. Forward travel is automatic and represented by the starfield. The bearing display shows angular direction (centre = ahead, rim = directly behind), not physical range.

## Architecture

All graphics are generated from code. The cockpit uses HTML/CSS, SVG instrument dials and Canvas artwork. The engine depends on the pure `js/graphics-3d.js` mathematics module but has no DOM, audio or renderer dependencies. Three orthonormal basis vectors describe the camera orientation. Each input step rotates the camera about its local axes and re-orthogonalises the basis to avoid numerical drift. World coordinates are transformed into camera coordinates using dot products, then projected through a perspective camera (focal length 480 logical pixels). The sight remains at (480, 225). Target acquisition uses the same projected centre as the renderer and the existing 31-pixel acquisition radius. Rear-facing points are rejected. Each enemy has a fixed world-relative patrol frame established when it spawns; new enemies spawn in front of the player's current heading. Model depth variation is a perspective effect, not a physical pursuit simulation. The 3D starfield translates opposite the local forward direction and recycles stars within a bounded volume; pause stops motion and fuel consumption. Face-depth sorting and near-plane rejection remain deliberately simple; general polygon clipping and hidden-line removal are deferred. Audio and shared touch input are unchanged. No graphics library is used.

```text
js/touch-controls.js          Shared pointer-input component
js/graphics-3d.js             Rotation, camera basis, stars and mesh projection
web/index.html                Browser entry point
web/starfighter.css           Responsive cockpit and touch layout
web/starfighter-engine.js     Combat state, camera, timing and rules
web/starfighter-audio.js      Synthesised audio effects
web/starfighter.js            Canvas rendering, live SVG gauges and input
test/test_starfighter.js       Combat engine regression tests
test/test_starfighter_audio.js Audio regression tests
test/test_touch_controls.js   Shared pointer regression tests
test/test_graphics_3d.js       Graphics mathematics regression tests
README.md                     User and developer documentation
ROADMAP.md                    Planned development milestones
```

## Testing

From the repository root:

```sh
node --test test/*.js
```

v0.3.1 automated results: **51/51 passed** (25 combat, 15 graphics mathematics, 5 audio, 6 touch). The v0.3.1 correction reverses pitch input at the engine boundary and tests both directions, including return to the original heading. Yaw, roll and all combat rules remain unchanged. Steering and evasion tests were revised for the fixed sight and three-axis orientation; other combat rules are preserved. Tests include inverse camera transforms, 10,000 successive turns, full yaw revolution, roll, rear target rejection and reacquisition, and angular attack evasion. Audio tests use a mock AudioContext. Earlier v0.3 embedded Chromium smoke tests passed at 1280 × 900 desktop, 390 × 844 portrait and 844 × 390 landscape, including keyboard yaw and roll, simultaneous touch steering and firing, pointer release, changing canvas frames, live laser gauge and pause/resume. Direct local-file navigation was blocked by the browser environment, so these checks used an embedded copy of the actual application source. Ian approved the v0.3 flight concept and identified the reversed pitch convention. Browser acceptance of the corrected v0.3.1 controls, physical mobile acceptance and a complete manual mission play-through remain outstanding. The original author completed the v0.1 combat mission and approved the v0.2 visual redesign.

## Credits

Designed and developed by Ian Bond with AI-assisted development (2026). Independent retro arcade project. No film artwork or recorded film audio is included. See [ROADMAP.md](ROADMAP.md) for planned features.
