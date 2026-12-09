/* A continuous, reversible unwinding sculpture. Original procedural geometry. */
window.createManmanYarn = function (T) {
  const group = new T.Group(), layers = [], count = 28;
  let seed = 11627;
  const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  const grain=new Uint8Array(128*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,v=128+Math.sin(y*2.7+x*.07)*26+(random()-.5)*65;grain[i]=grain[i+1]=grain[i+2]=v;grain[i+3]=255;}
  const fiberTexture=new T.DataTexture(grain,128,64);fiberTexture.wrapS=fiberTexture.wrapT=T.RepeatWrapping;fiberTexture.repeat.set(40,1);fiberTexture.needsUpdate=true;
  const colors = [0xbab8c5, 0xa9a7b4, 0xc0bdc8, 0xb3aebb].map(color => new T.Color(color));
  const coreColor = new T.Color(0x524d60);
  const tau = Math.PI * 2;

  class LooseWinding extends T.Curve {
    constructor(index, previousTip) {
      super();
      this.index = index;
      const depth = index / (count - 1), density = random();
      this.radius = .61 + depth * 1.16;
      this.turns = 2.85 + density * 1.22;
      this.phase = random() * tau;
      // Keep the free end in place as the turns open up.
      this.turnOffset = (3.8 + density * 1.2 - this.turns) * tau;
      this.orientation = new T.Quaternion().setFromEuler(new T.Euler(index * 1.72, index * 2.399, index * .87));
      const slack = random();
      const freeLoop = index === count - 1 || index === count - 4;
      this.looseness = .07 + slack * .13 + (freeLoop ? .23 : 0);
      this.plyRadius = .019 + depth * .003 + density * .003;
      this.previousTip = previousTip;
    }
    rawPoint(t, out = new T.Vector3()) {
      const angle = this.phase + this.turnOffset + t * tau * this.turns;
      const envelope = Math.sin(Math.PI * t);
      const latitude = -.68 + 1.36 * t + Math.sin(t * tau * 2 + this.phase) * (.037 + this.looseness * .16 * envelope);
      const ring = Math.sqrt(Math.max(.05, 1 - latitude * latitude));
      const lift = this.looseness * envelope * Math.pow(.5 + .5 * Math.sin(angle * .56 + this.phase), 4);
      const radius = this.radius + lift + .018 * Math.sin(angle * 2.3 + this.index);
      out.set(ring * Math.cos(angle) * 1.04, latitude * .97, ring * Math.sin(angle));
      return out.multiplyScalar(radius).applyQuaternion(this.orientation);
    }
    getPoint(t, out = new T.Vector3()) {
      if (!this.previousTip || t >= .055) return this.rawPoint(t, out);
      const u=t/.055, end=this.rawPoint(.055), middle=this.previousTip.clone().add(end).multiplyScalar(.5).multiplyScalar(1.07);
      return out.copy(this.previousTip).multiplyScalar((1-u)*(1-u)).addScaledVector(middle,2*(1-u)*u).addScaledVector(end,u*u);
    }
  }
  // Each strand is visibly made of three twisted plies, rather than a smooth tube.
  class Ply extends T.Curve {
    constructor(base, frames, samples, phase) { super(); Object.assign(this, {base, frames, samples, phase}); }
    getPoint(t, out = new T.Vector3()) {
      const f = Math.min(this.samples - 1, t * this.samples), a = Math.floor(f), mix = f - a;
      const normal = this.frames.normals[a].clone().lerp(this.frames.normals[a + 1], mix).normalize();
      const binormal = this.frames.binormals[a].clone().lerp(this.frames.binormals[a + 1], mix).normalize();
      const angle = t * this.base.turns * 12 * tau + this.phase;
      const twistRadius = this.base.plyRadius * .9;
      return this.base.getPoint(t, out).addScaledVector(normal, Math.cos(angle) * twistRadius).addScaledVector(binormal, Math.sin(angle) * twistRadius);
    }
  }
  const smallDetail=typeof innerWidth!=='undefined'&&innerWidth<=800,radialDetail=smallDetail?6:8;
  let triangles = 0, fibers = 0, previousTip = null;
  for (let i = 0; i < count; i++) {
    const base = new LooseWinding(i,previousTip), samples = Math.ceil(base.turns * (smallDetail?92:160)), frames = base.computeFrenetFrames(samples, false); previousTip=base.getPoint(1);
    const layer = new T.Group(), strands = [];
    const depth = i / (count - 1);
    const material = new T.MeshPhysicalMaterial({
      color: coreColor.clone().lerp(colors[i % colors.length], .22 + .78 * depth ** 1.25),
      roughness: .94, metalness: 0, sheen: .68, sheenColor: 0xf3eefc,
      sheenRoughness: .82, envMapIntensity: .10, bumpMap: fiberTexture, bumpScale: .0035
    });
    if (i >= count - 6) {
      const strength = .66 * (i - count + 7) / 6;
      material.onBeforeCompile = shader => {
        shader.uniforms.windingHighlight = {value: strength};
        shader.vertexShader = `varying vec3 vWindingOffset;
${shader.vertexShader.replace('#include <project_vertex>', `
          #include <project_vertex>
          vWindingOffset = mat3(modelViewMatrix) * transformed;
        `)}`;
        // Lift the direct light on the upper-left strands after shadows are applied.
        shader.fragmentShader = `varying vec3 vWindingOffset;
uniform float windingHighlight;
${shader.fragmentShader.replace('#include <opaque_fragment>', `
          vec3 windingSide = normalize(vWindingOffset);
          float sweep = smoothstep(.02, .56, -windingSide.x)
                      * smoothstep(.05, .57, windingSide.y)
                      * smoothstep(-.10, .57, windingSide.z);
          vec3 directYarnLight = reflectedLight.directDiffuse;
          float lightness = dot(directYarnLight, vec3(.2126, .7152, .0722));
          outgoingLight += mix(directYarnLight, vec3(lightness), .72) * (sweep * windingHighlight);
          #include <opaque_fragment>
        `)}`;
      };
    }
    for (let ply = 0; ply < 3; ply++) {
      const geometry = new T.TubeGeometry(new Ply(base, frames, samples, ply * tau / 3), samples, base.plyRadius, radialDetail, false);
      const mesh = new T.Mesh(geometry, material);
      mesh.castShadow = mesh.receiveShadow = true;
      layer.add(mesh); strands.push(mesh); triangles += geometry.index.count / 3;
    }
    const positions = [], color = [];
    // Fiber order follows the winding, so the fuzz leaves with the strand.
    for (let n = 0; n < 230; n++) {
      const t = (n + random() * .8) / 230, f = Math.min(samples, Math.floor(t * samples));
      const tangent = frames.tangents[f], normal = frames.normals[f], binormal = frames.binormals[f];
      const angle = random() * Math.PI * 2, p = base.getPoint(t);
      const fiberRoot = base.plyRadius * 1.75;
      p.addScaledVector(normal, Math.cos(angle) * fiberRoot).addScaledVector(binormal, Math.sin(angle) * fiberRoot);
      const end = p.clone().addScaledVector(normal, Math.cos(angle) * (.008 + random() * .035)).addScaledVector(binormal, Math.sin(angle) * (.008 + random() * .035)).addScaledVector(tangent, (random() - .3) * .05);
      positions.push(...p.toArray(), ...end.toArray());
      const light = .48 + random() * .4; color.push(light, light, Math.min(1, light + .04), light, light, Math.min(1, light + .04));
    }
    const fuzzGeo = new T.BufferGeometry(); fuzzGeo.setAttribute('position', new T.Float32BufferAttribute(positions, 3)); fuzzGeo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
    const fuzz = new T.LineSegments(fuzzGeo, new T.LineBasicMaterial({vertexColors: true, transparent: true, opacity: .06 + .13 * depth, depthWrite: false}));
    layer.add(fuzz); group.add(layer); layers.push({layer, strands, fuzz, samples, radial:radialDetail}); fibers += 230;
  }
  let lastRemaining = -1;
  group.userData = {
    triangles, fibers, layers,
    setUnwind(value) {
      const remaining = Math.max(0, Math.min(count, (1 - value) * count));
      if (Math.abs(remaining - lastRemaining) < .00001) return;
      lastRemaining = remaining;
      layers.forEach((item, index) => {
        const portion = Math.max(0, Math.min(1, remaining - index));
        item.layer.visible = portion > .001;
        if (portion <= 0) return;
        const rings = Math.floor(item.samples * portion);
        item.strands.forEach(mesh => mesh.geometry.setDrawRange(0, rings * item.radial * 6));
        item.fuzz.geometry.setDrawRange(0, Math.floor(230 * portion) * 2);
      });
    },
    getTip(value, target) {
      const remaining = Math.max(.001, (1 - value) * count), index = Math.min(count - 1, Math.floor(remaining));
      const {samples, radial, strands} = layers[index];
      const ring = Math.floor(samples * Math.min(1, remaining - index));
      const first = ring * (radial + 1), opposite = first + radial / 2;
      // Match the final visible tube ring so the hanging thread cannot drift off it.
      target.set(0, 0, 0);
      for (const {geometry} of strands) {
        const p = geometry.attributes.position;
        target.x += p.getX(first) + p.getX(opposite);
        target.y += p.getY(first) + p.getY(opposite);
        target.z += p.getZ(first) + p.getZ(opposite);
      }
      return target.multiplyScalar(1 / 6);
    }
  };
  return group;
};

