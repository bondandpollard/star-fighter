/* Difficulty profiles change arcade endurance, not controls or objectives. */
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../web/js/starfighter-engine.js');
const R=E.RULES;
function combat(level){const s=E.createGame(()=>.5);E.startMission(s,level);E.advance(s,{},8);assert.equal(s.phase,'combat');return s;}
for(const level of Object.keys(E.DIFFICULTY)){
    test(`${level}: damage, warning and endurance use the selected profile`,()=>{
        const s=combat(level),p=E.DIFFICULTY[level];
        s.enemy.x=R.width/2;s.enemy.y=R.height/2;s.enemy.vx=s.enemy.vy=0;
        s.attackTimer=.001;E.advance(s,{},.01);
        assert.ok(s.incoming);assert.equal(s.incoming.remaining,p.warningTime);
        E.advance(s,{},p.warningTime+.01);assert.equal(s.shields,100-p.shieldDamage);
        assert.ok(Math.abs(s.energy-100*(1-s.elapsed/p.fuelSeconds))<1e-8);
        s.elapsed=p.fuelSeconds-.01;E.advance(s,{},.02);assert.equal(s.phase,'lost');assert.equal(s.energy,0);
    });
}
test('standard preserves the v0.8 balance',()=>{
    assert.deepEqual(E.DIFFICULTY.standard,{label:'Standard',shieldDamage:R.shieldDamage,fuelSeconds:R.fuelSeconds,warningTime:R.warningTime});
    assert.equal(E.createGame().difficulty,'standard');
});
test('difficulty is validated before resetting the mission',()=>{
    const s=combat('cadet');assert.throws(()=>E.startMission(s,'invalid'),RangeError);assert.equal(s.phase,'combat');assert.equal(s.difficulty,'cadet');
});
test('difficulty selection persists across stages and normal restart clears practice',()=>{
    const s=combat('veteran');assert.equal(s.difficulty,'veteran');
    E.startTest(s,'docking');assert.equal(s.difficulty,'standard');assert.equal(s.testMode,true);
    E.startMission(s,'cadet');assert.equal(s.difficulty,'cadet');assert.equal(s.testMode,false);assert.equal(s.energy,100);assert.equal(s.shields,100);assert.equal(s.score,0);
});
test('all profiles retain the same objective count and scoring rules',()=>{
    for(const level of Object.keys(E.DIFFICULTY)){
        const s=combat(level);s.attackTimer=10000;s.enemy.x=R.width/2;s.enemy.y=R.height/2;s.enemy.vx=s.enemy.vy=0;
        E.advance(s,{fire:true},.25);assert.equal(s.kills,1);assert.equal(s.score,R.scorePerEnemy);
    }
});
