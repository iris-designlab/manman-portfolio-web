/* Original procedural ice geometry. No third-party models or audio assets. */
window.createManmanIce = function(T, size, seed=1) {
 const grainData=new Uint8Array(64*64*4);let grainSeed=seed;for(let i=0;i<64*64;i++){grainSeed=(grainSeed*1664525+1013904223)>>>0;grainData[i*4]=grainData[i*4+1]=grainData[i*4+2]=grainSeed>>>24;grainData[i*4+3]=255;}const grainTexture=new T.DataTexture(grainData,64,64);grainTexture.wrapS=grainTexture.wrapT=T.RepeatWrapping;grainTexture.magFilter=grainTexture.minFilter=T.LinearFilter;grainTexture.needsUpdate=true;
 const group=new T.Group(), uniforms={uTime:{value:0},uHover:{value:0},uPoint:{value:new T.Vector3()},uGrain:{value:grainTexture}};
 const geometry=new T.BoxGeometry(...size,16,20,12),a=geometry.attributes.position;
 const half=new T.Vector3(...size).multiplyScalar(.5),radius=.19;
 for(let i=0;i<a.count;i++){
  const p=new T.Vector3().fromBufferAttribute(a,i),core=p.clone().clamp(half.clone().negate().addScalar(radius),half.clone().addScalar(-radius));
  const normal=p.clone().sub(core).normalize();p.copy(core).addScaledVector(normal,radius);
  const grain=Math.sin(p.x*11+seed)*Math.sin(p.y*8.7)*Math.cos(p.z*13.1)*.035;
  const fracture=Math.sin(p.x*3+p.y*2.1+seed)*Math.cos(p.z*5.3-p.y*3.7)*(.085+.12*Math.max(0,-p.y/half.y));
  p.addScaledVector(normal,grain+fracture);a.setXYZ(i,p.x,p.y,p.z);
 }
 geometry.computeVertexNormals();geometry.computeBoundingBox();
 const material=new T.MeshPhysicalMaterial({color:0xd1deed,roughness:.17,metalness:.08,transmission:.82,thickness:.7,ior:1.31,clearcoat:1,clearcoatRoughness:.1,envMapIntensity:1.4,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false});
 const solid=new T.Mesh(geometry,material);solid.renderOrder=2;group.add(solid);
 const frost=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.FrontSide,
 vertexShader:`varying vec3 vP;varying vec3 vN;varying vec2 vUv;void main(){vUv=uv;vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 vP;varying vec3 vN;varying vec2 vUv;uniform sampler2D uGrain;uniform float uTime;uniform float uHover;
 float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){float n=texture2D(uGrain,vUv*.14+vP.xy*.02).r;float fine=texture2D(uGrain,vUv*2.).r;float vein=pow(1.-abs(sin((vP.x*.7+vP.y+vP.z*.5+n*.28)*27.)),32.);float edge=pow(1.-abs(normalize(vN).z),2.);float grain=smoothstep(.64,.88,fine);float a=.012+n*.025+vein*.13+edge*.17+grain*.035;gl_FragColor=vec4(mix(vec3(.69,.77,.79),vec3(.94,.98,1.),vein+edge*.5),a*(1.-uHover*.22));}`
 }));frost.renderOrder=3;group.add(frost);
 const fieldVertex=`uniform float uTime;uniform float uHover;uniform vec3 uPoint;varying float vActivity;
 void main(){vec3 p=position;float local=exp(-length(p-uPoint)*.65);float ripple=sin(p.y*4.+p.x*3.+uTime*.8)*.014;vec3 dir=normalize(p+vec3(.001));p+=dir*(ripple+uHover*(.22+local*.9));p.x+=sin(uTime*1.3+p.y*4.)*.035*uHover;vActivity=local;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=2.+local*uHover*2.;}`;
 const wireMat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:fieldVertex,fragmentShader:`uniform float uHover;varying float vActivity;void main(){gl_FragColor=vec4(.87,.95,1.,.024+uHover*(.10+vActivity*.18));}`});
 const wire=new T.LineSegments(new T.WireframeGeometry(geometry),wireMat);wire.renderOrder=4;group.add(wire);
 let state=seed;const random=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296};
 const fragments=new Float32Array(180*3),segments=new Float32Array(90*6);
 for(let i=0;i<180;i++){const k=Math.floor(random()*a.count);fragments.set([a.getX(k)*1.06,a.getY(k)*1.06,a.getZ(k)*1.06],i*3)}
 for(let i=0;i<90;i++){const k=i*6,j=i*3;segments.set([fragments[j],fragments[j+1],fragments[j+2],fragments[j]+(random()-.5)*.25,fragments[j+1]+(random()-.5)*.22,fragments[j+2]+(random()-.5)*.16],k)}
 const dotsGeo=new T.BufferGeometry();dotsGeo.setAttribute('position',new T.BufferAttribute(fragments,3));
 const dots=new T.Points(dotsGeo,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:fieldVertex,fragmentShader:`uniform float uHover;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(.95,.98,1.,(.12+uHover*.65)*(1.-smoothstep(.15,.5,d)));}`}));group.add(dots);
 const strokesGeo=new T.BufferGeometry();strokesGeo.setAttribute('position',new T.BufferAttribute(segments,3));group.add(new T.LineSegments(strokesGeo,wireMat));
 group.userData={solid,uniforms,hover:0};
 group.update=(dt,t,target,point)=>{group.userData.hover+=(target-group.userData.hover)*(1-Math.exp(-dt*(target?9:5)));uniforms.uTime.value=t;uniforms.uHover.value=group.userData.hover;if(point)uniforms.uPoint.value.copy(point)};
 return group;
};
