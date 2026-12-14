import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';
import './style.css';
const $=id=>document.getElementById(id),stage=$('stage');
const scene=new T.Scene(), camera=new T.OrthographicCamera(-7,7,5,-5,.1,100);
const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia("(max-width: 900px)").matches?1.5:2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;stage.append(renderer.domElement);
camera.position.set(8,11,17);const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.set(0,1,0);orbit.enableDamping=true;orbit.enablePan=false;orbit.minZoom=.65;orbit.maxZoom=2.4;orbit.maxPolarAngle=1.48;orbit.update();orbit.saveState();
const hemi=new T.HemisphereLight(0xfff7ed,0x8fa8bc,1.65);scene.add(hemi);const key=new T.DirectionalLight(0xfff1df,2.7);key.position.set(-6,11,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.1,far:35});key.shadow.normalBias=.018;key.shadow.bias=-.00015;key.shadow.radius=4;scene.add(key);const fill=new T.DirectionalLight(0xd2e7ff,.85);fill.position.set(7,5,-6);scene.add(fill);
let seed=42;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d');ctx.fillStyle='#f5f5f5';ctx.fillRect(0,0,512,512);for(let i=0;i<18000;i++){ctx.fillStyle=`rgba(75,65,55,${rand()*.10})`;ctx.fillRect(rand()*512,rand()*512,1+rand()*3,.5+rand());}const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,map:tex,roughness:1,side:T.DoubleSide}));return mats.get(c)}function mesh(g,c,p){const m=new T.Mesh(g,mat(c));m.castShadow=m.receiveShadow=true;p.add(m);return m}function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}function box(p,w,h,d,c,x=0,y=0,z=0){const m=mesh(new T.BoxGeometry(w,h,d),c,p);m.position.set(x,y,z);return m}function shape(fn){const s=new T.Shape();fn(s);return s}function paper(p,s,c,depth=.035){return mesh(new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1,curveSegments:36}),c,p)}function line(p,pts,c,r=.012){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),32,r,5,false),c,p)}
// Transparent shadow catcher: no opaque ground or horizon.
const ground=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.24}));ground.rotation.x=-Math.PI/2;ground.position.y=-.42;ground.receiveShadow=true;scene.add(ground);
const book=group(scene);const leaves=[];for(const side of [-1,1]){const pivot=group(book,0,-.17,0);leaves.push({side,pivot});box(pivot,4.85,.19,6.4,0x28658d,side*2.45,-.12);box(pivot,4.72,.045,6.25,0x80bce5,side*2.4,-.015);for(let k=0;k<19;k++){const v=[],uv=[],idx=[];for(let i=0;i<=40;i++){let t=i/40,x=side*(.035+4.62*t),y=.02+k*.014+.10*Math.sin(t*Math.PI)+.035*t;v.push(x,y,-3.05,x,y,3.05,x,y-.012,-3.05,x,y-.012,3.05);uv.push(t,0,t,1,t,0,t,1);if(i<40){let a=i*4,b=a+4;for(const [u,w] of [[0,1],[2,3],[0,2],[1,3]])idx.push(a+u,b+u,a+w,a+w,b+u,b+w)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh(g,k%5===0?0xe6d4c1:0xfff3e5,pivot)} }box(book,.32,.24,6.35,0x245577,0,-.24);
const folds=[];function hinge(x,z,angle=0,delay=0){const g=group(book,x,.23,z);g.rotation.order='YXZ';g.rotation.y=angle;folds.push({g,delay,dir:z<0?1:-1});return g}
// Curved cardstock ribbons, with real depth across the wave surface.
for(let k=0;k<7;k++){const g=hinge(0,-2.55+k*.75,0,k*.018);const w=8.6-k*.17,h=1.55-k*.14,N=100,M=12,v=[],uv=[],idx=[];const crest=x=>h*(.62+.24*Math.sin(x*2.4+k*.82)+.13*Math.sin(x*4.1-k));for(let i=0;i<=N;i++){let x=(i/N-.5)*w;for(let j=0;j<=M;j++){let t=j/M;v.push(x,crest(x)*t,.24*Math.sin(t*Math.PI)*Math.sin(x*1.2+k)+.12*t*t);uv.push(i/N,t);if(i<N&&j<M){let a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,a+1,b,b+1)}}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,[0xc4e4f7,0x80bce5,0x589bc8,0xb1d9ef,0x367fb8,0x78b5dc,0xa8d4eb][k],g);line(g,Array.from({length:51},(_,i)=>{let x=(i/50-.5)*w;return [x,crest(x),.12]}),0xfff3e5,.023);}
const whale=hinge(-.15,-.75,-.12,.1);
const palette={blue:0x367fb8,sky:0x80bce5,cream:0xfff3e5,ice:0xc4e4f7};
function wp(s,c,x=0,y=0,z=0){const m=mesh(new T.ExtrudeGeometry(s,{depth:.035,bevelEnabled:false,curveSegments:28}),c,whale);m.position.set(x,y,z);return m}
const body=shape(s=>{s.moveTo(-2.65,1.8);s.bezierCurveTo(-2.9,2.7,-1.6,3.15,-.5,2.8);s.bezierCurveTo(.5,2.55,1.35,2.05,1.9,2.35);s.bezierCurveTo(2.15,2.75,2.55,3.05,2.9,3.05);s.bezierCurveTo(2.85,2.65,2.65,2.4,2.45,2.2);s.bezierCurveTo(2.75,2.2,3,2.05,3.12,1.8);s.bezierCurveTo(2.55,1.65,2.15,1.8,1.9,2);s.bezierCurveTo(.6,.8,-1.7,.65,-2.65,1.8);s.closePath()});const wm=wp(body,palette.blue);wm.userData.whale=true;
const belly=shape(s=>{s.moveTo(-2.65,1.8);s.bezierCurveTo(-1.7,1.35,-.4,1.35,1.9,2);s.bezierCurveTo(.6,.8,-1.7,.65,-2.65,1.8);s.closePath()});wp(belly,palette.cream,0,0,.045).userData.whale=true;
const stripe=shape(s=>{s.moveTo(-2.35,2.55);s.bezierCurveTo(-.8,2.9,.8,1.9,1.9,2.35);s.bezierCurveTo(.6,1.7,-.9,2.65,-2.35,2.55);s.closePath()});wp(stripe,palette.sky,0,0,.05);
const fin=shape(s=>{s.moveTo(-.9,1.65);s.bezierCurveTo(-.5,.75,.1,.55,.35,.65);s.bezierCurveTo(.25,1.25,-.15,1.75,-.9,1.65);s.closePath()});wp(fin,palette.sky,0,0,.085).userData.whale=true;const eye=mesh(new T.SphereGeometry(.055,16,12),0x24415d,whale);eye.position.set(-2.1,2.15,.09);box(whale,.35,1.1,.035,palette.ice,-.5,.55,0);

// Branching coral silhouettes made from tapered organic paths, punched holes, and secondary paper layers.
function coral(x,z,h,angle,c){let g=hinge(x,z,angle,.16);const s=shape(s=>{s.moveTo(-.12,0);s.bezierCurveTo(-.2,.45,-.25,.62,-.55,.76);s.bezierCurveTo(-.92,.92,-1.04,1.4,-.85,1.48);s.bezierCurveTo(-.7,1.52,-.75,1.08,-.48,1.04);s.bezierCurveTo(-.57,1.36,-.45,1.73,-.31,1.63);s.bezierCurveTo(-.2,1.55,-.4,1.18,-.15,.97);s.bezierCurveTo(-.12,1.42,-.23,1.95,0,1.95);s.bezierCurveTo(.22,1.95,.08,1.45,.17,1.18);s.bezierCurveTo(.4,1.35,.26,1.77,.47,1.78);s.bezierCurveTo(.65,1.75,.48,1.34,.46,1.13);s.bezierCurveTo(.74,1.23,.72,1.58,.91,1.5);s.bezierCurveTo(1.1,1.4,.8,.92,.47,.78);s.bezierCurveTo(.24,.58,.17,.28,.14,0);s.closePath()});for(const [a,b,r] of [[0,.8,.06],[0,1.38,.055],[-.35,.94,.045],[.34,.99,.045]]){let p=new T.Path();p.absellipse(a,b,r,r*1.8,0,Math.PI*2,true);s.holes.push(p)}let m=paper(g,s,c);m.scale.set(h,h,1);line(g,[[0,0,.05],[0,h*.6,.05],[.02,h*1.4,.05]],0xf8cbd5,.013);}
for(const a of [[-3.6,-1,1.05,.35,0xee91aa],[3.5,-.6,1.15,-.35,0xe789a6],[-3.6,1.4,.72,-.3,0xf8cbd5],[3.1,1.7,.78,.5,0xee91aa],[-2.6,2.1,.48,.4,0xe9a1b8],[3.9,2.1,.45,-.5,0xf8cbd5]])coral(...a);
for(let i=0;i<16;i++){let x=(i%2?1:-1)*(2.4+rand()*1.8),z=.1+rand()*2.5,h=.45+rand()*.65,g=hinge(x,z,rand()-.5,.2);let s=shape(s=>{s.moveTo(-.04,0);s.bezierCurveTo(-.4,h*.4,.3,h*.7,.03,h);s.bezierCurveTo(.5,h*.7,-.12,h*.35,.08,0);s.closePath()});paper(g,s,i%3===0?0xee91aa:0x80bce5);}
for(let i=0;i<14;i++){let x=-3.7+(i%7)*1.17,z=-2.25+Math.floor(i/7)*1.1,g=hinge(x,z,(rand()-.5)*.5,.09),h=1.2+rand()*.7;let s=shape(s=>{s.moveTo(-.25,h);s.quadraticCurveTo(0,h+.19,.25,h);s.lineTo(.42,h+.15);s.lineTo(.42,h-.15);s.lineTo(.25,h);s.quadraticCurveTo(0,h-.19,-.25,h);s.closePath()});paper(g,s,i%3?0x80bce5:0xee91aa);box(g,.025,h,.025,0xc4e4f7,0,h/2,-.02)}
// Chapter IV: thin cardstock dream creatures, on their own hinged spread.
const whaleFolds=folds.slice();
const dreamStart=folds.length;
// Dream reef: sculpted wave ribbons with open foreground windows.
for(let k=0;k<7;k++){
 const g=hinge(0,-2.65+k*.78,0,k*.025),w=8.45-k*.13,h=1.03-k*.115,N=90,M=10,v=[],uv=[],idx=[];
 const crest=x=>h*(.72+.19*Math.sin(x*2.2+k*.9)+.09*Math.sin(x*4.3-k));
 for(let i=0;i<=N;i++){let x=(i/N-.5)*w;for(let j=0;j<=M;j++){let t=j/M;v.push(x,crest(x)*t,.18*Math.sin(t*Math.PI)*Math.sin(x*1.5+k)+.08*t*t);uv.push(i/N,t);if(i<N&&j<M){let a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,a+1,b,b+1)}}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,[0x80bce5,0xc4e4f7,0x589bc8,0x367fb8,0x80bce5,0xb1d9ef,0x80bce5][k],g);line(g,Array.from({length:51},(_,i)=>{let x=(i/50-.5)*w;return [x,crest(x),.08]}),0xfff3e5,.014);g.userData.flatten=true;
}
function jelly(x,z,h,r,c){const g=hinge(x,z,0,.08);const cap=shape(s=>{s.moveTo(-r,h);s.bezierCurveTo(-r,h+r*1.25,r,h+r*1.25,r,h);s.quadraticCurveTo(r*.5,h-.2,0,h);s.quadraticCurveTo(-r*.5,h-.2,-r,h);s.closePath()});paper(g,cap,c,.035);for(let i=0;i<6;i++){let a=(i-2.5)*r*.27;const t=shape(s=>{s.moveTo(a,h);s.bezierCurveTo(a+.25,h-.4,a-.22,h-.8,a+.08,.3);s.bezierCurveTo(a-.35,.7,a+.12,h-.4,a-.07,h);s.closePath()});paper(g,t,i%2?0xf8cbd5:0xc4e4f7,.022);}box(g,.055,h,.035,0xc4e4f7,0,h/2,-.04);return g;}
const jellyMain=jelly(-2.4,-1.2,2.35,.85,0xee91aa);jelly(2.8,-1.6,1.8,.65,0x80bce5);jelly(-3.5,.6,1.15,.42,0xf8cbd5);
const manta=hinge(.65,-2.0,-.12,.06);
// Recognizable manta: pointed pectoral fins, broad central disc, paired cephalic lobes.
const rayBody=shape(s=>{s.moveTo(-.32,3.32);s.bezierCurveTo(-.65,3.18,-1.45,2.85,-2.05,2.55);s.bezierCurveTo(-1.85,2.42,-1.38,2.44,-1.05,2.16);s.bezierCurveTo(-.75,1.88,-.35,1.92,0,1.68);s.bezierCurveTo(.35,1.92,.75,1.88,1.05,2.16);s.bezierCurveTo(1.38,2.44,1.85,2.42,2.05,2.55);s.bezierCurveTo(1.45,2.85,.65,3.18,.32,3.32);s.quadraticCurveTo(0,3.16,-.32,3.32);s.closePath()});
paper(manta,rayBody,0x367fb8,.023);
for(const side of [-1,1]){const g=group(manta);g.scale.x=side;paper(g,shape(s=>{s.moveTo(.12,3.24);s.bezierCurveTo(.10,3.48,.27,3.67,.38,3.55);s.quadraticCurveTo(.45,3.44,.32,3.22);s.closePath()}),0x80bce5,.022);const mark=paper(g,shape(s=>{s.moveTo(.23,3.05);s.bezierCurveTo(.75,2.94,1.35,2.7,1.78,2.56);s.bezierCurveTo(1.05,2.62,.52,2.55,.23,2.35);s.closePath()}),0x80bce5,.012);mark.position.z=.04;const e=mesh(new T.SphereGeometry(.035,12,8),0x24415d,g);e.position.set(.34,3.17,.045);}
line(manta,[[0,1.72,.02],[.08,1.36,.02],[.42,1.06,.02],[.82,.91,.02],[1.02,.65,.02]],0x367fb8,.018);box(manta,.035,1.8,.025,0xc4e4f7,0,.9,-.05);
const oct=hinge(1.35,1.8,.08,.12);
// Eight individually curved, tapered cardstock arms, arranged as a fan.
for(let i=0;i<8;i++){const x=(i-3.5)*.13,side=i<4?-1:1,j=i<4?3-i:i-4, end=side*(.42+j*.29), y=.20+j*.13;const arm=paper(oct,shape(s=>{s.moveTo(x-.11,1.0);s.bezierCurveTo(x+side*.22,.72,end-side*.20,y-.19,end,y);s.bezierCurveTo(end+side*.22,y+.19,end+side*.05,y+.37,end-side*.08,y+.28);s.bezierCurveTo(end+side*.09,y+.16,end-side*.06,y+.05,end-side*.16,y+.10);s.bezierCurveTo(x+side*.19,.45,x+.12,.78,x+.11,1.0);s.closePath()}),i%2?0xee91aa:0xf8cbd5,.018);arm.position.z=i*.006;}
const head=paper(oct,shape(s=>{s.moveTo(-.48,.94);s.bezierCurveTo(-.75,1.30,-.59,2.02,0,2.05);s.bezierCurveTo(.59,2.02,.75,1.30,.48,.94);s.quadraticCurveTo(0,.77,-.48,.94);s.closePath()}),0xee91aa,.025);head.position.z=.06;
const blush=paper(oct,shape(s=>{s.moveTo(-.39,1.56);s.bezierCurveTo(-.38,1.88,.05,1.98,.27,1.76);s.bezierCurveTo(.02,1.84,-.24,1.72,-.39,1.56);s.closePath()}),0xf8cbd5,.01);blush.position.z=.10;
for(const x of [-.20,.20]){const e=mesh(new T.SphereGeometry(.035,12,8),0x24415d,oct);e.position.set(x,1.32,.105);}
coral(-3.45,1.45,.52,.2,0xf8cbd5);coral(3.45,1.65,.55,-.2,0xee91aa);
// Staggered reef accents across the spread, keeping animal silhouettes clear.
for(const a of [[-3.55,-2.1,.72,.35,0xee91aa],[.15,-2.15,.68,-.4,0xf8cbd5],[-1.25,.5,.49,-.3,0xee91aa],[2.15,-.65,.48,.4,0xee91aa],[-.55,2.3,.30,.2,0xf8cbd5]])coral(...a);
for(let i=0;i<15;i++){let x=-3.65+i*.52+(rand()-.5)*.28,z=-2+rand()*4.5,h=.25+rand()*.48,g=hinge(x,z,(rand()-.5)*.8,.15);paper(g,shape(s=>{s.moveTo(-.035,0);s.bezierCurveTo(-.27,h*.35,.25,h*.7,.03,h);s.bezierCurveTo(.38,h*.68,-.08,h*.35,.07,0);s.closePath()}),i%3===0?0xee91aa:0x80bce5,.018);}
// Two small schools, away from the central animals.
for(let i=0;i<10;i++){let side=i<5?-1:1,j=i%5,x=(i<5?-1.65:1.45)+j*.31,z=-2.65+j*.12,h=1.05+(j%3)*.26,g=hinge(x,z,side*.15,.09);const fish=shape(s=>{s.moveTo(-.17,h);s.quadraticCurveTo(0,h+.13,.17,h);s.lineTo(.29,h+.10);s.lineTo(.29,h-.10);s.lineTo(.17,h);s.quadraticCurveTo(0,h-.13,-.17,h);s.closePath()});paper(g,fish,i%3?0x80bce5:0xee91aa,.018);box(g,.014,h,.018,0xc4e4f7,0,h/2,-.03);}
// Paper bubble rings on discreet stems, and scallop shells on the front page.
for(let i=0;i<9;i++){let x=[-3.1,-1.6,-.85,.05,.65,1.8,2.65,3.15,-.35][i],z=-1.7+(i%3)*.55,h=1.25+(i%4)*.32,r=.045+(i%3)*.025,g=hinge(x,z,0,.13);let s=new T.Shape();s.absarc(0,h,r,0,Math.PI*2,false);let hole=new T.Path();hole.absarc(0,h,r*.72,0,Math.PI*2,true);s.holes.push(hole);paper(g,s,0xc4e4f7,.012);box(g,.009,h,.012,0xc4e4f7,0,h/2,-.02);}
for(const [x,z] of [[-2.65,2.55],[.15,2.65],[2.8,2.5]]){let g=hinge(x,z,.12,.2);let s=shape(s=>{s.moveTo(0,0);s.bezierCurveTo(-.16,.09,-.34,.27,-.23,.34);s.quadraticCurveTo(-.15,.43,-.08,.37);s.quadraticCurveTo(0,.48,.08,.37);s.quadraticCurveTo(.15,.43,.23,.34);s.bezierCurveTo(.34,.27,.16,.09,0,0);s.closePath()});paper(g,s,0xf8cbd5,.02);for(let j=-2;j<=2;j++)line(g,[[0,.025,.035],[j*.045,.18,.035],[j*.085,.33,.035]],0xfff3e5,.009);}
const dreamFolds=folds.slice(dreamStart);
// Chapter II — Coral Garden. All silhouettes are cut from thin procedural cardstock.
const gardenStart=folds.length;
for(let k=0;k<6;k++){const g=hinge(0,-2.6+k*.92,0,k*.025),w=8.5-k*.12,h=.95-k*.12;g.userData.flatten=true;const crest=x=>h*(.72+.18*Math.sin(x*2+k)+.1*Math.sin(x*3.8-k));const v=[],uv=[],idx=[],N=90,M=10;for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){let x=(i/N-.5)*w,t=j/M;v.push(x,crest(x)*t,.16*Math.sin(Math.PI*t)*Math.sin(x+k));uv.push(i/N,t);if(i<N&&j<M){let a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,a+1,b,b+1)}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,[0x80bce5,0xc4e4f7,0x589bc8,0x367fb8,0x80bce5,0xb1d9ef][k],g);line(g,Array.from({length:51},(_,i)=>{let x=(i/50-.5)*w;return [x,crest(x),0]}),0xfff3e5,.014);}
function horse(x,z,size,c,accent=0xf8cbd5,facing=1){const g=hinge(x,z,.12,.09),a=group(g,0,.12,0);a.scale.set(size*facing,size,size);paper(a,shape(s=>{s.moveTo(-.05,2.65);s.bezierCurveTo(-.65,2.85,-.9,2.35,-.65,2.12);s.lineTo(-1.02,1.98);s.quadraticCurveTo(-1.1,1.8,-.83,1.8);s.lineTo(-.45,1.92);s.bezierCurveTo(-.12,1.75,-.55,1.35,-.48,1.05);s.bezierCurveTo(-.42,.62,.15,.65,.25,.32);s.bezierCurveTo(.37,-.05,-.32,-.15,-.29,.18);s.quadraticCurveTo(-.26,.34,-.08,.23);s.quadraticCurveTo(-.12,.48,-.38,.38);s.bezierCurveTo(-.8,.13,-.45,-.4,.08,-.28);s.bezierCurveTo(.85,-.12,.68,.65,.35,.93);s.bezierCurveTo(.85,1.65,.37,1.88,.28,2.16);s.quadraticCurveTo(.4,2.48,-.05,2.65);s.closePath()}),c,.025);const belly=paper(a,shape(s=>{s.moveTo(-.39,1.85);s.bezierCurveTo(-.15,1.5,-.65,1.14,-.32,.88);s.quadraticCurveTo(.1,.7,.23,1.05);s.bezierCurveTo(.25,1.35,-.04,1.66,-.39,1.85);s.closePath()}),accent,.012);belly.position.z=.035;paper(a,shape(s=>{s.moveTo(.25,1.75);s.quadraticCurveTo(.95,1.9,.65,1.35);s.quadraticCurveTo(.5,1.15,.29,1.25);s.closePath()}),accent,.018);const e=mesh(new T.SphereGeometry(.045,12,8),0x24415d,a);e.position.set(-.49,2.29,.05);for(let i=0;i<4;i++)line(a,[[-.32,1.05+i*.15,.052],[-.13,1.01+i*.15,.052],[.07,1.05+i*.15,.052]],0xfff3e5,.009);box(g,.035,.45,.025,0xc4e4f7,0,.225,-.04);return g;}
const horseMain=horse(-2.05,-.65,1.05,0xee91aa);const horseSmall=horse(-3.35,-1.9,.61,0x80bce5,0xc4e4f7,-1);const horseMiddle=horse(-.05,-1.55,.53,0xf2a8bd,0xf8cbd5);
const turtle=hinge(1.55,-.85,-.15,.08);const tg=group(turtle,0,1.75,0);function oval(p,x,y,rx,ry,c,z=0,angle=0){let s=new T.Shape();s.absellipse(0,0,rx,ry,0,Math.PI*2,false);let m=paper(p,s,c,.022);m.position.set(x,y,z);m.rotation.z=angle;return m;}
for(const [x,y,a] of [[-.65,.42,.7],[.7,.43,-.8],[-.68,-.48,-.65],[.62,-.48,.65]])oval(tg,x,y,.26,.63,0x80bce5,0,a);oval(tg,-1.12,.13,.43,.31,0x80bce5);oval(tg,0,0,1.02,.73,0x367fb8,.035);oval(tg,0,0,.85,.59,0x589bc8,.065);for(let i=0;i<6;i++){let a=i*Math.PI/3;line(tg,[[0,0,.10],[.37*Math.cos(a),.30*Math.sin(a),.10],[.82*Math.cos(a),.57*Math.sin(a),.10]],0xc4e4f7,.015);}const eyeT=mesh(new T.SphereGeometry(.04,12,8),0x24415d,tg);eyeT.position.set(-1.27,.22,.05);box(turtle,.045,1.5,.025,0xc4e4f7,0,.75,-.05);
for(const a of [[-3.7,-.8,.48,.2,0xee91aa],[-1.1,-2.2,.52,-.3,0xf8cbd5],[3.45,-1.8,.60,-.2,0xee91aa],[-2.8,1.6,.38,.3,0xf8cbd5],[.55,1.7,.36,-.2,0xee91aa],[2.75,1.65,.43,.3,0xf8cbd5]])coral(...a);
for(let i=0;i<10;i++){let x=-3.8+i*.82,z=-1.8+rand()*4.2,h=.28+rand()*.40,g=hinge(x,z,rand()-.5,.16);paper(g,shape(s=>{s.moveTo(-.04,0);s.bezierCurveTo(-.32,h*.35,.25,h*.7,.02,h);s.bezierCurveTo(.4,h*.7,-.1,h*.35,.07,0);s.closePath()}),i%3?0x80bce5:0xee91aa,.018);}
for(let i=0;i<9;i++){let x=-1.2+i*.48,h=1.1+(i%3)*.23,g=hinge(x,-2.4+(i%2)*.35,0,.1);paper(g,shape(s=>{s.moveTo(-.18,h);s.quadraticCurveTo(0,h+.14,.18,h);s.lineTo(.31,h+.12);s.lineTo(.31,h-.12);s.lineTo(.18,h);s.quadraticCurveTo(0,h-.14,-.18,h);s.closePath()}),i%3?0x80bce5:0xee91aa,.018);box(g,.012,h,.015,0xc4e4f7,0,h/2,-.03);}
for(const [x,z] of [[-3.2,2.5],[-.2,2.65],[2.3,2.45]]){let g=hinge(x,z,.15,.2);paper(g,shape(s=>{s.moveTo(0,0);s.bezierCurveTo(-.5,.28,-.2,.48,0,.37);s.bezierCurveTo(.2,.48,.5,.28,0,0);s.closePath()}),0xf8cbd5,.02);for(let j=-2;j<=2;j++)line(g,[[0,.025,.035],[j*.05,.18,.035],[j*.09,.33,.035]],0xfff3e5,.009);}
const gardenFolds=folds.slice(gardenStart);

