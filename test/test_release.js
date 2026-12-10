const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('../web/js/starfighter-engine.js');
const read = file => fs.readFileSync(path.join(__dirname, '..', 'web', file), 'utf8');
test('release page has no practice-stage toolbar or URL activation', () => {
    assert.doesNotMatch(read('index.html'), /test-controls|test-stage|test-start|\?test=1/);
    assert.doesNotMatch(read('js/starfighter.js'), /startTest\s*\(|location\.search|test-controls|test-stage|test-start/);
    assert.match(read('js/starfighter.js'), /E\.startMission\(s,\$\('difficulty'\)\.value\)/);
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
