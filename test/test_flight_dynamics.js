const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../web/js/starfighter-engine.js');
const {THROTTLE:T,FLIGHT:F,RULES:R}=E;
const near=(a,b,epsilon=1e-7)=>assert.ok(Math.abs(a-b)<epsilon,`${a} != ${b}`);
const stage=(name='combat')=>E.startTest(E.createGame(()=>.5),name);
test('thrust ramps up rather than applying full acceleration immediately',()=>{
    const s=stage();E.advance(s,{faster:true},T.response/2);
    near(s.controls.thrust,.5);near(s.speed,1+T.acceleration*T.response/8);
    E.advance(s,{faster:true},T.response/2);near(s.controls.thrust,1);
    near(s.speed,1+T.acceleration*T.response/2);
});
test('releasing thrust gradually settles and then coasts at constant speed',()=>{
    const s=stage();E.advance(s,{faster:true},T.response);const v=s.speed;
    E.advance(s,{},T.response);near(s.speed,v+T.acceleration*T.response/2);near(s.controls.thrust,0);
    const coast=s.speed;E.advance(s,{},2);near(s.speed,coast);
});
test('braking has a stronger response than acceleration and respects bounds',()=>{
    const a=stage(),b=stage();E.advance(a,{faster:true},T.response);E.advance(b,{slower:true},T.response);
    near(1-b.speed,T.braking*T.response/2);assert.ok(1-b.speed>a.speed-1);
    E.advance(a,{faster:true},10);E.advance(b,{slower:true},10);near(a.speed,T.max);near(b.speed,T.min);
});
test('opposite speed commands settle thrust; reversing includes a short transition',()=>{
    const s=stage();E.advance(s,{faster:true},T.response);const v=s.speed;
    E.advance(s,{slower:true},T.response);near(s.controls.thrust,0);near(s.speed,v+T.acceleration*T.response/2);
    E.advance(s,{slower:true},T.response);near(s.controls.thrust,-1);assert.ok(s.speed<v+T.acceleration*T.response/2);
    E.advance(s,{faster:true,slower:true},T.response);near(s.controls.thrust,0);
});
test('combat pitch has a finite ramp and stops after releasing controls',()=>{
    const s=stage();E.advance(s,{up:true},F.response/2);near(s.controls.pitch,.5);
    near(s.camera[2][1],Math.sin(R.turnRate*F.response/8));
    E.advance(s,{up:true},F.response/2);const before=s.camera[2][1];
    E.advance(s,{},F.response);assert.ok(s.camera[2][1]>before);near(s.controls.pitch,0);
    const after=s.camera[2][1];E.advance(s,{},1);near(s.camera[2][1],after);
});
test('trench and docking pitch continue briefly after release then settle',()=>{
    for(const phase of ['trench','docking']){
        const s=stage(phase),p=phase==='trench'?s.trench:s.dock,rate=phase==='trench'?E.TRENCH.speed:E.DOCK.moveRate;
        const y=p.y;E.advance(s,{up:true},F.response);near(p.y-y,rate*F.response/2);
        E.advance(s,{},F.response);near(p.y-y,rate*F.response);const after=p.y;
        E.advance(s,{},.5);near(p.y,after);
    }
});
test('actual speed drives trench progress and docking closure during acceleration',()=>{
    for(const phase of ['trench','docking']){
        const a=stage(phase),b=stage(phase);E.advance(a,{faster:true},1);E.advance(b,{slower:true},1);
        assert.ok(a.speed>b.speed);assert.equal(a.elapsed,b.elapsed);
        if(phase==='trench')assert.ok(a.phaseTime>b.phaseTime);else assert.ok(a.dock.distance<b.dock.distance);
    }
});
test('fixed-step integration agrees for equivalent frame partitions',()=>{
    const a=stage(),b=stage();const input={up:true,rollRight:true,faster:true};
    E.advance(a,input,1);for(let i=0;i<60;i++)E.advance(b,input,1/60);
    near(a.speed,b.speed);for(let i=0;i<3;i++)for(let j=0;j<3;j++)near(a.camera[i][j],b.camera[i][j]);
});
test('stage transitions clear residual controls; restart restores nominal speed',()=>{
    const s=stage('combat');E.advance(s,{rollRight:true,faster:true},.3);const speed=s.speed;
    s.kills=R.enemyCount-1;s.enemy.health=1;s.enemy.x=480;s.enemy.y=225;s.enemy.vx=0;s.enemy.vy=0;s.enemy.frame=s.camera.map(v=>v.slice());
    E.advance(s,{fire:true},1/60);assert.equal(s.phase,'approach');assert.ok(s.speed>=speed);
    assert.deepEqual(s.controls,{thrust:0,yaw:0,pitch:0,roll:0});
    E.startMission(s);near(s.speed,1);assert.deepEqual(s.controls,{thrust:0,yaw:0,pitch:0,roll:0});
});
test('docking retry clears residual steering and retains actual speed and resources',()=>{
    const s=stage('docking');s.testMode=false;E.advance(s,{up:true,rollRight:true,slower:true},.1);
    s.dock.distance=E.DOCK.contact+.001;E.advance(s,{rollRight:true},1/60);
    assert.equal(s.phase,'docking');assert.equal(s.dock.attempts,2);assert.equal(s.shields,80);
    assert.deepEqual(s.controls,{thrust:0,yaw:0,pitch:0,roll:0});assert.ok(s.speed<1);
});