// Chapter I — First Blue: a pair of leaping dolphins and flowing currents.
const firstStart=folds.length;
for(let k=0;k<7;k++){
 const g=hinge(0,-2.65+k*.78,0,k*.025),w=8.5-k*.12,h=1.15-k*.135,N=90,M=10,v=[],uv=[],idx=[];
 const crest=x=>h*(.76+.19*Math.sin(x*1.65+k*.85)+.08*Math.sin(x*3.4-k));
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){let x=(i/N-.5)*w,t=j/M;v.push(x,crest(x)*t,.18*Math.sin(Math.PI*t)*Math.sin(x*1.4+k));uv.push(i/N,t);if(i<N&&j<M){let a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,a+1,b,b+1)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,[0x80bce5,0xc4e4f7,0x589bc8,0x367fb8,0x80bce5,0xb1d9ef,0xc4e4f7][k],g);line(g,Array.from({length:61},(_,i)=>{let x=(i/60-.5)*w;return [x,crest(x),0]}),0xfff3e5,.014);g.userData.flatten=true;
}
function dolphin(x,z,h,size,facing,c,tilt){
 const g=hinge(x,z,0,.08),a=group(g,0,h,0);a.scale.set(size*facing,size,size);a.rotation.z=tilt;
 box(g,.035,h,.025,0xc4e4f7,0,h/2,-.04);
 paper(a,shape(s=>{s.moveTo(-1.62,.04);s.quadraticCurveTo(-1.72,.18,-1.43,.24);s.lineTo(-1.15,.32);s.bezierCurveTo(-1.04,.87,-.34,.98,.32,.59);s.bezierCurveTo(.78,.32,1.12,.04,1.52,.02);s.quadraticCurveTo(1.72,.43,2.04,.42);s.quadraticCurveTo(2.01,.14,1.79,-.02);s.quadraticCurveTo(2.13,-.11,2.19,-.39);s.quadraticCurveTo(1.77,-.42,1.48,-.16);s.bezierCurveTo(.82,-.28,.45,-.13,-.05,-.16);s.bezierCurveTo(-.65,-.32,-1.02,-.12,-1.17,.06);s.lineTo(-1.62,.04);s.closePath()}),c,.028);
 paper(a,shape(s=>{s.moveTo(-.18,.74);s.bezierCurveTo(.02,1.17,.35,1.21,.51,1.15);s.quadraticCurveTo(.29,.92,.44,.51);s.closePath()}),c,.025);
 const belly=paper(a,shape(s=>{s.moveTo(-1.48,.10);s.quadraticCurveTo(-.82,-.22,-.12,-.16);s.quadraticCurveTo(.73,-.13,1.45,-.10);s.quadraticCurveTo(.66,.03,.03,.15);s.quadraticCurveTo(-.83,.02,-1.48,.10);s.closePath()}),0xc4e4f7,.012);belly.position.z=.033;
 const fin=paper(a,shape(s=>{s.moveTo(-.48,.19);s.bezierCurveTo(-.18,.21,.18,-.14,.39,-.59);s.bezierCurveTo(-.02,-.56,-.43,-.18,-.48,.19);s.closePath()}),0x80bce5,.022);fin.position.z=.05;
 const eye=mesh(new T.SphereGeometry(.037,12,8),0x24415d,a);eye.position.set(-1.03,.37,.055);line(a,[[-1.48,.14,.045],[-1.27,.13,.045],[-1.12,.19,.045]],0x367fb8,.009);return g;
}
const dolphinMain=dolphin(-1.25,-.75,1.42,1.05,-1,0x367fb8,-.22);
const dolphinSmall=dolphin(2.05,-1.85,1.18,.65,1,0x589bc8,.28);
for(let i=0;i<14;i++){let side=i<7?1:-1,j=i%7,x=(side===1?-3.55:.65)+j*.43,z=-2.4+(j%3)*.35,h=.95+.22*(j%4),g=hinge(x,z,0,.1),a=group(g,0,h,0);a.scale.x=side;paper(a,shape(s=>{s.moveTo(-.17,0);s.quadraticCurveTo(0,.13,.17,0);s.lineTo(.29,.11);s.lineTo(.29,-.11);s.lineTo(.17,0);s.quadraticCurveTo(0,-.13,-.17,0);s.closePath()}),i%4?0x80bce5:0xee91aa,.018);box(g,.012,h,.015,0xc4e4f7,0,h/2,-.03);}
for(const a of [[-3.5,.5,.43,.2,0xee91aa],[-.45,1.5,.32,-.2,0xf8cbd5],[2.8,-.5,.48,.3,0xee91aa],[3.5,2,.29,-.2,0xf8cbd5]])coral(...a);
for(let i=0;i<9;i++){let x=-3.7+i*.89,z=.4+(i%3)*.65,h=.3+(i%4)*.1,g=hinge(x,z,.2,.16);paper(g,shape(s=>{s.moveTo(-.04,0);s.bezierCurveTo(-.3,h*.35,.25,h*.7,.02,h);s.bezierCurveTo(.4,h*.7,-.1,h*.35,.07,0);s.closePath()}),i%3?0x80bce5:0xee91aa,.018);}
for(let i=0;i<10;i++){let x=[-3.3,-2.9,-2.6,-.2,.2,.55,2.7,3.1,3.45,1.1][i],h=1.2+(i%3)*.36,r=.05+(i%3)*.025,g=hinge(x,-1.4+(i%2)*.6,0,.12),s=new T.Shape();s.absarc(0,h,r,0,Math.PI*2,false);let hole=new T.Path();hole.absarc(0,h,r*.7,0,Math.PI*2,true);s.holes.push(hole);paper(g,s,0xc4e4f7,.012);box(g,.009,h,.012,0xc4e4f7,0,h/2,-.02);}
const firstFolds=folds.slice(firstStart);

