(() => {
  const section = document.getElementById('about');
  const canvas = section?.querySelector('.about-thread');
  const portrait = section?.querySelector('.portrait img');
  const copy = section?.querySelector('.about-copy');
  const T = window.THREE;
  if (!canvas || !portrait || !copy || !T) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const bleed = 120;
  let renderer;
  let scene;
  let camera;
  let strand;
  let surface;
  let fibers;
  let visible = false;
  let frame = 0;
  let width = 0;
  let height = 0;
  let samples = [];
  let scrollDrift = 0;
  let pointerDrift = { x: 0, y: 0 };

  function smooth(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }

  function initialize() {
    try {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      canvas.hidden = true;
      return false;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.15));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    scene = new T.Scene();
    camera = new T.OrthographicCamera(0, 1, 0, 1, .1, 1000);
    camera.position.z = 500;
    scene.add(new T.AmbientLight(0xe6e1f7, .5));
    const light = new T.DirectionalLight(0xffffff, 2.1);
    light.position.set(-300, 400, 800);
    scene.add(light);
    const fill = new T.DirectionalLight(0xc9c4ed, .5);
    fill.position.set(400, -200, 600);
    scene.add(fill);

    const grain = new Uint8Array(128 * 64 * 4);
    let seed = 11627;
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 128; x++) {
        seed = (1664525 * seed + 1013904223) >>> 0;
        const value = 128 + Math.sin(y * 2.7 + x * .07) * 26 + (seed / 4294967296 - .5) * 65;
        const index = (y * 128 + x) * 4;
        grain[index] = grain[index + 1] = grain[index + 2] = value;
        grain[index + 3] = 255;
      }
    }
    const texture = new T.DataTexture(grain, 128, 64);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.needsUpdate = true;
    surface = new T.MeshPhysicalMaterial({
      color: 0xd9d7e3, roughness: .86, sheen: 1, sheenColor: 0xffffff,
      sheenRoughness: .7, bumpMap: texture, bumpScale: .12,
      transparent: true, vertexColors: true, depthWrite: false
    });
    fibers = new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .16, depthWrite: false });
    return true;
  }

  function rebuild() {
    const bounds = section.getBoundingClientRect();
    const image = portrait.getBoundingClientRect();
    const text = copy.getBoundingClientRect();
    const mobile = bounds.width <= 800;
    const left = image.left - bounds.left;
    const right = image.right - bounds.left;
    const top = image.top - bounds.top + bleed;
    const bottom = image.bottom - bounds.top + bleed;
    const textTop = text.top - bounds.top + bleed;
    width = bounds.width;
    height = mobile ? Math.min(bottom + 100, textTop) : bounds.height + bleed;
    const end = mobile ? Math.min(bottom + 66, textTop - 24) : Math.min(height - 55, bottom + Math.max(210, (height - bottom) * .8));
    const outer = mobile ? Math.min(width - 20, right + 45) : Math.min(text.left - bounds.left - 34, right + 105);
    const v = (x, y) => new T.Vector3(x, y, 0);
    const path = new T.CurvePath();
    const entry = v(mobile ? width * .88 : width * .76, 12);
    const near = v(left - 28, top - 24);
    const hidden = v(left + image.width * .45, top + image.height * .45);
    const emerge = v(right - 18, bottom - 120);
    const turn = v(right + 9, mobile ? Math.min(bottom + 14, end - 14) : bottom + 77);
    path.add(new T.CubicBezierCurve3(entry, v(width * .6, 110), v(left - 100, 34), near));
    path.add(new T.CubicBezierCurve3(near, v(left - 44, top + 38), v(left + 70, top + 70), hidden));
    path.add(new T.CubicBezierCurve3(hidden, v(right - 80, bottom - 180), v(right - 25, bottom - 145), emerge));
    path.add(new T.CubicBezierCurve3(emerge, v(outer, bottom - 100), v(outer, mobile ? Math.min(bottom + 26, end - 12) : bottom + 26), turn));
    path.add(new T.CubicBezierCurve3(turn, v(right - 70, mobile ? end - 8 : bottom + 145), v(Math.max(18, left - 135), end - 80), v(left + 20, end)));
    path.updateArcLengths();

    if (strand) {
      scene.remove(strand);
      strand.traverse(object => object.geometry?.dispose());
    }
    strand = new T.Group();
    strand.scale.y = -1;
    strand.position.y = height;
    scene.add(strand);
    const length = path.getLength();
    const rings = Math.min(1200, Math.max(320, Math.ceil(length / 2.6)));
    const plyRadius = mobile ? .62 : .84;
    const twistRadius = mobile ? .79 : 1.03;
    const point = new T.Vector3();
    const normal = new T.Vector3();
    const points = path.getSpacedPoints(rings);
    samples = points.filter((_, i) => i % 12 === 0);

    function opacity(t, position) {
      const dx = Math.max(left - position.x, 0, position.x - right);
      const dy = Math.max(top - position.y, 0, position.y - bottom);
      const proximity = Math.exp(-Math.hypot(dx, dy) / 125);
      return (.34 + .36 * proximity) * smooth(t / .09) * smooth((1 - t) / .12);
    }

    class Ply extends T.Curve {
      constructor(phase) {
        super();
        this.phase = phase;
      }
      getPoint(t, output = new T.Vector3()) {
        path.getPointAt(t, output);
        const tangent = path.getTangentAt(t, point);
        normal.set(-tangent.y, tangent.x, 0);
        const angle = t * length / 12 * Math.PI * 2 + this.phase;
        output.addScaledVector(normal, Math.cos(angle) * twistRadius);
        output.z += Math.sin(angle) * twistRadius;
        return output;
      }
      getPointAt(t, output) {
        return this.getPoint(t, output);
      }
      getTangentAt(t, output) {
        return this.getTangent(t, output);
      }
    }

    for (let ply = 0; ply < 3; ply++) {
      const geometry = new T.TubeGeometry(new Ply(ply * Math.PI * 2 / 3), rings, plyRadius, 5, false);
      const colors = new Float32Array(geometry.attributes.position.count * 4);
      for (let ring = 0; ring <= rings; ring++) {
        const alpha = opacity(ring / rings, points[ring]);
        for (let side = 0; side <= 5; side++) {
          const offset = (ring * 6 + side) * 4;
          colors[offset] = colors[offset + 1] = colors[offset + 2] = 1;
          colors[offset + 3] = alpha;
        }
      }
      geometry.setAttribute('color', new T.BufferAttribute(colors, 4));
      strand.add(new T.Mesh(geometry, surface));
    }
    surface.bumpMap.repeat.set(length / 10, 1);

    const hairPositions = [];
    const hairColors = [];
    for (let i = 3; i < rings - 3; i += 4) {
      const t = i / rings;
      const p = points[i];
      const tangent = path.getTangentAt(t, point);
      normal.set(-tangent.y, tangent.x, 0);
      const side = Math.sin(i * 13.1) < 0 ? -1 : 1;
      const reach = 2 + Math.abs(Math.sin(i * 7.7)) * 2.3;
      const start = p.clone().addScaledVector(normal, side * .9);
      const tip = p.clone().addScaledVector(normal, side * reach).addScaledVector(tangent, .7);
      hairPositions.push(start.x, start.y, .4, tip.x, tip.y, .4);
      const alpha = opacity(t, p);
      hairColors.push(.83, .81, .91, alpha, .83, .81, .91, 0);
    }
    const fuzz = new T.BufferGeometry();
    fuzz.setAttribute('position', new T.Float32BufferAttribute(hairPositions, 3));
    fuzz.setAttribute('color', new T.Float32BufferAttribute(hairColors, 4));
    strand.add(new T.LineSegments(fuzz, fibers));
    camera.right = width;
    camera.top = height;
    camera.bottom = 0;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    canvas.style.height = height + 'px';
  }

  function render() {
    frame = 0;
    if (!visible || document.hidden) return;
    if (!renderer && !initialize()) return;
    rebuild();
    renderer.render(scene, camera);
  }

  function schedule() {
    if (visible && !frame && !document.hidden) frame = requestAnimationFrame(render);
  }

  function move() {
    canvas.style.setProperty('--thread-x', pointerDrift.x.toFixed(2) + 'px');
    canvas.style.setProperty('--thread-y', (pointerDrift.y + scrollDrift).toFixed(2) + 'px');
  }

  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible) schedule();
  }, { rootMargin: '180px' });
  observer.observe(section);
  new ResizeObserver(schedule).observe(section);
  portrait.addEventListener('load', schedule);
  document.fonts?.ready.then(schedule);
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('resize', schedule, { passive: true });
  reduceMotion.addEventListener('change', () => {
    pointerDrift = { x: 0, y: 0 };
    scrollDrift = 0;
    move();
    schedule();
  });
  section.addEventListener('pointermove', event => {
    if (reduceMotion.matches || event.pointerType !== 'mouse' || !samples.length) return;
    const bounds = section.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top + bleed;
    let nearest = samples[0];
    for (const point of samples) {
      if (Math.hypot(point.x - x, point.y - y) < Math.hypot(nearest.x - x, nearest.y - y)) nearest = point;
    }
    const distance = Math.hypot(nearest.x - x, nearest.y - y);
    const strength = Math.max(0, 1 - distance / 70) * 3;
    pointerDrift = { x: (nearest.x - x) / Math.max(1, distance) * strength, y: (nearest.y - y) / Math.max(1, distance) * strength };
    move();
  }, { passive: true });
  section.addEventListener('pointerleave', () => {
    pointerDrift = { x: 0, y: 0 };
    move();
  });
  window.addEventListener('scroll', () => {
    if (!visible || reduceMotion.matches) return;
    const top = section.getBoundingClientRect().top;
    scrollDrift = Math.max(-3, Math.min(3, top / innerHeight * 3));
    move();
  }, { passive: true });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    canvas.hidden = true;
    observer.disconnect();
  });
})();
