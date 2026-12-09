/* Original wound-yarn model and the interactive opening. Three.js, no model downloads. */
window.createManmanYarn=function(T){
 const yarn=new T.Group(),textureSize=128,data=new Uint8Array(textureSize*64*4);
 let seed=731;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<64;y++)for(let x=0;x<textureSize;x++){const k=(y*textureSize+x)*4,v=Math.max(0,Math.min(255,128+38*Math.sin(x*.64+y*.9)+18*Math.sin(x*2.1-y*.7)+(rand()-.5)*38));data[k]=data[k+1]=data[k+2]=v;data[k+3]=255;}
 const bump=new T.DataTexture(data,textureSize,64);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.magFilter=bump.minFilter=T.LinearFilter;bump.repeat.set(125,2);bump.needsUpdate=true;
 const shades=[0xc7ae8b,0xbda17e,0xd1b998,0x30478c];
 const mats=shades.map(color=>new T.MeshPhysicalMaterial({color,roughness:.86,metalness:0,sheen:.8,sheenColor:0xf3dcc0,sheenRoughness:.8,envMapIntensity:.22,bumpMap:bump,bumpScale:.008}));
 const core=new T.Mesh(new T.SphereGeometry(1.27,64,40),new T.MeshStandardMaterial({color:0x9d7f5d,roughness:1,envMapIntensity:.1}));core.castShadow=core.receiveShadow=true;yarn.add(core);
 class Winding extends T.Curve{
  constructor(i){super();this.i=i;this.turns=i===12?2.4:18+(i%3);this.q=new T.Quaternion().setFromEuler(new T.Euler(i*1.71,i*2.399,.37+i*.71));}
  getPoint(t,target=new T.Vector3()){
   const i=this.i,lat=(i===12?-.28:i<3?-.88:-.46)+(i===12?.56:i<3?1.76:.92)*t,angle=t*Math.PI*2*this.turns+i*.47,r=1.30+i*.010+.006*Math.sin(angle*2+i),ring=Math.sqrt(1-lat*lat);
   return target.set(ring*Math.cos(angle),lat,ring*Math.sin(angle)).multiplyScalar(r).applyQuaternion(this.q);
  }
 }
 const fuzz=[];let triangles=0;
 for(let i=0;i<13;i++){
  const curve=new Winding(i),geo=new T.TubeGeometry(curve,Math.ceil(curve.turns*76),i===12?.029:.036,10,false),mesh=new T.Mesh(geo,mats[i===12?3:i%3]);mesh.castShadow=mesh.receiveShadow=true;yarn.add(mesh);triangles+=geo.index.count/3;
  for(let j=0;j<150;j++){const t=rand(),p=curve.getPoint(t),out=p.clone().normalize(),tangent=curve.getTangent(t);p.addScaledVector(out,.025+rand()*.009);const end=p.clone().addScaledVector(out,.014+rand()*.026).addScaledVector(tangent,(rand()-.5)*.035);fuzz.push(...p.toArray(),...end.toArray());}
 }
 for(let i=0;i<2200;i++){const z=rand()*2-1,a=rand()*Math.PI*2,r=Math.sqrt(1-z*z),out=new T.Vector3(r*Math.cos(a),z,r*Math.sin(a)),p=out.clone().multiplyScalar(1.44+rand()*.012),end=p.clone().addScaledVector(out,.012+rand()*.025);end.x+=(rand()-.5)*.015;end.y+=(rand()-.5)*.015;fuzz.push(...p.toArray(),...end.toArray());}
 const fuzzGeo=new T.BufferGeometry();fuzzGeo.setAttribute('position',new T.Float32BufferAttribute(fuzz,3));yarn.add(new T.LineSegments(fuzzGeo,new T.LineBasicMaterial({color:0x94816b,transparent:true,opacity:.24,depthWrite:false})));
 yarn.userData={triangles,fibers:fuzz.length/6,materials:mats};return yarn;
};

