const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('../web/js/starfighter-engine.js');
const read = file => fs.readFileSync(path.join(__dirname, '..', 'web', file), 'utf8');
test('developer toolbar is hidden by default and gated by explicit URL opt-in', () => {
    assert.match(read('index.html'), /id="test-controls"[^>]*\bhidden\b/);
    assert.match(read('css/starfighter.css'), /\.test-controls\[hidden\]\{display:none\}/);
    const js = read('js/starfighter.js');
    assert.match(js, /new URLSearchParams\(window\.location\.search\)\.get\('test'\)==='1'/);
    assert.match(js, /if\(developerMode\)\{\s*\$\('test-controls'\)\.hidden=false/);
    assert.match(js, /if\(developerMode&&stage!==null\)E\.startTest\(s,stage\);else E\.startMission\(s,\$\('difficulty'\)\.value\)/);
});
test('all developer stage entries initialise practice mode', () => {
    for (const stage of E.TEST_STAGES) {
        const state = E.createGame(() => .5);
        E.startTest(state, stage);
        assert.equal(state.testMode, true);
        assert.equal(state.phase, stage === 'eclipse' ? 'trench' : stage);
    }
});
test('starting a normal mission clears test assists for every difficulty', () => {
    for (const level of ['cadet', 'standard', 'veteran']) {
        const state = E.createGame(() => .5);
        E.startTest(state, 'docking');
        E.startMission(state, level);
        assert.equal(state.testMode, false);
        assert.equal(state.phase, 'launch');
        assert.equal(E.difficulty(state).label.toLowerCase(), level);
    }
});
