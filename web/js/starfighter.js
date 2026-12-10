/* Canvas cockpit view and browser input. The engine owns all game rules. */
(() => {
    'use strict';
    const E=StarfighterEngine, R=E.RULES, G=StarfighterGraphics, s=E.createGame();
    const $=id=>document.getElementById(id), canvas=$('view'), ctx=canvas.getContext('2d');
    const developerMode=new URLSearchParams(window.location.search).get('test')==='1';
    const audio=StarfighterAudio.createAudio(window.AudioContext || window.webkitAudioContext);
    const touch=bindTouchControls($('touch'));
    const keys=new Set(), keyMap={KeyS:'up',KeyX:'down',Comma:'rollLeft',Period:'rollRight',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'rollLeft',ArrowRight:'rollRight',Space:'fire',Equal:'faster',NumpadAdd:'faster',Minus:'slower',NumpadSubtract:'slower'};
    let paused=false, last=0, effects=[];
    const steerable=()=>E.combatPhase(s)||['trench','climb','docking'].includes(s.phase);
    const W=R.width,H=R.height, C='#71e6ef', dim='#3c7783';
    // Visual randomness is independent of the simulation random source.
    let seed=1986;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    let stars=G.createFlightStars(1600,random);
    const path=(points,stroke=C,fill=null,width=1)=>{
        ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
        if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    };
    function circle(x,y,r,stroke=C,width=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    function label(t,x,y,color=C,size=12,align='left'){ctx.fillStyle=color;ctx.font=`${size}px monospace`;ctx.textAlign=align;ctx.fillText(t,x,y);}
    function cockpit(){
        const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#03080f');grad.addColorStop(.7,'#071724');grad.addColorStop(1,'#08131e');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
        for(const star of stars){
            const v=G.toCamera(star.position,s.camera), p=G.project(v,R.focal,W/2,H/2,2);
            if(!p||!E.visible(p))continue;
            const [x,y]=p, z=v[2], radius=Math.min(2.5, .6+16/z);
            ctx.globalAlpha=star.brightness*Math.min(1,z/8);
            const dx=(x-W/2)*.25/z,dy=(y-H/2)*.25/z;
            if((s.phase==='hyperspace'||s.phase==='return-hyperspace')){
                const intensity=Math.sin(Math.PI*E.progress(s));
                const trail=.04+.62*intensity;
                path([[x-(x-W/2)*trail,y-(y-H/2)*trail],[x,y]],'#b6edff',null,Math.max(1,radius));
            }else if(z<24)path([[x-dx,y-dy],[x,y]],'#d6e9f9',null,radius);
            else{ctx.fillStyle='#d6e9f9';ctx.fillRect(x,y,radius,radius);}
        }ctx.globalAlpha=1;
        StarfighterScenes.draw(ctx,W,H,s.mission?s.phase:'',E.progress(s),s);
        // Canopy rails: decorative structure, not fabricated instruments.
        for(const mirror of [false,true]){
            ctx.save();if(mirror){ctx.translate(W,0);ctx.scale(-1,1);}
            path([[0,0],[65,0],[80,24],[27,145],[27,325],[65,450],[0,450]],'#34525e','#14232d',2);
            path([[0,0],[48,0],[62,25],[13,145],[13,325],[48,450],[0,450]],'#283f4c','#08131b',2);
            path([[52,7],[70,24],[20,145]],'#66e6ed',null,2);
            path([[20,329],[54,437]],'#66e6ed',null,2);
            path([[0,420],[25,420],[37,450],[0,450]],'#415864','#1a3039',2);
            path([[8,432],[25,432]],'#ffad58',null,3);ctx.restore();
        }
        path([[145,12],[210,12],[233,27],[727,27],[750,12],[815,12]],dim,null,1);
        path([[117,438],[200,438],[226,423],[734,423],[760,438],[843,438]],dim,null,1);
        const displays={docking:['DOCKING APPROACH DISPLAY','PITCH / ROLL / SPEED'],trench:['TRENCH NAVIGATION DISPLAY','BANK / PITCH / SPEED'],climb:['ESCAPE CLIMB DISPLAY','HOLD X / DOWN TO CLIMB']};
        const display=displays[s.phase]||(E.combatPhase(s)?['OPTICAL COMBAT DISPLAY','STEER / TRACK / FIRE']:['FLIGHT NAVIGATION DISPLAY','AUTOMATIC FLIGHT SEQUENCE']);
        label(display[0],480,19,'#75a4b1',10,'center');
        label(display[1],480,440,'#75a4b1',10,'center');
        // Angular bearing display: centre = ahead, outer rim = astern.
        const rx=861,ry=49,rr=25;ctx.fillStyle='#071923c9';ctx.beginPath();ctx.arc(rx,ry,rr+6,0,7);ctx.fill();
        for(const r of [8,17,25])circle(rx,ry,r,dim);path([[rx-rr,ry],[rx+rr,ry]],dim);path([[rx,ry-rr],[rx,ry+rr]],dim);
        path([[rx,ry-5],[rx-4,ry+4],[rx+4,ry+4]],C,'#6ae4ed');
        if(s.enemy){
            const v=G.toCamera(E.enemyWorld(s),s.camera), [dx,dy]=G.radarBearing(v);
            ctx.fillStyle=v[2]<0?'#ffb35e':'#ff646c';ctx.fillRect(rx+dx*(rr-3)-2.5,ry+dy*(rr-3)-2.5,5,5);
        }
        if(s.phase==='docking'){const [x,y]=E.dockingPose(s).centre;ctx.fillStyle='#ffc76b';ctx.fillRect(rx+x/E.DOCK.maxOffset*15-2.5,ry+y/E.DOCK.maxOffset*15-2.5,5,5);}
        label(s.phase==='docking'?'BAY OFFSET':'TARGET BEARING',rx,85,'#7ca7b6',9,'center');
        if(steerable()){
            label('SPEED '+Math.round(s.speed*100)+'%',102,49,C,12,'left');
            const thrust=s.controls.thrust, braking=thrust<0, colour=braking?'#ffc76b':'#71e6ef';
            label(Math.abs(thrust)<.005?'COAST':(braking?'BRAKE ':'THRUST ')+Math.round(Math.abs(thrust)*100)+'%',102,65,colour,10,'left');
            ctx.fillStyle='#183843';ctx.fillRect(102,72,86,4);
            ctx.fillStyle=colour;ctx.fillRect(102,72,86*Math.abs(thrust),4);
        }
    }
    function offscreenCue(world){
        const [dx,dy]=G.radarBearing(G.toCamera(world,s.camera));
        const scale=1/Math.max(Math.abs(dx)/(W/2-95),Math.abs(dy)/(H/2-45),1e-9);
        const x=W/2+dx*scale,y=H/2+dy*scale,a=Math.atan2(dy,dx);
        ctx.save();ctx.translate(x,y);ctx.rotate(a);path([[-12,-8],[1,0],[-12,8]],'#ffb35e',null,2);ctx.restore();
        label('TARGET',x,y+22,'#ffb35e',10,'center');
    }
    function fighter(e){
        const world=E.enemyWorld(s), p=E.screen(s,world);
        if(!E.visible(p)){offscreenCue(world);return;}
        const [ex,ey]=p, pose=G.interceptorPose(s.elapsed,s.kills,e.vy);
        const ship=StarfighterShips.forIndex(s.kills);
        const mesh=G.projectFlightMesh(ship.vertices,ship.faces,pose,world,e.frame,s.camera,R.focal,W/2,H/2);
        let halfW=0,halfH=0;
        for(const f of mesh){
            path(f.points,f.stroke,f.fill,1.15);
            for(const [x,y] of f.points){halfW=Math.max(halfW,Math.abs(x-ex));halfH=Math.max(halfH,Math.abs(y-ey));}
        }
        const locked=E.locked(s),col=locked?'#ff6267':'#84bfcc';
        const w=Math.max(36,halfW+6),h=Math.max(19,halfH+7);
        brackets(ex,ey,w,h,col,9);
        ctx.globalAlpha=.45;ctx.setLineDash([2,5]);circle(ex,ey,R.hitRadius,col,.8);ctx.setLineDash([]);ctx.globalAlpha=1;
        label(locked?'LOCKED / '+ship.name:ship.name,ex,ey-h-7,col,10,'center');
        for(let i=0;i<R.enemyHealth;i++){ctx.fillStyle=i<e.health?'#ff737a':'#422b36';ctx.fillRect(ex-15+i*16,ey+h+7,13,3);}
    }
    function brackets(x,y,w,h,col,len){for(const a of [-1,1])for(const b of [-1,1])path([[x+a*(w-len),y+b*h],[x+a*w,y+b*h],[x+a*w,y+b*(h-len)]],col,null,1.5);}
    function sight(){
        const x=W/2,y=H/2,col=(s.phase==='trench'?E.targetAligned(s):E.locked(s))?'#ff777b':C;
        ctx.setLineDash([7,5]);circle(x,y,22,col,1.3);ctx.setLineDash([]);
        for(const a of [-1,1]){path([[x+a*30,y],[x+a*13,y]],col,null,1.5);path([[x,y+a*30],[x,y+a*13]],col,null,1.5);}
        circle(x,y,2,col,1.3);
        if(s.phase==='trench'?E.targetAligned(s)&&!s.trench.projectile:E.locked(s)) label('FIRE',x,y+42,col,11,'center');
    }
    function drawEffects(){
        // Keep the warning anchored to the original threatened heading.
        const directionPoint=v=>E.screen(s,v.map(n=>n*100));
        if(s.incoming){const p=directionPoint(s.incoming.world);if(E.visible(p)){
            const [x,y]=p;ctx.setLineDash([5,4]);circle(x,y,R.evadeRadius,'#f75d65',2);ctx.setLineDash([]);brackets(x,y,13,13,'#ff6267',6);label('EVADE '+Math.max(0,s.incoming.remaining).toFixed(1)+'s',x,y+R.evadeRadius+13,'#ff8588',12,'center');
        }}
        for(const f of effects){ctx.globalAlpha=Math.max(0,f.life/f.total);
            if(f.type==='player-laser'){
                // Very short arcade muzzle flash aligned with the fixed sight.
                for(const x of [170,W-170]){path([[x,H-15],[W/2,H/2]],'#83fff2',null,3);path([[x,H-15],[W/2,H/2]],'#f1fffc',null,1);}
            }else if(f.type==='enemy-laser'){
                const from=E.screen(s,f.from),to=directionPoint(f.world);
                if(from&&to)path([from,to],'#ff505f',null,4);
            }
            else if(f.type==='shield-hit'){ctx.fillStyle='#ff405026';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#ff506b';ctx.lineWidth=8;ctx.strokeRect(5,5,W-10,H-10);}
            else if(f.type==='enemy-destroyed'||f.type==='enemy-hit'){
                const p=E.screen(s,f.world);if(!E.visible(p)){ctx.globalAlpha=1;continue;}
                const [fx,fy]=p,progress=1-f.life/f.total, n=f.type==='enemy-destroyed'?24:8;
                if(f.type==='enemy-destroyed'){
                    ctx.globalAlpha=.55*(1-progress);circle(fx,fy,8+progress*74,'#ffc17b',2.5);
                    ctx.globalAlpha=Math.max(0,f.life/f.total);
                }
                for(let i=0;i<n;i++){
                    const a=i*2.39996,r=(12+i%6*6)*progress*2+5;
                    const x=fx+Math.cos(a)*r,y=fy+Math.sin(a)*r;
                    const color=i%3===0?'#ffffff':i%3===1?'#ffb65c':'#ff5d48';
                    const trail=6*(1-progress)+2;
                    path([[x-Math.cos(a)*trail,y-Math.sin(a)*trail],[x,y]],color,null,2);
                }
            }
            ctx.globalAlpha=1;
        }
    }
    // SVG dials: create elements once, update active segments and numeric values.
    const NS='http://www.w3.org/2000/svg';
    function svgEl(tag,attrs={},text){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(text!==undefined)el.textContent=text;return el;}
    function point(r,a){const b=a*Math.PI/180;return [100+r*Math.cos(b),78+r*Math.sin(b)];}
    function arc(r,a,b){const p=point(r,a),q=point(r,b);return `M ${p.join(' ')} A ${r} ${r} 0 ${b-a>180?1:0} 1 ${q.join(' ')}`;}
    function dial(id,type){
        const svg=svgEl('svg',{viewBox:'0 0 200 144',role:'img','aria-label':type+' gauge'});
        const add=(tag,a,t)=>{const el=svgEl(tag,a,t);svg.append(el);return el;};
        add('circle',{cx:100,cy:78,r:53,fill:'#061820',stroke:'#234f5a','stroke-width':1});
        const segments=[],n=type==='laser'?16:20,start=type==='laser'?155:-90,span=type==='laser'?230:360,radius=type==='energy'?53:55;
        add('path',{d:arc(radius+9,start,start+span-0.1),fill:'none',stroke:'#407681','stroke-width':1});
        for(let i=0;i<n;i++){const a=start+i*span/n,b=a+span/n-3;segments.push(add('path',{d:arc(radius,a,b),fill:'none',stroke:'#23434d','stroke-width':type==='energy'?8:12}));}
        if(type==='shield')add('path',{d:'M100 41 L133 54 L129 86 Q124 104 100 115 Q76 104 71 86 L67 54 Z',fill:'#10343d',stroke:'#59c6d6','stroke-width':1.5});
        if(type==='energy'){add('circle',{cx:100,cy:78,r:39,fill:'none',stroke:'#28515c','stroke-dasharray':'3 5'});for(let i=0;i<3;i++){const p=point(14,i*120-90);add('circle',{cx:p[0],cy:p[1]-12,r:6,fill:'#55cccf',opacity:.75});}}
        if(type==='laser')add('path',{d:'M86 54 Q77 46 86 38 M100 54 Q91 46 100 38 M114 54 Q105 46 114 38',fill:'none',stroke:'#e87963','stroke-width':2,'stroke-linecap':'round'});
        const value=add('text',{x:100,y:type==='energy'?102:84,'text-anchor':'middle',fill:'#ecfaff','font-size':28,'font-weight':700,'font-family':'Consolas,monospace'},'0%');
        if(type==='laser')add('text',{x:100,y:105,'text-anchor':'middle',fill:'#e9ac87','font-size':10,'font-family':'monospace'},'HEAT');
        $(id).append(svg);
        return v=>{const count=Math.ceil(v*n/100);segments.forEach((el,i)=>{let color='#24414b';if(i<count){if(type==='laser') color=i>=12?'#ff6267':i>=8?'#ffb35e':'#ee856b';else color=v<=20?'#ff6267':v<=40?'#ffb35e':type==='shield'?'#64e8d2':'#57dce6';}el.setAttribute('stroke',color);});value.textContent=Math.round(v)+'%';svg.setAttribute('aria-label',type+' '+Math.round(v)+' percent');};
    }
    const gauges=[dial('laser-dial','laser'),dial('shield-dial','shield'),dial('energy-dial','energy')];
    function panel(id,status,message,level){$(id).classList.toggle('caution',level===1);$(id).classList.toggle('danger',level===2);$(status).textContent=message;}
    const stages={
        ready:['MISSION BRIEFING','AWAITING LAUNCH','SYSTEMS READY'],
        launch:['01 / LAUNCH','CLEAR THE BAY','LAUNCH AUTHORISED'],
        departure:['02 / DEPARTURE','LEAVE THE STATION','DEPARTURE — AUTOPILOT'],
        hyperspace:['03 / HYPERSPACE','TRANSIT TO SECTOR','HYPERSPACE ENGAGED'],
        combat:['04 / COMBAT','ELIMINATE HOSTILES','COMBAT SYSTEMS ACTIVE'],
        approach:['05 / APPROACH','ENEMY STATION DETECTED','APPROACH — AUTOPILOT'],
        trench:['06 / TRENCH','AVOID OBSTACLES / DESTROY ECLIPSE','MANUAL FLIGHT'],
        climb:['07 / CLIMB','PULL UP INTO OPEN SPACE','MANUAL CLIMB — HOLD X / DOWN'],
        explosion:['07 / DESTRUCTION','ECLIPSE WEAPON DESTROYED','OBJECTIVE COMPLETE'],
        escape:['08 / ESCAPE','LEAVE THE ENEMY SECTOR','ESCAPE — AUTOPILOT'],
        interception:['09 / INTERCEPTION','DEFEAT PURSUING INTERCEPTORS','COMBAT SYSTEMS ACTIVE'],
        'return-hyperspace':['10 / HYPERSPACE','RETURN TO FRIENDLY SPACE','HYPERSPACE ENGAGED'],
        'home-approach':['11 / HOME APPROACH','FRIENDLY STATION DETECTED','APPROACH — AUTOPILOT'],
        docking:['12 / DOCKING','ALIGN WITH ROTATING BAY','MANUAL DOCKING'],
        landing:['13 / LANDING','DOCKING CAPTURED','LANDING — AUTOPILOT'],
        complete:['DEBRIEF','SAFELY DOCKED','MISSION ACCOMPLISHED'],
        lost:['DEBRIEF','MISSION FAILED','SIGNAL LOST']
    };
    function dockingHUD(){
        const d=s.dock,v=E.dockingStatus(s),D=E.DOCK,cx=W/2,cy=H/2;
        const green='#72ffb3',amber='#ffd079',col=v.ready?green:C;
        path([[cx-42,cy],[cx-14,cy]],col,null,2);path([[cx+14,cy],[cx+42,cy]],col,null,2);
        path([[cx,cy-32],[cx,cy-12]],col,null,2);path([[cx,cy+12],[cx,cy+32]],col,null,2);
        circle(cx,cy,10,col,1.5);
        const fields=[['CENTRE',v.position],['ROLL '+Math.round(v.rollError*180/Math.PI)+'°',v.roll],['SPEED '+Math.round(s.speed*100)+'%',v.speed]];
        ctx.fillStyle='rgba(3,12,20,.86)';ctx.fillRect(cx-215,H-110,430,88);
        fields.forEach(([name,ok],i)=>label(name+' '+(ok?'OK':'ADJUST'),cx-140+i*140,H-85,ok?green:amber,12,'center'));
        label(d.notice>0?'CONTACT — RETRY APPROACH':v.ready?'ALIGNED — MAINTAIN APPROACH':'CENTRE BAY / MATCH ROLL / SLOW DOWN',cx,H-63,d.notice>0?amber:v.ready?green:C,15,'center');
        label('RANGE '+Math.max(0,Math.ceil(d.distance-D.contact))+'  ·  ATTEMPT '+d.attempts,cx,H-42,C,13,'center');
        ctx.fillStyle='#183843';ctx.fillRect(cx-140,H-32,280,4);ctx.fillStyle=col;ctx.fillRect(cx-140,H-32,280*E.progress(s),4);
    }
    function render(){
        cockpit();if(s.enemy)fighter(s.enemy);if(steerable()&&s.phase!=='climb'&&s.phase!=='docking')sight();if(s.phase==='docking')dockingHUD();drawEffects();
        const stage=stages[s.phase];
        if(E.active(s)&&!steerable()){
            label(stage[2],W/2,H-58,C,17,'center');
            const progress=E.progress(s);ctx.fillStyle='#183843';ctx.fillRect(W/2-90,H-46,180,4);
            ctx.fillStyle=C;ctx.fillRect(W/2-90,H-46,180*progress,4);
        }
        $('mission-phase').textContent=stage[0];$('mission-objective').textContent=stage[1];
        $('kills').hidden=!E.combatPhase(s);
        gauges[0](s.heat);gauges[1](s.shields);gauges[2](s.energy);
        panel('laser-panel','laser-status',s.overheated?'COOLING / LOCKED':s.heat>=75?'HEAT WARNING':'READY',s.overheated?2:s.heat>=75?1:0);
        panel('shield-panel','shield-status',s.shields===0?'SHIELDS OFFLINE':s.shields<=20?'CRITICAL':s.shields<=40?'SHIELDS LOW':'ACTIVE',s.shields<=20?2:s.shields<=40?1:0);
        panel('energy-panel','energy-status',s.energy===0?'FUEL EXHAUSTED':s.energy<=20?'LOW FUEL':'RESERVES NORMAL',s.energy<=10?2:s.energy<=20?1:0);
        $('score').textContent=String(s.score).padStart(6,'0');$('kills').textContent=s.phase==='interception'?`${s.kills-R.enemyCount} / ${R.returnCount}`:`${s.kills} / ${R.enemyCount}`;
        const sec=Math.floor(s.elapsed);$('elapsed').textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
        const warn=s.incoming?'INCOMING FIRE · '+Math.max(0,s.incoming.remaining).toFixed(1)+'s':s.overheated&&E.combatPhase(s)?'LASER OVERHEATED':s.shields===0?'SHIELDS OFFLINE':s.energy<=20?'LOW FUEL':'';
        $('warning').hidden=!warn||paused||!E.active(s);$('warning').textContent=warn;
        $('status').textContent=paused?'FLIGHT PAUSED':(E.combatPhase(s)&&E.locked(s)?'TARGET LOCKED':stage[2])+(steerable()?' · SPEED '+Math.round(s.speed*100)+'%':'');
    }
    function clear(){keys.clear();touch.clear();}
    function controls(){ $('difficulty').disabled=E.active(s);const active=steerable()&&!paused;touch.setEnabled(active);$('pause').disabled=!E.active(s);$('pause').textContent=paused?'Resume':'Pause';$('restart').disabled=s.phase==='ready';}
    function overlay(title,text,button,label){$('overlay').hidden=false;$('overlay-title').textContent=title;$('overlay-text').textContent=text;$('start').textContent=button;$('overlay-label').textContent=label;}
    function begin(stage=null){clear();audio.stop();audio.unlock();if(developerMode&&stage!==null)E.startTest(s,stage);else E.startMission(s,$('difficulty').value);$('test-status').textContent=s.testMode?'Practice assists active':'Normal mission';paused=false;effects=[];stars=G.createFlightStars(1600,random);last=0;$('overlay').hidden=true;events();controls();render();}
    function togglePause(){if(!E.active(s))return;paused=!paused;clear();audio.stop();last=0;if(paused)overlay('Flight paused','Simulation, fuel consumption and laser cooling are paused.','Resume','SYSTEM HOLD');else{$('overlay').hidden=true;audio.unlock();}controls();render();}
    function events(){for(const ev of E.drainEvents(s)){audio.play(ev.type);if(ev.type==='phase-changed'){if(ev.phase!=='climb')clear();controls();}const duration={'player-laser':.1,'enemy-laser':.2,'enemy-hit':.18,'enemy-destroyed':.65,'shield-hit':.3,'trench-shot':0}[ev.type];if(duration)effects.push({...ev,life:duration,total:duration});if(ev.type==='game-over'||ev.type==='mission-complete'){clear();controls();const accuracy=s.shots?Math.round(s.hits/s.shots*100):0;overlay(s.phase==='complete'?'Mission accomplished':'Mission failed',`${E.difficulty(s).label.toUpperCase()} — ${s.reason}. Score ${s.score} · ${s.kills}/${R.enemyCount+R.returnCount} destroyed · ${accuracy}% accuracy · ${Math.round(s.energy)}% fuel remaining.`, 'Fly again','MISSION DEBRIEF');}}}
    function frame(now){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!paused){if(E.active(s)){const input={};for(const a of Object.values(keyMap))input[a]=[...keys].some(code=>keyMap[code]===a)||touch.has(a);const before=s.elapsed,phase=s.phase;E.advance(s,input,dt);const speed=(phase==='hyperspace'||phase==='return-hyperspace')?1+12*Math.sin(Math.PI*E.progress(s)):steerable()?s.speed:1;G.advanceFlightStars(stars,s.camera,(s.elapsed-before)*speed,random);events();}effects=effects.filter(f=>(f.life-=dt)>0);}render();requestAnimationFrame(frame);}
    window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return;if(e.code==='KeyP'&&!e.repeat){e.preventDefault();togglePause();return;}if(steerable()&&!paused&&keyMap[e.code]){e.preventDefault();keys.add(e.code);}});
    // Maintain a separate key state per physical key, including alternate bindings.
    // (Releasing one binding must not cancel a still-held alternate.)
    window.addEventListener('keyup',e=>{if(keyMap[e.code])keys.delete(e.code);});
    if(developerMode){
        $('test-controls').hidden=false;
        for(const stage of E.TEST_STAGES){
            const option=document.createElement('option');option.value=stage;option.textContent=stage.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase());$('test-stage').appendChild(option);
        }
        $('test-start').addEventListener('click',()=>begin($('test-stage').value));
    }
    $('start').addEventListener('click',()=>paused?togglePause():begin());$('restart').addEventListener('click',()=>begin());$('pause').addEventListener('click',togglePause);
    $('sound').addEventListener('click',()=>{audio.setEnabled(!audio.enabled);if(audio.enabled)audio.unlock();$('sound').textContent='Sound: '+(audio.enabled?'On':'Off');$('sound').setAttribute('aria-pressed',String(audio.enabled));});
    function focusLost(){clear();if(E.active(s)&&!paused)togglePause();}
    window.addEventListener('blur',focusLost);document.addEventListener('visibilitychange',()=>{if(document.hidden)focusLost();});
    controls();render();requestAnimationFrame(frame);
})();
