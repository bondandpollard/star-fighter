/* Starfighter: Operation Eclipse — v0.1 arcade combat engine.
 * Coordinates are logical screen units; all rates use seconds.
 * No DOM, audio or renderer dependencies. */
(function (root) {
    'use strict';
    const RULES = Object.freeze({
        width: 960, height: 450, minX: 90, maxX: 870, minY: 58, maxY: 392,
        speed: 330, hitRadius: 31, enemyHealth: 2, enemyCount: 10,
        scorePerEnemy: 100, laserHeat: 16, coolRate: 18, fireInterval: 0.18,
        unlockHeat: 50, shieldDamage: 20, fuelSeconds: 900,
        warningTime: 0.85, evadeRadius: 65, respawnDelay: 0.75
    });
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
    function spawn(s) {
        const r = s.random;
        const direction = () => r() < 0.5 ? -1 : 1;
        s.enemy = {x: 200 + r()*560, y: 100 + r()*250,
            vx: direction()*(85 + r()*55 + s.kills*3),
            vy: direction()*(55 + r()*40 + s.kills*2), health: RULES.enemyHealth};
        s.attackTimer = 2.8 + r()*1.8;
        s.incoming = null;
        s.events.push({type:'enemy-spawned'});
    }
    function createGame(random = Math.random) {
        const s = {phase:'ready', random, aim:{x:480,y:225}, heat:0, overheated:false,
            shields:100, energy:100, score:0, kills:0, shots:0, hits:0, elapsed:0,
            enemy:null, incoming:null, attackTimer:0, cooldown:0, respawn:0,
            reason:'', events:[]};
        return s;
    }
    function start(s) {
        // Preserve the injected random source, reset everything else.
        Object.assign(s, createGame(s.random));
        s.phase = 'combat'; spawn(s);
        return s;
    }
    function finish(s, phase, reason) {
        s.phase = phase; s.reason = reason; s.incoming = null;
        s.events.push({type:phase === 'complete' ? 'mission-complete' : 'game-over', reason});
    }
    function takeHit(s) {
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
    function locked(s) {
        return !!s.enemy && within(s.aim.x,s.aim.y,s.enemy.x,s.enemy.y,RULES.hitRadius);
    }
    function tick(s, input, dt) {
        if (s.phase !== 'combat') return;
        const R = RULES;
        s.elapsed += dt;
        s.energy = Math.max(0,100*(1-s.elapsed/R.fuelSeconds));
        if (s.energy <= 1e-9) { s.energy=0; finish(s,'lost','Fuel exhausted'); return; }
        const dx=Number(!!input.right)-Number(!!input.left);
        const dy=Number(!!input.down)-Number(!!input.up);
        const norm = dx && dy ? Math.SQRT1_2 : 1;
        s.aim.x=clamp(s.aim.x+dx*norm*R.speed*dt,R.minX,R.maxX);
        s.aim.y=clamp(s.aim.y+dy*norm*R.speed*dt,R.minY,R.maxY);
        s.heat=Math.max(0,s.heat-R.coolRate*dt);
        if(s.overheated && s.heat<=R.unlockHeat) {
            s.overheated=false; s.events.push({type:'laser-cooled'});
        }
        s.cooldown=Math.max(0,s.cooldown-dt);
        if(s.enemy) {
            const e=s.enemy;
            e.x += e.vx*dt; e.y += e.vy*dt;
            if(e.x<R.minX || e.x>R.maxX) { e.x=clamp(e.x,R.minX,R.maxX); e.vx=-e.vx; }
            if(e.y<R.minY || e.y>R.maxY) { e.y=clamp(e.y,R.minY,R.maxY); e.vy=-e.vy; }
        }
        if(input.fire && !s.overheated && s.cooldown<=1e-9) {
            s.cooldown=R.fireInterval; s.shots++;
            s.heat=Math.min(100,s.heat+R.laserHeat);
            s.events.push({type:'player-laser',x:s.aim.x,y:s.aim.y});
            if(s.heat>=100) { s.overheated=true; s.events.push({type:'laser-overheated'}); }
            if(locked(s)) {
                s.hits++; s.enemy.health--;
                s.events.push({type:'enemy-hit',x:s.enemy.x,y:s.enemy.y});
                if(s.enemy.health<=0) {
                    s.events.push({type:'enemy-destroyed',x:s.enemy.x,y:s.enemy.y});
                    s.kills++; s.score+=R.scorePerEnemy; s.enemy=null; s.incoming=null;
                    s.respawn=R.respawnDelay;
                    if(s.kills===R.enemyCount) { finish(s,'complete','Combat objective complete'); return; }
                }
            }
        }
        if (!s.enemy) {
            s.respawn -= dt;
            if(s.respawn<=0) spawn(s);
            return;
        }
        // Arcade evasion: the warning marks the player's steering position.
        // Move the sight away from the marked point before the pulse arrives.
        if(s.incoming) {
            s.incoming.remaining-=dt;
            if(s.incoming.remaining<=1e-9) {
                const p=s.incoming; s.incoming=null;
                s.events.push({type:'enemy-laser',x:p.x,y:p.y,fromX:s.enemy.x,fromY:s.enemy.y});
                if(within(s.aim.x,s.aim.y,p.x,p.y,R.evadeRadius)) takeHit(s);
                else s.events.push({type:'enemy-missed'});
                s.attackTimer=2.6+s.random()*1.7;
            }
        } else {
            s.attackTimer-=dt;
            if(s.attackTimer<=1e-9) {
                s.incoming={x:s.aim.x,y:s.aim.y,remaining:R.warningTime};
                s.events.push({type:'incoming-fire'});
            }
        }
    }
    function advance(s,input={},seconds=0) {
        if(!Number.isFinite(seconds)||seconds<0) throw new RangeError('Invalid time step');
        // Subdivide larger calls so hit checks and timing are predictable.
        while(seconds>1e-9 && s.phase==='combat') {
            const dt=Math.min(seconds,1/60); tick(s,input,dt); seconds-=dt;
        }
        return s;
    }
    function drainEvents(s) { return s.events.splice(0); }
    const api={RULES,createGame,start,advance,locked,drainEvents};
    if(typeof module!=='undefined' && module.exports) module.exports=api;
    else root.StarfighterEngine=api;
})(typeof window==='undefined'?globalThis:window);
