const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../web/js/starfighter-engine.js');
const {TRENCH:T,CLIMB:C}=E;
const practice=phase=>E.startTest(E.createGame(()=>.5),phase);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
test('Eclipse practice begins after obstacles and before the arcade fire prompt',()=>{
    const s=practice('eclipse');assert.equal(s.phase,'trench');assert.equal(s.trench.nextObstacle,T.obstacles.length);assert.ok(s.phaseTime>=T.targetVisible);assert.ok(!E.targetOpen(s));assert.equal(s.score,1000);assert.equal(s.trench.charges,3);
});
test('normal arcade marker is narrower than the previous release; practice remains forgiving',()=>{
    const s=practice('eclipse');E.advance(s,{},T.targetStart-s.phaseTime+.01);s.trench.x=T.targetX+.18;s.trench.y=T.targetY;assert.ok(E.targetAligned(s));s.testMode=false;assert.ok(!E.targetAligned(s));s.trench.x=T.targetX;assert.ok(E.targetAligned(s));
});
test('climb requires player pitch input and updates the real camera basis',()=>{
    const s=practice('climb');E.advance(s,{},2);near(s.climb.pitch,0);E.advance(s,{down:true},.5);near(s.climb.pitch,.5*C.rate);assert.ok(s.camera[2][1]<0);E.advance(s,{up:true},.25);near(s.climb.pitch,.25*C.rate);E.advance(s,{up:true,down:true},.25);near(s.climb.pitch,.25*C.rate);assert.equal(s.phase,'climb');
});
test('normal climb preserves resources and awards no extra points before escape',()=>{
    const s=practice('climb');s.testMode=false;s.shields=40;E.drainEvents(s);E.advance(s,{down:true},C.goal/C.rate);assert.equal(s.phase,'explosion');near(s.climb.pitch,C.goal);assert.equal(s.shields,40);assert.ok(s.energy<100);assert.equal(s.score,1500);assert.equal(E.drainEvents(s).filter(e=>e.type==='target-destroyed').length,0);E.advance(s,{},E.STAGES.explosion+E.STAGES.escape);assert.equal(s.phase,'interception');assert.equal(s.climb,null);assert.equal(s.shields,40);
});
test('normal climb times out; practice has unlimited time and no resource damage',()=>{
    const s=practice('climb');s.testMode=false;E.advance(s,{},C.limit+.01);assert.equal(s.phase,'lost');assert.equal(s.reason,'Escape climb incomplete');const p=practice('climb');E.advance(p,{},C.limit*2);assert.equal(p.phase,'climb');assert.equal(p.energy,100);assert.equal(p.shields,100);E.advance(p,{down:true},C.goal/C.rate);assert.equal(p.phase,'explosion');
});
test('restart resets climb state and removes all practice assists',()=>{
    const s=practice('climb');E.advance(s,{down:true},.4);E.startMission(s);assert.equal(s.phase,'launch');assert.equal(s.climb,null);assert.equal(s.trench,null);assert.equal(s.testMode,false);assert.equal(s.score,0);
});
