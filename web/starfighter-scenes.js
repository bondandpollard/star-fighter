/* Procedural, automatic mission sequences. No external artwork. */
(function(root){
    'use strict';
    const G=root.StarfighterGraphics;
    function draw(ctx,w,h,phase,p,state){
        if(phase==='launch'||phase==='departure') bay(ctx,w,h,phase,p);
        else if(phase==='approach') station(ctx,w,h,p);
        else if(phase==='trench') trench(ctx,w,h,state);
        else if(phase==='explosion'||phase==='complete') burst(ctx,w,h,phase==='complete'?1:p);
    }
    function line(ctx,points,color,width=1,fill=null){
        ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    // A polygonal hangar in camera coordinates. The camera advances down
    // the tunnel; rings behind the near plane are discarded.
    function bay(ctx,w,h,phase,p){
        const distance=phase==='launch'?p*120:120+p*100;
        const ring=[[-108,-45],[-82,-72],[82,-72],[108,-45],[108,45],[82,72],[-82,72],[-108,45]];
        const rings=[];
        for(let z=20;z<=200;z+=30){
            const depth=z-distance;
            if(depth<12)continue;
            rings.push(ring.map(([x,y])=>G.project([x,y,depth],480,w/2,h/2,1)));
        }
        ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
        for(let j=rings.length-1;j>=0;j--){
            const a=rings[j],b=rings[j-1];
            if(b){for(let i=0;i<a.length;i++){
                const k=(i+1)%a.length;
                line(ctx,[a[i],a[k],b[k],b[i]],'#2b4c60',1,i%2?'#10232f':'#132c38');
            }}
            line(ctx,[...a,a[0]],'#6dabbc',3);
            for(const i of [0,2,4,6]){
                const q=a[i],r=a[(i+1)%8];
                line(ctx,[[q[0]*.72+r[0]*.28,q[1]*.72+r[1]*.28],[q[0]*.40+r[0]*.60,q[1]*.40+r[1]*.60]],i%4===0?'#ffae59':'#63e7ed',4);
            }
        }
        ctx.restore();
    }
    // A fictional spherical station. Perspective-project a rotating mesh
    // on its visible hemisphere; the silhouette and shading are decorative.
    function station(ctx,w,h,p){
        const radius=84,depth=2400*Math.pow(275/2400,p), cx=w/2,cy=h/2;
        const r=480*radius/Math.sqrt(depth*depth-radius*radius);
        ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
        const grad=ctx.createRadialGradient(cx-r*.42,cy-r*.43,r*.08,cx,cy,r*1.15);
        grad.addColorStop(0,'#7896a5');grad.addColorStop(.44,'#344b60');grad.addColorStop(1,'#0b1724');
        ctx.fillStyle=grad;ctx.fillRect(cx-r,cy-r,r*2,r*2);
        const yaw=p*1.4+.35,pitch=.28;
        function point(lat,lon){
            const v=G.rotate([radius*Math.cos(lat)*Math.cos(lon),radius*Math.sin(lat),radius*Math.cos(lat)*Math.sin(lon)],yaw,pitch,0);
            if(v[2]>-radius*radius/depth)return null;
            return G.project([v[0],v[1],v[2]+depth],480,cx,cy,1);
        }
        function curve(samples,color,width){
            let prev=null;for(const q of samples){if(prev&&q)line(ctx,[prev,q],color,width);prev=q;}
        }
        for(let i=-5;i<=5;i++){
            const lat=i*Math.PI/12;
            curve(Array.from({length:97},(_,j)=>point(lat,j*Math.PI/48)),i===0?'#9ad4e2':'#547686',i===0?2:1);
        }
        for(let i=0;i<24;i++)curve(Array.from({length:49},(_,j)=>point(-Math.PI/2+j*Math.PI/48,i*Math.PI/12)),'#547686',1);
        // Original fictional station panel lights, fixed on the mesh.
        for(let i=-4;i<=4;i++)for(let j=0;j<24;j++){
            if((j+i*7)%5!==0)continue;
            const q=point(i*Math.PI/12+.055,j*Math.PI/12+.04);
            if(q){ctx.fillStyle=(j%3===0?'#ffb65d':'#9cfaff');ctx.fillRect(q[0],q[1],Math.max(1,r*.012),Math.max(1,r*.009));}
        }
        ctx.restore();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle='#91c5d3';ctx.lineWidth=1.5;ctx.stroke();
    }
    // Fictional luminous gate course, using the exact same openings as the engine.
    function trench(ctx,w,h,s){
        const R=root.StarfighterEngine.TRENCH,t=s.trench, time=s.phaseTime;
        const cx=w/2,cy=h/2;
        const proj=(x,y,z)=>G.project([(x-t.x)*100,(y-t.y)*100,z],480,cx,cy,1);
        const ring=z=>[proj(-1.35,-1,z),proj(1.35,-1,z),proj(1.35,1,z),proj(-1.35,1,z)];
        ctx.fillStyle='#060f19';ctx.fillRect(0,0,w,h);
        // Depth-ordered corridor panels. Moving transverse ribs convey speed.
        let prev=null;
        for(let z=480-(time*75)%40;z>15;z-=40){
            const a=ring(z);
            if(prev){for(let i=0;i<4;i++){const j=(i+1)%4;line(ctx,[prev[i],prev[j],a[j],a[i]],'#284451',1,i%2?'#112936':'#0d202c');}}
            line(ctx,[...a,a[0]],'#457789',2);prev=a;
        }
        const depth=remaining=>70+remaining*100;
        for(let i=R.gateTimes.length-1;i>=t.nextGate;i--){
            const rem=R.gateTimes[i]-time;if(rem>5)continue;
            const z=depth(rem),[gx,gy]=R.openings[i],a=ring(z);
            const b=[proj(gx-R.gapX,gy-R.gapY,z),proj(gx+R.gapX,gy-R.gapY,z),proj(gx+R.gapX,gy+R.gapY,z),proj(gx-R.gapX,gy+R.gapY,z)];
            for(let j=0;j<4;j++){const k=(j+1)%4;line(ctx,[a[j],a[k],b[k],b[j]],'#a3653c',1,'#55382de8');}
            line(ctx,[...b,b[0]],'#77f3d7',3);
        }
        const label=(text,x,y,col,size=13)=>{ctx.fillStyle=col;ctx.font=size+'px monospace';ctx.textAlign='center';ctx.fillText(text,x,y);};
        if(time>=R.targetStart-3){
            const z=depth(Math.max(0,R.targetStart-time)),p=proj(R.targetX,R.targetY,z),r=480*100*(s.testMode?.45:R.targetRadius)/z;
            ctx.beginPath();ctx.arc(p[0],p[1],r,0,Math.PI*2);ctx.strokeStyle='#7affd8';ctx.lineWidth=3;ctx.stroke();
            ctx.beginPath();ctx.arc(p[0],p[1],r*.55,0,Math.PI*2);ctx.strokeStyle='#ffd079';ctx.stroke();
            label('ECLIPSE NODE',p[0],p[1]-r-8,'#9dfbe8');
        }
        if(t.nextGate<R.gateTimes.length){const [x,y]=R.openings[t.nextGate]; const rem=Math.max(0,R.gateTimes[t.nextGate]-time);label('GATE '+(t.nextGate+1)+' / '+R.gateTimes.length+'  ·  '+rem.toFixed(1)+'s',cx,54,'#ffd079');
            const dx=x-t.x,dy=y-t.y;const aligned=Math.abs(dx)<=R.gapX&&Math.abs(dy)<=R.gapY;
            label(aligned?'GATE ALIGNED':(Math.abs(dx)>R.gapX?(dx>0?'TURN RIGHT':'TURN LEFT'):'')+' '+(Math.abs(dy)>R.gapY?(dy>0?'PUSH FORWARD':'PULL BACK'):''),cx,h-75,aligned?'#77f3d7':'#ffd079');
        }else if(time>=R.targetStart){const aligned=root.StarfighterEngine.targetAligned(s);label(aligned?'NODE ALIGNED — FIRE':'ALIGN WITH NODE',cx,h-75,aligned?'#77f3d7':'#ffd079');}
        label('CHARGES '+t.charges+'  ·  '+Math.max(0,R.duration-time).toFixed(1)+'s REMAINING',cx,h-48,'#a7dbe4');
    }
    function burst(ctx,w,h,p){
        const x=w/2,y=h/2,r=30+p*270;
        ctx.save();ctx.globalAlpha=Math.max(0,1-p);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle='#ffd08a';ctx.lineWidth=6;ctx.stroke();
        const glow=ctx.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'#fff7c8');glow.addColorStop(.25,'#ffa74f');glow.addColorStop(1,'#b74d2900');ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);
        for(let i=0;i<48;i++){const a=i*2.39996,d=r*(.45+(i%9)*.09);line(ctx,[[x+Math.cos(a)*(d-12),y+Math.sin(a)*(d-12)],[x+Math.cos(a)*d,y+Math.sin(a)*d]],i%2?'#ffb65d':'#fff7c8',2);}
        ctx.restore();
    }
    root.StarfighterScenes={draw};
})(window);
