/* Procedural mission sequences. No external artwork. */
(function(root){
    'use strict';
    const G=root.StarfighterGraphics;
    function draw(ctx,w,h,phase,p,state){
        if(phase==='launch'||phase==='departure') bay(ctx,w,h,phase,p);
        else if(phase==='approach') station(ctx,w,h,p);
        else if(phase==='escape') station(ctx,w,h,1-p);
        else if(phase==='home-approach'||phase==='docking') homeStation(ctx,w,h,p,state);
        else if(phase==='landing'||phase==='complete') landing(ctx,w,h,phase==='complete'?1:p);
        else if(phase==='trench') trench(ctx,w,h,state);
        else if(phase==='climb') climb(ctx,w,h,state);
        else if(phase==='explosion') burst(ctx,w,h,p);
    }
    function line(ctx,points,color,width=1,fill=null){
        if(points.some(p=>!p))return;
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
    // Shared station pose; docking geometry matches the engine's aperture.
    function homeStation(ctx,w,h,p,s){
        const E=root.StarfighterEngine,D=E.DOCK;
        const pose=s.phase==='docking'?E.dockingPose(s):{distance:1800*Math.pow(D.start/1800,p),relative:s.elapsed*D.rotation,centre:[-D.startX*p,-D.startY*p,0]};
        const depth=pose.distance,angle=pose.relative,cx=w/2,cy=h/2;
        const point=(x,y,z)=>{const q=G.rotate([x,y,0],0,0,angle);return G.project([q[0]+pose.centre[0],q[1]+pose.centre[1],depth+z],480,cx,cy,1);};
        const ring=(r,z)=>Array.from({length:12},(_,i)=>point(Math.cos(i*Math.PI/6)*r,Math.sin(i*Math.PI/6)*r,z));
        const rect=(x,y,z)=>[point(-x,-y,z),point(x,-y,z),point(x,y,z),point(-x,y,z)];
        const outer=ring(82,-18),rear=ring(82,24),inner=ring(42,-18),hub=ring(30,18);
        for(let i=0;i<12;i++){
            const j=(i+1)%12;
            line(ctx,[rear[i],rear[j],outer[j],outer[i]],'#395d70',1,'#18313e');
        }
        for(let i=0;i<12;i++){
            const j=(i+1)%12;
            line(ctx,[outer[i],outer[j],inner[j],inner[i]],'#6baab8',1,i%2?'#31586a':'#254555');
            line(ctx,[inner[i],inner[j],hub[j],hub[i]],'#477d8b',1,'#102a35');
            const a=outer[i],b=inner[i];
            line(ctx,[[a[0]*.7+b[0]*.3,a[1]*.7+b[1]*.3],[a[0]*.45+b[0]*.55,a[1]*.45+b[1]*.55]],i%3===0?'#ffd079':'#78f5df',3);
        }
        line(ctx,hub,'#71e6ef',2,'#10232f');
        const frame=rect(D.halfWidth+4,D.halfHeight+4,-18),mouth=rect(D.halfWidth,D.halfHeight,-18);
        line(ctx,frame,'#628f9d',2,'#354e59');line(ctx,mouth,'#ffc76b',3,'#060d14');
        let prev=mouth;
        for(let z=-4;z<=66;z+=14){const next=rect(D.halfWidth,D.halfHeight,z);for(let i=0;i<4;i++){const j=(i+1)%4;line(ctx,[prev[i],prev[j],next[j],next[i]],'#355766',1,i%2?'#152c38':'#213b48');}line(ctx,[...next,next[0]],'#ffc76b',1.5);prev=next;}
        if(s.phase==='docking'){
            const color=E.dockingStatus(s).ready?'#72ffb3':'#ffd079';
            for(let i=0;i<4;i++){const a=frame[i],b=frame[(i+1)%4],c=frame[(i+3)%4];line(ctx,[[a[0]+(b[0]-a[0])*.23,a[1]+(b[1]-a[1])*.23],a,[a[0]+(c[0]-a[0])*.23,a[1]+(c[1]-a[1])*.23]],color,3);}
        }
    }
    function landing(ctx,w,h,p){
        const ring=[[-72,-42],[72,-42],[72,42],[-72,42]];
        const rings=[];
        for(let z=30;z<=240;z+=30){const depth=z-p*180;if(depth>8)rings.push(ring.map(([x,y])=>G.project([x,y,depth],480,w/2,h/2,1)));}
        for(let j=rings.length-1;j>=0;j--){const a=rings[j],b=rings[j-1];if(b)for(let i=0;i<4;i++){const k=(i+1)%4;line(ctx,[a[i],a[k],b[k],b[i]],'#4b7485',1,i%2?'#193442':'#243f4a');}line(ctx,[...a,a[0]],'#ffc76b',3);}
        const alpha=Math.max(0,(p-.7)/.3);ctx.fillStyle=`rgba(8,24,30,${alpha*.8})`;ctx.fillRect(0,0,w,h);
    }
    // Open trench: the sky is the existing moving starfield. Only the
    // floor, sidewalls and their exterior ledges are drawn over it.
    function trench(ctx,w,h,s,sceneOnly=false){
        const E=root.StarfighterEngine,R=E.TRENCH,t=s.trench,time=sceneOnly?s.climb.courseTime:s.phaseTime;
        const cx=w/2,cy=h/2;
        const lift=sceneOnly?s.climb.lift:0;
        const cameraPoint=(x,y,z)=>G.toCamera([(x-t.x)*100,(y-t.y+lift)*100,z],s.camera);
        const proj=(x,y,z)=>G.project(cameraPoint(x,y,z),480,cx,cy,1);
        // Clip polygons at the near plane before projection, so the rising
        // camera never attempts to draw invalid or behind-camera vertices.
        function face(points,fill,stroke='#34576a',width=1){
            const vertices=points.map(q=>cameraPoint(...q)), clipped=[];
            for(let i=0;i<vertices.length;i++){
                const a=vertices[i],b=vertices[(i+1)%vertices.length];
                if(a[2]>=2)clipped.push(a);
                if((a[2]>=2)!==(b[2]>=2)){
                    const f=(2-a[2])/(b[2]-a[2]);
                    clipped.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,2]);
                }
            }
            if(clipped.length>=3)line(ctx,clipped.map(v=>G.project(v,480,cx,cy,1)),stroke,width,fill);
        }
        const wall=R.wallX,floor=R.floorY,top=R.wallTop;
        ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
        // Far-to-near strips; the nearest strip stops at the camera plane.
        const depths=[18];for(let z=18+50-(time*100)%50;z<900;z+=50){if(z>18.01)depths.push(z);}depths.push(900);
        for(let i=depths.length-1;i>0;i--){
            const far=depths[i],near=depths[i-1];
            face([[-wall,floor,far],[wall,floor,far],[wall,floor,near],[-wall,floor,near]],i%2?'#152735':'#1b303e');
            for(const side of [-1,1]){
                const x=side*wall,outer=side*4.5;
                face([[x,top,far],[x,floor,far],[x,floor,near],[x,top,near]],side<0?'#263e4a':'#203440');
                face([[x,top,far],[outer,top,far],[outer,top,near],[x,top,near]],'#344955');
                // Light strips and panel grooves reinforce forward motion.
                line(ctx,[proj(x,top,far),proj(x,top,near)],'#86c0ce',2);
                line(ctx,[proj(x,.38,far),proj(x,.38,near)],'#55808d',1);
                if(i%2===0)line(ctx,[proj(x,.55,near),proj(x,.67,near)],'#ffb460',3);
            }
            for(const x of [-.72,.72])line(ctx,[proj(x,floor,far),proj(x,floor,near)],'#457382',1.5);
        }
        const label=(text,x,y,col,size=13)=>{ctx.fillStyle=col;ctx.font=size+'px monospace';ctx.textAlign='center';ctx.fillText(text,x,y);};
        if(!sceneOnly&&time>=R.targetVisible){
            // A decorative, original science-fiction structure; the glowing
            // ring is the arcade marker and uses the engine's alignment radius.
            const z=140+Math.max(0,R.duration-time)*48,back=z+65;
            const x=R.targetX,y=R.targetY,l=x-.53,r=x+.53,a=y-.46,b=R.floorY;
            face([[l,a,z],[r,a,z],[r,a,back],[l,a,back]],'#456272','#8fb3bd');
            face([[l,a,z],[l,a,back],[l,b,back],[l,b,z]],'#203b4d','#537c88');
            face([[r,a,z],[r,a,back],[r,b,back],[r,b,z]],'#203b4d','#537c88');
            face([[l,a,z],[r,a,z],[r,b,z],[l,b,z]],'#304959','#8fb3bd',2);
            for(const side of [-1,1]){
                const px=x+side*.4;
                face([[px-.09,a-.23,z+8],[px+.09,a-.23,z+8],[px+.09,b,z+8],[px-.09,b,z+8]],'#203440','#77c9c6');
                line(ctx,[proj(px,a,z),proj(px,b,z)],'#ffbd70',2);
            }
            const p=proj(x,y,z),scale=480*100/z;
            if(p){
                const radius=scale*(s.testMode?.45:R.targetRadius),outer=scale*.31;
                ctx.beginPath();ctx.arc(...p,outer,0,Math.PI*2);ctx.fillStyle='#14212e';ctx.fill();ctx.strokeStyle='#89b7c6';ctx.lineWidth=2;ctx.stroke();
                for(let i=0;i<8;i++){
                    const angle=i*Math.PI/4+s.elapsed*1.4;
                    ctx.beginPath();ctx.arc(...p,outer*.82,angle,angle+.34);ctx.strokeStyle='#ffba67';ctx.lineWidth=Math.max(1,scale*.035);ctx.stroke();
                }
                const glow=ctx.createRadialGradient(...p,0,...p,outer*.75);
                glow.addColorStop(0,'#fff5cb');glow.addColorStop(.3,'#ffae4e');glow.addColorStop(1,'#a43e1900');
                ctx.fillStyle=glow;ctx.fillRect(p[0]-outer,p[1]-outer,outer*2,outer*2);
                ctx.beginPath();ctx.arc(...p,radius,0,Math.PI*2);ctx.strokeStyle=E.targetAligned(s)?'#7affd8':'#ffcc80';ctx.lineWidth=2;ctx.stroke();
                label('ECLIPSE WEAPON',p[0],p[1]-Math.max(outer,radius)-8,'#9dfbe8');
            }
        }
        // Boxes are the same bounds used by the arcade collision rule.
        // Their front panels approach the player; back/side/top facets
        // add depth without closing the sky above the course.
        for(let i=R.obstacles.length-1;i>=t.nextObstacle;i--){
            const o=R.obstacles[i],rem=o.time-time;if(rem>7)continue;
            const z=18+Math.max(0,rem)*100,back=z+38;
            const l=o.left,r=o.right,a=o.top,b=o.bottom;
            face([[l,a,z],[l,a,back],[r,a,back],[r,a,z]],'#9b7957','#e6ad68');
            face([[l,a,z],[l,b,z],[l,b,back],[l,a,back]],'#4d3c37','#a77951');
            face([[r,a,z],[r,a,back],[r,b,back],[r,b,z]],'#604b3e','#a77951');
            face([[l,a,z],[r,a,z],[r,b,z],[l,b,z]],'#644536','#ffc276',2);
            for(let k=1;k<5;k++){
                const x=l+(r-l)*k/5;
                line(ctx,[proj(x,a,z),proj(x,b,z)],'#a5754f',1);
            }
            line(ctx,[proj(l,a,z),proj(r,a,z)],'#ffda91',3);
            const y=a+(b-a)*.2;
            line(ctx,[proj(l,y,z),proj(r,y,z)],'#d28c53',2);
        }
        if(sceneOnly){ctx.restore();return;}
        if(t.nextObstacle<R.obstacles.length){
            const o=R.obstacles[t.nextObstacle],rem=Math.max(0,o.time-time),clear=!E.obstacleContact(t,o);
            label(o.name+'  ·  '+(rem/s.speed).toFixed(1)+'s',cx,54,'#ffd079');
            label(clear?'FLIGHT PATH CLEAR':'OBSTACLE AHEAD — MANOEUVRE',cx,h-75,clear?'#77f3d7':'#ffd079');
        }else if(time<R.targetStart&&time>=R.targetVisible){
            label('ECLIPSE DETECTED — APPROACH',cx,h-75,'#ffd079');
        }else if(time>=R.targetStart){
            label(t.projectile?'MISSILE AWAY':E.targetAligned(s)?'WEAPON ALIGNED — FIRE':'ALIGN WITH ECLIPSE WEAPON',cx,h-75,t.projectile||E.targetAligned(s)?'#77f3d7':'#ffd079');
        }
        // A screen-space arcade effect, intentionally not a flight model.
        if(t.projectile){
            const p=Math.min(1,t.projectile.elapsed/R.shotDelay),x=cx+(1-p)*30,y=cy+(1-p)*180,scale=1-p*.85;
            ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
            line(ctx,[[0,-19],[-5,0],[-9,9],[-4,7],[0,10],[4,7],[9,9],[5,0],[0,-19]],'#d9fbff',1.5,'#6eacba');
            line(ctx,[[-4,10],[0,32+Math.sin(p*40)*7],[4,10]],'#ffbd62',1,'#ff9a3e');ctx.restore();
        }
        label('ROLL '+Math.round(t.roll*180/Math.PI)+'°',w-115,h-48,'#a7dbe4',12);
        label('MISSILES '+t.charges+'  ·  '+(s.testMode?'PRACTICE / NO TIME LIMIT':(Math.max(0,R.duration-time)/s.speed).toFixed(1)+'s AT CURRENT SPEED'),cx,h-48,'#a7dbe4');
        ctx.restore();
    }
    function climb(ctx,w,h,s){
        const E=root.StarfighterEngine,c=s.climb,p=c.pitch/E.CLIMB.goal;
        // The world drops away as the real camera basis pitches upwards.
        // A gentle fade prevents surface geometry from obscuring open space.
        ctx.save();ctx.globalAlpha=Math.max(0,1-p*p);trench(ctx,w,h,s,true);ctx.restore();
        const glow=Math.max(0,1-s.phaseTime/1.1)*.32;
        ctx.fillStyle=`rgba(255,139,58,${glow})`;ctx.fillRect(0,0,w,h);
        const text=(str,x,y,color,size)=>{ctx.font=size+'px monospace';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(str,x,y);};
        text('ECLIPSE DESTROYED',w/2,74,'#ffca82',20);
        text('PULL UP — HOLD X / DOWN',w/2,h/2-48,'#8fffe3',22);
        text('CLIMB '+Math.round(c.pitch*180/Math.PI)+'°',w/2,h/2,'#d5faff',22);
        ctx.fillStyle='#193a47';ctx.fillRect(w/2-125,h/2+18,250,9);
        ctx.fillStyle='#77f3d7';ctx.fillRect(w/2-125,h/2+18,250*p,9);
        text(s.testMode?'PRACTICE / NO TIME LIMIT':Math.max(0,E.CLIMB.limit-s.phaseTime).toFixed(1)+'s REMAINING',w/2,h/2+51,'#ffd079',15);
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
