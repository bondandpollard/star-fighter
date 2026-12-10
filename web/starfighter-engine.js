/* Starfighter: Operation Eclipse — v1.0 balanced arcade flight and mission engine.
 * Patrol coordinates use logical screen units; camera angles use radians.
 * All rates use seconds.
 * Camera and target geometry use the pure graphics mathematics module. */
(function (root) {
    'use strict';
    const G=typeof module!=='undefined' && module.exports ? require('../js/graphics-3d.js') : root.StarfighterGraphics;
    const RULES = Object.freeze({
        width: 960, height: 450, minX: 90, maxX: 870, minY: 58, maxY: 392,
        turnRate: 0.72, rollRate: 1.15, focal: 480, hitRadius: 31, enemyHealth: 2, enemyCount: 10, returnCount: 5,
        scorePerEnemy: 100, laserHeat: 16, coolRate: 18, fireInterval: 0.18,
        unlockHeat: 50, shieldDamage: 20, fuelSeconds: 900,
        warningTime: 0.85, evadeRadius: 65, respawnDelay: 0.75
    });
    // Optional arcade difficulty profiles. Standard preserves v0.8 rules.
    const DIFFICULTY = Object.freeze({
        cadet:Object.freeze({label:'Cadet',shieldDamage:10,fuelSeconds:1200,warningTime:1.15}),
        standard:Object.freeze({label:'Standard',shieldDamage:RULES.shieldDamage,fuelSeconds:RULES.fuelSeconds,warningTime:RULES.warningTime}),
        veteran:Object.freeze({label:'Veteran',shieldDamage:25,fuelSeconds:720,warningTime:.70})
    });
    function difficulty(s){return DIFFICULTY[s.difficulty];}
    const STAGES = Object.freeze({launch:3, departure:2, hyperspace:3, approach:5, explosion:2.5, escape:4, 'return-hyperspace':3, 'home-approach':6,landing:4});
    // Open arcade trench. All coordinates are normalized game units, not
    // physical distances. The renderer and collision checks share these boxes.
    const THROTTLE = Object.freeze({min:.65,max:1.35,acceleration:.50,braking:.75,response:.20});
    const FLIGHT = Object.freeze({response:.12});
    const controls = () => ({thrust:0,yaw:0,pitch:0,roll:0});
    // Slew a normalised control rate towards its demand. Integrate the
    // linear ramp exactly, including any time spent at the requested rate.
    function ramp(current,demand,dt,response){
        const delta=demand-current;
        const duration=Math.min(dt,Math.abs(delta)*response);
        const value=current+Math.sign(delta)*duration/response;
        return {value,area:(current+value)*duration/2+value*(dt-duration)};
    }
    function axis(s,name,demand,dt){
        const r=ramp(s.controls[name],demand,dt,FLIGHT.response);
        s.controls[name]=r.value;return r.area;
    }
    function planar(s,input,dt,state,rollRate,moveRate){
        const turn=axis(s,'roll',Number(!!input.rollRight)-Number(!!input.rollLeft),dt)*rollRate;
        const movement=axis(s,'pitch',Number(!!input.up)-Number(!!input.down),dt)*moveRate;
        const mid=state.roll+turn/2;
        state.roll=wrap(state.roll+turn);
        return [-Math.sin(mid)*movement,Math.cos(mid)*movement];
    }
    const TRENCH = Object.freeze({duration:49, speed:.80, rollRate:1.9, width:1, height:.72,
        wallX:1.15, floorY:.85, wallTop:-.55, clearance:.08,
        obstacles:Object.freeze([
            {time:4, name:'PORT STRUCTURE', left:-1.15,right:.20,top:-.65,bottom:.85},
            {time:8.5, name:'STARBOARD STRUCTURE', left:-.20,right:1.15,top:-.65,bottom:.85},
            {time:13, name:'RAISED PLATFORM', left:-.75,right:.75,top:.08,bottom:.85},
            {time:17.5, name:'CROSSBEAM', left:-1.15,right:1.15,top:-.55,bottom:.06},
            {time:22, name:'CENTRAL PILLAR', left:-.26,right:.26,top:-.70,bottom:.85},
            {time:26.5, name:'PORT TOWER', left:-1.15,right:.38,top:-.74,bottom:.85},
            {time:31, name:'STARBOARD PLATFORM', left:-.38,right:1.15,top:-.08,bottom:.85},
            {time:35.5, name:'CENTRAL BRIDGE', left:-.48,right:.48,top:-.74,bottom:.18}
        ].map(Object.freeze)),
        targetX:.28,targetY:-.15,targetStart:39,targetRadius:.14, targetVisible:33,
        charges:3, shotDelay:.6, bonus:500});
    // Cinematic arcade climb: an attitude gauge, not an inertial flight model.
    const CLIMB=Object.freeze({goal:80*Math.PI/180,rate:1.05,limit:8,levelRate:2.4,liftRate:1.4});
    // Arcade docking geometry in game units. A rectangular entrance has
    // half-turn symmetry. No inertial translation or real-world units.
    const DOCK=Object.freeze({start:245,contact:55,closing:10,rotation:.14,
        rollRate:1.0,moveRate:14,maxOffset:45,startX:14,startY:-9,
        halfWidth:18,halfHeight:10,safeX:5,safeY:3,safeRoll:12*Math.PI/180,
        practiceX:8,practiceY:5,practiceRoll:20*Math.PI/180,safeSpeed:.80});
    const combatPhase = s => s.phase === "combat" || s.phase === "interception";
    const active = s => combatPhase(s) || ['trench','climb','docking'].includes(s.phase) || Object.hasOwn(STAGES,s.phase);
    const progress = s => s.phase==='docking'?clamp((DOCK.start-s.dock.distance)/(DOCK.start-DOCK.contact),0,1):s.phase==='trench'?Math.min(1,s.phaseTime/TRENCH.duration):Object.hasOwn(STAGES,s.phase) ? Math.min(1,s.phaseTime/STAGES[s.phase]) : 0;
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
    function spawn(s) {
        const r = s.random;
        const direction = () => r() < 0.5 ? -1 : 1;
        s.enemy = {x: 200 + r()*560, y: 100 + r()*250,
            vx: direction()*(85 + r()*55 + s.kills*3),
            vy: direction()*(55 + r()*40 + s.kills*2), health: RULES.enemyHealth, frame:s.camera.map(axis=>axis.slice())};
        s.attackTimer = 2.8 + r()*1.8;
        s.incoming = null;
        s.events.push({type:'enemy-spawned'});
    }
    function createGame(random = Math.random) {
        const s = {phase:'ready', random, difficulty:'standard', camera:G.identity(), heat:0, overheated:false,
            shields:100, energy:100, score:0, kills:0, shots:0, hits:0, elapsed:0,
            enemy:null, incoming:null, attackTimer:0, cooldown:0, respawn:0,
            speed:1, controls:controls(), climb:null, dock:null, reason:'', mission:false, phaseTime:0, testMode:false, trench:null, events:[]};
        return s;
    }
    function start(s) {
        // Preserve the injected random source, reset everything else.
        Object.assign(s, createGame(s.random));
        s.phase = 'combat'; spawn(s);
        return s;
    }
    // Keep the combat exercise as an independent entry point for tests and practice.
    function startMission(s,level='standard') {
        if(!Object.hasOwn(DIFFICULTY,level)) throw new RangeError('Invalid difficulty');
        Object.assign(s, createGame(s.random));
        s.difficulty=level;
        s.mission=true;
        enter(s,'launch');
        return s;
    }
    function enter(s,phase) {
        const previous=s.phase, courseTime=s.phaseTime;
        s.phase=phase; s.phaseTime=0; s.controls=controls();
        s.events.push({type:'phase-changed',phase});
        if(phase==='launch') s.events.push({type:'launch'});
        if(phase==='hyperspace'||phase==='return-hyperspace') s.events.push({type:'hyperspace'});
        if(phase==='combat'||phase==='interception') spawn(s);
        if(phase==='escape') {s.camera=G.identity();s.trench=null;s.climb=null;s.events.push({type:'escape'});}
        if(phase==='home-approach') {s.camera=G.identity();s.events.push({type:'station-detected'});}
        if(phase==='docking') {
            s.camera=G.identity();
            s.dock={x:DOCK.startX,y:DOCK.startY,roll:0,distance:DOCK.start,attempts:1,notice:0};
            s.events.push({type:'docking-entry'});
        }
        if(phase==='landing') {s.camera=G.identity();s.events.push({type:'docking-captured'});}
        if(phase==='approach') s.events.push({type:'station-detected'});
        if(phase==='trench') {
            s.camera=G.identity(); s.enemy=null; s.incoming=null;
            s.trench={x:0,y:0,roll:0,nextObstacle:0,charges:TRENCH.charges,fireHeld:false,cleared:0,edgeContact:false,projectile:null};
            s.events.push({type:'trench-entry'});
        }
        if(phase==='climb') {
            // Retain the trench position and bank for the visual transition.
            if(!s.trench) s.trench={x:TRENCH.targetX,y:TRENCH.targetY,roll:0,nextObstacle:TRENCH.obstacles.length,charges:2};
            s.climb={pitch:0,roll:s.trench.roll,courseTime:previous==='trench'?courseTime:TRENCH.targetStart,lift:0};
            s.events.push({type:'target-destroyed'});
        }
        if(phase==='explosion'&&previous!=='climb') s.events.push({type:'target-destroyed'});
    }
    // Development-only stage entry. The browser exposes this through ?test=1.
    const TEST_STAGES=['launch','departure','hyperspace','combat','approach','trench','eclipse','climb','explosion','escape','interception','return-hyperspace','home-approach','docking','landing'];
    function startTest(s,phase='launch') {
        if(!TEST_STAGES.includes(phase)) throw new RangeError('Invalid test stage');
        Object.assign(s,createGame(s.random)); s.mission=true; s.testMode=true;
        if(['approach','trench','eclipse','climb','explosion'].includes(phase)){s.kills=RULES.enemyCount;s.score=RULES.enemyCount*RULES.scorePerEnemy;}
        if(['climb','explosion','escape','interception','return-hyperspace','home-approach','docking','landing'].includes(phase)){s.kills=RULES.enemyCount;s.score=RULES.enemyCount*RULES.scorePerEnemy+TRENCH.bonus;}
        if(['return-hyperspace','home-approach','docking','landing'].includes(phase)){s.kills+=RULES.returnCount;s.score+=RULES.returnCount*RULES.scorePerEnemy;}
        if(phase==='eclipse') {
            enter(s,'trench');s.phaseTime=TRENCH.targetStart-2;
            s.trench.nextObstacle=TRENCH.obstacles.length;s.trench.cleared=TRENCH.obstacles.length;
        }else enter(s,phase);
        return s;
    }
    function finish(s, phase, reason) {
        s.phase = phase; s.reason = reason; s.incoming = null;
        s.events.push({type:phase === 'complete' ? 'mission-complete' : 'game-over', reason});
    }
    function takeHit(s) {
        if(s.testMode){s.events.push({type:'shield-hit'});return;}
        if (s.shields <= 0) {
            finish(s, 'lost', 'Fighter destroyed — shields exhausted');
        } else {
            s.shields = Math.max(0,s.shields-difficulty(s).shieldDamage);
            s.events.push({type:'shield-hit'});
        }
    }
    function within(x,y,tx,ty,r) {
        return (x-tx)**2+(y-ty)**2 <= r*r;
    }
    // Enemy patrol is defined in its spawn frame. Depth is a perspective
    // effect; the same angular acquisition radius is used throughout combat.
    function enemyWorld(s) {
        const e=s.enemy;
        if(!e) return null;
        const depth=G.interceptorPose(s.elapsed,s.kills,e.vy).depth*RULES.focal/220;
        return G.toWorld([(e.x-RULES.width/2)*depth/RULES.focal,
            (e.y-RULES.height/2)*depth/RULES.focal,depth],e.frame);
    }
    function screen(s,world) {
        return G.project(G.toCamera(world,s.camera),RULES.focal,RULES.width/2,RULES.height/2,1);
    }
    function visible(p) {
        return !!p && p[0]>=0 && p[0]<=RULES.width && p[1]>=0 && p[1]<=RULES.height;
    }
    function locked(s) {
        const p=s.enemy && screen(s,enemyWorld(s));
        return !!p && within(RULES.width/2,RULES.height/2,p[0],p[1],RULES.hitRadius);
    }
    function clock(s,dt) {
        s.elapsed += dt;
        if(s.testMode) return true;
        s.energy = Math.max(0,100*(1-s.elapsed/difficulty(s).fuelSeconds));
        if (s.energy <= 1e-9) { s.energy=0; finish(s,'lost','Fuel exhausted'); return false; }
        return true;
    }
    function cool(s,dt) {
        s.heat=Math.max(0,s.heat-RULES.coolRate*dt);
        if(s.overheated && s.heat<=RULES.unlockHeat) {
            s.overheated=false; s.events.push({type:'laser-cooled'});
        }
        s.cooldown=Math.max(0,s.cooldown-dt);
    }
    function travel(s,dt) {
        if(!clock(s,dt)) return;
        cool(s,dt);
        s.phaseTime+=dt;
        if(s.phaseTime+1e-9<STAGES[s.phase]) return;
        if(s.phase==='launch') enter(s,'departure');
        else if(s.phase==='departure') enter(s,'hyperspace');
        else if(s.phase==='hyperspace') enter(s,'combat');
        else if(s.phase==='approach') enter(s,'trench');
        else if(s.phase==='explosion') enter(s,'escape');
        else if(s.phase==='escape') enter(s,'interception');
        else if(s.phase==='return-hyperspace') enter(s,'home-approach');
        else if(s.phase==='home-approach') enter(s,'docking');
        else if(s.phase==='landing') finish(s,'complete','Eclipse destroyed — safely docked at the friendly station');
    }
    function throttle(s,input,dt){
        const demand=Number(!!input.faster)-Number(!!input.slower);
        const before=s.controls.thrust;
        const r=ramp(before,demand,dt,THROTTLE.response);
        s.controls.thrust=r.value;
        // Separate positive and negative areas when reversing thrust so
        // braking and acceleration retain their distinct rates.
        let positive=Math.max(0,r.area),negative=Math.min(0,r.area);
        if(before*r.value<0){
            const first=before*Math.abs(before)*THROTTLE.response/2;
            const second=r.area-first;
            positive=Math.max(0,first)+Math.max(0,second);
            negative=Math.min(0,first)+Math.min(0,second);
        }
        s.speed=clamp(s.speed+positive*THROTTLE.acceleration+negative*THROTTLE.braking,THROTTLE.min,THROTTLE.max);
    }
    function tick(s, input, dt) {
        const R = RULES;
        if(!clock(s,dt)) return;
        throttle(s,input,dt);
        const dx=Number(!!input.right)-Number(!!input.left);
        // Aircraft stick convention: push forward to pitch the nose down.
        const dy=Number(!!input.down)-Number(!!input.up);
        const roll=Number(!!input.rollRight)-Number(!!input.rollLeft);
        const norm = dx && dy ? Math.SQRT1_2 : 1;
        const yawStep=axis(s,'yaw',dx*norm,dt)*R.turnRate;
        // Store pitch demand in the same sign convention as planar flight.
        const pitchStep=-axis(s,'pitch',-dy*norm,dt)*R.turnRate;
        const rollStep=axis(s,'roll',roll,dt)*R.rollRate;
        if(yawStep||pitchStep||rollStep) s.camera=G.turn(s.camera,yawStep,pitchStep,rollStep);
        cool(s,dt);
        if(s.enemy) {
            const e=s.enemy;
            e.x += e.vx*dt; e.y += e.vy*dt;
            if(e.x<R.minX || e.x>R.maxX) { e.x=clamp(e.x,R.minX,R.maxX); e.vx=-e.vx; }
            if(e.y<R.minY || e.y>R.maxY) { e.y=clamp(e.y,R.minY,R.maxY); e.vy=-e.vy; }
        }
        if(input.fire && !s.overheated && s.cooldown<=1e-9) {
            s.cooldown=R.fireInterval; s.shots++;
            s.heat=Math.min(100,s.heat+R.laserHeat);
            s.events.push({type:'player-laser',world:s.camera[2].slice()});
            if(s.heat>=100) { s.overheated=true; s.events.push({type:'laser-overheated'}); }
            if(locked(s)) {
                s.hits++; s.enemy.health-=s.testMode?RULES.enemyHealth:1;
                s.events.push({type:'enemy-hit',world:enemyWorld(s)});
                if(s.enemy.health<=0) {
                    s.events.push({type:'enemy-destroyed',world:enemyWorld(s)});
                    s.kills++; s.score+=R.scorePerEnemy; s.enemy=null; s.incoming=null;
                    s.respawn=R.respawnDelay;
                    if(s.phase==='interception' && s.kills===R.enemyCount+R.returnCount) {
                        enter(s,'return-hyperspace');return;
                    }
                    if(s.phase==='combat' && s.kills===R.enemyCount) {
                        if(s.mission) enter(s,'approach');
                        else finish(s,'complete','Combat objective complete');
                        return;
                    }
                }
            }
        }
        if (!s.enemy) {
            s.respawn -= dt;
            if(s.respawn<=0) spawn(s);
            return;
        }
        // Arcade evasion: the warning marks the heading at the time of lock.
        // Turn far enough away before the pulse arrives.
        if(s.incoming) {
            s.incoming.remaining-=dt;
            if(s.incoming.remaining<=1e-9) {
                const p=s.incoming; s.incoming=null;
                s.events.push({type:'enemy-laser',world:p.world,from:enemyWorld(s)});
                const angle= Math.acos(clamp(G.toCamera(p.world,s.camera)[2],-1,1));
                if(angle<=Math.atan(R.evadeRadius/R.focal)) takeHit(s);
                else s.events.push({type:'enemy-missed'});
                s.attackTimer=2.6+s.random()*1.7;
            }
        } else {
            s.attackTimer-=dt;
            if(s.attackTimer<=1e-9 && visible(screen(s,enemyWorld(s)))) {
                s.incoming={world:s.camera[2].slice(),remaining:difficulty(s).warningTime};
                s.events.push({type:'incoming-fire'});
            }
        }
    }
    function targetOpen(s){return s.phase==='trench' && s.phaseTime>=TRENCH.targetStart;}
    function targetAligned(s){const t=s.trench;return !!t && targetOpen(s) && within(t.x,t.y,TRENCH.targetX,TRENCH.targetY,s.testMode?.45:TRENCH.targetRadius);}
    function obstacleContact(t,o){
        const r=TRENCH.clearance;
        return t.x+r>=o.left && t.x-r<=o.right && t.y+r>=o.top && t.y-r<=o.bottom;
    }
    function trenchTick(s,input,dt){
        if(!clock(s,dt))return;
        cool(s,dt); const t=s.trench, R=TRENCH;
        throttle(s,input,dt);
        // Course progress is distance in nominal-speed seconds, not wall time.
        s.phaseTime+=dt*s.speed;
        // Pitch moves along the banked local down axis, with damped response.
        const [dx,dy]=planar(s,input,dt,t,R.rollRate,R.speed);
        t.x=clamp(t.x+dx,-R.width,R.width);
        t.y=clamp(t.y+dy,-R.height,R.height);
        s.camera=G.turn(G.identity(),0,0,t.roll);
        // One shield impact per uninterrupted outward contact; open sky
        // is bounded for arcade play but is not a damaging ceiling.
        const edge=(dx< -1e-9&&t.x<=-R.width+1e-9&&t.y>=R.wallTop)||(dx>1e-9&&t.x>=R.width-1e-9&&t.y>=R.wallTop)||(dy>1e-9&&t.y>=R.height-1e-9);
        if(edge&&!t.edgeContact){takeHit(s);if(s.phase==='lost')return;}
        t.edgeContact=edge;
        while(t.nextObstacle<R.obstacles.length && s.phaseTime+1e-9>=R.obstacles[t.nextObstacle].time){
            const o=R.obstacles[t.nextObstacle++];
            if(!obstacleContact(t,o)){t.cleared++;s.events.push({type:'gate-cleared'});}
            else{takeHit(s);if(s.phase==='lost')return;}
        }
        // This is a stylized arcade animation: the launch-time alignment
        // decides the result, and the animation runs before the outcome.
        if(t.projectile){
            t.projectile.elapsed+=dt;
            if(t.projectile.elapsed+1e-9>=R.shotDelay){
                const hit=t.projectile.hit;t.projectile=null;
                if(hit){s.score+=R.bonus;enter(s,'climb');return;}
                s.events.push({type:'trench-missed'});
                if(t.charges===0&&!s.testMode){finish(s,'lost','No missiles remaining');return;}
                if(s.testMode&&t.charges===0)t.charges=R.charges;
            }
        }
        if(input.fire&&!t.fireHeld&&targetOpen(s)&&t.charges>0&&!t.projectile&&(s.testMode||s.phaseTime<R.duration)){
            t.charges--;t.projectile={elapsed:0,hit:targetAligned(s)};s.events.push({type:'trench-shot'});
        }
        t.fireHeld=!!input.fire;
        if(!s.testMode&&!t.projectile&&s.phaseTime+1e-9>=R.duration)finish(s,'lost','Trench objective missed');
    }
    function climbTick(s,input,dt){
        if(!clock(s,dt))return;
        cool(s,dt);throttle(s,input,dt);s.phaseTime+=dt;
        const c=s.climb;
        // Wings level automatically during the cinematic arcade transition.
        c.roll=Math.sign(c.roll)*Math.max(0,Math.abs(c.roll)-CLIMB.levelRate*dt);
        const pitch=Number(!!input.down)-Number(!!input.up);
        const oldPitch=c.pitch;
        c.pitch=clamp(c.pitch+pitch*CLIMB.rate*dt,0,CLIMB.goal);
        // Keep the arcade scenery scrolling at the current speed as the
        // camera pitches up. These are visual course units, not physics.
        const mid=(oldPitch+c.pitch)/2;
        c.courseTime+=dt*s.speed*Math.cos(mid);
        c.lift+=dt*s.speed*Math.sin(mid)*CLIMB.liftRate;
        s.camera=G.turn(G.identity(),0,c.pitch,c.roll);
        if(c.pitch>=CLIMB.goal-1e-9){enter(s,'explosion');return;}
        if(!s.testMode&&s.phaseTime>=CLIMB.limit-1e-9)finish(s,'lost','Escape climb incomplete');
    }
    function wrap(a){return Math.atan2(Math.sin(a),Math.cos(a));}
    function dockingPose(s){
        const d=s.dock,angle=s.elapsed*DOCK.rotation;
        return {distance:d.distance,angle,relative:wrap(angle-d.roll),
            centre:G.rotate([-d.x,-d.y,0],0,0,-d.roll)};
    }
    function dockingStatus(s){
        const d=s.dock,p=dockingPose(s);
        const [x,y]=G.rotate([d.x,d.y,0],0,0,-p.angle);
        const rollError=.5*Math.atan2(Math.sin(2*p.relative),Math.cos(2*p.relative));
        const position=Math.abs(x)<=(s.testMode?DOCK.practiceX:DOCK.safeX)&&Math.abs(y)<=(s.testMode?DOCK.practiceY:DOCK.safeY);
        const roll=Math.abs(rollError)<=(s.testMode?DOCK.practiceRoll:DOCK.safeRoll);
        const speed=s.speed<=DOCK.safeSpeed+1e-9;
        return {position,roll,speed,ready:position&&roll&&speed,rollError,x,y};
    }
    function dockingTick(s,input,dt){
        if(!clock(s,dt))return;
        cool(s,dt);throttle(s,input,dt);s.phaseTime+=dt;
        const d=s.dock;
        const [dx,dy]=planar(s,input,dt,d,DOCK.rollRate,DOCK.moveRate);
        d.x=clamp(d.x+dx,-DOCK.maxOffset,DOCK.maxOffset);
        d.y=clamp(d.y+dy,-DOCK.maxOffset,DOCK.maxOffset);
        s.camera=G.turn(G.identity(),0,0,d.roll);
        d.notice=Math.max(0,d.notice-dt);
        d.distance=Math.max(DOCK.contact,d.distance-DOCK.closing*s.speed*dt);
        if(d.distance>DOCK.contact+1e-9)return;
        if(dockingStatus(s).ready){enter(s,'landing');return;}
        takeHit(s);if(s.phase==='lost')return;
        d.attempts++;d.distance=DOCK.start;d.notice=3;s.controls=controls();
        s.events.push({type:'docking-retry'});
    }
    function advance(s,input={},seconds=0) {
        if(!Number.isFinite(seconds)||seconds<0) throw new RangeError('Invalid time step');
        // Subdivide larger calls so hit checks and timing are predictable.
        while(seconds>1e-9 && active(s)) {
            const combat=combatPhase(s), trench=s.phase==='trench', climb=s.phase==='climb', docking=s.phase==='docking';
            const dt=Math.min(seconds,1/60,combat||trench||climb||docking?Infinity:STAGES[s.phase]-s.phaseTime);
            if(combat) tick(s,input,dt); else if(trench) trenchTick(s,input,dt); else if(climb) climbTick(s,input,dt); else if(docking) dockingTick(s,input,dt); else travel(s,dt);
            seconds-=dt;
        }
        return s;
    }
    function drainEvents(s) { return s.events.splice(0); }
    const api={RULES,DIFFICULTY,difficulty,STAGES,TRENCH,CLIMB,DOCK,THROTTLE,FLIGHT,dockingPose,dockingStatus,TEST_STAGES,combatPhase,startTest,targetOpen,targetAligned,obstacleContact,createGame,start,startMission,active,progress,advance,locked,drainEvents,enemyWorld,screen,visible};
    if(typeof module!=='undefined' && module.exports) module.exports=api;
    else root.StarfighterEngine=api;
})(typeof window==='undefined'?globalThis:window);
