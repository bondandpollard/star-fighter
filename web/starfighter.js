/* Canvas cockpit view and browser input. The engine owns all game rules. */
(() => {
    'use strict';
    const E=StarfighterEngine, R=E.RULES, s=E.createGame();
    const $=id=>document.getElementById(id), canvas=$('view'), ctx=canvas.getContext('2d');
    const audio=StarfighterAudio.createAudio(window.AudioContext || window.webkitAudioContext);
    const touch=bindTouchControls($('touch'));
    const keys=new Set(), keyMap={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',Space:'fire'};
    let paused=false, last=0, effects=[];
    const W=R.width,H=R.height, C='#71e6ef', dim='#3c7783';
    // A seeded static starfield; perspective flight is a later milestone.
    let seed=1986;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const stars=Array.from({length:180},()=>({x:random()*W,y:random()*H,r:0.35+random()*1.35,b:0.25+random()*0.7}));
    const path=(points,stroke=C,fill=null,width=1)=>{
        ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
        if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    };
    function circle(x,y,r,stroke=C,width=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    function label(t,x,y,color=C,size=12,align='left'){ctx.fillStyle=color;ctx.font=`${size}px monospace`;ctx.textAlign=align;ctx.fillText(t,x,y);}
    function cockpit(){
        const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#03080f');grad.addColorStop(.7,'#071724');grad.addColorStop(1,'#08131e');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
        for(const p of stars){ctx.globalAlpha=p.b;ctx.fillStyle='#d6e9f9';ctx.fillRect(p.x,p.y,p.r,p.r);}ctx.globalAlpha=1;
        // Canopy rails: decorative structure, not fabricated instruments.
        for(const mirror of [false,true]){
            ctx.save();if(mirror){ctx.translate(W,0);ctx.scale(-1,1);}
            path([[0,0],[119,0],[142,31],[65,166],[65,314],[116,450],[0,450]],'#34525e','#14232d',2);
            path([[0,0],[94,0],[113,33],[42,164],[42,318],[89,450],[0,450]],'#283f4c','#08131b',2);
            path([[100,12],[118,34],[51,164]],'#66e6ed',null,2);
            path([[45,329],[92,437]],'#66e6ed',null,2);
            path([[0,420],[56,420],[72,450],[0,450]],'#415864','#1a3039',2);
            path([[12,432],[49,432]],'#ffad58',null,3);ctx.restore();
        }
        path([[145,12],[210,12],[233,27],[727,27],[750,12],[815,12]],dim,null,1);
        path([[117,438],[200,438],[226,423],[734,423],[760,438],[843,438]],dim,null,1);
        label('OPTICAL COMBAT DISPLAY',480,19,'#75a4b1',10,'center');
        label('STEER / TRACK / FIRE',480,440,'#75a4b1',10,'center');
        // Real target location, not an invented radar range.
        const rx=803,ry=73,rr=32;ctx.fillStyle='#071923c9';ctx.beginPath();ctx.arc(rx,ry,rr+6,0,7);ctx.fill();
        for(const r of [12,23,32])circle(rx,ry,r,dim);path([[rx-32,ry],[rx+32,ry]],dim);path([[rx,ry-32],[rx,ry+32]],dim);
        path([[rx,ry-5],[rx-4,ry+4],[rx+4,ry+4]],C,'#6ae4ed');
        if(s.enemy){let dx=(s.enemy.x-s.aim.x)/(R.maxX-R.minX)*rr,dy=(s.enemy.y-s.aim.y)/(R.maxY-R.minY)*rr;const d=Math.hypot(dx,dy);if(d>rr-3){dx*= (rr-3)/d;dy*=(rr-3)/d;}ctx.fillStyle='#ff646c';ctx.fillRect(rx+dx-2.5,ry+dy-2.5,5,5);}
        label('TARGET RELATIVE',rx,119,'#7ca7b6',10,'center');
    }
    function fighter(e){
        ctx.save();ctx.translate(e.x,e.y);
        const bank=Math.max(-.16,Math.min(.16,e.vy/420));ctx.rotate(bank);
        // Original vector artwork: front-facing interceptor with swept wings.
        path([[-8,-11],[-23,-22],[-45,-17],[-48,14],[-24,8],[-9,3]],'#90abbf','#273e50',1.4);
        path([[8,-11],[23,-22],[45,-17],[48,14],[24,8],[9,3]],'#90abbf','#273e50',1.4);
        for(const a of [-1,1]){path([[a*14,-5],[a*27,-15],[a*39,-13],[a*39,6],[a*25,1]],'#6c879a','#132a3b');path([[a*22,-8],[a*34,-8]],'#a9e9f1',null,1.5);}
        path([[0,-19],[-12,-8],[-15,6],[-6,14],[6,14],[15,6],[12,-8],[0,-19]],'#c5e1ef','#3b5265',1.5);
        path([[0,-12],[-7,-4],[-7,2],[7,2],[7,-4]],'#7aaccb','#102b46');
        ctx.shadowBlur=9;ctx.shadowColor='#ff5967';ctx.fillStyle='#ff7c6d';ctx.fillRect(-12,8,4,3);ctx.fillRect(8,8,4,3);ctx.shadowBlur=0;ctx.restore();
        const locked=E.locked(s),col=locked?'#ff6267':'#84bfcc';
        brackets(e.x,e.y,55,26,col,11);
        label(locked?'LOCKED':'INTERCEPTOR',e.x,e.y-34,col,11,'center');
        for(let i=0;i<R.enemyHealth;i++){ctx.fillStyle=i<e.health?'#ff737a':'#422b36';ctx.fillRect(e.x-15+i*16,e.y+32,13,3);}
    }
    function brackets(x,y,w,h,col,len){for(const a of [-1,1])for(const b of [-1,1])path([[x+a*(w-len),y+b*h],[x+a*w,y+b*h],[x+a*w,y+b*(h-len)]],col,null,1.5);}
    function sight(){
        const {x,y}=s.aim,col=E.locked(s)?'#ff777b':C;
        ctx.setLineDash([8,5]);circle(x,y,28,col,1.4);ctx.setLineDash([]);
        for(const a of [-1,1]){path([[x+a*36,y],[x+a*15,y]],col,null,1.5);path([[x,y+a*36],[x,y+a*15]],col,null,1.5);}
        circle(x,y,2,col,1.3);
        if(E.locked(s)) label('FIRE',x,y+49,col,11,'center');
    }
    function drawEffects(){
        if(s.incoming){const p=s.incoming;ctx.setLineDash([5,4]);circle(p.x,p.y,R.evadeRadius,'#f75d65',2);ctx.setLineDash([]);brackets(p.x,p.y,13,13,'#ff6267',6);label('EVADE',p.x,p.y+R.evadeRadius+13,'#ff8588',12,'center');}
        for(const f of effects){ctx.globalAlpha=Math.max(0,f.life/f.total);
            if(f.type==='player-laser'){
                for(const x of [170,W-170]){path([[x,H-15],[f.x,f.y]],'#83fff2',null,3);path([[x,H-15],[f.x,f.y]],'#f1fffc',null,1);}
            }else if(f.type==='enemy-laser')path([[f.fromX,f.fromY],[f.x,f.y]],'#ff505f',null,4);
            else if(f.type==='shield-hit'){ctx.fillStyle='#ff405026';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#ff506b';ctx.lineWidth=8;ctx.strokeRect(5,5,W-10,H-10);}
            else if(f.type==='enemy-destroyed'||f.type==='enemy-hit'){
                const progress=1-f.life/f.total, n=f.type==='enemy-destroyed'?24:8;
                for(let i=0;i<n;i++){const a=i*2.39996,r=(12+i%6*6)*progress*2+5;ctx.fillStyle=i%3===0?'#ffffff':i%3===1?'#ffb65c':'#ff5d48';ctx.fillRect(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,3,3);}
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
    function render(){
        cockpit();if(s.enemy)fighter(s.enemy);if(s.phase==='combat')sight();drawEffects();
        gauges[0](s.heat);gauges[1](s.shields);gauges[2](s.energy);
        panel('laser-panel','laser-status',s.overheated?'COOLING / LOCKED':s.heat>=75?'HEAT WARNING':'READY',s.overheated?2:s.heat>=75?1:0);
        panel('shield-panel','shield-status',s.shields===0?'SHIELDS OFFLINE':s.shields<=20?'CRITICAL':'ACTIVE',s.shields<=20?2:s.shields<=40?1:0);
        panel('energy-panel','energy-status',s.energy===0?'FUEL EXHAUSTED':s.energy<=20?'LOW FUEL':'RESERVES NORMAL',s.energy<=10?2:s.energy<=20?1:0);
        $('score').textContent=String(s.score).padStart(6,'0');$('kills').textContent=`${s.kills} / ${R.enemyCount}`;
        const sec=Math.floor(s.elapsed);$('elapsed').textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
        const warn=s.incoming?'INCOMING FIRE — EVADE':s.overheated?'LASER OVERHEATED':s.shields===0?'SHIELDS OFFLINE':s.energy<=20?'LOW FUEL':'';
        $('warning').hidden=!warn||paused||s.phase!=='combat';$('warning').textContent=warn;
        $('status').textContent=paused?'FLIGHT PAUSED':s.phase==='combat'?(E.locked(s)?'TARGET LOCKED':'COMBAT SYSTEMS ACTIVE'):s.phase==='complete'?'OBJECTIVE COMPLETE':s.phase==='lost'?'SIGNAL LOST':'SYSTEMS READY';
    }
    function clear(){keys.clear();touch.clear();}
    function controls(){const active=s.phase==='combat'&&!paused;touch.setEnabled(active);$('pause').disabled=s.phase!=='combat';$('pause').textContent=paused?'Resume':'Pause';$('restart').disabled=s.phase==='ready';}
    function overlay(title,text,button,label){$('overlay').hidden=false;$('overlay-title').textContent=title;$('overlay-text').textContent=text;$('start').textContent=button;$('overlay-label').textContent=label;}
    function begin(){clear();audio.stop();audio.unlock();E.start(s);paused=false;effects=[];last=0;$('overlay').hidden=true;controls();render();}
    function togglePause(){if(s.phase!=='combat')return;paused=!paused;clear();audio.stop();last=0;if(paused)overlay('Flight paused','Simulation, fuel consumption and laser cooling are paused.','Resume','SYSTEM HOLD');else{$('overlay').hidden=true;audio.unlock();}controls();render();}
    function events(){for(const ev of E.drainEvents(s)){audio.play(ev.type);const duration={'player-laser':.1,'enemy-laser':.2,'enemy-hit':.18,'enemy-destroyed':.65,'shield-hit':.3}[ev.type];if(duration)effects.push({...ev,life:duration,total:duration});if(ev.type==='game-over'||ev.type==='mission-complete'){clear();controls();const accuracy=s.shots?Math.round(s.hits/s.shots*100):0;overlay(s.phase==='complete'?'Combat objective complete':'Mission failed',`${s.reason}. Score ${s.score} · ${s.kills}/10 destroyed · ${accuracy}% accuracy · ${Math.round(s.energy)}% fuel remaining.`, 'Fly again','MISSION DEBRIEF');}}}
    function frame(now){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!paused){if(s.phase==='combat'){const input={};for(const a of Object.values(keyMap))input[a]=[...keys].some(code=>keyMap[code]===a)||touch.has(a);E.advance(s,input,dt);events();}effects=effects.filter(f=>(f.life-=dt)>0);}render();requestAnimationFrame(frame);}
    window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return;if(e.code==='KeyP'&&!e.repeat){e.preventDefault();togglePause();return;}if(s.phase==='combat'&&!paused&&keyMap[e.code]){e.preventDefault();keys.add(e.code);}});
    // Maintain a separate key state per physical key, including alternate bindings.
    // (Releasing one binding must not cancel a still-held alternate.)
    window.addEventListener('keyup',e=>{if(keyMap[e.code])keys.delete(e.code);});
    $('start').addEventListener('click',()=>paused?togglePause():begin());$('restart').addEventListener('click',begin);$('pause').addEventListener('click',togglePause);
    $('sound').addEventListener('click',()=>{audio.setEnabled(!audio.enabled);if(audio.enabled)audio.unlock();$('sound').textContent='Sound: '+(audio.enabled?'On':'Off');$('sound').setAttribute('aria-pressed',String(audio.enabled));});
    function focusLost(){clear();if(s.phase==='combat'&&!paused)togglePause();}
    window.addEventListener('blur',focusLost);document.addEventListener('visibilitychange',()=>{if(document.hidden)focusLost();});
    controls();render();requestAnimationFrame(frame);
})();
