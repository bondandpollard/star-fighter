/* Pure procedural enemy artwork. Visual selection never changes game rules. */
(function(root){
    'use strict';
    // Original interceptor mesh: a faceted central hull with swept wings.
    // Local origin is the centre used by the camera-relative arcade hit test.
    const vertices=[
        [0,0,-28],[-12,-10,1],[12,-10,1],[12,8,1],[-12,8,1],
        [-9,-7,22],[9,-7,22],[9,6,22],[-9,6,22],
        [-49,-16,13],[-39,12,-13],[-15,-5,-7],[-15,7,12],[-49,-11,13],
        [49,-16,13],[39,12,-13],[15,-5,-7],[15,7,12],[49,-11,13],
        [-5,-12,-5],[5,-12,-5],[-5,-12,10],[5,-12,10]
    ];
    const face=(indices,fill,stroke='#87afbf')=>({indices,fill,stroke});
    const faces=[
        face([0,1,2],'#426478'),face([0,2,3],'#284553'),face([0,3,4],'#172e40'),face([0,4,1],'#34556a'),
        face([1,5,6,2],'#45697e'),face([2,6,7,3],'#263e54'),face([3,7,8,4],'#172d40'),face([4,8,5,1],'#315166'),face([5,8,7,6],'#243a4c'),
        face([11,10,9,12],'#36586d'),face([12,9,13],'#152c3b'),face([10,9,13],'#243c50'),face([11,12,13,10],'#203c51'),
        face([16,15,14,17],'#36586d'),face([17,14,18],'#152c3b'),face([15,14,18],'#243c50'),face([16,17,18,15],'#203c51'),
        face([19,20,22,21],'#15374e','#9ae6ef')
    ];
    const interceptor={name:'INTERCEPTOR',vertices,faces};
    // Add a tapered, faceted solid between two polygon cross-sections.
    // Each ring consists of [x,y] pairs in matching cyclic order.
    function hull(mesh,front,back,z1,z2,palette){
        const start=mesh.vertices.length,n=front.length;
        for(const [x,y] of front)mesh.vertices.push([x,y,z1]);
        for(const [x,y] of back)mesh.vertices.push([x,y,z2]);
        mesh.faces.push(face(Array.from({length:n},(_,i)=>start+i),palette[0],palette[3]));
        mesh.faces.push(face(Array.from({length:n},(_,i)=>start+n+i),palette[1],palette[3]));
        for(let i=0;i<n;i++){
            const j=(i+1)%n;
            mesh.faces.push(face([start+i,start+j,start+n+j,start+n+i],palette[1+i%2],palette[3]));
        }
    }
    const rect=(x,y,hw,hh)=>[[x-hw,y-hh],[x+hw,y-hh],[x+hw,y+hh],[x-hw,y+hh]];
    const diamond=(x,y,hw,hh)=>[[x,y-hh],[x+hw,y],[x,y+hh],[x-hw,y]];
    const raider={name:'RAIDER',vertices:[],faces:[]};
    const bronze=['#987044','#5b4537','#78573c','#e2b984'];
    const glass=['#37536c','#1c344a','#2b465b','#a5e6e7'];
    hull(raider,diamond(0,0,11,8),diamond(0,0,17,12),-29,22,bronze);
    hull(raider,rect(0,-7,7,4),rect(0,-9,9,4),-24,8,glass);
    for(const side of [-1,1]){
        hull(raider,rect(side*25,0,17,4),rect(side*29,0,19,5),-2,19,bronze);
        hull(raider,diamond(side*40,0,7,20),diamond(side*39,0,9,24),-16,24,bronze);
        hull(raider,rect(side*40,0,3,10),rect(side*40,0,3,10),-17,-15,glass);
    }
    const sentinel={name:'SENTINEL',vertices:[],faces:[]};
    const jade=['#416d66','#244a46','#38605b','#88d8c2'];
    const violet=['#745d90','#3e305b','#564474','#c7b8fa'];
    const hex=(x,y,hw,hh)=>[[x-hw*.55,y-hh],[x+hw*.55,y-hh],[x+hw,y],[x+hw*.55,y+hh],[x-hw*.55,y+hh],[x-hw,y]];
    hull(sentinel,hex(0,0,29,15),hex(0,0,39,20),-21,22,jade);
    hull(sentinel,hex(0,-3,15,8),hex(0,-4,19,11),-28,-18,glass);
    for(const side of [-1,1]){
        hull(sentinel,hex(side*35,7,9,11),hex(side*39,7,12,13),-12,25,violet);
        hull(sentinel,rect(side*35,7,4,3),rect(side*35,7,4,3),-13,-11,glass);
    }
    hull(sentinel,diamond(0,-22,4,14),diamond(0,-22,6,14),4,25,jade);
    const ships=[interceptor,raider,sentinel];
    function forIndex(index){return ships[index%ships.length];}
    const api={forIndex};
    if(typeof module!=='undefined'&&module.exports)module.exports=api;
    else root.StarfighterShips=api;
})(typeof window==='undefined'?globalThis:window);