window.createManmanYarnField=function({T,scene,camera,canvas,material,reduce,key,wake}){
 const root=new T.Group();scene.add(root);const yarn=createManmanYarn(T);root.add(yarn);
 key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:30});key.shadow.bias=-.0003;key.shadow.normalBias=.018;
 const labels=[...document.querySelectorAll('.field-project')],nodes=projects.map((p,i)=>{const mesh=new T.Mesh(new T.SphereGeometry(1,36,24),material(p.id)),r=[.30,.34,.28,.26,.29][i];mesh.scale.setScalar(r);root.add(mesh);return {id:p.id,mesh,pos:new T.Vector3(),vel:new T.Vector3(),r,label:labels[i]};});
 const layouts={wide:[[.55,.24],[.88,.30],[.91,.68],[.51,.75],[.78,.83]],small:[[.20,.56],[.83,.50],[.85,.75],[.20,.78],[.63,.82]]};
 const lineGeo=new T.BufferGeometry();lineGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(192*3),3));const line=new T.Line(lineGeo,new T.LineBasicMaterial({color:0x9c8870,transparent:true,opacity:.52,depthWrite:false}));root.add(line);
 const tailGeo=new T.BufferGeometry(),tail=new T.Line(tailGeo,new T.LineBasicMaterial({color:0x3b51a0,transparent:true,opacity:.68}));root.add(tail);
 const shadow=new T.Mesh(new T.PlaneGeometry(5.8,1.6),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uOpacity:{value:.12}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float uOpacity;void main(){vec2 p=(vUv-.5)*vec2(1.,2.5);float a=exp(-dot(p,p)*15.)*uOpacity;gl_FragColor=vec4(.3,.26,.2,a);}'}));shadow.position.z=-1.8;root.add(shadow);
 const ray=new T.Raycaster(),cursor=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,0,1),0),point=new T.Vector3(),sphere=new T.Sphere(),q=new T.Quaternion(),axis=new T.Vector3();
 const spin=new T.Vector3(0,.08,0),center=new T.Vector3(),pull=new T.Vector3(),pullVel=new T.Vector3(),projection=new T.Vector3();
 let dragging=null,captureTarget=null,previous=null,moved=0,hovered=null,selected=null,paused=false,seedLayout=0,streak=0,lastWheel=0,homeHeight=innerHeight,initialized=false,unwind=0;
 const speedFill=document.querySelector('.field-speed-fill'),speedText=document.querySelector('.field-speed-text'),hint=document.querySelector('.field-hint'),pullButton=document.getElementById('field-pull'),touchSurface=document.getElementById('yarn-touch');
 const bind=(event,handler,options)=>{canvas.addEventListener(event,handler,options);touchSurface.addEventListener(event,handler,options)};
 const mobile=()=>innerWidth<=800;const isHome=()=>scrollY<homeHeight-innerHeight*.16&&!document.getElementById('project-dialog').open;
 function mousePoint(e){cursor.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(cursor,camera);ray.ray.intersectPlane(plane,point);return point;}
 function hit(e){mousePoint(e);sphere.center.copy(center).add(root.position);sphere.radius=1.55*(mobile()?.87:1.28);if(ray.ray.intersectSphere(sphere,new T.Vector3()))return 'yarn';let closest=null,best=Infinity;for(const n of nodes){sphere.center.copy(n.pos).add(root.position);sphere.radius=n.r+.14;const p=ray.ray.intersectSphere(sphere,new T.Vector3());if(p&&p.z<best){best=p.z;closest=n;}}return closest;}
 function select(id){window.manmanExplorer?.select(id);}
 bind('pointerdown',e=>{if(!isHome())return;const target=hit(e);if(!target)return;dragging=target;previous={x:e.clientX,y:e.clientY};moved=0;captureTarget=e.currentTarget;captureTarget.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';});
 bind('pointermove',e=>{if(!isHome())return;const target=hit(e);if(dragging){const dx=e.clientX-previous.x,dy=e.clientY-previous.y;moved+=Math.hypot(dx,dy);if(dragging==='yarn'){spin.y+=dx*.035;spin.x+=dy*.035;pullVel.x+=dx*.0018;pullVel.y-=dy*.0018;}else{dragging.pos.copy(point).sub(root.position);dragging.vel.set((dx/innerWidth)*(camera.right-camera.left)*15,(-dy/innerHeight)*(camera.top-camera.bottom)*15,0);}previous={x:e.clientX,y:e.clientY};wake();return;}
  canvas.style.cursor=target?'grab':'default';if(target==='yarn'&&previous&&e.pointerType==='mouse'){spin.y+=(e.clientX-previous.x)*.006;spin.x+=(e.clientY-previous.y)*.006;wake();}previous={x:e.clientX,y:e.clientY};if(hovered!==target){hovered=target;hint.textContent=target==='yarn'?'拨动、拖拽，或在毛线团上滚动。':target?'点击线头，打开这个想法。':'五个线头，五种看世界的方法。';}
 });
 function release(e){if(!dragging)return;if(dragging!=='yarn'&&moved<7)select(dragging.id);if(e&&captureTarget?.hasPointerCapture(e.pointerId))captureTarget.releasePointerCapture(e.pointerId);dragging=null;captureTarget=null;previous=null;canvas.style.cursor='grab';}
 bind('pointerup',release);bind('pointercancel',()=>{dragging=null;previous=null});canvas.addEventListener('lostpointercapture',()=>{dragging=null;previous=null});bind('pointerleave',()=>{if(!dragging){previous=null;hovered=null}});
 bind('wheel',e=>{if(!isHome()||e.ctrlKey||hit(e)!=='yarn')return;e.preventDefault();if(paused)return;const now=performance.now();streak=now-lastWheel<420?Math.min(9,streak+1):0;lastWheel=now;const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1),amount=Math.min(1.5,Math.abs(delta)/100);spin.y+=Math.sign(delta)*amount*(.20+streak*.30);spin.x+=Math.sign(delta)*amount*.04;wake();},{passive:false});
 window.addEventListener('field-select',e=>{selected=e.detail;wake()});window.addEventListener('field-reset',()=>{spin.set(0,.08,0);pull.set(0,0,0);pullVel.set(0,0,0);seedLayout=0;selected=null;unwind=0;wake()});window.addEventListener('field-shuffle',()=>{seedLayout++;spin.y+=1.7;wake()});
 window.addEventListener('field-pause',e=>{paused=e.detail;if(paused)spin.set(0,0,0);wake()});window.addEventListener('field-nudge',()=>{spin.y+=1.5;spin.x+=.35;wake()});
 let pullActive=false;pullButton.addEventListener('pointerdown',e=>{if(!isHome())return;e.preventDefault();pullActive=true;pullButton.setPointerCapture(e.pointerId);});pullButton.addEventListener('pointermove',e=>{if(!pullActive)return;mousePoint(e);pull.copy(point).sub(root.position).sub(center);pull.clampLength(0,2);spin.y+=.10;wake()});for(const event of ['pointerup','pointercancel','lostpointercapture'])pullButton.addEventListener(event,()=>{pullActive=false});
 function update(dt,t,sy,height){homeHeight=height;root.visible=sy<height;document.body.classList.toggle('in-yarn-field',root.visible);document.querySelector('.field-annotations').style.visibility=root.visible?'visible':'hidden';if(!root.visible)return;
  const small=mobile(),worldW=camera.right-camera.left,worldH=camera.top-camera.bottom,cy=small?.65:.49,cx=small?.55:.72,scale=small?.87:1.28;
  root.position.y=sy/innerHeight*worldH;center.set((cx-.5)*worldW,(.5-cy)*worldH,0);
  const damp=1-Math.exp(-dt*7);if(!pullActive){pullVel.addScaledVector(pull,-dt*30);pullVel.multiplyScalar(Math.exp(-dt*8));pull.addScaledVector(pullVel,dt);}
  yarn.position.copy(center).addScaledVector(pull,.13);yarn.scale.setScalar(scale);shadow.position.set(center.x,center.y-1.9*scale,-1.8);shadow.scale.setScalar(small?.78:1);projection.copy(yarn.position).add(root.position).project(camera);const diameter=3.10*scale/worldH*innerHeight;touchSurface.style.width=touchSurface.style.height=diameter+'px';touchSurface.style.transform=`translate3d(${(projection.x*.5+.5)*innerWidth}px,${(-projection.y*.5+.5)*innerHeight+sy}px,0)`;
  spin.clampLength(0,reduce.matches?2:14);if(!paused&&!reduce.matches){const length=spin.length();if(length>.001){axis.copy(spin).multiplyScalar(1/length);q.setFromAxisAngle(axis,length*dt);yarn.quaternion.premultiply(q);}if(!dragging){spin.multiplyScalar(Math.exp(-dt*.7));spin.y+=(.075-spin.y)*(1-Math.exp(-dt*.03));}}
  const activity=Math.min(1,spin.length()/8);unwind+=(activity-unwind)*(1-Math.exp(-dt*2.2));if(speedFill)speedFill.style.transform=`scaleX(${activity})`;if(speedText)speedText.textContent=paused?'暂时停一停':activity>.6?'想法，正在散开。':activity>.14?'越转，越有灵感。':'慢慢转，想法会松开。';
  const layout=small?layouts.small:layouts.wide;
  nodes.forEach((n,i)=>{let [u,v]=layout[(i+seedLayout)%5];const target=new T.Vector3((u-.5)*worldW,(.5-v)*worldH,.18+Math.sin(i*2)*.12);target.sub(center).multiplyScalar(1+unwind*.16).add(center);if(!reduce.matches){target.x+=Math.sin(t*.3+i*2)*.04;target.y+=Math.sin(t*.4+i*1.3)*.06;}target.addScaledVector(pull,.22);if(!initialized){n.pos.copy(target)}if(dragging!==n){n.vel.addScaledVector(target.sub(n.pos),dt*32);n.vel.multiplyScalar(Math.exp(-dt*8));n.pos.addScaledVector(n.vel,dt);}n.mesh.position.copy(n.pos);const selectedScale=selected===n.id?1.17:1;n.mesh.scale.lerp(new T.Vector3(n.r*selectedScale,n.r*selectedScale,n.r*selectedScale),damp);n.mesh.rotation.y=Math.sin(t*.14+i)*.14;n.mesh.material.color.setHex(selected&&selected!==n.id?0xd5d9d4:0xffffff);projection.copy(n.pos).add(root.position).project(camera);const x=(projection.x*.5+.5)*innerWidth,y=(-projection.y*.5+.5)*innerHeight+sy+n.r/worldH*innerHeight+11;n.label.style.transform=`translate3d(${x}px,${y}px,0)`;});initialized=true;
  const pullPos=center.clone().add(new T.Vector3(-1.64*scale,-.6*scale,.1)).add(pull);projection.copy(pullPos).add(root.position).project(camera);pullButton.style.transform=`translate3d(${(projection.x*.5+.5)*innerWidth}px,${(-projection.y*.5+.5)*innerHeight+sy}px,0)`;
  const pts=[new T.Vector3(-worldW*.58,-worldH*.24,-.4),pullPos.clone(),center.clone().add(new T.Vector3(-.5,1,-.4)),...nodes.map(n=>n.pos.clone().setZ(-.4)),new T.Vector3(worldW*.58,-worldH*.3,-.4)];const curve=new T.CatmullRomCurve3(pts,false,'catmullrom',.35),positions=lineGeo.attributes.position;for(let i=0;i<192;i++){const p=curve.getPoint(i/191);positions.setXYZ(i,p.x,p.y,p.z)}positions.needsUpdate=true;tailGeo.setFromPoints([yarn.position.clone().add(new T.Vector3(-.7,-.4,.3)),pullPos]);
  canvas.dataset.yarnSpeed=spin.length().toFixed(2);canvas.dataset.yarnTriangles=String(yarn.userData.triangles);canvas.dataset.yarnSelected=selected||'';
 }
 return {update};
};
