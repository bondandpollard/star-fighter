# Starfighter: Operation Eclipse — Development roadmap

Develop incrementally: design, implement, test, review and accept each milestone before expanding the game. Keep the original 1986 restoration separate. No Bond & Pollard website changes are required during development; use GitHub Pages when ready to publish.

| Version | Scope | Status |
| --- | --- | --- |
| 0.1 | Modern retro cockpit, functional L/S/E instruments, ten-enemy combat, scoring, audio and mobile controls | Playable combat mission accepted by Ian; other checks outstanding |
| 0.2 | Enlarged cockpit view, compact L/S/E instruments, perspective starfield, rotating 3D interceptor and revised explosions; combat rules unchanged | Visual design accepted by Ian; complete mission/mobile checks outstanding |
| 0.3 | Fixed sight, player-controlled pitch/yaw/roll, world-relative starfield and target bearing | Implemented; acceptance testing outstanding |
| 0.3.1 | Aircraft-style pitch input (forward = nose down) | Pitch correction accepted by Ian |
| 0.4 | Launch/departure, hyperspace and station approach | Ian reached the station twice; 60 tests passed in development |
| 0.5 | Interactive trench run, gates, arcade target, destruction animation and temporary test-stage selection | Ian approved initial appearance and requested refinements; 71 tests passed |
| 0.5.1 | Open trench, five solid obstacles, boundary contacts, missile animation, Eclipse mission narrative, unlimited practice | Implemented; 77 tests pass; manual acceptance outstanding |
| 0.5.2 | Elite-inspired pitch/roll controls with Space to fire, speed adjustment, eight-obstacle banked trench | Ian accepted the improved controls and trench; 83 tests pass; further manual checks outstanding |
| 0.6 | Escape, five return interceptors, return hyperspace and friendly station approach | Ian approved the return sequence; 92 baseline tests passed |
| 0.6.1 | Procedural Eclipse structure, narrower arcade marker, interactive climb and direct practice entry | Ian accepted Eclipse strike; 98 tests pass |
| 0.7 | Rotating friendly station, interactive docking, automatic landing and mission debrief | Ian approved docking and requested flight dynamics; 109 tests passed |
| 0.8 | Thrust, braking, coasting and damped pitch/roll response | Ian approved; 119 tests pass |
| 0.9 | Gameplay balancing and visual refinements | Ian approved presentation and requested two final refinements; 126 tests pass |
| 0.9.1 | Three enemy models and continuous forward motion during escape climb | Ian approved for release; 131 tests passed |
| 1.0 | Release packaging; remove public development mode | Prepared for publication |

Future balancing adjustments are outside the v1.0 scope. Future ideas include fuel scooping, additional missions, spacecraft variants and expanded flight mechanics. A separate wireframe-3d learning repository will explore the graphics mathematics from first principles; avoid introducing an unnecessary graphics framework into this game.

## Post-release directory refactoring

- [x] Consolidate production JavaScript in `web/js/` and CSS in `web/css/`; retain `web/index.html`.
- [x] Retain automated tests in `test/` and update dependencies and documentation to reflect the relocated web assets.
- [x] All 133 regression tests pass before and after refactoring.
- [ ] Repeat Windows browser acceptance testing and verify the published GitHub Pages application.

The milestone checklists below are retained as development history; the temporary practice URL in the v0.5 checklist was removed for v1.0 and subsequently restored as an explicit opt-in developer tool (`?test=1`). Normal launch and restart remain unassisted.

## v0.1 acceptance checklist

- [x] Combat engine, sound and shared touch-input regression tests pass in development environment (30 tests).
- [x] Embedded Chromium desktop and mobile smoke tests pass.
- [ ] Run regression tests on Ian's Windows PC.
- [ ] Open web/index.html locally and assess cockpit, gauges, combat difficulty and controls.
- [ ] Confirm actual sound playback and volume.
- [ ] Test portrait and landscape on a physical phone.
- [x] Complete a combat exercise (confirmed by Ian).
- [ ] Verify loss/restart and tune as necessary.
- [ ] Commit accepted baseline and publish GitHub Pages when appropriate.

## v0.2 acceptance checklist

- [x] Existing 30 tests and 9 new graphics tests pass in development.
- [x] Embedded Chromium desktop, laptop and portrait/landscape touch smoke tests pass.
- [ ] Repeat tests on Windows.
- [ ] Assess larger view, compact gauges and perspective motion on desktop.
- [ ] Complete a combat mission and check targeting consistency.
- [ ] Check physical phone portrait and landscape controls.
- [ ] Commit accepted v0.2 before developing further.

