/* Turntable and ground projection in the 光影太极径 case study. */
(() => {
  const activeMounts = new WeakMap();
  let instanceCount = 0;

  // The same cutout is used for the plate and its projection.
  const cutout = [
    'M-46 -15C-42 -32 -17 -48 2 -47C16 -46 17 -35 8 -28C-4 -19 -27 -22 -35 -10C-40 -3 -49 -5 -46 -15Z',
    'M33 -42C49 -34 55 -14 48 0C44 8 32 8 31 -1C29 -12 19 -19 22 -31C23 -38 28 -44 33 -42Z',
    'M-46 19C-37 4 -18 -2 -1 4C17 11 13 29 -2 38C-17 48 -37 43 -45 33C-49 28 -49 24 -46 19Z',
    'M18 28C27 21 40 14 46 19C54 26 39 42 26 47C16 50 9 41 18 28Z'
  ].join(' ');
  const plateEdge = 'M74 0A74 74 0 1 0 -74 0A74 74 0 1 0 74 0Z';
  const degree = 180 / Math.PI;

  window.mountManmanLightStudy = function mountManmanLightStudy(root) {
    if (!root) return;
    activeMounts.get(root)?.();

    const id = `light-study-${++instanceCount}`;
    const ticks = Array.from({length: 24}, (_, index) => {
      const y = index % 6 === 0 ? -81 : -84;
      return `<path d="M0 -87V${y}" transform="rotate(${index * 15})"/>`;
    }).join('');

    root.innerHTML = `
      <div class="light-study">
        <div class="light-study-visuals">
          <figure class="light-study-panel">
            <figcaption><span>01</span> 镂空转盘</figcaption>
            <div class="light-study-dial-frame">
              <svg viewBox="0 0 320 216" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="${id}-metal" x2="1" y2="1" gradientUnits="objectBoundingBox">
                    <stop stop-color="#ebe1cb"/><stop offset=".44" stop-color="#958a80"/><stop offset="1" stop-color="#514853"/>
                  </linearGradient>
                  <radialGradient id="${id}-cutout">
                    <stop stop-color="#b58650"/><stop offset="1" stop-color="#34271e"/>
                  </radialGradient>
                </defs>
                <g transform="translate(160 108)">
                  <circle r="94" fill="none" stroke="#e1c8a1" opacity=".13"/>
                  <g fill="none" stroke="#e1c8a1" stroke-width="1.1" opacity=".46">${ticks}</g>
                  <circle cy="6" r="75" fill="#08070a" stroke="#746253" stroke-width="2"/>
                  <circle r="73" fill="url(#${id}-cutout)"/>
                  <g data-light-disc>
                    <path d="${plateEdge} ${cutout}" fill="url(#${id}-metal)" fill-rule="evenodd"/>
                    <path d="${cutout}" fill="none" stroke="#e2ceb4" stroke-opacity=".46"/>
                    <circle r="73" fill="none" stroke="#e2ceb4" stroke-opacity=".58"/>
                    <circle r="66" fill="none" stroke="#3a2f2f" stroke-opacity=".35"/>
                    <path d="M0 -69l-4 7h8z" fill="#fff1ce"/>
                  </g>
                </g>
              </svg>
              <div class="light-study-knob" aria-hidden="true"></div>
            </div>
          </figure>
          <figure class="light-study-panel">
            <figcaption><span>02</span> 步道投影</figcaption>
            <svg viewBox="0 0 320 216" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="${id}-floor" x2="0" y2="1">
                  <stop stop-color="#352b30"/><stop offset="1" stop-color="#19151c"/>
                </linearGradient>
                <radialGradient id="${id}-glow">
                  <stop stop-color="#e4ae60" stop-opacity=".32"/>
                  <stop offset="1" stop-color="#e4ae60" stop-opacity="0"/>
                </radialGradient>
                <filter id="${id}-soft"><feGaussianBlur stdDeviation="1.5"/></filter>
              </defs>
              <path d="M24 187 141 35h141l15 152z" fill="url(#${id}-floor)" stroke="#c0a68c" stroke-opacity=".23"/>
              <path d="M45 160h249M70 127h220M92 98h194M111 73h173M157 35 89 187M201 35l-21 152M248 35l28 152"
                fill="none" stroke="#b19682" stroke-opacity=".19"/>
              <ellipse cx="197" cy="109" rx="104" ry="63" fill="url(#${id}-glow)"/>
              <g fill="#c89a59" opacity=".55">
                <ellipse cx="83" cy="166" rx="10" ry="4" transform="rotate(-22 83 166)"/>
                <ellipse cx="104" cy="154" rx="12" ry="5" transform="rotate(-22 104 154)"/>
                <ellipse cx="125" cy="143" rx="13" ry="6" transform="rotate(-22 125 143)"/>
                <ellipse cx="230" cy="69" rx="7" ry="3" transform="rotate(-22 230 69)"/>
                <ellipse cx="245" cy="61" rx="6" ry="2.5" transform="rotate(-22 245 61)"/>
              </g>
              <g transform="translate(197 111) rotate(-19) scale(.91 .57)">
                <circle r="74" fill="#1b141c" fill-opacity=".6" stroke="#e4b86f" stroke-opacity=".44" stroke-width="1.5"/>
                <g data-light-projection>
                  <path d="${cutout}" fill="#f1b765" opacity=".67" filter="url(#${id}-soft)"/>
                  <path d="${cutout}" fill="#f3cb86"/>
                </g>
              </g>
            </svg>
          </figure>
        </div>
        <div class="light-study-controls">
          <label for="${id}-angle">转盘角度</label>
          <input id="${id}-angle" type="range" min="0" max="360" step="1" value="24" aria-describedby="${id}-hint">
          <output for="${id}-angle" aria-hidden="true">24°</output>
          <p id="${id}-hint">拨动盘面或拖动滑条，观察提示停留的光纹怎样转向。</p>
        </div>
      </div>`;

    const disc = root.querySelector('[data-light-disc]');
    const projection = root.querySelector('[data-light-projection]');
    const knob = root.querySelector('.light-study-knob');
    const range = root.querySelector('input[type="range"]');
    const output = root.querySelector('output');
    const events = new AbortController();
    const options = {signal: events.signal};
    let angle = 24;
    let drag = null;

    function setAngle(value) {
      angle = value;
      const rotation = `rotate(${angle})`;
      disc.setAttribute('transform', rotation);
      projection.setAttribute('transform', rotation);
      const rounded = Math.round(angle);
      range.value = String(rounded);
      range.setAttribute('aria-valuetext', `${rounded} 度`);
      output.value = `${rounded}°`;
    }

    function bearing(event, box) {
      const x = event.clientX - box.left - box.width / 2;
      const y = event.clientY - box.top - box.height / 2;
      return Math.hypot(x, y) < 6 ? null : Math.atan2(y, x) * degree;
    }

    function stopDrag(event) {
      if (!drag || (event && drag.pointerId !== event.pointerId)) return;
      const {pointerId} = drag;
      drag = null;
      knob.classList.remove('is-dragging');
      if (knob.hasPointerCapture(pointerId)) knob.releasePointerCapture(pointerId);
    }

    range.addEventListener('input', () => setAngle(range.valueAsNumber), options);
    knob.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      const box = knob.getBoundingClientRect();
      drag = {pointerId: event.pointerId, box, bearing: bearing(event, box)};
      knob.setPointerCapture(event.pointerId);
      knob.classList.add('is-dragging');
    }, options);
    knob.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const next = bearing(event, drag.box);
      if (next !== null && drag.bearing !== null) {
        // Keep a continuous gesture across the 180° boundary.
        const delta = (next - drag.bearing + 540) % 360 - 180;
        setAngle((angle + delta + 360) % 360);
      }
      drag.bearing = next;
    }, options);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      knob.addEventListener(type, stopDrag, options);
    }
    setAngle(angle);

    const cleanup = () => {
      events.abort();
      stopDrag();
      if (activeMounts.get(root) === cleanup) activeMounts.delete(root);
    };
    activeMounts.set(root, cleanup);
    return cleanup;
  };
})();
