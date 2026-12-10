const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../web/js/starfighter-engine.js');
const G=require('../web/js/graphics-3d.js');
const Ships=require('../web/js/enemy-ships.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const climb=()=>E.startTest(E.createGame(()=>.5),'climb');
test('three different enemy models alternate deterministically across both waves',()=>{
    const names=Array.from({length:15},(_,i)=>Ships.forIndex(i).name);
    assert.deepEqual(names,['INTERCEPTOR','RAIDER','SENTINEL','INTERCEPTOR','RAIDER','SENTINEL','INTERCEPTOR','RAIDER','SENTINEL','INTERCEPTOR','RAIDER','SENTINEL','INTERCEPTOR','RAIDER','SENTINEL']);
    assert.notDeepEqual(Ships.forIndex(0).vertices,Ships.forIndex(1).vertices);
    assert.notDeepEqual(Ships.forIndex(1).vertices,Ships.forIndex(2).vertices);
});
test('every procedural enemy mesh has valid indices and projects finite faces',()=>{
    for(let i=0;i<3;i++){
        const m=Ships.forIndex(i);
        assert.ok(m.vertices.every(v=>v.length===3&&v.every(Number.isFinite)));
        assert.ok(m.faces.every(f=>f.indices.length>=3&&f.indices.every(j=>Number.isInteger(j)&&j>=0&&j<m.vertices.length)));
        for(const yaw of [-.5,0,.5]){
            const faces=G.projectFlightMesh(m.vertices,m.faces,{yaw,pitch:.1,roll:.3},[0,0,230],G.identity(),G.identity(),480,480,225);
            assert.equal(faces.length,m.faces.length);
            assert.ok(faces.every(f=>f.points.every(p=>p.every(Number.isFinite))));
        }
    }
});
test('climb scenery travels forward at nominal speed even before pitch input',()=>{
    const s=climb(),start=s.climb.courseTime;
    E.advance(s,{},1.25);
    near(s.climb.courseTime-start,1.25);near(s.climb.lift,0);near(s.climb.pitch,0);
});
test('bank-levelled climb advances and rises while pitching; releasing pitch retains attitude and motion',()=>{
    const s=climb(),start=s.climb.courseTime;
    E.advance(s,{down:true},.5);
    assert.ok(s.climb.courseTime>start&&s.climb.courseTime<start+.5);
    assert.ok(s.climb.lift>0);
    const {courseTime,lift,pitch}=s.climb;
    E.advance(s,{},.25);
    near(s.climb.pitch,pitch);
    near(s.climb.courseTime-courseTime,.25*Math.cos(pitch));
    near(s.climb.lift-lift,.25*Math.sin(pitch)*E.CLIMB.liftRate);
});
test('climb scenery responds to speed without changing the pitch control or scoring',()=>{
    const slow=climb(),fast=climb();slow.speed=E.THROTTLE.min;fast.speed=E.THROTTLE.max;
    const start=slow.climb.courseTime;
    E.advance(slow,{down:true},.5);E.advance(fast,{down:true},.5);
    near(slow.climb.pitch,fast.climb.pitch);
    assert.ok(fast.climb.courseTime-start>slow.climb.courseTime-start);
    assert.ok(fast.climb.lift>slow.climb.lift);
    assert.equal(slow.score,fast.score);
});