## v0.3 acceptance checklist

- [x] All 50 automated tests pass in development environment.
- [x] Embedded Chromium desktop and both mobile orientations pass smoke tests.
- [ ] Repeat tests on Windows.
- [ ] Confirm fixed sight, pitch/yaw and roll; find an offscreen target using bearing cues.
- [ ] Complete the ten-enemy mission; check evasion, heat, fuel and difficulty.
- [ ] Check physical mobile steering and simultaneous firing.
- [ ] Commit accepted v0.3.1 before implementing launch and hyperspace.

## v0.3.1 pitch correction

- [x] Reverse pitch at the common input boundary; preserve yaw, roll and flight mathematics.
- [x] Update flight manual and README for keyboard and touch controls.
- [x] All 51 automated tests pass in development.
- [x] Desktop pitch correction accepted by Ian.
- [ ] Confirm physical touch pitch behaviour.

## v0.4 acceptance checklist

- [x] All 51 previous tests pass; 9 new tests pass (60 total).
- [x] Embedded Chromium desktop and mobile smoke tests pass, with deterministic frame stepping and a controlled final-enemy fixture on desktop.
- [ ] Repeat tests on Windows.
- [x] Ian reached the enemy station twice in v0.4.
- [ ] Assess travel timings, graphics and new launch/station sounds.
- [ ] Verify physical mobile gameplay, pause, sound and restart.
- [ ] Commit accepted v0.4 before implementing interactive trench gameplay.

## v0.5 acceptance checklist

- [x] All 71 automated tests pass in development, including the normal trench sequence and development mode.
- [x] Embedded Chromium desktop and mobile layout checks pass; desktop test-mode trench completion and restart exercised.
- [ ] Repeat tests on Windows.
- [ ] Open `web/index.html?test=1` and use stage selection to practise the trench.
- [ ] Complete the trench in normal gameplay; assess gate visibility, steering, timing, charge behaviour and sound.
- [ ] Check touch controls on a physical phone.
- [ ] Commit accepted v0.5 before adding the return journey.
- [ ] Remove the temporary test mode before v1.0 publication.

## v0.5.1 acceptance checklist

- [x] Open sky, perspective sidewalls and floor, five obstacles using shared engine/renderer geometry.
- [x] Collision and boundary contact checks; practice immunity and unlimited trench time.
- [x] Eclipse mission narrative and missile animation with delayed arcade result.
- [x] 77 automated regression tests pass in development.
- [x] Embedded desktop browser test covers practice entry, missile, debrief and normal restart; both emulated mobile orientations render the trench.
- [ ] Run tests on Windows.
- [ ] Fly the open trench in practice and normal modes; assess visibility, speed, challenge and collision timing.
- [ ] Assess missile effect and sound, physical phone controls and layout.
- [ ] Commit the accepted baseline before the return journey.
- [ ] Remove temporary test mode before final publication.

## v0.5.2 acceptance checklist

- [x] S/X pitch, comma/full stop roll, Space fire, arrow aliases and touch pitch/roll/throttle.
- [x] Bank-relative trench movement, roll-aware scenery and speed-dependent course progression.
- [x] Eight obstacles and full normal course verified by a deterministic engine test.
- [x] 83 automated tests pass in development; embedded desktop and mobile smoke checks pass.
- [ ] Repeat tests on Windows.
- [ ] Assess new controls in combat and trench, difficulty, speed and collision feedback.
- [ ] Verify physical mobile play and simultaneous input.
- [ ] Commit accepted baseline before return journey; remove temporary development mode before publication.

## v0.6 acceptance checklist

- [x] Destruction leads to automatic escape instead of premature completion.
- [x] Five faster return interceptors reuse the combat engine and preserve resources.
- [x] Return hyperspace and rotating friendly station approach precede debrief.
- [x] All return stages accessible through temporary development mode.
- [x] All 92 automated tests pass in development.
- [x] Embedded desktop and portrait checks pass, with controlled desktop enemy positions.
- [ ] Verify landscape browser layout and physical touch controls.
- [ ] Run tests on Windows and verify sound.
- [ ] Fly a complete normal mission, review final-wave difficulty and travel durations.
- [ ] Accept baseline before developing interactive docking.


## v0.6.1 acceptance checklist

