const test=require('node:test');
const assert=require('node:assert/strict');
const {RULES:R,createGame,start,advance,locked,drainEvents}=require('../web/js/starfighter-engine.js');
const G=require('../web/js/graphics-3d.js');
const E=require('../web/js/starfighter-engine.js');
const near=(a,b,epsilon=1e-6)=>assert.ok(Math.abs(a-b)<epsilon,`${a} != ${b}`);
// A settled pulse integrates the same commanded angle/distance as before.
// Very short inputs have a triangular rate response rather than a plateau.
function pulse(s,input,nominal){const r=E.FLIGHT.response;if(nominal<=0)return;E.advance(s,input,nominal<r?Math.sqrt(nominal*r):nominal);E.advance(s,{},r);}
function setup(){const s=start(createGame(()=>.5));drainEvents(s);s.attackTimer=10000;return s;}
function target(s,x=R.width/2,y=R.height/2){Object.assign(s.enemy,{x,y,vx:0,vy:0,frame:s.camera.map(v=>v.slice())});}
function hit(s){target(s);s.cooldown=0;s.heat=0;s.overheated=false;advance(s,{fire:true},1/60);}
function incoming(s){s.incoming={world:s.camera[2].slice(),remaining:1/60};advance(s,{},1/60);}
test('ready state is inert until launch; launch initialises combat',()=>{const s=createGame(()=>.5);advance(s,{fire:true},10);assert.equal(s.elapsed,0);start(s);assert.equal(s.phase,'combat');assert.ok(s.enemy);assert.equal(s.energy,100);assert.equal(s.shields,100);assert.equal(s.heat,0);});
test('right yaw moves the external scene left',()=>{
    const s=setup();target(s,600,225);pulse(s,{right:true},.2);
    near(s.camera[2][0],Math.sin(R.turnRate*.2));near(s.camera[2][1],0);
    assert.ok(E.screen(s,E.enemyWorld(s))[0]<600);
});
test('forward stick pitches nose down and moves scene up; back stick reverses',()=>{
    const s=setup();target(s);pulse(s,{up:true},.2);
    near(s.camera[2][1],Math.sin(R.turnRate*.2));
    assert.ok(E.screen(s,E.enemyWorld(s))[1]<R.height/2);
    pulse(s,{down:true},.2);near(s.camera[2][1],0);
    near(E.screen(s,E.enemyWorld(s))[1],R.height/2);
    pulse(s,{down:true},.2);
    near(s.camera[2][1],-Math.sin(R.turnRate*.2));
    assert.ok(E.screen(s,E.enemyWorld(s))[1]>R.height/2);
});
test('diagonal turn rate is normalised',()=>{const s=setup();pulse(s,{right:true,up:true},.2);near(Math.acos(s.camera[2][2]),R.turnRate*.2,1e-5);});
test('opposite inputs cancel; yaw can turn through a full revolution',()=>{
    const s=setup();advance(s,{right:true,left:true,up:true,down:true,rollLeft:true,rollRight:true},.2);assert.deepEqual(s.camera,G.identity());
    pulse(s,{right:true},Math.PI/R.turnRate);near(s.camera[2][2],-1);
    pulse(s,{right:true},Math.PI/R.turnRate);near(s.camera[2][2],1);
});
test('roll changes the view but not the forward heading',()=>{const s=setup();target(s,600,225);pulse(s,{rollRight:true},Math.PI/(2*R.rollRate));const p=E.screen(s,E.enemyWorld(s));near(p[0],480);near(p[1],105);near(s.camera[2][2],1);});
test('offscreen and rear targets cannot be hit; can turn back and acquire',()=>{const s=setup();target(s);pulse(s,{right:true},Math.PI/R.turnRate);assert.equal(E.screen(s,E.enemyWorld(s)),null);assert.equal(locked(s),false);advance(s,{fire:true},.01);assert.equal(s.hits,0);pulse(s,{left:true},Math.PI/R.turnRate);assert.equal(locked(s),true);});
test('new enemies spawn ahead of the current orientation',()=>{const s=setup();advance(s,{right:true},3);hit(s);hit(s);advance(s,{},1);assert.ok(E.visible(E.screen(s,E.enemyWorld(s))));});
test('enemy reflects at all four boundaries',()=>{for(const [axis,v,min,max] of [['x','vx',R.minX,R.maxX],['y','vy',R.minY,R.maxY]])for(const sign of [-1,1]){const s=setup();s.enemy[axis]=sign<0?min:max;s.enemy[v]=sign*100;advance(s,{},.02);assert.equal(Math.sign(s.enemy[v]),-sign);assert.ok(s.enemy[axis]>=min&&s.enemy[axis]<=max);}});
test('laser heat rises with each shot; cooldown limits fire',()=>{const s=setup();target(s,100,100);advance(s,{fire:true},.01);assert.equal(s.shots,1);assert.equal(s.heat,R.laserHeat);advance(s,{fire:true},.1);assert.equal(s.shots,1);advance(s,{fire:true},.1);assert.equal(s.shots,2);assert.ok(s.heat>R.laserHeat);});
test('overheated laser is clamped and cannot fire until cooled to 50%',()=>{const s=setup();target(s,100,100);s.heat=99;advance(s,{fire:true},.01);assert.equal(s.heat,100);assert.equal(s.overheated,true);assert.equal(s.shots,1);advance(s,{fire:true},1);assert.equal(s.shots,1);assert.equal(s.overheated,true);advance(s,{},2);assert.equal(s.overheated,false);assert.ok(s.heat<=R.unlockHeat);advance(s,{fire:true},.01);assert.equal(s.shots,2);});
test('idle laser cools to zero, never below zero',()=>{const s=setup();s.heat=5;advance(s,{},2);assert.equal(s.heat,0);});
test('target acquisition and missed shot',()=>{const s=setup();target(s,R.width/2+R.hitRadius+1,R.height/2);assert.equal(locked(s),false);advance(s,{fire:true},.01);assert.equal(s.hits,0);assert.equal(s.enemy.health,2);assert.equal(s.score,0);target(s);assert.equal(locked(s),true);});
test('two hits destroy an enemy and score exactly once',()=>{const s=setup();hit(s);assert.equal(s.enemy.health,1);assert.equal(s.score,0);hit(s);assert.equal(s.enemy,null);assert.equal(s.score,100);assert.equal(s.kills,1);assert.equal(s.hits,2);advance(s,{fire:true},.1);assert.equal(s.score,100);});
test('destroyed enemy respawns after short interval',()=>{const s=setup();hit(s);hit(s);advance(s,{},.4);assert.equal(s.enemy,null);advance(s,{},.4);assert.ok(s.enemy);assert.equal(s.enemy.health,R.enemyHealth);});
test('incoming fire telegraphs before firing',()=>{const s=setup();target(s);s.attackTimer=.01;advance(s,{},.02);assert.ok(s.incoming);assert.equal(s.shields,100);advance(s,{},.4);assert.equal(s.shields,100);advance(s,{},.5);assert.equal(s.shields,80);assert.ok(drainEvents(s).some(e=>e.type==='enemy-laser'));});
test('player can evade a telegraphed attack',()=>{const s=setup();s.incoming={world:s.camera[2].slice(),remaining:R.warningTime};advance(s,{right:true},R.warningTime+.02);assert.equal(s.shields,100);assert.ok(drainEvents(s).some(e=>e.type==='enemy-missed'));});
test('rolling alone does not evade a locked attack',()=>{const s=setup();s.incoming={world:s.camera[2].slice(),remaining:R.warningTime};advance(s,{rollRight:true},R.warningTime+.02);assert.equal(s.shields,80);});
test('offscreen enemy cannot initiate incoming fire',()=>{const s=setup();target(s);pulse(s,{right:true},Math.PI/R.turnRate);s.attackTimer=.01;advance(s,{},1);assert.equal(s.incoming,null);assert.equal(s.shields,100);});
test('shield hits deplete to zero; next hit destroys ship',()=>{const s=setup();for(let i=0;i<5;i++)incoming(s);assert.equal(s.shields,0);assert.equal(s.phase,'combat');incoming(s);assert.equal(s.phase,'lost');assert.match(s.reason,/shields exhausted/);});
test('destroying attacker cancels its pending pulse',()=>{const s=setup();target(s);s.enemy.health=1;s.incoming={world:s.camera[2].slice(),remaining:.001};advance(s,{fire:true},.01);assert.equal(s.shields,100);assert.equal(s.incoming,null);assert.equal(s.kills,1);});
test('energy decreases with active time and expires at 15 minutes',()=>{const s=setup();advance(s,{},90);near(s.energy,90);s.elapsed=899.9;advance(s,{},.2);assert.equal(s.energy,0);assert.equal(s.phase,'lost');assert.equal(s.reason,'Fuel exhausted');});
test('ten kills complete combat objective and freeze simulation',()=>{const s=setup();for(let i=0;i<10;i++){hit(s);hit(s);if(i<9){advance(s,{},1);s.attackTimer=10000;}}assert.equal(s.phase,'complete');assert.equal(s.score,1000);assert.equal(s.kills,10);assert.equal(s.hits,20);const elapsed=s.elapsed;advance(s,{fire:true},5);assert.equal(s.elapsed,elapsed);});
test('restart clears damage, heat, fuel usage, score and pending effects',()=>{const s=setup();hit(s);incoming(s);s.overheated=true;s.camera=G.turn(s.camera,1,2,3);s.score=700;s.kills=7;start(s);assert.equal(s.shields,100);assert.equal(s.heat,0);assert.equal(s.energy,100);assert.equal(s.overheated,false);assert.equal(s.kills,0);assert.equal(s.score,0);assert.equal(s.incoming,null);assert.deepEqual(s.camera,G.identity());assert.deepEqual(drainEvents(s),[{type:'enemy-spawned'}]);});
test('invalid elapsed time rejected',()=>{const s=setup();for(const n of [-1,NaN,Infinity])assert.throws(()=>advance(s,{},n),RangeError);});


test('banking then pitching changes heading horizontally without yaw input',()=>{
    const s=setup();pulse(s,{rollRight:true},Math.PI/(2*R.rollRate));
    pulse(s,{up:true},.2);near(s.camera[2][0],-Math.sin(R.turnRate*.2));near(s.camera[2][1],0);
});
test('combat throttle clamps and does not alter fuel clock or firing rules',()=>{
    const s=setup();advance(s,{slower:true},1);near(s.speed,E.THROTTLE.min);
    advance(s,{faster:true},2);near(s.speed,E.THROTTLE.max);
    near(s.energy,100*(1-3/R.fuelSeconds));near(s.heat,0);assert.equal(s.shots,0);
    advance(s,{faster:true,slower:true},.1);near(s.speed,E.THROTTLE.max);
});
