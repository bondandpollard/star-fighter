# Changelog

## Unreleased — directory refactoring and developer mode

- Move all browser JavaScript into `web/js/` and the stylesheet into `web/css/`; keep `web/index.html` unchanged as the entry point.
- Retain `test/` for automated regression tests and update HTML, module, regression test and documentation references to the relocated web assets.
- No gameplay changes; all 133 regression tests pass before and after the refactoring.
- Restore opt-in developer practice mode via `?test=1`, with a stage selector and normal mission restart; retain existing engine rules. Update release-entry checks.

## 1.0.0 — 2026-12-10

- Complete launch-to-landing arcade mission; three difficulty profiles, three enemy designs, open trench, interactive climb and rotating-station docking.
- Remove the public development toolbar and query-string activation; retain engine fixtures for regression testing.
- No gameplay balancing or flight model changes from the accepted v0.9.1.
- Finalise player instructions, release history and regression checks.

## Development history

| Version | Milestone |
|---|---|
| 0.9.1 | Enemy ship variety and continuous escape-climb motion |
| 0.9 | Difficulty profiles and cockpit refinements |
| 0.8 | Thrust, braking and damped flight dynamics |
| 0.7 | Interactive docking and landing |
| 0.6.1 | Eclipse encounter and climb |
| 0.6 | Escape, interception and return |
| 0.5.2 | Elite-style controls, banked trench and speed control |
| 0.5.1 | Open trench and Eclipse missile animation |
| 0.5 | Interactive trench and temporary practice mode |
| 0.4 | Launch, hyperspace and station approach |
| 0.3.1 | Aircraft-style pitch correction |
| 0.3 | Player-controlled camera and orientation |
| 0.2 | Perspective rendering |
| 0.1 | Initial cockpit and combat |