window.createManmanYarnField = function ({T, scene, camera, canvas, material, reduce, key, wake}) {
  const root = new T.Group(); scene.add(root);
  const yarn = createManmanYarn(T); root.add(yarn);
  const narrowViewport = innerWidth <= 800;
  key.castShadow = true;
  key.shadow.mapSize.setScalar(narrowViewport ? 1024 : 1536);
  Object.assign(key.shadow.camera, {left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30});
  key.shadow.bias = -.0003; key.shadow.normalBias = .012;
  const rim = new T.DirectionalLight(0xc4bdef, 1.05); rim.position.set(3, 2, -4); scene.add(rim);
  const softKey = new T.DirectionalLight(0xfff6ed, .34); softKey.position.set(-5, 4, 4); scene.add(softKey);

  // Keep each ball's pose and release timing independent of archive order.
  const placements = {
    insta360: {position: [.48, .28, .32], radius: .35, revealAt: .17, releaseAt: .42, yaw: 0, launchX: .28, peek: [.17, .29, .55, 1.02]},
    tree: {position: [-.44, .29, .18], radius: .39, revealAt: .22, releaseAt: .46, yaw: 0, launchX: -.28, peek: [.19, .34, -.48, .92]},
    frog: {position: [.35, .30, .28], radius: .42, revealAt: .37, releaseAt: .55, yaw: .6, launchX: .28},
    wine: {position: [.49, -.39, .10], radius: .37, revealAt: .43, releaseAt: .61, yaw: 1.2, launchX: -.28},
    path: {position: [-.38, -.43, .22], radius: .34, revealAt: .49, releaseAt: .67, yaw: 1.8, launchX: .28},
    film: {position: [.04, -.13, .67], radius: .36, revealAt: .55, releaseAt: .72, yaw: 2.4, launchX: -.28}
  };
  const gravity = 9.81;
  const ropeSegments = 32;
  const physics = createYarnDropPhysics(T, {gravity, segments: ropeSegments});
  const nodes = projects.map(p => {
    const placement = placements[p.id];
    const mesh = new T.Mesh(new T.SphereGeometry(1, 48, 32), material(p.id));
    mesh.scale.setScalar(placement.radius);
    root.add(mesh);
    return {
      id: p.id, mesh, ...placement,
      heldPosition: new T.Vector3(),
      body: {position: mesh.position, velocity: new T.Vector3(), radius: placement.radius, dynamic: false},
      released: false,
      gone: false,
      manualReleaseAt: null,
      canOpen: false,
      label: document.querySelector(`[data-field-select="${p.id}"]`)
    };
  });
  const firstReadyAt = Math.min(...nodes.map(node => node.revealAt + .06));
  const tailSegments = ropeSegments * (narrowViewport ? 3 : 5), radial = 6;
  const tailMat = new T.MeshPhysicalMaterial({color: 0xd9d7e3, roughness: .86, sheen: 1, sheenColor: 0xffffff, sheenRoughness: .7});
  const tail = new T.Group(); root.add(tail);
  const tailGeometries = [];
  for (let i = 0; i < 3; i++) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(new Float32Array((tailSegments + 1) * (radial + 1) * 3), 3));
    geometry.setAttribute('normal', new T.BufferAttribute(new Float32Array((tailSegments + 1) * (radial + 1) * 3), 3));
    const indices = [];
    for (let j = 0; j < tailSegments; j++) for (let k = 0; k < radial; k++) {
      const a = j * (radial + 1) + k, b = a + radial + 1;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
    geometry.setIndex(indices); const mesh = new T.Mesh(geometry, tailMat); mesh.frustumCulled = false; tail.add(mesh); tailGeometries.push(geometry);
  }
  const tailFuzz = new T.BufferGeometry();
  tailFuzz.setAttribute('position', new T.BufferAttribute(new Float32Array(tailSegments * 6), 3));
  const fineHair = new T.LineSegments(tailFuzz, new T.LineBasicMaterial({color: 0xd3d2df, transparent: true, opacity: .17, depthWrite: false})); fineHair.frustumCulled = false; tail.add(fineHair);

  const pointer = new T.Vector2(), ray = new T.Raycaster(), sphere = new T.Sphere(), hitPoint = new T.Vector3();
  const center = new T.Vector3(), torque = new T.Vector2(), bodyOffset = new T.Vector2();
  const dragForce = new T.Vector3();
  const tailCurve = new T.QuadraticBezierCurve3(), tailMidpoint = new T.Vector3();
  const touch = document.getElementById('yarn-touch'), annotations = document.querySelector('.field-annotations');
  const revealedList = document.querySelector('.field-revealed');
  const fill = document.querySelector('.field-speed-fill'), amountText = document.getElementById('unwind-amount');
  const clamp = (v, lo=0, hi=1) => Math.max(lo, Math.min(hi, v));
  const ease = (a,b,v) => {v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
  let progress = 0, lastRollAngle = 0, yarnRadius = 1.77, lastState = '', wasActive = false;
  let lastSoundPull = 0;
  let drag = null, pressedNode = null, moved = 0, previous = null, spinAngle = 0, homeHeight = innerHeight;
  const isHome = () => scrollY < homeHeight && !document.getElementById('project-dialog').open;
  function readPointer(e) {pointer.set(e.clientX/innerWidth*2-1, -e.clientY/innerHeight*2+1); ray.setFromCamera(pointer,camera);}
  function hitsYarn() {
    if (!yarn.visible) return false;
    sphere.center.copy(yarn.position).add(root.position);
    sphere.radius = yarnRadius * yarn.scale.x;
    return !!ray.ray.intersectSphere(sphere, hitPoint);
  }
  function hitProject() {
    const hit = ray.intersectObjects(nodes.filter(node => node.canOpen).map(node => node.mesh))[0];
    return hit ? nodes.find(node => node.mesh === hit.object) : null;
  }
  function sound(action, strength) {
    if (!window.manmanAudioState?.enabled) return;
    window.dispatchEvent(new CustomEvent(`manman-${action}`, {detail: {strength: clamp(strength)}}));
  }
  function releaseBall(node) {
    node.released = true;
    node.gone = false;
    node.body.dynamic = true;
    node.body.velocity.set(node.launchX, -.18, .04);
    sound('release', node.manualReleaseAt === null ? .4 : .57);
  }
  function moveGrab(e) {
    const {node, plane, offset, aim, velocity} = drag;
    if (!ray.ray.intersectPlane(plane, hitPoint)) return;
    hitPoint.sub(root.position).add(offset);
    hitPoint.x = clamp(hitPoint.x, camera.left + node.body.radius, camera.right - node.body.radius);
    hitPoint.y = clamp(hitPoint.y, camera.bottom + node.body.radius - root.position.y, camera.top - node.body.radius - root.position.y);
    const elapsed = Math.max(.012, (e.timeStamp - drag.lastMove) / 1000);
    velocity.subVectors(hitPoint, aim).multiplyScalar(1 / elapsed).clampLength(0, 8);
    aim.copy(hitPoint);
    drag.lastMove = e.timeStamp;
    if (!node.released && moved > 7) {
      node.manualReleaseAt = progress;
      // Pull a grabbed ball out toward the viewer before it can be swept across the winding.
      if (yarn.visible) {
        const front = yarn.position.z + sphere.radius + node.body.radius + .12;
        const lift = Math.max(0, front - node.body.position.z);
        node.body.position.z += lift;
        aim.z += lift;
        plane.constant -= lift;
      }
      releaseBall(node);
    }
  }
  const surfaces = [canvas, touch];
  surfaces.forEach(surface => {
    surface.addEventListener('pointerdown', e => {
      if (!isHome() || !e.isPrimary || e.button !== 0 || drag) return;
      moved = 0;
      readPointer(e);
      pressedNode = hitProject();
      if (reduce.matches) return;
      if (pressedNode) {
        const position = pressedNode.body.position;
        const plane = new T.Plane(new T.Vector3(0, 0, 1), -position.z - root.position.z);
        if (!ray.ray.intersectPlane(plane, hitPoint)) return;
        drag = {
          pointerId: e.pointerId,
          node: pressedNode,
          plane,
          offset: position.clone().add(root.position).sub(hitPoint),
          aim: position.clone(),
          velocity: new T.Vector3(),
          lastMove: e.timeStamp
        };
      } else {
        if (e.pointerType === 'touch' || !hitsYarn()) return;
        drag = {pointerId: e.pointerId, node: null};
      }
      previous = [e.clientX, e.clientY];
      surface.setPointerCapture(e.pointerId);
      surface.style.cursor = 'grabbing';
    });
    surface.addEventListener('pointermove', e => {
      if (!isHome() || reduce.matches || !e.isPrimary || (drag && drag.pointerId !== e.pointerId)) return;
      if (e.pointerType === 'touch' && !drag) return;
      readPointer(e);
      const overYarn = hitsYarn();
      const overProject = drag ? null : hitProject();
      if (previous) {
        const dx = e.clientX - previous[0], dy = e.clientY - previous[1];
        if (drag) moved += Math.hypot(dx, dy);
        if (drag?.node) {
          moveGrab(e);
          wake();
        } else if (drag || (overYarn && !overProject)) {
          const sensitivity = drag ? .017 : .004;
          torque.x += dy * sensitivity;
          torque.y += dx * sensitivity;
          wake();
        }
      }
      previous = [e.clientX, e.clientY];
      surface.style.cursor = drag ? 'grabbing' : (overProject || overYarn ? 'grab' : 'default');
    });
    function releasePointer(e) {
      if (drag?.pointerId !== e.pointerId) return;
      if (drag.node?.released && moved > 7 && e.type === 'pointerup' && e.timeStamp - drag.lastMove < 120) {
        drag.node.body.velocity.lerp(drag.velocity, .6);
      }
      if (e.type === 'pointercancel') pressedNode = null;
      drag = null;
      previous = null;
      surface.style.cursor = 'grab';
    }
    surface.addEventListener('pointerup', releasePointer);
    surface.addEventListener('pointercancel', releasePointer);
    surface.addEventListener('lostpointercapture', releasePointer);
    surface.addEventListener('pointerleave', () => { if (!drag) previous = null; });
    surface.addEventListener('click', e => {
      const pressed = pressedNode;
      pressedNode = null;
      if (!isHome() || moved > 7) return;
      readPointer(e);
      const node = pressed || hitProject();
      if (node) window.manmanExplorer?.select(node.id);
    });
  });
  // Native wheel/touch scrolling is the amount of thread pulled. Never trap the wheel.
  function updateTail() {
    const tangent = new T.Vector3(), normal = new T.Vector3(), binormal = new T.Vector3(), point = new T.Vector3();
    const behind = new T.Vector3();
    const positions = tailGeometries.map(geometry => geometry.attributes.position);
    const normals = tailGeometries.map(geometry => geometry.attributes.normal);
    for(let j=0;j<=tailSegments;j++){
      const u = j / tailSegments;
      physics.getPoint(u, point);
      physics.getPoint(Math.max(0, u - .002), behind);
      physics.getPoint(Math.min(1, u + .002), tangent).sub(behind).normalize();
      normal.set(tangent.y, -tangent.x, 0).normalize();
      binormal.crossVectors(tangent, normal).normalize();
      const twist=u*30*Math.PI*2-progress*24;
      for(let ply=0;ply<3;ply++){
        const pa=twist+ply*Math.PI*2/3,cx=Math.cos(pa)*.017,cy=Math.sin(pa)*.017;
        for(let k=0;k<=radial;k++){
          const a=k/radial*Math.PI*2,nx=Math.cos(a),ny=Math.sin(a),index=j*(radial+1)+k;
          positions[ply].setXYZ(index,point.x+normal.x*(cx+nx*.017)+binormal.x*(cy+ny*.017),point.y+normal.y*(cx+nx*.017)+binormal.y*(cy+ny*.017),point.z+normal.z*(cx+nx*.017)+binormal.z*(cy+ny*.017));
          normals[ply].setXYZ(index,normal.x*nx+binormal.x*ny,normal.y*nx+binormal.y*ny,normal.z*nx+binormal.z*ny);
        }
      }
      if(j<tailSegments){const hair=tailFuzz.attributes.position,side=j%2?1:-1;
        hair.setXYZ(j*2,point.x+normal.x*.035*side,point.y+normal.y*.035*side,point.z+.01);
        hair.setXYZ(j*2+1,point.x+normal.x*.07*side+.008*Math.sin(j),point.y+normal.y*.07*side+.012,point.z+.02);
      }
    }
    [...positions,...normals].forEach(a=>a.needsUpdate=true);tailFuzz.attributes.position.needsUpdate=true;
  }

  function prepareBall(node, scale, dt, entering, threadAt) {
    const reveal = ease(node.revealAt, node.revealAt + .07, progress);
    const [x, y, z] = node.position;
    const [peekStart, peekEnd, peekX, peekDepth] = node.peek || [0, 1, 0, 0];
    const peek = ease(peekStart, peekEnd, progress);
    const loosen = ease(node.releaseAt - .06, node.releaseAt, progress);
    const body = node.body;
    const wasVisible = node.mesh.visible;
    node.heldPosition.set(
      center.x + (x + peek * peekX) * scale,
      center.y + (y - loosen * .12) * scale,
      z + peek * peekDepth + loosen * (node.peek ? 0 : .22)
    );
    body.radius = node.radius * scale * (.55 + .45 * reveal);
    node.mesh.scale.setScalar(body.radius);
    const revealed = progress >= node.revealAt + .06;
    node.label.hidden = !revealed;

    if (reduce.matches) {
      const fallTime = Math.max(0, progress - node.releaseAt) * 10;
      node.released = false;
      node.gone = false;
      node.manualReleaseAt = null;
      body.dynamic = false;
      body.velocity.set(0, 0, 0);
      body.position.copy(node.heldPosition);
      body.position.y -= .5 * gravity * fallTime * fallTime;
      if (fallTime > 0) body.position.z = Math.max(body.position.z, .38 + body.radius);
      node.mesh.rotation.set(0, node.yaw, 0);
      node.mesh.visible = reveal > 0 && progress < threadAt;
      node.canOpen = revealed && node.mesh.visible && body.position.y + root.position.y > camera.bottom;
      return;
    }

    // Crossing back past a release recalls that ball. A manual tug has its own threshold.
    if (node.manualReleaseAt !== null && progress < node.manualReleaseAt - .02) {
      node.manualReleaseAt = null;
    }
    const releaseAt = node.manualReleaseAt === null ? node.releaseAt : node.manualReleaseAt - .02;
    if (entering && progress >= threadAt) {
      node.released = true;
      node.gone = true;
    } else if (progress < releaseAt) {
      node.released = false;
      node.gone = false;
      body.velocity.set(0, 0, 0);
      if (entering || !wasVisible || reveal === 0) {
        body.position.copy(node.heldPosition);
      } else {
        body.position.lerp(node.heldPosition, 1 - Math.exp(-dt * 16));
      }
      node.mesh.rotation.set(0, node.yaw, 0);
    } else if (!node.released) {
      if (!wasVisible || entering) body.position.copy(node.heldPosition);
      releaseBall(node);
    }

    node.mesh.visible = reveal > 0 && !node.gone;
    body.dynamic = node.released && node.mesh.visible;
    node.canOpen = revealed && node.mesh.visible;
  }

  function update(dt,t,sy,height) {
    homeHeight=height;const active=sy<height-2;
    root.visible=active;document.body.classList.toggle('in-yarn-field',active);annotations.style.visibility=active?'visible':'hidden';
    rim.visible = softKey.visible = active;
    if (!active) {
      wasActive = false;
      drag = null;
      pressedNode = null;
      return;
    }
    const entering = !wasActive;
    wasActive = true;
    if (reduce.matches) drag = null;
    const small=innerWidth<=800,worldW=camera.right-camera.left,worldH=camera.top-camera.bottom,travel=Math.max(1,height-innerHeight);
    const target = clamp(sy / travel);
    // Reduced motion renders on input, so it cannot rely on future easing frames.
    progress = reduce.matches || entering ? target : progress + (target - progress) * (1 - Math.exp(-dt * 16));
    const slackEnd = .024;
    const rollProgress = reduce.matches ? progress : progress * ease(slackEnd, .082, progress);
    const rollAngle = (rollProgress * rollProgress * 25 + rollProgress * 3) * Math.PI * 2;
    const yarnSpeed = entering || reduce.matches ? 0 : Math.abs(rollAngle - lastRollAngle) / dt;
    lastRollAngle = rollAngle;
    const pull = clamp(rollProgress / .83);
    const unwind = pull + .07 * (1 - Math.exp(-rollProgress * 38)) * (1 - pull) ** 2;
    const pullTravel = Math.abs(unwind - lastSoundPull);
    if (entering || !window.manmanAudioState?.enabled) {
      lastSoundPull = unwind;
    } else if (pullTravel >= .024) {
      sound('unwind', .24 + pullTravel * 7);
      lastSoundPull = unwind;
    }
    const exit = ease(.83, .99, progress), scale = small ? 1.06 : 1.34;
    root.position.y=Math.max(0,sy-travel)/innerHeight*worldH;
    center.set((small?.52:.63)*worldW-worldW*.5,(.5-(small?.53:.48))*worldH,0);
    bodyOffset.x+=(pointer.x*.035-bodyOffset.x)*(1-Math.exp(-dt*5));bodyOffset.y+=(pointer.y*.035-bodyOffset.y)*(1-Math.exp(-dt*5));
    yarn.position.copy(center);yarn.position.x+=bodyOffset.x;yarn.position.y+=bodyOffset.y-ease(.72,.86,progress)*worldH*.85;yarn.scale.setScalar(scale);
    torque.multiplyScalar(Math.exp(-dt*3.4));torque.clampLength(0,9);
    // 28 revolutions, accelerating with the amount pulled; additional sensitive pointer torque.
    spinAngle+=torque.y*dt;
    yarn.rotation.set(-.18+Math.sin(t*.25)*.018+torque.x*.08,-.22+spinAngle,.12-rollAngle);
    if(reduce.matches)yarn.rotation.z=.12-progress*Math.PI*.4;
    yarn.userData.setUnwind(unwind);yarn.visible=unwind<.999;
    const threadAt = .86;
    revealedList.hidden = progress < firstReadyAt || progress >= threadAt;
    nodes.forEach(node => prepareBall(node, scale, dt, entering, threadAt));
    if (drag?.node?.body.dynamic) {
      const body = drag.node.body;
      dragForce.subVectors(drag.aim, body.position).multiplyScalar(52).addScaledVector(body.velocity, -9);
      body.velocity.addScaledVector(dragForce, dt);
    }
    yarnRadius = .61 + 1.16 * (1 - unwind);
    const start=yarn.userData.getTip(unwind,new T.Vector3()).applyQuaternion(yarn.quaternion).multiplyScalar(scale).add(yarn.position);
    start.lerp(new T.Vector3(center.x-.34,worldH*.59,.3),exit);
    tailCurve.v0.copy(start);
    tailCurve.v1.set(center.x + .8 * (1 - exit) + Math.sin(t * .8) * .03, -worldH * .13, .35);
    tailCurve.v2.set(center.x - .34, -worldH * .68, .3);
    if (!reduce.matches && progress < .16) {
      const tension = ease(0, slackEnd, progress);
      tailCurve.v1.x += .2 * (1 - tension);
      const straighten = tension * (1 - ease(.065, .16, progress));
      tailCurve.v1.lerp(tailMidpoint.copy(tailCurve.v0).lerp(tailCurve.v2, .5), .92 * straighten);
    }
    const bodies = nodes.filter(node => node.mesh.visible).map(node => node.body);
    const impact = physics.advance(reduce.matches || entering || progress < .18 ? 0 : dt, tailCurve, bodies);
    if (impact > 1) sound('impact', (impact - .3) / 5);
    for (const node of nodes) {
      const body = node.body;
      if (!body.dynamic) continue;
      if (drag?.node !== node && body.position.y + root.position.y + body.radius < camera.bottom - .15) {
        node.gone = true;
        node.mesh.visible = false;
        node.canOpen = false;
        body.dynamic = false;
      }
      const roll = dt / body.radius;
      node.mesh.rotation.x += body.velocity.y * roll * .5;
      node.mesh.rotation.z -= body.velocity.x * roll;
    }
    updateTail();
    touch.style.width=touch.style.height=yarnRadius*scale*2/worldH*innerHeight+'px';
    const projected=center.clone().add(root.position).project(camera);touch.style.transform=`translate3d(${(projected.x*.5+.5)*innerWidth}px,${(-projected.y*.5+.5)*innerHeight}px,0)`;touch.style.pointerEvents=unwind<.99?'auto':'none';
    if(fill)fill.style.transform=`scaleX(${progress})`;if(amountText)amountText.textContent=Math.round(progress*100)+'%';
    const state=progress<.10?'start':progress<firstReadyAt?'unwind':progress<threadAt?'release':'thread';
    if(state!==lastState){lastState=state;document.body.dataset.unwindState=state;window.dispatchEvent(new CustomEvent('unwind-phase',{detail:state}));}
    canvas.dataset.unwindProgress=progress.toFixed(3);canvas.dataset.yarnSpeed=yarnSpeed.toFixed(2);canvas.dataset.yarnTriangles=String(yarn.userData.triangles);canvas.dataset.yarnLayers=String(yarn.userData.layers.filter(l=>l.layer.visible).length);
    canvas.dataset.yarnFalling = String(nodes.filter(node => node.body.dynamic).length);
  }
  return {update};
};