- [x] Eclipse structure appears before the final arcade challenge.
- [x] Normal alignment marker reduced; practice remains forgiving.
- [x] Player-controlled climb, camera pitch and open-space transition; automatic wing levelling.
- [x] New direct practice entries for Eclipse encounter and escape climb; practice has no countdown or damage.
- [x] All 98 automated tests pass, including six new tests.
- [x] Embedded Chromium desktop, portrait and landscape smoke checks pass using keyboard input.
- [ ] Run tests on Windows and confirm local-file play and audio.
- [ ] Assess the target appearance, climb sequence, difficulty and physical touch controls.
- [x] Ian accepted v0.6.1 before developing interactive docking.


## v0.7 acceptance checklist

- [x] Friendly station rotates, and its rendered entrance uses the shared docking pose.
- [x] Existing pitch, roll and speed controls; independent position, roll and speed indicators.
- [x] Failed entry consumes shields and restarts approach; practice is damage-free.
- [x] Automatic corridor and landing sequence precedes final mission debrief.
- [x] Direct practice entries for docking and landing; normal restart disables assists.
- [x] 109 automated regression tests pass, including a normal input-only docking pilot.
- [x] Embedded Chromium desktop, portrait and landscape checks pass for keyboard controls, pause, direct landing, debrief and restart.
- [ ] Run regression suite on Windows; test local-file play and audio.
- [ ] Fly manual docking in both modes, assess difficulty and alignment feedback.
- [ ] Fly complete mission, including return and docking; verify physical touch controls.
- [x] Ian approved v0.7 and requested thrust and flight dynamics.


## v0.8 acceptance checklist

- [x] Progressive thrust and braking with speed limits and coasting.
- [x] Damped pitch and roll in combat, trench and docking; scripted climb retained.
- [x] Actual speed and thrust/brake/coast HUD indication; existing desktop and mobile bindings retained.
- [x] Phase transitions and retry clear residual control rates; restart resets speed.
- [x] All 119 tests pass (109 retained cases and 10 new dynamics cases); normal obstacle course and first-attempt docking tests still pass.
- [x] Embedded Chromium keyboard smoke checks pass at desktop, portrait and landscape sizes.
- [ ] Run tests and local-file gameplay on Windows.
- [ ] Verify physical mobile controls and actual sound playback.
- [ ] Assess combat tracking, trench navigation, docking and steering sensitivity in complete manual play.
- [x] Ian approved v0.8 before v0.9 balancing.

The flight model is intentionally arcade-based. Actual speed drives trench progression and docking closure; in combat it drives the starfield only. Fuel remains time-based. A full Newtonian velocity vector, physical pursuit distances and thrust-dependent fuel usage are deferred.


## v0.9 acceptance checklist

- [x] Cadet, Standard and Veteran selectable before launch; Standard retains the v0.8 balance.
- [x] Difficulty changes shield damage, fuel endurance and warning time; flight controls and mission objectives unchanged.
- [x] Combat warning countdown, stage-specific HUD instructions, critical reserve warnings, difficulty in debrief and compact briefing layout.
- [x] 126 regression tests pass (119 unchanged plus seven new tests).
- [x] Embedded desktop, portrait and landscape smoke checks cover difficulty selection, launch, pause/resume and restart.
- [x] Embedded development fixture covers docking, landing, debrief and normal restart.
- [ ] Run tests on Windows and verify local-file gameplay.
- [ ] Complete a normal mission from launch to docking; adjust provisional balancing if necessary.
- [ ] Confirm physical touch controls, readability and audio.
- [x] Accept v0.9.1 and remove public development mode for v1.0.

## v0.9.1 acceptance checklist

- [x] Retain original Interceptor and add Raider and Sentinel; alternate across both waves.
- [x] Preserve all combat rules and difficulty profiles.
- [x] Continue trench scenery motion before and during the escape climb; retain existing climb controls and completion rules.
- [x] 131 automated tests pass (126 retained and five new).
- [x] Embedded Chromium desktop and both emulated mobile layouts render all three ships and complete the climb without page errors.
- [ ] Verify local Windows gameplay, new ship appearance and continuous escape motion.
- [ ] Complete normal mission, physical mobile and audio acceptance before v1.0.

## v1.0 release checklist

- [x] Ian approved the game for release on 10 December 2026.
- [x] Public development controls and URL activation removed; automated stage fixtures retained.
- [x] Release version, flight manual and change history updated.
- [x] 133 regression tests passed; embedded Chromium desktop and both emulated mobile layouts passed release smoke checks.
- [ ] Windows regression and local-file verification on Ian’s machine, complete manual mission, physical mobile and actual audio acceptance (not independently confirmed).
- [ ] Confirm software licence and commit/tag the release.
- [ ] Publish repository and enable GitHub Pages.
