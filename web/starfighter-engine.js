/* Starfighter: Operation Eclipse — v0.5 arcade flight and mission engine.
 * Patrol coordinates use logical screen units; camera angles use radians.
 * All rates use seconds.
 * Camera and target geometry use the pure graphics mathematics module. */
(function (root) {
    'use strict';
    const G=typeof module!=='undefined' && module.exports ? require('../js/graphics-3d.js') : root.StarfighterGraphics;
    const RULES = Object.freeze({
        width: 960, height: 450, minX: 90, maxX: 870, minY: 58, maxY: 392,
        turnRate: 0.72, rollRate: 1.15, focal: 480, hitRadius: 31, enemyHealth: 2, enemyCount: 10,
        scorePerEnemy: 100, laserHeat: 16, coolRate: 18, fireInterval: 0.18,
        unlockHeat: 50, shieldDamage: 20, fuelSeconds: 900,
        warningTime: 0.85, evadeRadius: 65, respawnDelay: 0.75
    });
    const STAGES = Object.freeze({launch:3, departure:2, hyperspace:3, approach:5, explosion:2.5});
    // A fictional arcade obstacle course, in normalized game units.
    const TRENCH = Object.freeze({duration:26, speed:.55, width:1, height:.72,
        gateTimes:[4,8,12,16], openings:[[.38,0],[-.38,.22],[.38,-.22],[0,0]],
        gapX:.43,gapY:.34, targetX:.28,targetY:-.15,targetStart:18,targetRadius:.22,
        charges:3, shotDelay:.6, bonus:500});
    const active = s => s.phase === "combat" || s.phase === 'trench' || Object.hasOwn(STAGES,s.phase);
    const progress = s => s.phase==='trench'?Math.min(1,s.phaseTime/TRENCH.duration):Object.hasOwn(STAGES,s.phase) ? Math.min(1,s.phaseTime/STAGES[s.phase]) : 0;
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
        const s = {phase:'ready', random, camera:G.identity(), heat:0, overheated:false,
            shields:100, energy:100, score:0, kills:0, shots:0, hits:0, elapsed:0,
            enemy:null, incoming:null, attackTimer:0, cooldown:0, respawn:0,
            reason:'', mission:false, phaseTime:0, testMode:false, trench:null, events:[]};
        return s;
    }
    function start(s) {
        // Preserve the injected random source, reset everything else.
        Object.assign(s, createGame(s.random));
        s.phase = 'combat'; spawn(s);
        return s;
    }
    // Keep the combat exercise as an independent entry point for tests and practice.
    function startMission(s) {
        Object.assign(s, createGame(s.random));
        s.mission=true;
        enter(s,'launch');
        return s;
    }
    function enter(s,phase) {
        s.phase=phase; s.phaseTime=0;
        s.events.push({type:'phase-changed',phase});
        if(phase==='launch') s.events.push({type:'launch'});
        if(phase==='hyperspace') s.events.push({type:'hyperspace'});
        if(phase==='combat') spawn(s);
        if(phase==='approach') s.events.push({type:'station-detected'});
        if(phase==='trench') {
            s.camera=G.identity(); s.enemy=null; s.incoming=null;
            s.trench={x:0,y:0,nextGate:0,charges:TRENCH.charges,cooldown:0,fireHeld:false,cleared:0};
            s.events.push({type:'trench-entry'});
        }
        if(phase==='explosion') s.events.push({type:'target-destroyed'});
    }
    // Development-only stage entry. The browser exposes this through ?test=1.
    const TEST_STAGES=['launch','departure','hyperspace','combat','approach','trench','explosion'];
    function startTest(s,phase='launch') {
        if(!TEST_STAGES.includes(phase)) throw new RangeError('Invalid test stage');
        Object.assign(s,createGame(s.random)); s.mission=true; s.testMode=true;
        if(['approach','trench','explosion'].includes(phase)){s.kills=RULES.enemyCount;s.score=RULES.enemyCount*RULES.scorePerEnemy;}
        enter(s,phase); return s;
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
            s.shields = Math.max(0,s.shields-RULES.shieldDamage);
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
        s.energy = Math.max(0,100*(1-s.elapsed/RULES.fuelSeconds));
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
        else if(s.phase==='explosion') finish(s,'complete','Station destroyed — trench objective complete');
    }
    function tick(s, input, dt) {
        const R = RULES;
        if(!clock(s,dt)) return;
        const dx=Number(!!input.right)-Number(!!input.left);
        // Aircraft stick convention: push forward to pitch the nose down.
        const dy=Number(!!input.down)-Number(!!input.up);
        const roll=Number(!!input.rollRight)-Number(!!input.rollLeft);
        const norm = dx && dy ? Math.SQRT1_2 : 1;
        if(dx||dy||roll) s.camera=G.turn(s.camera,dx*norm*R.turnRate*dt,
            dy*norm*R.turnRate*dt,roll*R.rollRate*dt);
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
                    if(s.kills===R.enemyCount) {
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
                s.incoming={world:s.camera[2].slice(),remaining:R.warningTime};
                s.events.push({type:'incoming-fire'});
            }
        }
    }
    function targetOpen(s){return s.phase==='trench' && s.phaseTime>=TRENCH.targetStart;}
    function targetAligned(s){const t=s.trench;return !!t && targetOpen(s) && within(t.x,t.y,TRENCH.targetX,TRENCH.targetY,s.testMode?.45:TRENCH.targetRadius);}
    function trenchTick(s,input,dt){
        if(!clock(s,dt))return;
        cool(s,dt); const t=s.trench, R=TRENCH;
        s.phaseTime+=dt;
        const dx=Number(!!input.right)-Number(!!input.left),dy=Number(!!input.up)-Number(!!input.down);
        const norm=dx&&dy?Math.SQRT1_2:1;
        t.x=clamp(t.x+dx*R.speed*norm*dt,-R.width,R.width);
        t.y=clamp(t.y+dy*R.speed*norm*dt,-R.height,R.height);
        while(t.nextGate<R.gateTimes.length && s.phaseTime+1e-9>=R.gateTimes[t.nextGate]){
            const [x,y]=R.openings[t.nextGate++];
            if(Math.abs(t.x-x)<=R.gapX && Math.abs(t.y-y)<=R.gapY){t.cleared++;s.events.push({type:'gate-cleared'});}
            else{takeHit(s);if(s.phase==='lost')return;}
        }
        t.cooldown=Math.max(0,t.cooldown-dt);
        // One launch per press; the fictional target opens only in the final segment.
        if(input.fire&&!t.fireHeld&&targetOpen(s)&&t.charges>0&&t.cooldown<=1e-9){
            t.charges--;t.cooldown=R.shotDelay;s.events.push({type:'trench-shot'});
            if(targetAligned(s)){s.score+=R.bonus;enter(s,'explosion');return;}
            s.events.push({type:'trench-missed'});
            if(t.charges===0&&!s.testMode){finish(s,'lost','No mission charges remaining');return;}
            if(s.testMode&&t.charges===0)t.charges=R.charges;
        }
        t.fireHeld=!!input.fire;
        if(s.phaseTime+1e-9>=R.duration)finish(s,'lost','Trench objective missed');
    }
    function advance(s,input={},seconds=0) {
        if(!Number.isFinite(seconds)||seconds<0) throw new RangeError('Invalid time step');
        // Subdivide larger calls so hit checks and timing are predictable.
        while(seconds>1e-9 && active(s)) {
            const combat=s.phase==='combat', trench=s.phase==='trench';
            const dt=Math.min(seconds,1/60,combat||trench?Infinity:STAGES[s.phase]-s.phaseTime);
            if(combat) tick(s,input,dt); else if(trench) trenchTick(s,input,dt); else travel(s,dt);
            seconds-=dt;
        }
        return s;
    }
    function drainEvents(s) { return s.events.splice(0); }
    const api={RULES,STAGES,TRENCH,TEST_STAGES,startTest,targetOpen,targetAligned,createGame,start,startMission,active,progress,advance,locked,drainEvents,enemyWorld,screen,visible};
    if(typeof module!=='undefined' && module.exports) module.exports=api;
    else root.StarfighterEngine=api;
})(typeof window==='undefined'?globalThis:window);
