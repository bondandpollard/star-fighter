# Starfighter: Operation Eclipse

A retro-inspired arcade space combat game by Ian Bond, developed with AI-assisted software engineering. Based on the ideas behind his [1986 Acorn Electron Star Wars game](https://github.com/bondandpollard/star-wars), but developed independently as a new game with a modern, interactive cockpit.

**Dedicated to Alan and Pamela Bond**, who gave Ian an Acorn Electron for Christmas in 1983 and inspired his lifelong interest in computing.

## Current release: v0.5 — Interactive trench run

The accepted v0.4 launch, hyperspace, combat and approach now lead into an interactive arcade trench stage and destruction sequence. All artwork and sound are generated programmatically. The cockpit and normal combat rules are retained. The original Star Wars restoration remains unchanged in its own repository.

## Run locally

Extract the complete repository or clone it once published. Open `web/index.html` in a modern web browser and select **Launch mission**. No installation, local server, external graphics library or audio files are required. Keep the directory structure intact. Node.js is required only for automated tests.

## Mission sequence

| Stage | Objective | Control |
| --- | --- | --- |
| 01 — Launch | Fly out through the illuminated launch bay (3 seconds) | Automatic |
| 02 — Departure | Clear the station (2 seconds) | Automatic |
| 03 — Hyperspace | Travel to the combat sector (3 seconds) | Automatic |
| 04 — Combat | Destroy ten interceptors | Player-controlled |
| 05 — Approach | Fly towards the rotating fictional station (5 seconds) | Automatic |
| 06 — Trench | Navigate four illuminated gates, align with the fictional Eclipse node and launch a mission charge | Player-controlled |
| 07 — Destruction | Animated burst and escape sequence (2.5 seconds) | Automatic |
| Debrief | Display score, accuracy, destroyed enemies and remaining fuel | Restart available |

The mission ends after the trench destruction sequence in v0.5. Return travel, final interception and docking are future milestones. During automatic flight, steering and firing are disabled; the pause and sound controls remain available. Fuel consumption and laser cooling continue during all active phases and stop when paused. Shields, score and remaining fuel are carried from combat through approach and trench without resetting. The trench uses lateral steering and a fixed central sight; roll is disabled during this arcade stage.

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
- **E — Energy:** represents fuel; 100% corresponds to 15 minutes of active simulation. It is consumed continuously during combat and automatic travel, not while paused. Fuel exhaustion ends the game.
- Completing the ten-enemy objective starts the automatic station approach. Completing the trench or losing the fighter displays a debrief with score, kills, accuracy and remaining fuel.

These are initial tuning values. Difficulty and gameplay balance will be assessed during acceptance testing. Yaw and pitch use a provisional turn rate of 0.72 radians per second (about 41 degrees per second); roll is 1.15 radians per second. Forward travel is automatic and represented by the starfield. The bearing display shows angular direction (centre = ahead, rim = directly behind), not physical range.

## Trench run

Follow the illuminated openings and directional cues using the same aircraft-style stick controls. The ship advances automatically; the arrows change its lateral position rather than its heading during the trench. Passing outside an opening damages shields by 20 percentage points; a subsequent impact at zero shields destroys the craft. Four gates pass during the first 16 seconds. The fictional Eclipse node opens at 18 seconds. When NODE ALIGNED — FIRE appears, press Space or FIRE. There are three charges; release FIRE between attempts. A successful hit awards 500 points and triggers the destruction animation. Missing all three charges or running out of time (26 seconds total) ends the mission. These arcade values are provisional. The charge animation is an abstract visual effect, not a physical projectile simulation.

## Temporary development mode

Open `web/index.html?test=1` (append `?test=1` to the browser address after opening the local file). A clearly labelled development toolbar appears. Select Launch, Departure, Hyperspace, Combat, Station approach, Trench run or Explosion and click **Start test stage**. It can be used repeatedly, even during a mission. Test runs have full shields and fuel, one-hit combat enemies and a larger final target tolerance; missed charges are replenished. The trench timer still applies. The normal Launch mission / Restart / Fly again buttons begin a normal mission with all assists off. Remove the query string to hide the test toolbar entirely. Test runs are labelled TEST and do not represent normal gameplay scores. The feature is temporary and should be removed before the final release.

## Architecture

All graphics are generated from code. The cockpit uses HTML/CSS, SVG instrument dials and Canvas artwork. The engine depends on the pure `js/graphics-3d.js` mathematics module but has no DOM, audio or renderer dependencies. Three orthonormal basis vectors describe the camera orientation. Each input step rotates the camera about its local axes and re-orthogonalises the basis to avoid numerical drift. World coordinates are transformed into camera coordinates using dot products, then projected through a perspective camera (focal length 480 logical pixels). The sight remains at (480, 225). Target acquisition uses the same projected centre as the renderer and the existing 31-pixel acquisition radius. Rear-facing points are rejected. Each enemy has a fixed world-relative patrol frame established when it spawns; new enemies spawn in front of the player's current heading. Model depth variation is a perspective effect, not a physical pursuit simulation. The 3D starfield translates opposite the local forward direction and recycles stars within a bounded volume; pause stops motion and fuel consumption. Face-depth sorting and near-plane rejection remain deliberately simple; general polygon clipping and hidden-line removal are deferred. The separate `starfighter-scenes.js` renderer draws the polygonal launch tunnel, perspective-projected station mesh, arcade gate course and destruction effect; the starfield accelerates into streaks during hyperspace. The engine owns the phase transitions and clocks. Audio adds launch and station detection to the existing hyperspace effect; shared touch input and graphics mathematics are unchanged. No graphics library is used. The engine retains its original combat-only `start()` entry point for regression tests, while the browser calls `startMission()`.

```text
js/touch-controls.js          Shared pointer-input component
js/graphics-3d.js             Rotation, camera basis, stars and mesh projection
web/index.html                Browser entry point
web/starfighter.css           Responsive cockpit and touch layout
web/starfighter-engine.js     Combat state, camera, timing and rules
web/starfighter-audio.js      Synthesised audio effects
web/starfighter-scenes.js     Procedural launch and station approach artwork
web/starfighter.js            Canvas rendering, live SVG gauges and input
test/test_starfighter.js       Combat engine regression tests
test/test_starfighter_audio.js Audio regression tests
test/test_touch_controls.js   Shared pointer regression tests
test/test_graphics_3d.js       Graphics mathematics regression tests
test/test_mission.js           Mission sequencing and state regression tests
test/test_trench.js            Trench flight, gates, target and development mode tests
README.md                     User and developer documentation
ROADMAP.md                    Planned development milestones
```

## Testing

From the repository root:

```sh
node --test test/*.js
```

v0.5 automated results: **71/71 passed** (25 combat, 15 graphics, 7 audio, 6 touch, 8 mission and 10 trench/development-mode tests). The v0.4 approach-completion test now checks the intentional transition into the trench. New tests include normal obstacle-course completion, shield damage, joystick input and boundaries, target alignment, charge use, timeout, test-mode assistance and normal restart. Audio tests use a mock AudioContext.

Embedded Chromium checks passed at 1280 × 900, 390 × 844 and 844 × 390. The harness simulated the query flag and drove animation frames deterministically. It checked that normal mode hides the toolbar, that the test stage starts and enables input, and on desktop exercised steering, the final target, destruction, debrief and normal restart. The checks did not use the deployed site or physical mobile devices. Ian reached the station twice in v0.4; manual acceptance of v0.5, sound quality and Windows regression testing remain outstanding.

## Credits

Designed and developed by Ian Bond with AI-assisted development (2026). Independent retro arcade project. No film artwork or recorded film audio is included. See [ROADMAP.md](ROADMAP.md) for planned features.
