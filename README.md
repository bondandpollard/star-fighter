# Starfighter: Operation Eclipse

A retro-inspired arcade space combat game by Ian Bond, developed with AI-assisted software engineering. Based on the ideas behind his [1986 Acorn Electron Star Wars game](https://github.com/bondandpollard/star-wars), but developed independently as a new game with a modern, interactive cockpit.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd.

Released under the MIT Licence. See [LICENSE](LICENSE) for details.

## Credits

Original concept, gameplay design, development direction and play testing by Ian Bond, with AI-assisted code implementation, documentation and automated testing (2026). Independent retro arcade project. No film artwork or recorded film audio is included. See [ROADMAP.md](ROADMAP.md) for the development history and [CHANGELOG.md](CHANGELOG.md) for release changes.

## Play Online

**[Play Starfighter: Operation Eclipse](https://bondandpollard.github.io/star-fighter/web/)**

The game runs directly in your web browser via GitHub Pages. No installation is required.

**Dedicated to Alan and Pamela Bond**, who gave Ian an Acorn Electron for Christmas in 1983 and inspired his lifelong interest in computing.

## Operation Eclipse — mission briefing

Intelligence has uncovered **Eclipse**, a secret weapon aboard an enemy space station. If it becomes operational, the consequences for the fleet will be catastrophic. You have been selected to pilot a starfighter into the sector and destroy the weapon before it can be activated.

Your mission begins in the launch bay of a friendly station. Once launch is authorised, your fighter automatically clears the bay and enters hyperspace. On emerging in the enemy sector, you take control. Ten enemy interceptors stand between you and Eclipse. Defeat them, conserve your shields and fuel, and approach the station.

The final approach brings you into an open trench on the station's surface. Structures rise from the floor and protrude from the walls. Fly around them without losing your remaining shields. Eclipse appears as an illuminated structure ahead. Complete the arcade target challenge, then pull up out of the trench and into open space. Destroying Eclipse is only half the battle: you must survive the journey home.

This is **v1.0 — the complete Operation Eclipse mission**. The entire mission is playable from launch to safe return. The fighter accelerates, brakes and responds gradually to steering inputs. Choose your difficulty before launch. The original 1986 game is preserved separately in the Star Wars restoration repository.

## Getting started

Extract the complete repository or clone the repository. Open `web/index.html` in a modern browser and select **Launch mission**. No installation, local web server, external graphics library or audio files are required. Keep the directory structure intact. The `web/` directory is self-contained, with stylesheets in `web/css/` and all production JavaScript in `web/js/`. Node.js is only required to run the automated tests.

You can fly using a keyboard on a computer or the on-screen controls on a phone or tablet. Sound starts after you launch the mission; use **Sound: On/Off** to mute or restore it. Press P or select Pause whenever you need to interrupt a flight. The game also pauses when the browser loses focus. The flight clock, fuel consumption and laser cooling stop while paused.

## Developer practice mode

Append `?test=1` to `web/index.html` or open the [developer practice mode](https://bondandpollard.github.io/star-fighter/web/?test=1). Select a mission stage and choose **Start practice** to enter it with the existing engine practice assists. The toolbar is hidden at the normal URL. Launch mission, Restart and Fly again always begin a normal mission with the selected difficulty; the practice button can be used again to repeat a stage. Practice is not normal scored play.

## Choose your difficulty

Before launching, choose Cadet, Standard or Veteran at the top right of the cockpit. Standard is the unchanged v0.8 balance. Cadet gives you more time and protection whilst you learn to fly the complete mission. Veteran places greater pressure on your reserves. Every difficulty uses the same mission, controls, enemy count, obstacle layout, docking tolerances and maximum score.

| Setting | Shield damage per impact | Fuel endurance | Combat warning |
| --- | ---: | ---: | ---: |
| Cadet | 10 points | 20 min | 1.15 s |
| Standard | 20 points | 15 min | 0.85 s |
| Veteran | 25 points | 12 min | 0.70 s |

The setting is locked during active flight (including pause). You can choose a new difficulty after debrief; restarting uses the currently selected setting. The mission debrief identifies your difficulty.

## Flight manual

During combat, you steer the spacecraft rather than the targeting sight. The sight is fixed in the centre of the cockpit and the stars and enemy spacecraft move relative to your heading. The controls are inspired by the original Elite: roll to bring a target above or below your sights, then pitch towards it. Push forward to lower the nose and pull back to raise it. The amber edge marker and bearing display help you locate a target outside your field of view. The bearing display represents angular direction, not distance.

| Action | Keyboard | Touch screen |
| --- | --- | --- |
| Pitch nose down (stick forward) | S or Up | Up arrow |
| Pitch nose up (stick back) | X or Down | Down arrow |
| Roll left | Comma (` , ` / `<`) or Left | Left curved arrow |
| Roll right | Full stop (`.` / `>`) or Right | Right curved arrow |
| Fire lasers / launch missile | Space | FIRE |
| Apply thrust / brake | + / − (or numeric keypad) | + / − |
| Pause/resume | P or Pause button | Pause button |
| Mute/unmute | Sound button | Sound button |
| Start again | Restart / Fly again | Restart / Fly again |

You need not hold Shift for the comma and full stop keys. The equals key also increases speed. There is no dedicated yaw key in this flight scheme. On mobile, the diagonal buttons combine pitch and roll; movement and firing can be held simultaneously. Landscape orientation puts the pad and firing controls on opposite sides of the cockpit.

Forward travel is automatic, but you now control the fighter's thrust. Hold + to accelerate and − to brake. The drive takes a short time to respond; release the key and the thrust or braking fades out, leaving the fighter coasting at its resulting speed. The cockpit displays actual speed and a separate THRUST / BRAKE indicator; COAST means neither is being applied. Speed remains between 65% and 135% of nominal speed. Braking is stronger than acceleration.

Pitch and roll also build up over a fraction of a second, and settle briefly after you release the controls. This makes the fighter feel less like an instantly moving cursor, while keeping it responsive enough for an arcade game. Anticipate the movement and release the controls slightly before reaching your desired heading or bank. Pitch and roll use local spacecraft axes during combat; roll is faster during trench flight for arcade accessibility.

In combat, speed changes starfield motion rather than enemy range. In the trench it changes actual course progression, giving you more or less time to steer. During docking, speed determines the closing rate, and safe entry requires actual speed of 80% or less. Brake early and allow the speed to settle before entering the bay. The climb retains its scripted attitude-gauge handling, and automatic travel stages retain their scripted timings. Fuel consumption remains based on active flight time; this is a damped arcade model, not a free-flight Newtonian simulation.

## The cockpit instruments

Watch your three instruments throughout the mission.

**L — Laser temperature.** Your lasers heat up by 16 percentage points per shot and cool at 18 points per second. Shots are separated by at least 0.18 seconds. Once the temperature reaches 100%, the lasers lock until they cool to 50% or less. Use short bursts to avoid overheating. Three enemy designs alternate through both waves: the original swept-wing Interceptor, the bronze twin-pod Raider and the green armoured Sentinel. Each requires two hits and awards 100 points; their appearance is different, but their combat rules are identical.

**S — Shields.** Your fighter starts with full shields. Incoming enemy fire is announced by a red warning circle; steer away before the pulse arrives. The warning includes a countdown; in Standard mode it lasts 0.85 seconds. Rolling alone does not evade it, and destroying the attacking enemy cancels its attack. In Standard mode each hit costs 20 percentage points of shielding. Once shields reach zero, another hit destroys your fighter. Impacts during the trench run also consume shields, so the better you fly during combat, the better your chances of completing the mission.

**E — Energy.** This is your remaining fuel. In Standard mode a full tank provides 15 minutes of active flight, including automatic stages. If the fuel runs out, the mission ends. Fuel, shields, temperature and score carry forward between stages; there is no automatic refuelling or shield restoration at the trench entrance.

## The open trench

After the tenth interceptor falls, the station comes into view. The approach is automatic. As you enter the trench, stars are visible above the walls and the floor rushes past beneath you. Your craft banks as you roll, rotating the view around the fixed sight. Pitch moves the craft across the trench in its local vertical direction: with wings level it moves vertically, and at a quarter-turn bank it moves sideways. Roll alone does not change your position. This is deliberately an arcade flight model, not full inertial flight.

Eight amber structures lie ahead, including side projections, a raised platform, a crossbeam, a central pillar, a tower and a bridge. The HUD names the next obstacle and estimates its arrival time at your current speed. A clear-path message tells you whether your current position would clear that structure. Slow down if you need more time to manoeuvre, or accelerate for a more demanding run. Pass beside, above or below the structures where space permits. The upper flight limit is non-damaging open sky; pushing against a side wall or floor can damage your shields. Obstacle crossings are checked once each, and continuous outward contact at a boundary is checked once per contact.

## The Eclipse strike

An illuminated structure appears ahead during the closing section of the trench. Its rotating amber rings mark the arcade objective. The normal alignment marker is smaller than in the previous version, so the encounter requires more precise control. The structure grows as the course progresses. When the FIRE prompt appears, press Space or FIRE to launch a missile. Release FIRE between attempts. The animated missile is a brief screen-space arcade effect, not a physical simulation. Three missiles are available in a normal run, and completing the target challenge awards 500 points. If the target challenge is not completed before the end of the course, or all three missiles are exhausted, the mission fails.

As soon as the successful missile animation finishes, the **PULL UP** display appears. Hold X (or Down on the keyboard or touch pad) to fill the climb gauge and pitch the camera up towards open space. The fighter levels its wings automatically during this short arcade sequence. The fighter continues moving forwards after missile launch and throughout the pull-up. As the nose rises, forward course motion gradually gives way to vertical movement and the trench drops away beneath the fighter. A normal run must complete the climb gauge before its countdown expires. Once the climb is complete, a spectacular destruction effect leads into the escape sequence. Your shields, fuel and score carry forward; the climb does not award additional points.

## Escape and return journey

Watch the enemy station recede into the distance. Five pursuing interceptors then appear, one at a time. They move faster than those encountered on the outward journey, but your controls and laser system remain the same. The HUD counts this second wave separately, whilst the score and flight time continue to accumulate. No shields or fuel are restored.

Once the last interceptor has been defeated, your fighter automatically enters hyperspace for the journey home. A rotating polygonal friendly station appears ahead, with a luminous rectangular bay at its centre. The initial approach is automatic, but you must fly the final approach yourself.

## Docking at the friendly station

The station's rectangular entrance is turning slowly as you approach. Centre the entrance in your fixed sight by banking and pitching, just as you did in the trench. Roll to match the bay's orientation, and use − to brake early, allowing actual speed to settle at 80% or less. The three docking indicators turn green independently as you satisfy each condition. Maintain all three until the fighter reaches the entrance; there is no need to press FIRE. The bay-offset display shows the direction of the entrance relative to the fighter. The range is expressed in arcade game units, not physical metres.

A safe entry automatically transfers control to the docking system, which takes you through the illuminated corridor and completes the landing. If you arrive too fast, off-centre or at the wrong roll angle, the impact consumes shield points according to difficulty and the approach restarts. A further impact with no shields remaining destroys the fighter. Your position, bank, speed and remaining resources carry forward into a retry, but residual thrust and steering rates are reset, so correct your flight before the next arrival. The station continues to rotate.

Only after landing does the **Mission accomplished** debrief appear, showing your difficulty, score, combat accuracy, enemies destroyed and remaining fuel. A successful normal run scores 2,000 points: 1,500 for fifteen interceptors and 500 for Eclipse. Docking itself awards no additional points. Select Fly again to launch a fresh mission.

## Architecture

All graphics are generated from code. The cockpit uses HTML/CSS, SVG instrument dials and Canvas artwork. The engine depends on the pure `web/js/graphics-3d.js` mathematics module but has no DOM, audio or renderer dependencies. Three orthonormal basis vectors describe the camera orientation. Each input step rotates the camera about its local axes and re-orthogonalises the basis to avoid numerical drift. World coordinates are transformed into camera coordinates using dot products, then projected through a perspective camera (focal length 480 logical pixels). The sight remains at (480, 225). Target acquisition uses the same projected centre as the renderer and the existing 31-pixel acquisition radius. Rear-facing points are rejected. Each enemy has a fixed world-relative patrol frame established when it spawns; new enemies spawn in front of the player's current heading. Model depth variation is a perspective effect, not a physical pursuit simulation. The 3D starfield translates opposite the local forward direction and recycles stars within a bounded volume; pause stops motion and fuel consumption. Face-depth sorting and near-plane rejection remain deliberately simple; general polygon clipping and hidden-line removal are deferred. The separate `web/js/starfighter-scenes.js` renderer draws the polygonal launch tunnel, perspective-projected station mesh, open trench and obstacle course and destruction effect, receding enemy station and rotating friendly station; the starfield accelerates into streaks during hyperspace. The engine owns the phase transitions and clocks. Trench movement is a bank-relative two-dimensional translation; the renderer projects shared obstacle geometry using the same roll basis. Course progress integrates actual speed independently of the fuel clock. The Eclipse structure is drawn procedurally; its displayed arcade marker and alignment check share the same radius. The climb uses an independent pitch gauge and camera basis, with near-plane polygon clipping for the receding trench. Its visual course progress and lift accumulate continuously using actual arcade speed and the midpoint pitch of each simulation step. The three enemy meshes live in a renderer-independent artwork module, selected in a repeating order by cumulative kill count without changing the combat engine. It is a cinematic arcade transition rather than a physical flight model. Docking uses bank-relative planar translation, a speed-dependent closing range and a shared station pose. Position is checked in the rotating bay frame; roll error is measured modulo a half-turn because the opening is rectangular. All three checks (position, roll and speed) must pass at entry. A scripted corridor sequence then completes the landing. The legacy yaw input remains available to the engine regression harness but is not exposed by the game controls. Audio adds launch and station detection to the existing hyperspace effect; shared touch input and graphics mathematics are unchanged. No graphics library is used. The engine retains its original combat-only `start()` entry point for regression tests, while the browser calls `startMission()`.

### Flight dynamics

The engine stores normalised thrust, yaw, pitch and roll rates in `s.controls`. A linear slew-rate limiter integrates the transition from the old rate to the demanded rate over each simulation step, including any time spent at the requested rate. Steering takes 0.12 seconds to reach full rate from rest, with the same damping interval on release. Thrust takes 0.20 seconds to reach full demand. Positive thrust adds up to 0.50 nominal-speed units per second and braking subtracts up to 0.75. Speed is bounded at 0.65–1.35. Reversing the drive passes through zero before applying the opposite demand. The engine advances in substeps of at most 1/60 second. The camera uses integrated local-axis angles; bank-relative trench and docking movement use the integrated pitch rate and midpoint bank. Phase transitions and docking retries clear residual control rates while retaining actual speed. Restart restores nominal speed and neutral controls. These values are configurable engine constants. There is no independent three-dimensional inertial velocity vector, and enemy patrol geometry, scripted travel and mission scoring remain unchanged. Fuel consumption is time-based; endurance depends on the chosen difficulty.

```text
web/js/touch-controls.js            Shared pointer-input component
web/js/graphics-3d.js               Rotation, camera basis, stars and mesh projection
web/js/enemy-ships.js               Three procedural enemy spacecraft meshes
web/index.html                      Browser entry point
web/css/starfighter.css             Responsive cockpit and touch layout
web/js/starfighter-engine.js        Combat state, camera, timing and rules
web/js/starfighter-audio.js         Synthesised audio effects
web/js/starfighter-scenes.js        Procedural launch and station approach artwork
web/js/starfighter.js               Canvas rendering, live SVG gauges and input
test/test_starfighter.js           Combat engine regression tests
test/test_starfighter_audio.js     Audio regression tests
test/test_touch_controls.js        Shared pointer regression tests
test/test_graphics_3d.js           Graphics mathematics regression tests
test/test_mission.js               Mission sequencing and state regression tests
test/test_trench.js                Trench flight, obstacles, missile animation state and development mode tests
test/test_return.js                Escape, return combat, station approach and resource continuity tests
test/test_eclipse.js               Eclipse practice entry, climb controls, failure and reset tests
test/test_docking.js               Docking geometry, flight controls, retries, landing and restart tests
test/test_flight_dynamics.js       Thrust, braking, steering response and transition tests
test/test_balance.js               Difficulty profiles, damage, endurance and restart tests
test/test_visual_refinements.js    Enemy mesh geometry and continuous climb tests
README.md                     User and developer documentation
ROADMAP.md                    Development milestones
CHANGELOG.md                  Release history
test/test_release.js               Public entry-point regression checks
```

## Testing

From the repository root:

```sh
node --test test/*.js
```

**133/133 automated tests passed** for v1.0, both before and after the directory refactoring: the 131 gameplay, geometry, audio and input regression cases from v0.9.1 plus two release-entry checks. The post-release developer-mode update restores explicit `?test=1` practice access using the existing `startTest()` engine fixture. Normal launch and restart remain unchanged. The updated regression suite has 134 tests. This is a client-side game, not a tamper-resistant competitive scoring system. Audio tests use a mock AudioContext. Embedded Chromium smoke checks passed at 1280 × 900, 390 × 844 and 844 × 390 for launch, difficulty selection, pause/resume, restart and layout. Direct local-file navigation was blocked in the development environment. Windows local-file play, a complete uninterrupted human-played mission, physical touch and actual audio playback have not been independently verified.
