const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../web/js/graphics-3d.js');
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const vector = (a,b) => a.forEach((n,i)=>near(n,b[i]));

test('identity and quarter-turn rotations about all three axes',()=>{
    vector(G.rotate([1,2,3]),[1,2,3]);
    vector(G.rotate([1,0,0],Math.PI/2),[0,0,-1]);
    vector(G.rotate([0,1,0],0,Math.PI/2),[0,0,1]);
    vector(G.rotate([1,0,0],0,0,Math.PI/2),[0,1,0]);
});
test('rotation preserves the length of a vector',()=>{
    const p=[3,4,12];near(Math.hypot(...G.rotate(p,.7,.2,-1.1)),13);
});
test('projection is centred and halves size when depth doubles',()=>{
    vector(G.project([0,0,100],200,480,225),[480,225]);
    vector(G.project([10,20,100],200,480,225),[500,265]);
    vector(G.project([10,20,200],200,480,225),[490,245]);
});
test('near plane rejects points at or behind camera and prevents division by zero',()=>{
    for(const z of [-20,0,.5])assert.equal(G.project([1,2,z],200),null);
    vector(G.project([1,2,1],200),[200,400]);
});
test('stars move outwards, grow and return to the far plane',()=>{
    const star={x:30,y:-20,phase:.6,brightness:1};
    const a=G.starAt(star,0,480,225,.2),b=G.starAt(star,1,480,225,.2);
    assert.ok(b.x>a.x&&b.y<a.y&&b.radius>a.radius&&b.z<a.z);
    const recycled=G.starAt(star,3.1,480,225,.2);
    assert.ok(recycled.z>.9&&recycled.alpha<.3);
});
test('star generation and position are deterministic with seeded input',()=>{
    const a=G.createStars(5,960,450,()=>.6),b=G.createStars(5,960,450,()=>.6);
    assert.deepEqual(a,b);
    assert.deepEqual(G.starAt(a[0],23,480,225),G.starAt(b[0],23,480,225));
});
test('interceptor depth and orientation vary but remain safely ahead',()=>{
    const a=G.interceptorPose(0,0,0),b=G.interceptorPose(1,0,0);
    assert.notEqual(a.depth,b.depth);assert.notEqual(a.yaw,b.yaw);
    for(let t=0;t<60;t+=.25){const p=G.interceptorPose(t,9,150);assert.ok(p.depth>=184&&p.depth<=276);}
});
test('mesh faces are sorted far to near and translated to target centre',()=>{
    const vertices=[[0,0,10],[2,0,10],[0,2,10],[0,0,-10],[2,0,-10],[0,2,-10]];
    const faces=[{indices:[3,4,5],fill:'near'},{indices:[0,1,2],fill:'far'}];
    const mesh=G.projectMesh(vertices,faces,{yaw:0,pitch:0,roll:0,depth:100},100,480,225);
    assert.deepEqual(mesh.map(f=>f.fill),['far','near']);vector(mesh[0].points[0],[480,225]);
});
test('mesh faces intersecting the near plane are discarded safely',()=>{
    const mesh=G.projectMesh([[0,0,-1],[1,0,4],[0,1,4]],[{indices:[0,1,2]}],{yaw:0,pitch:0,roll:0,depth:0},100,0,0);
    assert.deepEqual(mesh,[]);
});

// v0.3: a freely rotating camera with a stable orthonormal basis.
test('camera transform is inverse of world transform',()=>{
    const b=G.turn(G.identity(),.7,-.3,1.2),v=[3,4,12];vector(G.toCamera(G.toWorld(v,b),b),v);
});
test('successive local turns preserve orthogonal unit axes',()=>{
    let b=G.identity();for(let i=0;i<10000;i++)b=G.turn(b,.013,-.007,.003);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)near(b[i].reduce((s,x,k)=>s+x*b[j][k],0),i===j?1:0);
});
test('bearing display distinguishes ahead, sides and astern',()=>{
    vector(G.radarBearing([0,0,10]),[0,0]);vector(G.radarBearing([10,0,0]),[.5,0]);vector(G.radarBearing([0,-10,0]),[0,-.5]);vector(G.radarBearing([0,0,-10]),[1,0]);
});
test('turning right moves fixed world star left and roll rotates star field',()=>{
    const star=[2,0,10];const p=G.project(G.toCamera(star,G.turn(G.identity(),.1,0,0)),480);
    assert.ok(p[0]<96);const q=G.project(G.toCamera(star,G.turn(G.identity(),0,0,Math.PI/2)),480);vector(q,[0,-96]);
});
test('forward movement follows local heading and keeps stars in bounded volume',()=>{
    const stars=[{position:[30,0,40],brightness:1}];G.advanceFlightStars(stars,G.turn(G.identity(),Math.PI/2,0,0),1,()=>.5);vector(stars[0].position,[12,0,40]);
    stars[0].position=[0,0,-109];G.advanceFlightStars(stars,G.identity(),1,()=>.5);assert.ok(Math.hypot(...stars[0].position)<=100);
});
test('world mesh uses same camera as its target centre and rejects rear faces',()=>{
    const verts=[[0,0,0],[1,0,0],[0,1,0]],faces=[{indices:[0,1,2]}],pose={yaw:0,pitch:0,roll:0};
    const cam=G.turn(G.identity(),.3,.2,0),origin=G.toWorld([0,0,100],cam);
    const mesh=G.projectFlightMesh(verts,faces,pose,origin,G.identity(),cam,480,480,225);
    vector(mesh[0].points[0],[480,225]);assert.deepEqual(G.projectFlightMesh(verts,faces,pose,[0,0,-100],G.identity(),G.identity(),480,480,225),[]);
});
