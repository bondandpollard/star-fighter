/* Small, renderer-independent perspective helpers for Starfighter.
 * Coordinates: x right, y down, z away from the observer.
 * Angles are in radians. There is no dependency on Canvas or the DOM. */
(function (root) {
    'use strict';

    function rotate([x, y, z], yaw = 0, pitch = 0, roll = 0) {
        // Y axis, then X axis, then Z axis.
        const cy = Math.cos(yaw), sy = Math.sin(yaw);
        const cp = Math.cos(pitch), sp = Math.sin(pitch);
        const cr = Math.cos(roll), sr = Math.sin(roll);
        const x1 = x * cy + z * sy;
        const z1 = z * cy - x * sy;
        const y1 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        return [x1 * cr - y1 * sr, x1 * sr + y1 * cr, z2];
    }

    function project([x, y, z], focal, cx = 0, cy = 0, near = 1) {
        // The point must be in front of the near plane.
        if (z < near) return null;
        return [cx + focal * x / z, cy + focal * y / z];
    }

    function createStars(count, width, height, random = Math.random) {
        return Array.from({length: count}, () => ({
            x: (random() - .5) * width,
            y: (random() - .5) * height,
            phase: random(),
            brightness: .35 + random() * .65
        }));
    }

    function starAt(star, time, cx, cy, speed = .16) {
        // A star travels towards the observer, then returns to the far plane.
        // Use absolute simulation time: the view is independent of frame rate.
        const phase = ((star.phase - time * speed) % 1 + 1) % 1;
        const z = .12 + .88 * phase;
        const [x, y] = project([star.x, star.y, z], 1, cx, cy, .12);
        // Fade at both ends to avoid a conspicuous jump on recycling.
        const fade = Math.min(1, phase / .10, (1 - phase) / .10);
        return {x, y, z, radius: Math.min(2.4, .45 / z),
            alpha: star.brightness * fade * (.55 + .45 * (1 - z))};
    }

    function interceptorPose(time, index, vy) {
        const t = time + index * .91;
        return {
            yaw: .56 * Math.sin(t * 1.35),
            pitch: .22 * Math.sin(t * 1.8 + .6),
            roll: .22 * Math.sin(t * 1.1) + Math.max(-.18, Math.min(.18, vy / 420)),
            depth: 230 + 46 * Math.cos(t * .92)
        };
    }

    function projectMesh(vertices, faces, pose, focal, cx, cy) {
        const transformed = vertices.map(vertex => {
            const p = rotate(vertex, pose.yaw, pose.pitch, pose.roll);
            p[2] += pose.depth;
            return p;
        });
        const points = transformed.map(p => project(p, focal, cx, cy));
        // Painter's algorithm for this small convex/faceted arcade model.
        // Reject any face that crosses the near plane; general clipping is
        // intentionally deferred. The interceptor always remains well ahead.
        return faces.filter(face => face.indices.every(i => points[i] !== null))
            .map(face => ({...face, points: face.indices.map(i => points[i]),
                depth: face.indices.reduce((sum, i) => sum + transformed[i][2], 0) / face.indices.length}))
            .sort((a, b) => b.depth - a.depth);
    }

    // Camera basis: the three local axes expressed in world coordinates.
    const dot = (a,b) => a.reduce((sum,v,i)=>sum+v*b[i],0);
    const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const unit = v => v.map(n=>n/Math.hypot(...v));
    const identity = () => [[1,0,0],[0,1,0],[0,0,1]];
    function toWorld(v,basis) {
        return [0,1,2].map(i=>v.reduce((sum,n,j)=>sum+n*basis[j][i],0));
    }
    function toCamera(v,basis) { return basis.map(axis=>dot(v,axis)); }
    function turn(basis,yaw,pitch,roll) {
        const axes=identity().map(v=>toWorld(rotate(v,yaw,pitch,roll),basis));
        // Remove accumulated floating-point drift from successive local turns.
        const forward=unit(axes[2]), right=unit(cross(axes[1],forward));
        return [right,cross(forward,right),forward];
    }
    function radarBearing([x,y,z]) {
        const lateral=Math.hypot(x,y);
        const radius=Math.atan2(lateral,z)/Math.PI;
        // Directly astern has no unique turn direction: suggest right.
        return lateral<1e-9 ? [z<0?1:0,0] : [radius*x/lateral,radius*y/lateral];
    }
    function createFlightStars(count,random=Math.random) {
        return Array.from({length:count},()=>flightStar(random));
    }
    function flightStar(random) {
        const y=random()*2-1, a=random()*Math.PI*2, r=12+Math.cbrt(random())*88;
        const h=Math.sqrt(1-y*y);
        return {position:[r*h*Math.cos(a),r*y,r*h*Math.sin(a)],brightness:.35+.65*random()};
    }
    function advanceFlightStars(stars,basis,dt,random=Math.random) {
        const forward=basis[2];
        for(const star of stars) {
            star.position=star.position.map((v,i)=>v-forward[i]*dt*18);
            const distance=Math.hypot(...star.position);
            if(distance<2||distance>110) Object.assign(star,flightStar(random));
        }
    }
    function projectFlightMesh(vertices,faces,pose,origin,frame,camera,focal,cx,cy) {
        const transformed=vertices.map(v=>{
            const offset=toWorld(rotate(v,pose.yaw,pose.pitch,pose.roll),frame);
            return toCamera(offset.map((n,i)=>n+origin[i]),camera);
        });
        const points=transformed.map(p=>project(p,focal,cx,cy,1));
        return faces.filter(face=>face.indices.every(i=>points[i]!==null))
            .map(face=>({...face,points:face.indices.map(i=>points[i]),depth:face.indices.reduce((sum,i)=>sum+transformed[i][2],0)/face.indices.length}))
            .sort((a,b)=>b.depth-a.depth);
    }

    const api = {rotate, project, createStars, starAt, interceptorPose, projectMesh, identity, toWorld, toCamera, turn, radarBearing, createFlightStars, advanceFlightStars, projectFlightMesh};
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.StarfighterGraphics = api;
})(typeof window === 'undefined' ? globalThis : window);
