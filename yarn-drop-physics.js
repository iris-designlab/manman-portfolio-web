/* Sphere contacts and a compliant, pinned rope for the home scene. */
window.createYarnDropPhysics = function createYarnDropPhysics(T, options = {}) {
  const option = (name, fallback, min, max) => {
    const value = options[name];
    return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
  };
  const segments = Math.round(option('segments', 32, 8, 64));
  const gravity = option('gravity', 9.81, 0, 40);
  const maxSpeed = option('maxSpeed', 26, 1, 60);
  const damping = option('damping', 0.28, 0, 12);
  const ropeRadius = option('ropeRadius', 0.045, 0.005, 0.25);
  const padding = option('contactPadding', 0.012, 0, 0.12);
  const restitution = option('restitution', 0.32, 0, 0.8);
  const friction = option('friction', 0.16, 0, 0.8);
  const ropeSpring = option('ropeSpring', 85, 20, 260);
  const ropeCoupling = option('ropeCoupling', 110, 0, 300);
  const ropeDamping = option('ropeDamping', 12, 3, 40);
  const ropeInverseMass = option('ropeInverseMass', 0.62, 0.05, 2);
  const maxBend = option('maxBend', 0.70, 0.08, 2);
  const epsilon = 0.0001;

  const vector = () => new T.Vector3();
  const nodes = Array.from({length: segments + 1}, () => ({
    point: vector(),
    base: vector(),
    fromBase: vector(),
    toBase: vector(),
    baseVelocity: vector(),
    offset: vector(),
    velocity: vector()
  }));
  const segment = vector();
  const separation = vector();
  const normal = vector();
  const relativeVelocity = vector();
  const impulse = vector();
  const ropeMin = vector();
  const ropeMax = vector();
  let initialized = false;
  let hitFraction = 0;
  let hitDistance = 0;
  let impactSpeed = 0;

  function radius(body) {
    return Number.isFinite(body.radius) ? Math.max(0.01, Math.min(10, body.radius)) : 0.4;
  }

  function finiteVector(value) {
    return Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z);
  }

  function sampleBase(curve) {
    let travel = 0;
    ropeMin.set(Infinity, Infinity, Infinity);
    ropeMax.set(-Infinity, -Infinity, -Infinity);
    for (let i = 0; i <= segments; i++) {
      const node = nodes[i];
      node.fromBase.copy(node.base);
      curve.getPoint(i / segments, node.toBase);
      if (!finiteVector(node.toBase)) node.toBase.copy(node.fromBase);
      node.toBase.clampScalar(-2000, 2000);
      ropeMin.min(node.fromBase).min(node.toBase);
      ropeMax.max(node.fromBase).max(node.toBase);
      travel = Math.max(travel, node.fromBase.distanceTo(node.toBase));
    }
    return travel;
  }

  function resetBase() {
    for (const node of nodes) {
      node.base.copy(node.toBase);
      node.fromBase.copy(node.toBase);
      node.point.copy(node.toBase);
      node.offset.set(0, 0, 0);
      node.velocity.set(0, 0, 0);
      node.baseVelocity.set(0, 0, 0);
    }
    initialized = true;
  }

  function updateRope(step, fraction) {
    const drag = Math.exp(-ropeDamping * step);
    for (let i = 1; i < segments; i++) {
      const node = nodes[i];
      node.velocity
        .addScaledVector(node.offset, -(ropeSpring + 2 * ropeCoupling) * step)
        .addScaledVector(nodes[i - 1].offset, ropeCoupling * step)
        .addScaledVector(nodes[i + 1].offset, ropeCoupling * step)
        .multiplyScalar(drag)
        .clampLength(0, maxSpeed);
    }
    for (const node of nodes) {
      node.base.lerpVectors(node.fromBase, node.toBase, fraction);
      node.offset.addScaledVector(node.velocity, step).clampLength(0, maxBend);
      node.point.copy(node.base).add(node.offset);
    }
  }

  function nearestRopeContact(body, contactRadius) {
    const {x, y, z} = body.position;
    const reach = contactRadius + maxBend;
    if (x < ropeMin.x - reach || x > ropeMax.x + reach ||
        y < ropeMin.y - reach || y > ropeMax.y + reach ||
        z < ropeMin.z - reach || z > ropeMax.z + reach) return -1;
    let closestIndex = -1;
    let closestSquared = contactRadius * contactRadius;
    for (let i = 0; i < segments; i++) {
      const start = nodes[i].point;
      segment.subVectors(nodes[i + 1].point, start);
      separation.subVectors(body.position, start);
      const segmentSquared = segment.lengthSq();
      const fraction = segmentSquared > epsilon * epsilon
        ? Math.max(0, Math.min(1, separation.dot(segment) / segmentSquared))
        : 0;
      separation.addScaledVector(segment, -fraction);
      const distanceSquared = separation.lengthSq();
      if (distanceSquared < closestSquared) {
        closestSquared = distanceSquared;
        closestIndex = i;
        hitFraction = fraction;
        normal.copy(separation);
      }
    }
    if (closestIndex < 0) return -1;
    hitDistance = Math.sqrt(closestSquared);
    if (hitDistance > epsilon) {
      normal.multiplyScalar(1 / hitDistance);
    } else {
      // Exact-center contact still needs a normal perpendicular to the rope.
      segment.subVectors(nodes[closestIndex + 1].point, nodes[closestIndex].point);
      normal.set(-segment.y, segment.x, 0);
      if (normal.lengthSq() <= epsilon * epsilon) normal.set(1, 0, 0);
      normal.normalize();
      if (body.velocity.dot(normal) > 0) normal.negate();
    }
    return closestIndex;
  }

  function calculateImpulse(inverseMass) {
    impulse.set(0, 0, 0);
    const incoming = relativeVelocity.dot(normal);
    if (incoming >= 0) return 0;
    const bounce = incoming < -0.4 ? restitution : 0;
    const normalImpulse = -(1 + bounce) * incoming / inverseMass;
    impulse.copy(normal).multiplyScalar(normalImpulse);
    relativeVelocity.addScaledVector(normal, -incoming);
    const tangentSpeed = relativeVelocity.length();
    if (tangentSpeed > epsilon) {
      const tangentImpulse = Math.min(tangentSpeed / inverseMass, friction * normalImpulse);
      impulse.addScaledVector(relativeVelocity, -tangentImpulse / tangentSpeed);
    }
    return -incoming;
  }

  function deflectNode(node, amount) {
    node.offset.addScaledVector(normal, amount).clampLength(0, maxBend);
    node.point.copy(node.base).add(node.offset);
  }

  function solveRopeContact(body, compliant) {
    const contactRadius = radius(body) + ropeRadius + padding;
    const index = nearestRopeContact(body, contactRadius);
    if (index < 0) return;

    const a = nodes[index];
    const b = nodes[index + 1];
    const ballWeight = body.dynamic ? 1 : 0;
    const fraction = hitFraction;
    const aWeight = compliant && index > 0 ? 1 - fraction : 0;
    const bWeight = compliant && index + 1 < segments ? fraction : 0;
    const inverseMass = ballWeight + ropeInverseMass * (aWeight * aWeight + bWeight * bWeight);
    if (inverseMass <= epsilon) return;

    const correction = (contactRadius - hitDistance + epsilon) / inverseMass;
    if (ballWeight) body.position.addScaledVector(normal, correction);
    if (aWeight) deflectNode(a, -correction * ropeInverseMass * aWeight);
    if (bWeight) deflectNode(b, -correction * ropeInverseMass * bWeight);
    if (!compliant) return;

    relativeVelocity.copy(body.velocity)
      .addScaledVector(a.velocity, -(1 - fraction))
      .addScaledVector(b.velocity, -fraction)
      .addScaledVector(a.baseVelocity, -(1 - fraction))
      .addScaledVector(b.baseVelocity, -fraction);
    const speed = calculateImpulse(inverseMass);
    if (ballWeight) impactSpeed = Math.max(impactSpeed, speed);
    if (ballWeight) body.velocity.add(impulse);
    if (aWeight) a.velocity.addScaledVector(impulse, -ropeInverseMass * aWeight);
    if (bWeight) b.velocity.addScaledVector(impulse, -ropeInverseMass * bWeight);
  }

  function solveBallPair(a, b) {
    const aWeight = a.dynamic ? 1 : 0;
    const bWeight = b.dynamic ? 1 : 0;
    const inverseMass = aWeight + bWeight;
    if (!inverseMass) return;

    const contactRadius = radius(a) + radius(b) + padding;
    normal.subVectors(a.position, b.position);
    const distanceSquared = normal.lengthSq();
    if (distanceSquared >= contactRadius * contactRadius) return;

    const distance = Math.sqrt(distanceSquared);
    relativeVelocity.subVectors(a.velocity, b.velocity);
    if (distance > epsilon) {
      normal.multiplyScalar(1 / distance);
    } else {
      normal.copy(relativeVelocity).negate();
      if (normal.lengthSq() <= epsilon * epsilon) normal.set(1, 0, 0);
      normal.normalize();
    }
    const correction = (contactRadius - distance + epsilon) / inverseMass;
    if (aWeight) a.position.addScaledVector(normal, correction);
    if (bWeight) b.position.addScaledVector(normal, -correction);
    impactSpeed = Math.max(impactSpeed, calculateImpulse(inverseMass));
    if (aWeight) a.velocity.add(impulse);
    if (bWeight) b.velocity.sub(impulse);
  }

  function advance(dt, baseCurve, bodies) {
    impactSpeed = 0;
    let baseTravel = sampleBase(baseCurve);
    if (!initialized || !(dt > 0) || !Number.isFinite(dt)) {
      resetBase();
      baseTravel = 0;
      if (!(dt > 0) || !Number.isFinite(dt)) return 0;
    }

    const elapsed = Math.max(0.0001, Math.min(dt, 0.05));
    let smallestRadius = 1;
    for (const body of bodies) {
      if (!finiteVector(body.position)) body.position.set(0, 0, 0);
      if (!finiteVector(body.velocity)) body.velocity.set(0, 0, 0);
      body.position.clampScalar(-2000, 2000);
      body.velocity.clampScalar(-maxSpeed, maxSpeed).clampLength(0, maxSpeed);
      smallestRadius = Math.min(smallestRadius, radius(body));
    }
    // Keep contacts sampled even when the anchor moves quickly across the frame.
    const contactStep = Math.max(0.035, smallestRadius * 0.55);
    const steps = Math.min(20, Math.max(1, Math.ceil(elapsed * 120), Math.ceil(baseTravel / contactStep)));
    const step = elapsed / steps;
    const bodyDrag = Math.exp(-damping * step);
    const speedLimit = Math.min(maxSpeed, contactStep / step);
    for (const node of nodes) {
      node.baseVelocity.subVectors(node.toBase, node.fromBase).multiplyScalar(1 / elapsed).clampLength(0, maxSpeed);
    }

    for (let substep = 0; substep < steps; substep++) {
      updateRope(step, (substep + 1) / steps);
      for (const body of bodies) {
        if (!body.dynamic) continue;
        body.velocity.y -= gravity * step;
        body.velocity.multiplyScalar(bodyDrag).clampLength(0, speedLimit);
        body.position.addScaledVector(body.velocity, step);
      }
      // Alternate contact types so neighbors cannot force a sphere through the rope.
      for (let iteration = 0; iteration < 5; iteration++) {
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) solveBallPair(bodies[i], bodies[j]);
        }
        for (const body of bodies) solveRopeContact(body, true);
      }
      // Hard final clearance after compliant nodes have moved into position.
      for (const body of bodies) {
        if (!body.dynamic) continue;
        solveRopeContact(body, false);
        body.velocity.clampLength(0, speedLimit);
        body.position.clampScalar(-2000, 2000);
      }
    }
    return impactSpeed;
  }

  function getPoint(t, target = vector()) {
    const scaled = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0)) * segments;
    const index = Math.min(segments - 1, Math.floor(scaled));
    return target.lerpVectors(nodes[index].point, nodes[index + 1].point, scaled - index);
  }

  return {advance, getPoint};
};