// Chapter V — Protect Our Ocean: a living reef, a shared future.
const protectStart=folds.length;
for(let k=0;k<6;k++){
 const g=hinge(0,-2.55+k*.91,0,k*.025),w=8.3-k*.12,N=80,M=8,v=[],uv=[],idx=[];
 const crest=x=>(1.35-k*.19)*(.78+.16*Math.sin(x*1.6+k)+.07*Math.cos(x*3.1-k));
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const x=(i/N-.5)*w,t=j/M;v.push(x,crest(x)*t,.17*Math.sin(Math.PI*t)*Math.sin(x*1.4+k));uv.push(i/N,t);if(i<N&&j<M){let a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,a+1,b,b+1)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,[0x80bce5,0x367fb8,0xc4e4f7,0x589bc8,0x80bce5,0xc4e4f7][k],g);line(g,Array.from({length:61},(_,i)=>{let x=(i/60-.5)*w;return [x,crest(x),0]}),0xfff3e5,.014);g.userData.flatten=true;
}
const protectDolphin=dolphin(-2.65,-1.3,1.35,.76,-1,0x367fb8,-.12);
const protectSmall=dolphin(2.65,-1.8,1.22,.53,1,0x80bce5,.12);
for(const a of [[-3.2,.3,.48,.2,0xee91aa],[-1.2,1.3,.35,-.2,0xf8cbd5],[.7,-.1,.46,.2,0xee91aa],[2.8,.8,.42,-.2,0xf8cbd5],[1.6,2.1,.26,.1,0xee91aa]])coral(...a);
for(let i=0;i<10;i++){let x=-3.7+i*.8,z=.3+(i%3)*.7,h=.28+(i%4)*.12,g=hinge(x,z,.15,.16);paper(g,shape(s=>{s.moveTo(-.04,0);s.bezierCurveTo(-.3,h*.35,.25,h*.7,.02,h);s.bezierCurveTo(.4,h*.7,-.1,h*.35,.07,0);s.closePath()}),i%3?0x80bce5:0xee91aa,.018);}
for(let i=0;i<12;i++){let j=i%6,x=(i<6?-3.4:.65)+j*.43,h=.75+.19*(j%4),g=hinge(x,-2.1+(j%3)*.45,0,.1),a=group(g,0,h,0);a.scale.x=i<6?1:-1;paper(a,shape(s=>{s.moveTo(-.17,0);s.quadraticCurveTo(0,.13,.17,0);s.lineTo(.29,.11);s.lineTo(.29,-.11);s.lineTo(.17,0);s.quadraticCurveTo(0,-.13,-.17,0);s.closePath()}),i%3?0x80bce5:0xee91aa,.018);box(g,.012,h,.015,0xc4e4f7,0,h/2,-.03);}
// A foldable editorial pledge card, printed on procedural paper.
const pledge=hinge(0,2.65,0,.08);
const card=document.createElement('canvas');card.width=2048;card.height=1024;const pc=card.getContext('2d');pc.fillStyle='#fff3e5';pc.fillRect(0,0,2048,1024);pc.fillStyle='#174b70';pc.fillRect(0,0,2048,24);pc.fillRect(0,1000,2048,24);pc.textAlign='center';pc.fillStyle='#174b70';pc.font='bold 148px Georgia';pc.fillText('Protect our ocean',1024,205);pc.font='bold 112px "Microsoft YaHei", sans-serif';pc.fillText('守护蔚蓝',1024,355);pc.fillStyle='#367fb8';pc.fillRect(824,405,400,6);pc.fillStyle='#174b70';pc.font='bold 76px "Microsoft YaHei", sans-serif';pc.fillText('减少一次性塑料 · 尊重海洋生物',1024,550);pc.fillText('负责任地选择海产品 · 参与海岸清洁',1024,665);pc.fillStyle='#a34b69';pc.font='italic 76px Georgia';pc.fillText('Every small action matters.',1024,850);
const ct=new T.CanvasTexture(card);ct.colorSpace=T.SRGBColorSpace;ct.anisotropy=renderer.capabilities.getMaxAnisotropy();const cm=new T.MeshBasicMaterial({map:ct,side:T.DoubleSide,toneMapped:false});box(pledge,4.65,2.325,.025,0xfff3e5,0,1.1625,0);const cp=new T.Mesh(new T.PlaneGeometry(4.63,2.305),cm);cp.position.set(0,1.1625,.023);pledge.add(cp);
const protectFolds=folds.slice(protectStart);

