const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../web/js/starfighter-engine.js');
const {DOCK:D,RULES:R,STAGES:T}=E;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
// A settled pulse integrates the same commanded angle/distance as before.
// Very short inputs have a triangular rate response rather than a plateau.
function pulse(s,input,nominal){const r=E.FLIGHT.response;if(nominal<=0)return;E.advance(s,input,nominal<r?Math.sqrt(nominal*r):nominal);E.advance(s,{},r);}
const practice=phase=>E.startTest(E.createGame(()=>.5),phase);
const normal=()=>{const s=practice('docking');s.testMode=false;return s;};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Deterministic input-only pilot. This steers to the centre, then matches
// the moving rectangular bay; it never writes game position or orientation.
function pilot(s){
    for(let i=0;i<3600&&s.phase==='docking';i++){
        const d=s.dock, dist=Math.hypot(d.x,d.y),input={slower:s.speed>D.safeSpeed-.05};
        const angle=dist>1?Math.atan2(d.x,-d.y):E.dockingPose(s).angle;
        const error=wrap(angle-d.roll);
        if(Math.abs(error)>.025)input[error>0?'rollRight':'rollLeft']=true;
        if(dist>1&&Math.abs(error)<.04)input.up=true;
        E.advance(s,input,1/60);
    }
}
test('normal docking achievable using pitch, roll and throttle alone',()=>{const s=normal();pilot(s);assert.equal(s.phase,'landing');assert.equal(s.shields,100);assert.equal(s.dock.attempts,1);assert.equal(s.score,2000);assert.equal(s.kills,15);assert.ok(s.energy<100);});
test('landing completes once, preserves resources, stops clock',()=>{const s=normal();pilot(s);const before=s.elapsed;E.drainEvents(s);E.advance(s,{fire:true,up:true},T.landing+10);assert.equal(s.phase,'complete');assert.equal(s.shots,0);assert.equal(s.score,2000);near(s.elapsed,before+T.landing);assert.equal(E.active(s),false);assert.equal(E.drainEvents(s).filter(e=>e.type==='mission-complete').length,1);});
test('each safe-entry condition is necessary, rectangle has half-turn symmetry',()=>{const s=normal(),d=s.dock;d.x=0;d.y=0;d.roll=Math.PI;s.speed=.75;assert.ok(E.dockingStatus(s).ready);d.roll+=Math.PI/2;assert.equal(E.dockingStatus(s).roll,false);d.roll=Math.PI;d.y=D.safeY+1;assert.equal(E.dockingStatus(s).position,false);d.y=0;s.speed=1;assert.equal(E.dockingStatus(s).speed,false);});
test('position tolerance rotates with the aperture',()=>{const s=normal();s.elapsed=Math.PI/(2*D.rotation);s.dock.roll=Math.PI/2;s.dock.x=4;s.dock.y=0;s.speed=.7;assert.equal(E.dockingStatus(s).position,false);s.dock.x=0;s.dock.y=4;assert.ok(E.dockingStatus(s).ready);});
test('failed entry costs one shield hit and resets approach',()=>{const s=normal();s.dock.distance=D.contact+.01;E.advance(s,{},1/60);assert.equal(s.phase,'docking');assert.equal(s.shields,80);assert.equal(s.dock.attempts,2);near(s.dock.distance,D.start);assert.equal(E.drainEvents(s).filter(e=>e.type==='docking-retry').length,1);});
test('zero shields destroys normal craft but practice retries without damage',()=>{for(const assist of [true,false]){const s=practice('docking');s.testMode=assist;s.shields=0;s.dock.distance=D.contact+.01;E.advance(s,{},1/60);assert.equal(s.phase,assist?'docking':'lost');assert.equal(s.shields,0);if(assist){assert.equal(s.energy,100);assert.equal(s.dock.attempts,2);}}});
test('slower speed extends approach, pure roll does not translate',()=>{const a=normal(),b=normal();a.speed=E.THROTTLE.min;b.speed=E.THROTTLE.max;pulse(a,{rollRight:true},1);E.advance(b,{},1+E.FLIGHT.response);assert.ok(a.dock.distance>b.dock.distance);near(a.dock.x,D.startX);near(a.dock.y,D.startY);near(a.dock.roll,D.rollRate);});
test('banked pitch moves relative to the cockpit and pose matches world offset',()=>{const s=normal();pulse(s,{rollRight:true},Math.PI/2/D.rollRate);const x=s.dock.x,y=s.dock.y;pulse(s,{up:true},.25);near(s.dock.x,x-D.moveRate*.25);near(s.dock.y,y);const p=E.dockingPose(s);near(p.centre[0],-s.dock.y);near(p.centre[1],s.dock.x);});
test('fuel exhaustion during docking and landing',()=>{for(const phase of ['docking','landing']){const s=practice(phase);s.testMode=false;s.elapsed=R.fuelSeconds-.01;E.advance(s,{},.1);assert.equal(s.phase,'lost');assert.equal(s.energy,0);}});
test('practice entry and restart initialize and clear docking state',()=>{for(const phase of ['docking','landing']){const s=practice(phase);assert.equal(s.score,2000);assert.equal(s.kills,15);assert.equal(s.testMode,true);E.startMission(s);assert.equal(s.dock,null);assert.equal(s.phase,'launch');assert.equal(s.score,0);assert.equal(s.testMode,false);}});
