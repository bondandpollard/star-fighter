# Starfighter: Operation Eclipse — Development roadmap

Develop incrementally: design, implement, test, review and accept each milestone before expanding the game. Keep the original 1986 restoration separate. No Bond & Pollard website changes are required during development; use GitHub Pages when ready to publish.

| Version | Scope | Status |
| --- | --- | --- |
| 0.1 | Modern retro cockpit, functional L/S/E instruments, ten-enemy combat, scoring, audio and mobile controls | Playable combat mission accepted by Ian; other checks outstanding |
| 0.2 | Enlarged cockpit view, compact L/S/E instruments, perspective starfield, rotating 3D interceptor and revised explosions; combat rules unchanged | Visual design accepted by Ian; complete mission/mobile checks outstanding |
| 0.3 | Fixed sight, player-controlled pitch/yaw/roll, world-relative starfield and target bearing | Implemented; acceptance testing outstanding |
| 0.3.1 | Aircraft-style pitch input (forward = nose down) | Pitch correction accepted by Ian |
| 0.4 | Launch/departure, hyperspace and station approach | Ian reached the station twice; 60 tests passed in development |
| 0.5 | Interactive fictional trench run, gates, arcade target, destruction animation and temporary test-stage selection | Implemented; 71 tests pass; manual acceptance outstanding |
| 0.6 | Return journey and final interception | Planned |
| 0.7 | Rotating friendly station and interactive docking | Planned |
| 1.0 | Integrated mission, gameplay balancing, regression and desktop/mobile acceptance | Planned |

Version labels and balancing values are provisional. Future ideas include fuel scooping, additional missions, spacecraft variants and expanded flight mechanics. A separate wireframe-3d learning repository will explore the graphics mathematics from first principles; avoid introducing an unnecessary graphics framework into this game.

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
