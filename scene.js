(()=>{
 const canvas=document.getElementById('portfolio-scene');
 function unavailable(){document.body.classList.add('webgl-unavailable');document.querySelector('.scene-unavailable').hidden=false;canvas.style.display='none'}
 if(!window.THREE){unavailable();return}
 const T=THREE,reduce=matchMedia('(prefers-reduced-motion: reduce)'),dialog=document.getElementById('project-dialog');
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}catch{unavailable();return}
 document.body.classList.add('webgl-ready');
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.15));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,4.5,-4.5,.1,100);camera.position.set(0,0,18);
 scene.add(new T.AmbientLight(0xe6e1f7,.48));const key=new T.DirectionalLight(0xffffff,2.4);key.position.set(-4,5,6);scene.add(key);const fill=new T.DirectionalLight(0xc9c4ed,.65);fill.position.set(5,-2,6);scene.add(fill);
 // A small local studio environment supplies genuine curved reflections.
 const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;const ec=envCanvas.getContext('2d');ec.fillStyle='#182127';ec.fillRect(0,0,1024,512);
 function softbox(x,y,w,h){const g=ec.createRadialGradient(x,y,2,x,y,w);g.addColorStop(0,'#ffffff');g.addColorStop(.25,'#e9f6ff');g.addColorStop(.55,'#9cacb5');g.addColorStop(1,'#182127');ec.fillStyle=g;ec.fillRect(x-w,y-h,w*2,h*2)}
 softbox(240,130,130,180);softbox(710,200,100,140);softbox(480,420,150,80);ec.fillStyle='#ffffff';ec.fillRect(190,80,20,130);ec.fillStyle='#b9ceda';ec.fillRect(680,150,65,16);
 const envTex=new T.CanvasTexture(envCanvas);envTex.mapping=T.EquirectangularReflectionMapping;envTex.colorSpace=T.SRGBColorSpace;const pmrem=new T.PMREMGenerator(renderer);const env=pmrem.fromEquirectangular(envTex).texture;scene.environment=env;envTex.dispose();pmrem.dispose();
 const loader=new T.TextureLoader(),maps={};
 for (const p of projects) {
  const source = p.texture ?? window.MANMAN_TEXTURES[p.id === 'film' ? 'film-2' : p.image];
  const texture = loader.load(source, loaded => loaded.dispatchEvent({type:'loaded'}));
  texture.colorSpace = T.SRGBColorSpace;
  maps[p.id] = texture;
 }
 const sphereGeo=new T.SphereGeometry(1,48,32),sphereMaps={};
 function globeMap(id){if(sphereMaps[id])return sphereMaps[id];const source=maps[id];const target=new T.Texture();target.colorSpace=T.SRGBColorSpace;target.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  function make(){if(!source.image?.complete)return;const img=source.image,c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),iw=img.naturalWidth,ih=img.naturalHeight,sz=Math.min(iw,ih);x.drawImage(img,(iw-sz)/2,(ih-sz)/2,sz,sz,512,0,512,512);x.save();x.translate(512,0);x.scale(-1,1);x.drawImage(img,(iw-sz)/2,(ih-sz)/2,sz,sz,0,0,512,512);x.restore();target.image=c;target.needsUpdate=true}
  if(source.image?.complete)make();else source.addEventListener('loaded',make);sphereMaps[id]=target;return target;
 }
 function material(id){return new T.MeshStandardMaterial({map:globeMap(id),color:0xffffff,metalness:.16,roughness:.12,envMapIntensity:1.25})}
 const yarnField=createManmanYarnField({T,scene,camera,canvas,material,reduce,key,wake});
 const phone=new T.Group();scene.add(phone);
 function rounded(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
 const outer=rounded(3.9,7.55,.65),inner=rounded(3.74,7.39,.57);outer.holes.push(inner);
 const ringGeo=new T.ExtrudeGeometry(outer,{depth:.16,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:.045,bevelThickness:.06,curveSegments:32});
 const glassMat=new T.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.035,transmission:.99,thickness:.14,ior:1.46,clearcoat:1,envMapIntensity:.85,transparent:true,opacity:.24,side:T.DoubleSide});
 const ring=new T.Mesh(ringGeo,glassMat);phone.add(ring);
 const face=new T.Mesh(new T.ShapeGeometry(rounded(3.59,7.27,.48),32),new T.MeshPhysicalMaterial({color:0xc6d9e5,roughness:.045,transmission:.9,thickness:.08,ior:1.4,envMapIntensity:.6,transparent:true,opacity:.025,depthWrite:false,side:T.DoubleSide}));face.position.z=.31;phone.add(face);
 const edge=new T.LineSegments(new T.EdgesGeometry(ringGeo,35),new T.LineBasicMaterial({color:0x82978b,transparent:true,opacity:.52}));phone.add(edge);
 const rimLightMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uSide:{value:1},uY:{value:0},uStrength:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vUv;uniform float uSide;uniform float uY;uniform float uStrength;
 void main(){vec2 p=(vUv-.5)*vec2(4.4,8.);vec2 q=abs(p)-vec2(1.30,3.125);float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.65;float rim=exp(-pow(d*48.,2.))+exp(-pow(d*10.,2.))*.13;float side=smoothstep(.15,1.45,p.x*uSide);float follow=.24+.76*exp(-pow((p.y-uY)*.65,2.));vec3 tint=mix(vec3(.68,.83,1.),vec3(1.,.90,.70),.72);gl_FragColor=vec4(tint*1.5,rim*side*follow*uStrength);}`});
 const rimLight=new T.Mesh(new T.PlaneGeometry(4.4,8.),rimLightMat);rimLight.position.z=.38;phone.add(rimLight);let lightStrength=0,lightY=0,lightSide=1;const lightMouse=new T.Vector2(10,10);

 const scanMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uMap:{value:maps.film},uTime:{value:0}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D uMap;uniform float uTime;varying vec2 vUv;
 void main(){vec2 uv=vUv;float t=uTime*.35;vec3 c=mix(vec3(.67,.77,.73),vec3(.94,.80,.59),smoothstep(.05,1.,uv.x));float sun=exp(-length((uv-vec2(.94,.75))*vec2(1.,.65))*3.);c+=vec3(.12,.10,.065)*sun;
 float lineX=.50+.23*sin(uv.y*7.+t)+.045*sin(uv.y*18.-t*.7);float thread=exp(-pow((uv.x-lineX)*140.,2.));c+=vec3(1.,.88,.62)*thread*.8;
 for(int i=0;i<3;i++){float k=float(i);vec2 center=vec2(.43+.15*sin(t*.55+k*2.),.21+k*.28+.025*sin(t+k));vec2 q=(uv-center)*vec2(1.,.57);float r=length(q);float edge=exp(-pow((r-.17-.009*sin(atan(q.y,q.x)*5.+t+k))*170.,2.));float film=exp(-r*r*30.);c+=vec3(.44,.59,.59)*film*.12+vec3(.9,.84,.68)*edge*.34;}float mask=smoothstep(0.,.035,uv.x)*(1.-smoothstep(.965,1.,uv.x))*smoothstep(0.,.025,uv.y)*(1.-smoothstep(.975,1.,uv.y));gl_FragColor=vec4(c,mask*.68);}`});
 const scan=new T.Mesh(new T.PlaneGeometry(3.4,6.9),scanMat);scan.position.z=-.04;phone.add(scan);
 for(const [x,y,len] of [[-2,1.6,.6],[-2,.5,.9],[2,1,.85]]){const side=new T.Mesh(new T.BoxGeometry(.045,len,.18),glassMat);side.position.set(x,y,.03);phone.add(side)}
 let labLayout=0,labLayoutTarget=0;window.addEventListener("lab-layout",e=>{labLayoutTarget=e.detail==="orbit"?1:0;if(reduce.matches){labLayout=labLayoutTarget;balls.forEach((b,i)=>{const angle=i/balls.length*Math.PI*2;b.pos.set(Math.cos(angle)*(labLayout?2.4:1.25),Math.sin(angle)*(labLayout?1.9:1.25),Math.sin(angle*2)*.2);b.mesh.position.copy(b.pos)})}wake()});
 const cluster=new T.Group();scene.add(cluster);const balls=[];
 const clusterRadii = {tree:.79, frog:.7, wine:.64, path:.63, film:.76, insta360:.60};
 for (const [id, radius] of Object.entries(clusterRadii)) {
  if (!maps[id]) continue;
  const mesh = new T.Mesh(sphereGeo, material(id));
  mesh.scale.setScalar(radius);
  mesh.userData.ballIndex = balls.length;
  cluster.add(mesh);
  balls.push({mesh, id, r:radius, pos:new T.Vector3(), vel:new T.Vector3()});
 }
 function reset(){balls.forEach((b,i)=>{const angle=i*2.399,bias=Math.sqrt(i)*.58;b.pos.set(Math.cos(angle)*bias,Math.sin(angle)*bias+.05,Math.sin(i*1.7)*.38);b.vel.set(Math.sin(i)*.12,Math.cos(i)*.12,Math.sin(i*3)*.08);b.mesh.position.copy(b.pos);b.cooldown=0});window.manmanSceneStats.resets++;}
 const island=new T.Mesh(new T.ShapeGeometry(rounded(.88,.19,.09)),new T.MeshStandardMaterial({color:0x25313e,roughness:.3}));island.position.set(0,3.2,.2);phone.add(island);
 const gesture=new T.Mesh(new T.ShapeGeometry(rounded(.9,.035,.017)),new T.MeshBasicMaterial({color:0xcadce7}));gesture.position.set(0,-3.22,.2);phone.add(gesture);
 const phoneIce=new T.Group();scene.add(phoneIce);phoneIce.add(phone);phone.scale.setScalar(1);
 const crystal=new T.Group();scene.add(crystal);
 const concept=new T.Mesh(sphereGeo,material('tree'));concept.scale.setScalar(1.17);crystal.add(concept);
 const secondIce=new T.Group(),secondConcept=new T.Mesh(sphereGeo,material('frog'));secondConcept.scale.setScalar(1.17);secondIce.add(secondConcept);scene.add(secondIce);const iceDisplays=[{ice:crystal,concept,id:'tree'},{ice:secondIce,concept:secondConcept,id:'frog'}];
 const iceRay=new T.Raycaster(),iceLocalRay=new T.Ray(),iceInverse=new T.Matrix4(),localSphere=new T.Sphere(new T.Vector3(),1.17);let iceWasHovered=false;const icePoint=new T.Vector3();
 document.documentElement.addEventListener('pointerleave',()=>lightMouse.set(10,10));
 const snowGeo=new T.BufferGeometry(),snowPositions=new Float32Array(210*3);for(let i=0;i<210;i++){snowPositions[i*3]=(Math.random()-.5)*28;snowPositions[i*3+1]=(Math.random()-.5)*16;snowPositions[i*3+2]=-2-Math.random()*5;}snowGeo.setAttribute('position',new T.BufferAttribute(snowPositions,3));const snow=new T.Points(snowGeo,new T.PointsMaterial({color:0xffffff,size:.018,transparent:true,opacity:.38,depthWrite:false}));scene.add(snow);
 const energy=new T.Group();scene.add(energy);
 const energyMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uPulse:{value:0}},vertexShader:'varying vec3 vN;varying vec3 vP;void main(){vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:`uniform float uTime;uniform float uPulse;varying vec3 vN;varying vec3 vP;
 void main(){vec3 n=normalize(vN);vec2 uv=n.xy;float t=uTime*1.45;float sum=0.;vec3 light=vec3(0.);for(int i=0;i<4;i++){float k=float(i);float a=k*1.5708+t*.28;float spread=.22+.32*sin(t*.72+k*1.1);vec2 pos=vec2(cos(a)*spread+.15*sin(t*1.1+k*.65),sin(a)*(.28+.20*cos(t*.85+k*.9)));float d=length(uv-pos);float blob=exp(-d*d/(.048+.010*sin(t+k)));sum+=blob;light+=blob*mix(vec3(.65,.86,1.),vec3(1.,.89,.69),.5+.5*sin(k*2.));}float rim=pow(1.-abs(n.z),4.);float spec=pow(max(0.,dot(n,normalize(vec3(-.5,.8,1.)))),65.);float glow=smoothstep(.10,.85,sum);vec3 c=light*1.5+vec3(.76,.86,.91)*rim*.35+spec*.55;float a=min(.96,.035+glow*.87+rim*.4+spec*.3);gl_FragColor=vec4(c*(1.+uPulse*.7),a);}`});
 const energySphere=new T.Mesh(sphereGeo,energyMat);energy.add(energySphere);
 const waveLines=[];for(let k=0;k<3;k++){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(257*3),3));const line=new T.Line(geo,new T.LineBasicMaterial({color:k===1?0xc3a578:0x738e7b,transparent:true,opacity:k===0?.32:.13,depthWrite:false}));energy.add(line);waveLines.push(line)}
 function wave(t){waveLines.forEach((line,k)=>{const a=line.geometry.attributes.position;for(let i=0;i<=256;i++){const theta=i/256*Math.PI*2,r=1+k*.006+.007*Math.sin(theta*11-t*2.4+k*.5)+.005*Math.sin(theta*19+t*1.8+k)+.003*Math.sin(theta*31-t*3.1);a.setXYZ(i,Math.cos(theta)*r,Math.sin(theta)*r,.02+k*.006)}a.needsUpdate=true})}

 const halo=new T.Mesh(new T.SphereGeometry(1.07,40,28),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,uniforms:{uTime:{value:0},uPulse:{value:0}},vertexShader:'varying vec3 vNormal;void main(){vNormal=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uTime;uniform float uPulse;varying vec3 vNormal;void main(){float rim=pow(1.-abs(vNormal.z),3.);float breath=.45+.2*sin(uTime*.8)+uPulse*.4;gl_FragColor=vec4(.45,.72,.9,rim*breath*.18);}'}));energy.add(halo);
 const glowPlane=new T.Mesh(new T.PlaneGeometry(3,3),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uTime:{value:0},uPulse:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uTime;uniform float uPulse;varying vec2 vUv;void main(){float r=length(vUv-.5);float a=exp(-r*r*30.)*(.035+.018*sin(uTime*.8)+uPulse*.06);gl_FragColor=vec4(.55,.75,.94,a);}'}));glowPlane.position.z=-.3;energy.add(glowPlane);
 iceDisplays[0].glow=energy;iceDisplays[1].glow=energy.clone();scene.add(iceDisplays[1].glow);
 // Reflections carry the sphere highlights; no extra transparent planes per ball.
 window.manmanSceneStats={ready:true,collisions:0,hoverRepulsions:0,drags:0,resets:0,phase:'home',texturedBalls:balls.length};reset();
 let pointerNear=false,hoverPoint=new T.Vector3();
 let height=9,w=innerWidth,h=innerHeight,drag=null,lastPointer=null,moved=0,hover=null,energyPulse=0,raf=0,lastTime=performance.now(),chapterId='tree';
 const ray=new T.Raycaster(),cursor=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,0,1),0),point=new T.Vector3(),mouse={x:0,y:0},sections=[];let anchors={};
 function measure(){w=innerWidth;h=innerHeight;height=w<=800?9.7:9;camera.left=-height*w/h/2;camera.right=height*w/h/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();renderer.setSize(w,h,false);anchors={homeHeight:document.getElementById('home').offsetHeight,orbTop:document.getElementById('orbs').offsetTop,orbHeight:document.getElementById('orbs').offsetHeight,contactTop:document.getElementById('contact').offsetTop};sections.length=0;document.querySelectorAll('.chapter').forEach(el=>sections.push({id:el.id,top:el.offsetTop,size:el.offsetHeight}));}
 function phase(){const y=scrollY;if(y<anchors.homeHeight-h*.35)return {kind:'home',p:0};if(y<anchors.orbTop+anchors.orbHeight-h*.55)return {kind:'orbs',p:0};for(const s of sections)if(y<s.top+s.size-h*.55)return {kind:'chapter',id:s.id,p:Math.max(0,Math.min(1,(y-s.top)/Math.max(1,s.size-h)))};if(y>anchors.contactTop-h*.55)return {kind:'contact',p:0};return {kind:'off',p:0};}
 function pointerAt(e,near=false){cursor.set(e.clientX/w*2-1,-e.clientY/h*2+1);ray.setFromCamera(cursor,camera);const direct=ray.intersectObjects(balls.map(b=>b.mesh),false)[0];if(direct||!near)return direct;
 plane.constant=0;ray.ray.intersectPlane(plane,point);const local=cluster.worldToLocal(point.clone());let best=null,score=Infinity;for(const b of balls){const dist=Math.hypot(local.x-b.pos.x,local.y-b.pos.y);if(dist<b.r+.16&&dist/b.r<score){score=dist/b.r;best={object:b.mesh}}}return best;}
 canvas.addEventListener('pointerdown',e=>{if(!['orbs','contact'].includes(phase().kind))return;const hit=pointerAt(e);if(!hit)return;drag=balls[hit.object.userData.ballIndex];plane.constant=-(drag.pos.z*cluster.scale.z+cluster.position.z);ray.ray.intersectPlane(plane,point);cluster.worldToLocal(point);lastPointer=point.clone();moved=0;canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';window.manmanSceneStats.drags++;});
 let previousHover=null,previousMouse=null;
 canvas.addEventListener('pointermove',e=>{if(scrollY<anchors.homeHeight)return;const hit=pointerAt(e,true);pointerNear=e.pointerType==='mouse';plane.constant=0;ray.ray.intersectPlane(plane,hoverPoint);cluster.worldToLocal(hoverPoint);
 if(!drag){canvas.style.cursor=hit?'grab':'default';hover=hit?.object||null;
 if(hit&&e.pointerType==='mouse'){const ball=balls[hit.object.userData.ballIndex];const speed=previousMouse?Math.hypot(e.clientX-previousMouse.x,e.clientY-previousMouse.y):0;
 if(previousHover!==ball&&ball.cooldown<=0&&speed>.08){const away=ball.pos.clone().sub(hoverPoint);away.z=0;if(away.length()<.1)away.set((e.clientX-(previousMouse?.x||e.clientX-1))*.04,( (previousMouse?.y||e.clientY+1)-e.clientY)*.04+.15,0);away.normalize();ball.vel.addScaledVector(away,Math.min(13,6.2+speed*.085));ball.cooldown=.32;window.manmanSceneStats.hoverRepulsions++;}previousHover=ball;
 }else previousHover=null;previousMouse={x:e.clientX,y:e.clientY};
 document.getElementById('orb-hint').textContent=hit?projects.find(p=>p.id===balls[hit.object.userData.ballIndex].id).name+' · 轻碰弹开，拖动探索':'轻碰单颗小球，弹开后回聚 · 点击查看作品';return;}
 ray.ray.intersectPlane(plane,point);cluster.worldToLocal(point);if(lastPointer){const delta=point.clone().sub(lastPointer);moved+=delta.length();drag.vel.copy(delta).multiplyScalar(18);drag.pos.copy(point);lastPointer.copy(point)}});
 canvas.addEventListener('pointerleave',()=>{pointerNear=false;hover=null;previousHover=null;previousMouse=null});
 function release(e){if(!drag)return;const id=drag.id;drag=null;lastPointer=null;canvas.style.cursor='grab';if(e&&canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(e&&e.type==='pointerup'&&moved<.09)openProject(id,document.querySelector(`.orb-links [data-project="${id}"]`));}
 canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',()=>{drag=null;lastPointer=null});canvas.addEventListener('lostpointercapture',()=>{drag=null;lastPointer=null});
 document.getElementById('reset-orbs').addEventListener('click',reset);window.addEventListener('energy-pulse',()=>{energyPulse=1});
 window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse.x=e.clientX/w-.5;mouse.y=e.clientY/h-.5;lightMouse.set(e.clientX/w*2-1,-e.clientY/h*2+1)}},{passive:true});
 function simulate(dt,t){if(reduce.matches)return;const limitX=camera.right*1.8,limitY=camera.top*1.8;for(const b of balls){if(b===drag)continue;b.cooldown=Math.max(0,(b.cooldown||0)-dt);// Damped spring: a = -omega^2*x - 2*zeta*omega*v.
 const omega=4.1,zeta=.72;const i=balls.indexOf(b),angle=i/balls.length*Math.PI*2;const target=new T.Vector3(Math.cos(angle)*2.4*labLayout,Math.sin(angle)*1.9*labLayout,Math.sin(angle*2)*.2*labLayout);b.vel.addScaledVector(b.pos.clone().sub(target),-dt*omega*omega);b.vel.y+=Math.sin(t*.35+b.mesh.id)*dt*.035;b.vel.multiplyScalar(Math.exp(-dt*2*zeta*omega));b.pos.addScaledVector(b.vel,dt);for(const axis of ['x','y','z']){const bound=axis==='x'?limitX:axis==='y'?limitY:.65;if(Math.abs(b.pos[axis])>bound){b.pos[axis]=Math.sign(b.pos[axis])*bound;b.vel[axis]*=-.72}}}
  for(let pass=0;pass<3;pass++)for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],b=balls[j],delta=b.pos.clone().sub(a.pos),dist=delta.length(),min=a.r+b.r;if(dist>=min)continue;const n=dist>.001?delta.multiplyScalar(1/dist):new T.Vector3(1,0,0),over=min-dist;const af=a===drag?0:1,bf=b===drag?0:1,den=af+bf||1;a.pos.addScaledVector(n,-over*af/den*.7);b.pos.addScaledVector(n,over*bf/den*.7);const rel=b.vel.clone().sub(a.vel).dot(n);if(rel<0){const impulse=-(1+.72)*rel/den;a.vel.addScaledVector(n,-impulse*af);b.vel.addScaledVector(n,impulse*bf);if(pass===0)window.manmanSceneStats.collisions++;}}
 }
 let frameSamples=0,sampleStart=0,renderTotal=0;
 function frame(now){raf=0;if(document.hidden||dialog.open)return;if(!sampleStart)sampleStart=now;if(++frameSamples>=90){canvas.dataset.frameRate=String(Math.round((frameSamples-1)*1000/(now-sampleStart)));sampleStart=now;frameSamples=0;}const dt=Math.min(.034,Math.max(.001,(now-lastTime)/1000));lastTime=now;const t=reduce.matches?0:now/1000,state=phase(),mobile=w<=800;window.manmanSceneStats.phase=state.kind;
  const sy=scrollY,orbTop=anchors.orbTop;phoneIce.visible=false;yarnField.update(dt,t,sy,anchors.homeHeight);cluster.visible=(sy>orbTop-h*.65&&sy<orbTop+anchors.orbHeight)||state.kind==='contact';iceDisplays.forEach(slot=>{slot.ice.visible=false;slot.glow.visible=false});;canvas.style.pointerEvents=sy<anchors.homeHeight||(['orbs','contact'].includes(state.kind)&&!reduce.matches)?'auto':'none';
  for(const mesh of [energySphere,halo,glowPlane]){mesh.material.uniforms.uTime.value=t;mesh.material.uniforms.uPulse.value=energyPulse;}
  if(phoneIce.visible){phoneIce.scale.setScalar(mobile?.55:.87);phoneIce.position.set(camera.right*(mobile?.30:.46),(mobile?-height*.18:.05)+Math.sin(t*.32)*.035+sy/h*5.2,0);phoneIce.rotation.set(0,-.045,-.035);scanMat.uniforms.uTime.value=t;
 const mx=(lightMouse.x*camera.right-phoneIce.position.x)/phoneIce.scale.x,my=(lightMouse.y*camera.top-phoneIce.position.y)/phoneIce.scale.y;const near=Math.abs(mx)<3&&Math.abs(my)<4,requested=mx<0?-1:1;if(requested!==lightSide){lightStrength*=Math.exp(-dt*24);if(lightStrength<.035)lightSide=requested;}else lightStrength+=((near?Math.min(1,Math.abs(mx)/1.2):0)-lightStrength)*(1-Math.exp(-dt*15));lightY+=(my-lightY)*(1-Math.exp(-dt*18));rimLightMat.uniforms.uSide.value=lightSide;rimLightMat.uniforms.uY.value=lightY;rimLightMat.uniforms.uStrength.value=lightStrength;}
  labLayout+=(labLayoutTarget-labLayout)*(1-Math.exp(-dt*4));if(cluster.visible){const entryTop=state.kind==='contact'?anchors.contactTop:orbTop;const enter=Math.max(0,Math.min(1,(sy-entryTop+h*.65)/(h*.65)));const ease=enter*enter*(3-2*enter);cluster.scale.setScalar((mobile?.55:1.08)*(.82+.18*ease));cluster.position.y=(state.kind==='contact'?(mobile?.7:-.2):(mobile?.15:-.05))-(1-ease)*height*.65+(state.kind==='contact'?0:Math.max(0,(sy-orbTop-anchors.orbHeight+h)/h)*height);if(state.kind==='contact')cluster.scale.multiplyScalar(mobile?.85:.88);const steps=Math.max(1,Math.ceil(dt/(1/120)));for(let step=0;step<steps;step++)simulate(dt/steps,t);for(const b of balls){b.mesh.position.copy(b.pos);b.mesh.rotation.y=reduce.matches?0:Math.sin(t*.14+b.mesh.id)*.21;b.mesh.rotation.z=reduce.matches?0:Math.sin(t*.11+b.mesh.id)*.07;b.mesh.material.envMapIntensity=b.mesh===hover?1.6:1.05;}}
  let anyProject=false;for(let i=0;i<sections.length;i++){const section=sections[i];if(sy<section.top-h||sy>section.top+section.size)continue;const slot=iceDisplays[i%2],ice=slot.ice;ice.visible=true;if(slot.id!==section.id){slot.id=section.id;slot.concept.material.dispose();slot.concept.material=material(section.id)}const enter=Math.max(0,(section.top-sy)/h),leave=Math.max(0,(sy-section.top-section.size+h)/h),vertical=(leave-enter)*height;ice.scale.setScalar(mobile?.89:1.65);ice.position.set(camera.right*(mobile?.42:.44),(mobile?-1.65:.20)+vertical,.1);ice.rotation.set(.025*Math.sin(t*.2),.08*Math.sin(t*.17),-.08);slot.glow.visible=true;slot.glow.position.set(mobile?-camera.right*.5:-camera.right*.34,(mobile?-2.18:-2.95)+vertical,.7);slot.glow.scale.setScalar(mobile?.51:.50);anyProject=true;}
  if(anyProject){wave(t);energyPulse*=Math.exp(-dt*2.2);}
  const visibleIce=iceDisplays.map(slot=>slot.ice).filter(ice=>ice.visible);let iceHovered=false;iceRay.setFromCamera(lightMouse,camera);
  for(const ice of visibleIce){ice.updateWorldMatrix(true,false);iceLocalRay.copy(iceRay.ray).applyMatrix4(iceInverse.copy(ice.matrixWorld).invert());iceHovered=!!iceLocalRay.intersectSphere(localSphere,icePoint)||iceHovered;}
  if(iceHovered&&!iceWasHovered)window.dispatchEvent(new Event('ice-contact'));iceWasHovered=iceHovered;snow.visible=false;window.manmanSceneStats.iceHover=iceHovered;window.manmanSceneStats.iceReady=false;
  canvas.dataset.visibleIce=String(visibleIce.length);window.manmanSceneStats.labLayout=labLayout;window.manmanSceneStats.maxExcursion=Math.max(window.manmanSceneStats.maxExcursion||0,...balls.map(b=>Math.max(Math.abs(b.pos.x)/camera.right,Math.abs(b.pos.y)/camera.top)));window.manmanSceneStats.positions=balls.map(b=>[b.pos.x,b.pos.y]);const renderStart=performance.now();renderer.render(scene,camera);renderTotal+=(performance.now()-renderStart);if(frameSamples===0){canvas.dataset.renderMs=(renderTotal/90).toFixed(2);renderTotal=0;}if(!reduce.matches&&state.kind!=='off')raf=requestAnimationFrame(frame);
 }
 function wake(){if(!raf&&!document.hidden){sampleStart=0;frameSamples=0;lastTime=performance.now();raf=requestAnimationFrame(frame)}}
 window.addEventListener('scroll',()=>{if(!['orbs','contact'].includes(phase().kind))drag=null;wake()},{passive:true});window.addEventListener('resize',()=>{measure();wake()},{passive:true});window.addEventListener('load',()=>{measure();wake()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});dialog.addEventListener('close',wake);reduce.addEventListener('change',()=>{drag=null;wake()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);unavailable()});
 measure();wake();
})();
