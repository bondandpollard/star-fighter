# Starfighter: Operation Eclipse — Development roadmap

Develop incrementally: design, implement, test, review and accept each milestone before expanding the game. Keep the original 1986 restoration separate. No Bond & Pollard website changes are required during development; use GitHub Pages when ready to publish.

| Version | Scope | Status |
| --- | --- | --- |
| 0.1 | Modern retro cockpit, functional L/S/E instruments, ten-enemy combat, scoring, audio and mobile controls | Implemented; acceptance testing outstanding |
| 0.2 | Refine enemy graphics, motion, combat and difficulty | Planned |
| 0.3 | Moving perspective starfield, launch/departure, hyperspace and station approach | Planned |
| 0.4 | Interactive fictional trench run, avoid obstacles, align with the game target and launch the mission projectile | Planned |
| 0.5 | Return sequence, rotating fictional station and interactive docking | Planned |
| 1.0 | Integrated mission, gameplay balancing, regression and desktop/mobile acceptance | Planned |

Version labels and balancing values are provisional. Future ideas include fuel scooping, additional missions, spacecraft variants and expanded flight mechanics. A separate wireframe-3d learning repository will explore the graphics mathematics from first principles; avoid introducing an unnecessary graphics framework into this game.

## v0.1 acceptance checklist

- [x] Combat engine, sound and shared touch-input regression tests pass in development environment (30 tests).
- [x] Embedded Chromium desktop and mobile smoke tests pass.
- [ ] Run regression tests on Ian's Windows PC.
- [ ] Open web/index.html locally and assess cockpit, gauges, combat difficulty and controls.
- [ ] Confirm actual sound playback and volume.
- [ ] Test portrait and landscape on a physical phone.
- [ ] Complete the combat exercise, verify loss/restart and tune as necessary.
- [ ] Commit accepted baseline and publish GitHub Pages when appropriate.
