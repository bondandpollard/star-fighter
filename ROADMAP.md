# Starfighter: Operation Eclipse — Development roadmap

Develop incrementally: design, implement, test, review and accept each milestone before expanding the game. Keep the original 1986 restoration separate. No Bond & Pollard website changes are required during development; use GitHub Pages when ready to publish.

| Version | Scope | Status |
| --- | --- | --- |
| 0.1 | Modern retro cockpit, functional L/S/E instruments, ten-enemy combat, scoring, audio and mobile controls | Playable combat mission accepted by Ian; other checks outstanding |
| 0.2 | Enlarged cockpit view, compact L/S/E instruments, perspective starfield, rotating 3D interceptor and revised explosions; combat rules unchanged | Visual design accepted by Ian; complete mission/mobile checks outstanding |
| 0.3 | Fixed sight, player-controlled pitch/yaw/roll, world-relative starfield and target bearing | Implemented; acceptance testing outstanding |
| 0.3.1 | Aircraft-style pitch input (forward = nose down) | Implemented; acceptance testing outstanding |
| 0.4 | Launch/departure, hyperspace and station approach | Planned |
| 0.5 | Interactive fictional trench run, avoid obstacles, align with the game target and launch the mission projectile | Planned |
| 0.6 | Return sequence, rotating fictional station and interactive docking | Planned |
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
- [ ] Confirm forward/back stick behaviour in browser on desktop and touch.