// Closed hardcover, with original procedural foil-style cover artwork.
const cover=group(book,0,.45,0);
box(cover,4.85,.19,6.4,0x28658d,0,0,0);
box(cover,.18,.48,6.4,0x245577,-2.35,-.12,0);
const art=document.createElement('canvas');art.width=1000;art.height=1320;const acv=art.getContext('2d');
acv.fillStyle='#28658d';acv.fillRect(0,0,1000,1320);
for(let i=0;i<24000;i++){acv.fillStyle=`rgba(255,255,255,${rand()*.065})`;acv.fillRect(rand()*1000,rand()*1320,2,1);}
// Full-bleed editorial cover: generous typography and sweeping ocean currents.
const grad=acv.createLinearGradient(0,0,1000,1320);grad.addColorStop(0,'#174969');grad.addColorStop(1,'#367fb8');acv.fillStyle=grad;acv.fillRect(0,0,1000,1320);
acv.textAlign='left';acv.fillStyle='#fff3e5';acv.font='30px Georgia';acv.fillText('O C E A N   A T L A S',75,115);acv.font='150px Georgia';acv.fillText('The Blue',65,300);acv.fillText('Within.',65,450);acv.font='43px sans-serif';acv.fillText('蔚 蓝 之 境',78,535);
for(let k=0;k<8;k++){acv.beginPath();acv.moveTo(0,1320);acv.lineTo(0,870+k*55);acv.bezierCurveTo(260,650+k*55,650,1120+k*30,1000,770+k*58);acv.lineTo(1000,1320);acv.closePath();acv.fillStyle=['#80bce5','#367fb8','#c4e4f7','#589bc8'][k%4];acv.fill();}
acv.save();acv.translate(-120,-100);acv.scale(1.25,1.25);acv.fillStyle='#f8cbd5';acv.beginPath();acv.moveTo(225,730);acv.bezierCurveTo(220,565,455,590,655,695);acv.bezierCurveTo(710,715,735,625,800,610);acv.quadraticCurveTo(790,690,755,715);acv.quadraticCurveTo(805,725,820,770);acv.quadraticCurveTo(750,780,700,735);acv.bezierCurveTo(510,840,240,815,225,730);acv.fill();acv.fillStyle='#28658d';acv.beginPath();acv.arc(280,710,7,0,Math.PI*2);acv.fill();acv.restore();
acv.fillStyle='#fff3e5';acv.font='25px Georgia';acv.fillText('AN INTERACTIVE PAPER OCEAN',75,1240);acv.strokeStyle='#fff3e5';acv.lineWidth=2;acv.beginPath();acv.moveTo(75,145);acv.lineTo(925,145);acv.stroke();
const coverTex=new T.CanvasTexture(art);coverTex.colorSpace=T.SRGBColorSpace;const face=new T.Mesh(new T.PlaneGeometry(4.7,6.22),new T.MeshStandardMaterial({map:coverTex,roughness:1}));face.rotation.x=-Math.PI/2;face.position.y=.102;cover.add(face);cover.visible=false;
// Back board: original procedural artwork, facing upward when the book closes.
const backBoard=group(book);backBoard.visible=false;
box(backBoard,4.85,.19,6.4,0x28658d);
const ba=document.createElement('canvas');ba.width=1000;ba.height=1320;const bc=ba.getContext('2d');
const bg=bc.createLinearGradient(0,0,1000,1320);bg.addColorStop(0,'#174969');bg.addColorStop(1,'#367fb8');bc.fillStyle=bg;bc.fillRect(0,0,1000,1320);
bc.fillStyle='#fff3e5';bc.textAlign='center';bc.font='30px Georgia';bc.fillText('O C E A N   A T L A S',500,120);bc.font='110px Georgia';bc.fillText('Our Blue',500,310);bc.fillText('Future.',500,430);bc.font='48px sans-serif';bc.fillText('蔚 蓝 未 来',500,530);
for(let k=0;k<7;k++){bc.beginPath();bc.moveTo(0,1320);bc.lineTo(0,850+k*65);bc.bezierCurveTo(330,620+k*65,660,1100+k*25,1000,740+k*65);bc.lineTo(1000,1320);bc.closePath();bc.fillStyle=['#80bce5','#367fb8','#c4e4f7','#589bc8'][k%4];bc.fill();}
bc.fillStyle='#f8cbd5';bc.beginPath();bc.ellipse(500,705,82,82,0,0,Math.PI*2);bc.fill();bc.fillStyle='#fff3e5';bc.font='32px Georgia';bc.fillText('Every small action matters.',500,600);bc.font='26px Georgia';bc.fillText('THE BLUE WITHIN  /  END',500,1250);
const bt=new T.CanvasTexture(ba);bt.colorSpace=T.SRGBColorSpace;const bf=new T.Mesh(new T.PlaneGeometry(4.7,6.22),new T.MeshBasicMaterial({map:bt}));bf.rotation.x=Math.PI/2;bf.rotation.z=Math.PI;bf.position.y=-.102;backBoard.add(bf);
let ending=false;
const endView={position:new T.Vector3(-4,17,10),target:new T.Vector3(-2.42,.35,0),zoom:1.48};
function backPose(t){const a=Math.PI*t,c=Math.cos(a),sn=Math.sin(a),y=T.MathUtils.lerp(-.17,.48,t);const r=leaves[1].pivot;r.rotation.z=a;r.position.y=y;r.children[0].visible=false;backBoard.visible=true;backBoard.rotation.z=a;backBoard.position.set(2.45*c+.12*sn,y+2.45*sn-.12*c,0);}
function animateEnd(close,target=4){if(busy)return;coverMoving=true;lock(true);orbit.enabled=false;$('intro').disabled=true;if(!close){showChapter(target);apply(0);folds.forEach(f=>f.g.visible=false);}const active=[whaleFolds,dreamFolds,gardenFolds,firstFolds,protectFolds][chapter];const from=captureView(),to=close?endView:readView,initial=state.v,p={u:0};gsap.killTweensOf(state);gsap.to(p,{u:1,duration:2.5,ease:'sine.inOut',onUpdate:()=>{const u=p.u;backPose(close?T.MathUtils.smoothstep(u,.30,1):1-T.MathUtils.smoothstep(u,0,.70));blendView(from,to,u);const q=close?1-T.MathUtils.smoothstep(u,0,.30):T.MathUtils.smoothstep(u,.70,1);apply((close?initial:100)*q);active.forEach(f=>f.g.visible=q>0.001);},onComplete:()=>{coverMoving=false;orbit.enabled=true;orbit.update();ending=close;if(close){$('chapterNum').textContent='EPILOGUE';$('chapterTitle').textContent='蔚蓝未来';$('chapterDesc').textContent='愿每一次翻阅，都成为守护海洋的开始。';$('chapterNote').textContent='06 — OUR BLUE FUTURE';$('fact').hidden=true;$('intro').hidden=false;$('intro').textContent='返回封面 →';$('intro').disabled=false;busy=false;$('toc').disabled=false;}else{backBoard.visible=false;leaves[1].pivot.children[0].visible=true;showChapter(target);apply(100);$('intro').hidden=true;$('fact').hidden=false;lock(false);}}});chime();}
let opening=false,coverMoving=false;
// A continuous reversible hardcover motion. The front page block travels with the board.
const frontStack=leaves[0].pivot;
frontStack.children[0].visible=false; // the moving hardcover replaces this duplicate board
const coverView={position:new T.Vector3(4,17,10),target:new T.Vector3(2.42,.35,0),zoom:1.48};
const readView={position:new T.Vector3(8,11,17),target:new T.Vector3(0,1,0),zoom:1};
function coverPose(t){
 const angle=Math.PI*t, c=Math.cos(angle), sn=Math.sin(angle);
 const spineY=T.MathUtils.lerp(.48,-.17,t);
 frontStack.visible=true;frontStack.rotation.z=angle-Math.PI;frontStack.position.y=spineY;
 cover.visible=true;cover.rotation.z=angle;
 cover.position.set(2.42*c-.12*sn,spineY+2.42*sn+.12*c,0);
}
function captureView(){return {position:camera.position.clone(),target:orbit.target.clone(),zoom:camera.zoom};}
function blendView(a,b,t){camera.position.lerpVectors(a.position,b.position,t);orbit.target.lerpVectors(a.target,b.target,t);camera.zoom=T.MathUtils.lerp(a.zoom,b.zoom,t);camera.updateProjectionMatrix();camera.lookAt(orbit.target);}
function viewCover(t){blendView(readView,coverView,t);orbit.update();}
function intro(){opening=true;showChapter(3);apply(0);folds.forEach(f=>f.g.visible=false);coverPose(0);viewCover(1);$('intro').hidden=false;$('intro').disabled=false;$('intro').textContent='打开绘本 →';$('chapterNum').textContent='PROLOGUE';$('chapterTitle').textContent='蔚蓝之境';$('chapterDesc').textContent='翻开书页，进入一片纸上蔚蓝。';$('chapterNote').textContent='00 — THE BLUE WITHIN';$('fact').hidden=true;lock(true);orbit.enabled=true;}
function animateCover(isOpen,target=3){
 coverMoving=true;
 gsap.killTweensOf(state);lock(true);orbit.enabled=false;$('intro').disabled=true;
 const from=captureView(),to=isOpen?readView:coverView,initial=state.v,progress={u:0};
 if(isOpen){showChapter(target);apply(0);folds.forEach(f=>f.g.visible=false);}
 const active=[whaleFolds,dreamFolds,gardenFolds,firstFolds,protectFolds][chapter];
 gsap.to(progress,{u:1,duration:2.5,ease:'sine.inOut',onUpdate:()=>{
  const u=progress.u,t=isOpen?T.MathUtils.smoothstep(u,0,.70):1-T.MathUtils.smoothstep(u,.30,1);
  coverPose(t);blendView(from,to,u);
  // The board leads in both directions; the paper follows with its own timing.
  // Closing finishes the paper fold before the board reaches the page block.
  const q=isOpen?T.MathUtils.smoothstep(u,.70,1):1-T.MathUtils.smoothstep(u,0,.30);
  apply((isOpen?100:initial)*q);
  active.forEach(f=>f.g.visible=q>0.001);
 },onComplete:()=>{
  coverMoving=false;orbit.enabled=true;orbit.update();
  if(isOpen){opening=false;$('intro').hidden=true;$('intro').disabled=false;$('fact').hidden=false;showChapter(target);apply(100);lock(false);$('backChapter').disabled=target===3;}
  else intro();
 }});chime();
}
function openCover(){if(!opening||$('intro').disabled)return;animateCover(true);}
function closeCover(){if(opening||busy||ending)return;animateCover(false);}
function returnToFront(){if(busy||coverMoving||!ending)return;ending=false;backPose(0);backBoard.visible=false;leaves[1].pivot.children[0].visible=true;intro();}
$('intro').onclick=()=>ending?returnToFront():openCover();$('closeBook').onclick=closeCover;
let chapter=0;const chapterData=[{title:'温柔的巨人',num:'III',note:'03 — THE GENTLE GIANT',desc:'在蔚蓝深处，每一次呼吸都是生命的回响。',link:'探索鲸鱼的秘密 ↗',fact:'鲸鱼是哺乳动物，需要浮上海面呼吸。'},{title:'海洋之梦',num:'IV',note:'04 — OCEAN DREAM',desc:'在轻柔的洋流中，生命如梦般漂游。',link:'探索水母与魔鬼鱼 ↗',fact:'水母没有骨骼，魔鬼鱼用宽大的胸鳍游动。章鱼拥有八条腕。'},{title:'珊瑚花园',num:'II',note:'02 — CORAL GARDEN',desc:'在珊瑚的枝叶之间，生命寻找自己的家园。',link:'探索海马与海龟 ↗',fact:'海马由雄性孕育幼体；海龟需要浮上海面呼吸。珊瑚礁为许多海洋生物提供栖息地。'},{title:'初见蔚蓝',num:'I',note:'01 — FIRST BLUE',desc:'循着海浪的方向，与自由游动的生命初次相遇。',link:'探索海豚的秘密 ↗',fact:'海豚是海洋哺乳动物，需要浮上海面呼吸。许多海豚利用回声定位寻找猎物与感知环境。'},{title:'守护蔚蓝',num:'V',note:'05 — PROTECT OUR OCEAN',desc:'每一次小小的选择，都能为海洋留下一份希望。',link:'从今天开始守护海洋 ↗',fact:'减少一次性塑料，妥善处理垃圾；观赏海洋生物时保持距离，不触碰珊瑚；选择来源可靠的可持续海产品，参与安全的海岸清洁活动。'}];
function showChapter(n){chapter=n;whaleFolds.forEach(f=>f.g.visible=n===0);dreamFolds.forEach(f=>f.g.visible=n===1);gardenFolds.forEach(f=>f.g.visible=n===2);firstFolds.forEach(f=>f.g.visible=n===3);protectFolds.forEach(f=>f.g.visible=n===4);const d=chapterData[n];$('chapterTitle').textContent=d.title;$('chapterNum').textContent='CHAPTER '+d.num;$('chapterDesc').textContent=d.desc;$('fact').textContent=d.fact;$('chapterNote').textContent=d.note;for(const id of ['chapterTitle','chapterDesc','fact']){const el=$(id);el.classList.remove('chapter-enter');void el.offsetWidth;el.classList.add('chapter-enter');}$('turn').textContent='下一章节 →';$('backChapter').disabled=n===3;$('turn').disabled=false;if(n===4)$('turn').textContent='翻至封底 →';}
// Flexible leaf: integrate local tangent angles along the width, keeping the spine fixed.
const turn=group(book,0,.58,0), W=4.60,D=6.04,N=80;
const pg=new T.PlaneGeometry(W,D,N,24);pg.rotateX(-Math.PI/2);pg.translate(W/2,0,0);
const base=pg.attributes.position.array.slice();
const leaf=mesh(pg,0xfff3e5,turn);leaf.frustumCulled=false;
const edge=group(turn);const edgeGeo=new T.BufferGeometry();edgeGeo.setAttribute('position',new T.BufferAttribute(new Float32Array((N+1)*2*3),3));const border=new T.LineSegments(edgeGeo,new T.LineBasicMaterial({color:0x80bce5}));edge.add(border);
function curlPage(t){const a=Math.PI*t, bend=.72*Math.sin(Math.PI*t), xs=[0],ys=[0];for(let i=1;i<=N;i++){const u=(i-.5)/N,theta=a+bend*Math.sin(Math.PI*u);xs[i]=xs[i-1]+W/N*Math.cos(theta);ys[i]=ys[i-1]+W/N*Math.sin(theta)}const pos=pg.attributes.position;for(let i=0;i<pos.count;i++){const u=Math.max(0,Math.min(N,base[i*3]/W*N)),j=Math.min(N-1,Math.floor(u)),f=u-j;pos.setXYZ(i,T.MathUtils.lerp(xs[j],xs[j+1],f),T.MathUtils.lerp(ys[j],ys[j+1],f),base[i*3+2]);}pos.needsUpdate=true;pg.computeVertexNormals();const ep=edgeGeo.attributes.position;for(let i=0;i<=N;i++){ep.setXYZ(i*2,xs[i],ys[i]+.006,-D/2);ep.setXYZ(i*2+1,xs[i],ys[i]+.006,D/2)}ep.needsUpdate=true;edgeGeo.computeBoundingSphere();}
turn.visible=false;let turned=false,busy=false;let state={v:100}, motion={t:0};
const smooth=t=>t*t*(3-2*t);
// Staggered folds with curved timing; preserve each paper's original orientation.
// Keep the open artwork unchanged; nest folded paper toward the middle of the spread.
for(const [i,f] of folds.entries()){
 f.baseY=f.g.position.y; f.baseZ=f.g.position.z; f.baseAngle=f.g.rotation.y;
 f.dir=f.baseZ>=0?1:-1;
 f.rank=i; f.surfaces=[];
 if(i<7 || f.g.userData.flatten) f.g.traverse(m=>{if(m.isMesh){const p=m.geometry.attributes.position;f.surfaces.push({m,base:p.array.slice()});}});
 f.delay=i<7?.12+(6-i)*.025:f.g===whale?0:.06+(i%5)*.025;
}
function apply(v){
 state.v=v;$('fold').value=v;$('percent').textContent=Math.round(v)+'%';
 const close=1-v/100;
 for(const f of folds){
  const t=T.MathUtils.clamp((close-f.delay)/(1-f.delay),0,1);
  const q=t*t*(3-2*t);
  f.g.rotation.x=-f.dir*q*Math.PI/2;
  // Small vertical separation for the stacked cardstock, with no scaling.
  f.g.position.y=f.baseY+q*(.025+(f.rank%12)*.009);
  if(f.lastQ===q)continue;f.lastQ=q;
  for(const {m,base} of f.surfaces){const p=m.geometry.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,base[j*3+2]*(1-q*.96));p.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();}
 }
}
function lock(on){busy=on;$('toc').disabled=coverMoving||(on&&!opening&&!ending);for(const id of ['turn','backChapter','fold','prev','next','closeBook'])$(id).disabled=on||(turned&&id!=='turn');}
function pageTurn(direction=1,direct=null){if(busy||ending||opening)return;if(direct===null&&chapter===4&&direction===1){animateEnd(true);return;}const order=[3,2,0,1,4],index=order.indexOf(chapter),target=direct??order[index+direction];if(target===undefined||target===chapter)return;gsap.killTweensOf(state);lock(true);motion.t=direction>0?0:1;curlPage(motion.t);const tl=gsap.timeline({onComplete:()=>{turn.visible=false;lock(false);$('backChapter').disabled=chapter===3;$('turn').disabled=false;}});tl.to(state,{v:0,duration:.65,ease:'sine.inOut',onUpdate:()=>apply(state.v)});tl.call(()=>{folds.forEach(f=>f.g.visible=false);turn.visible=true;});tl.to(motion,{t:direction>0?1:0,duration:.85,ease:'sine.inOut',onUpdate:()=>curlPage(motion.t)});tl.call(()=>{showChapter(target);turn.visible=false;});tl.to(state,{v:100,duration:.65,ease:'sine.inOut',onUpdate:()=>apply(state.v)});chime();}
$('toc').onclick=()=>{if(!coverMoving&&(!busy||opening))$('tocPanel').showModal();};
$('tocPanel').addEventListener('click',e=>{const b=e.target.closest('[data-chapter]');if(!b)return;const n=Number(b.dataset.chapter);$('tocPanel').close();if(coverMoving)return;if(opening){animateCover(true,n);return;}if(ending){animateEnd(false,n);return;}if(busy||n===chapter)return;const order=[3,2,0,1,4];pageTurn(order.indexOf(n)>order.indexOf(chapter)?1:-1,n);});
$('turn').onclick=()=>pageTurn(1);$('backChapter').onclick=()=>pageTurn(-1);
function go(v){if(busy||turned||ending)return;gsap.killTweensOf(state);gsap.to(state,{v,duration:.65,ease:'sine.inOut',onUpdate:()=>apply(state.v)});chime()}
$('fold').oninput=e=>{gsap.killTweensOf(state);apply(+e.target.value)};$('prev').onclick=()=>go(0);$('next').onclick=()=>go(100);$('reset').onclick=()=>ending?(blendView(endView,endView,1),orbit.update()):opening?viewCover(1):orbit.reset();$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notice('当前浏览器不支持全屏，请使用浏览器全屏功能。');}};let dream=false;$('light').onclick=()=>{dream=!dream;document.body.style.background=dream?'#eee8f6':'#f8efe3';key.color.set(dream?0xf5d9ff:0xfff1df);hemi.color.set(dream?0xc3d9ff:0xfff7ed);$('light').setAttribute('aria-pressed',String(dream));$('light').setAttribute('aria-label',dream?'切换阳光光照':'切换梦幻光照');$('lightMode').textContent=dream?'梦幻光照':'阳光光照';$('lightHint').textContent=dream?'点击切换阳光光照':'点击切换梦幻光照'};// Ocean soundscape: synthesized locally, no media downloads.
let audio=false,ac,master,ambience,music,fx,noiseBuffer,timer,beat=0;
function noise(seconds){const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*seconds),ac.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){last=.97*last+.03*(Math.random()*2-1);d[i]=last*5;}return b;}
function initAudio(){if(ac)return;ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=0;master.connect(ac.destination);ambience=ac.createGain();music=ac.createGain();fx=ac.createGain();ambience.gain.value=.25;music.gain.value=.20;fx.gain.value=.30;for(const g of [ambience,music,fx])g.connect(master);noiseBuffer=noise(5);const sea=ac.createBufferSource();sea.buffer=noiseBuffer;sea.loop=true;const low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=650;const swell=ac.createGain();swell.gain.value=.38;sea.connect(low).connect(swell).connect(ambience);sea.start();const lfo=ac.createOscillator(),depth=ac.createGain();lfo.frequency.value=.13;depth.gain.value=.22;lfo.connect(depth).connect(swell.gain);lfo.start();const deep=ac.createOscillator(),dg=ac.createGain();deep.type='sine';deep.frequency.value=55;dg.gain.value=.035;deep.connect(dg).connect(ambience);deep.start();}
const chords=[[130.81,196,261.63,329.63],[110,164.81,220,261.63],[87.31,130.81,174.61,220],[98,146.83,196,293.66]];
function tone(freq,t,len,level){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.65);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(music);o.start(t);o.stop(t+len+.02);}
function phrase(){if(!audio)return;const t=ac.currentTime+.04,c=chords[beat++%chords.length];c.forEach((f,i)=>tone(f,t+i*.19,4.8,.045));tone(c[2]*2,t+1.3,2.5,.025);}
function chime(){if(!audio||!ac)return;const t=ac.currentTime;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noiseBuffer;f.type='bandpass';f.frequency.setValueAtTime(1100,t);f.frequency.exponentialRampToValueAtTime(2700,t+.22);f.Q.value=.7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.38,t+.09);g.gain.exponentialRampToValueAtTime(.001,t+.65);n.connect(f).connect(g).connect(fx);n.start(t,Math.random()*3,.7);}
$('sound').onclick=async()=>{try{initAudio();await ac.resume();audio=!audio;master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(audio?Number($('volume').value)/100:0,ac.currentTime,.18);$('sound').setAttribute('aria-pressed',String(audio));$('soundLabel').textContent=audio?'海洋之声 · 开':'海洋之声 · 关';clearInterval(timer);if(audio){phrase();timer=setInterval(phrase,4200);}}catch(e){$('soundLabel').textContent='音频不可用';console.warn(e);}};
$('volume').oninput=()=>{if(ac&&audio)master.gain.setTargetAtTime(Number($('volume').value)/100,ac.currentTime,.08);};
window.addEventListener('keydown',e=>{if(e.target.closest('input,button,dialog,textarea,select')||$('tocPanel').open||busy)return;if(e.key==='Enter'&&e.target===document.body){pageTurn();return;}if(e.key==='ArrowLeft')go(0);if(e.key==='ArrowRight')go(100)});function resize(){let w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;let a=w/h,half=Math.max(5.0,7.3/a);camera.left=-half*a;camera.right=half*a;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();renderer.setSize(w,h)}new ResizeObserver(resize).observe(stage);resize();intro();renderer.render(scene,camera);requestAnimationFrame(()=>{const loading=$('loading');loading.classList.add('ready');setTimeout(()=>{loading.hidden=true},400);});renderer.setAnimationLoop(()=>{if(document.hidden)return;if(orbit.enabled)orbit.update();renderer.render(scene,camera)});
function notice(message){const el=$('status');el.textContent=message;el.hidden=false;clearTimeout(notice.timer);notice.timer=setTimeout(()=>el.hidden=true,3500);}
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();notice('图形渲染暂时中断，请稍候或刷新网页。');});
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'退出全屏':'全屏';});

