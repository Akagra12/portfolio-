// A trefoil drawn with strands of points. Keep the geometry local and upload it once.
(() => {
  const canvas = document.querySelector('#sculpture');
  if (!canvas) return;
  const figure = canvas.closest('figure');
  const play = figure.querySelector('[data-play]');
  const reset = figure.querySelector('[data-reset]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI } = Math;
  const tau = 2 * PI;

  function knot(t) {
    return [sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -1.16 * sin(3 * t)];
  }

  function makeCloud() {
    const data = [];
    // A repeatable distribution keeps the initial pose identical on each load.
    let seed = 7;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const rings = 1060, strands = 116;
    for (let i = 0; i < rings; i++) {
      const t = tau * i / rings;
      const [x, y, z] = knot(t);
      // Construct a local orthonormal frame about the tangent to the curve.
      const dx = cos(t) + 4 * cos(2*t);
      const dy = -sin(t) + 4 * sin(2*t);
      const dz = -3.48 * cos(3*t);
      const xy = Math.hypot(dx, dy);
      const length = Math.hypot(xy, dz);
      const nx = dy / xy, ny = -dx / xy;
      const bx = ny * dz / length, by = -nx * dz / length, bz = xy / length;
      for (let j = 0; j < strands; j++) {
        const a = tau * j / strands + 2 * t;
        const stray = random() < .085;
        const r = .82 + .09 * sin(3*t + .4) + .032 * cos(6*a + 3*t)
          + (stray ? (random() - .32) * .8 : random() * .012);
        const u = r * cos(a), v = r * sin(a);
        const light = .5 + .5 * cos(5*a - 2*t);
        const size = stray ? .4 + random() * 1.45 : .9 + random() * .42;
        data.push(x + nx*u + bx*v, y + ny*u + by*v, z + bz*v,
          size, stray ? random() * .42 : .43 + light * .56, t);
      }
    }
    return new Float32Array(data);
  }

  // Shader coordinates are in model space, with positive Y pointing up.
  function renderer(points) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false });
    if (!gl) return fallback(points);
    const program = gl.createProgram();
    function attach(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, `
      attribute vec3 position, style;
      uniform vec3 angles;
      uniform vec2 scale;
      uniform float time, pixel, dark;
      varying vec4 tint;
      mat2 rot(float v) { return mat2(cos(v), sin(v), -sin(v), cos(v)); }
      void main() {
        vec3 p = position;
        p.z += .085 * sin(style.z * 4.0 + time);
        p.xz = rot(angles.x) * p.xz;
        p.yz = rot(angles.y) * p.yz;
        p.xy = rot(angles.z) * p.xy;
        float depth = clamp(.52 + p.z * .19, 0., 1.);
        gl_Position = vec4(p.xy * scale * (1. + .028*p.z), 0., 1.);
        gl_PointSize = pixel * style.x * (.83 + .54*depth);
        vec3 lightInk = mix(vec3(.48,.75,1.),vec3(.005,.066,.77),pow(depth,.71));
        vec3 darkInk = mix(vec3(.16,.29,.92),vec3(.43,.83,1.),depth);
        float pulse = .92 + .08 * sin(6. * style.z - 2. * time);
        tint = vec4(mix(lightInk, darkInk, dark), style.y * (.07 + 1.1*depth) * pulse);
      }`);
    attach(gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying vec4 tint;
      void main() {
        float edge = distance(gl_PointCoord, vec2(.5));
        gl_FragColor = vec4(tint.rgb, tint.a * (1. - smoothstep(.23, .5, edge)));
      }`);
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    for (const [name, offset] of [['position', 0], ['style', 12]]) {
      const id = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(id);
      gl.vertexAttribPointer(id, 3, gl.FLOAT, false, 24, offset);
    }
    const uniform = name => gl.getUniformLocation(program, name);
    const angle = uniform('angles'), size = uniform('scale'), tick = uniform('time');
    const pixel = uniform('pixel'), dark = uniform('dark');
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return (x, y, z, t, unit, night) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3f(angle, x, y, z);
      gl.uniform2f(size, 2*unit / canvas.width, 2*unit / canvas.height);
      gl.uniform1f(pixel, unit / 35);
      gl.uniform1f(tick, t);
      gl.uniform1f(dark, night ? 1 : 0);
      gl.drawArrays(gl.POINTS, 0, points.length / 6);
    };
  }

  // Keep the same sculpture on devices without hardware-accelerated WebGL.
  function fallback(points) {
    const ctx = canvas.getContext('2d');
    return (x, y, z, t, unit, night) => {
      const cx = cos(x), sx = sin(x), cy = cos(y), sy = sin(y);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(cos(z), -sin(z), -sin(z), -cos(z), canvas.width/2, canvas.height/2);
      ctx.fillStyle = night ? '#87bcff' : '#174dff';
      for (let i = 0; i < points.length; i += 18) {
        const a = points[i], b = points[i+1], c = points[i+2];
        const depth = sx*a + cx*c;
        const d = sy*b + cy*depth;
        const w = unit * (1 + .028*d);
        const dot = unit / 52 * points[i+3];
        ctx.globalAlpha = points[i+4] * (.76 + .2*d);
        ctx.fillRect((cx*a - sx*c)*w, (cy*b - sy*depth)*w, dot, dot);
      }
      ctx.resetTransform();
    };
  }

  const cloud = makeCloud();
  let draw = renderer(cloud);
  let rotationX = 0, rotationY = 0, elapsed = 0;
  let drag, frame, last = 0, visible = false, playing = !reducedMotion.matches;
  function render() {
    const unit = Math.min(canvas.width / 8.35, canvas.height / 8.35);
    const t = elapsed * .00042;
    draw(.11 + rotationX + .14 * sin(t), -.18 + rotationY + .11 * sin(t*.7),
      -.79 + .085 * sin(.85*t), t, unit, document.documentElement.dataset.theme === 'dark');
  }
  function animate(now) {
    if (now - last >= 1000 / 32) {
      if (last) elapsed += Math.min(80, now - last);
      last = now;
      render();
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    const label = playing ? 'Pause animation' : 'Play animation';
    play.setAttribute('aria-label', label);
    play.title = label;
    play.dataset.play = String(playing);
    if (visible && !document.hidden && !drag && playing) frame = requestAnimationFrame(animate);
  }
  new ResizeObserver(() => {
    const scale = Math.min(2, Math.max(1.5, devicePixelRatio));
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    render();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('themechange', render);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(frame); });
  canvas.addEventListener('webglcontextrestored', () => { draw = renderer(cloud); render(); sync(); });
  reducedMotion.addEventListener('change', () => { playing = !reducedMotion.matches; sync(); });
  play.addEventListener('click', () => { playing = !playing; sync(); });
  reset.addEventListener('click', () => {
    rotationX = rotationY = elapsed = 0;
    render();
  });
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, rx: rotationX, ry: rotationY };
    sync();
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
    rotationX = drag.rx - (e.clientX - drag.x) * .009;
    rotationY = drag.ry + (e.clientY - drag.y) * .009;
    render();
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; sync(); });
  canvas.addEventListener('keydown', e => {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    rotationX += e.key === 'ArrowLeft' ? .16 : e.key === 'ArrowRight' ? -.16 : 0;
    rotationY += e.key === 'ArrowUp' ? -.16 : e.key === 'ArrowDown' ? .16 : 0;
    render();
  });
})();
