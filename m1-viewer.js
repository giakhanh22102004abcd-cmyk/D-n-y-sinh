// Compact M1 viewer for the portfolio. Distances in the exploded view are illustrative.
(() => {
  'use strict';
  const en = new URLSearchParams(location.search).get('lang') === 'en';
  const t = (vi, english) => en ? english : vi;
  const find = sel => document.querySelector(sel);
  const [frame, canvas, photo, menu, hint, zoom, scale, output, spin, split, wire, reset] =
    ['main', 'canvas', '#photo', 'nav', '#hint', '#zoom', '#scale', 'output', '#spin', '#split', '#wire', '#reset'].map(find);
  if (en) {
    document.documentElement.lang = 'en';
    document.title = 'M1 · Interactive model';
    canvas.setAttribute('aria-label', 'M1 model. Arrow keys rotate, plus and minus zoom, 0 resets the view.');
    menu.setAttribute('aria-label', 'Model controls');
    scale.setAttribute('aria-label', 'Zoom');
    photo.alt = 'M1 sensor assembly and controller';
    hint.textContent = 'Drag to rotate';
  }
  const label = (button, text, name = text) => {
    button.lastElementChild.textContent = text;
    button.setAttribute('aria-label', name);
    button.title = name;
  };
  const pressed = (button, active) => button.setAttribute('aria-pressed', String(active));
  label(reset, t('Đặt lại', 'Reset'));
  let mode = 0, spinning = false, lost = false;
  function sync() {
    pressed(spin, spinning);
    pressed(split, mode > 0);
    pressed(wire, mode === 2);
    label(spin, spinning ? t('Dừng', 'Pause') : '360°', spinning ? t('Dừng xoay', 'Pause rotation') : t('Tự xoay 360°', 'Rotate 360°'));
    label(split, mode ? t('Ráp lại', 'Assemble') : t('Tách cụm', 'Explode'));
    label(wire, mode === 2 ? t('Nối dây', 'Connect') : t('Tách dây', 'Wiring'));
  }
  function still() {
    lost = true;
    mode = mode ? 1 : 0;
    spinning = false;
    photo.hidden = menu.hidden = false;
    spin.hidden = wire.hidden = reset.hidden = canvas.hidden = zoom.hidden = true;
    hint.previousElementSibling.hidden = true;
    hint.textContent = t('M1 · Ảnh mô hình', 'M1 · Model preview');
    split.onclick = () => {
      mode = 1 - mode;
      photo.src = './tn03/assets/' + (mode ? 'open' : 'whole') + '-dec.webp';
      photo.alt = mode ? t('Các cụm M1 tách rời', 'Exploded M1 assembly') : t('Cụm đo và hộp điều khiển M1', 'M1 sensor assembly and controller');
      sync();
    };
    if (mode) { mode = 0; split.click(); } else sync();
  }
  function init(T) {
    if (!T || !window.WebGL2RenderingContext) return still();
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
    if (!gl) return still();
    const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
    renderer.outputColorSpace = T.SRGBColorSpace;
    const scene = new T.Scene(), camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 2200);
    const env = new T.PMREMGenerator(renderer), room = new T.RoomEnvironment();
    const sky = env.fromScene(room, .04);
    scene.environment = sky.texture;
    room.dispose?.();
    env.dispose();
    scene.add(new T.HemisphereLight(0xc5e4ff, 0x758db0, 1.03));
    function light(color, power, x, y, z) {
      const key = new T.DirectionalLight(color, power);
      key.position.set(x, y, z);
      scene.add(key);
    }
    light(0xfff0dc, 2.6, -120, 245, 126);
    light(0x3ac4ff, 3.65, 150, 80, -165);
    light(0xffad5b, 1.42, -120, 25, -142);
    light(0x779cff, 1.4, 38, -135, 62);
    const model = window.makeM1(T, false);
    model.add(window.makeController(T, false));
    window.enrichM1(T, model, false);
    scene.add(model);
    const pieces = window.rigM1(model, false).map(({ m, i, rig }) => {
      m.geometry.computeBoundingBox();
      const { min, max } = m.geometry.boundingBox, corners = [];
      m.updateMatrix();
      for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
        corners.push(new T.Vector3(x, y, z).applyMatrix4(m.matrix));
      }
      return { m, i, rig, corners, baseX: m.position.x, baseY: m.position.y, baseZ: m.position.z, angle: m.rotation.y };
    });
    const route = window.linkM1Wires(T, pieces);
    const rack = window.M1CableRack(T, pieces, scene);
    const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
    const ease = x => { const a = clamp(x, 0, 1); return a * a * (3 - 2 * a); };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const pace = window.M1Motion;
    const home = [.54, .61], goal = [0, pace.joint, 1];
    let width, height, previous = -1, open = 0, zoomFactor = 1;
    let [yaw, pitch] = home, motion = null, now = 0, raf = 0, onscreen = true;
    function arrange() {
      if (open === previous) return;
      previous = open;
      rack.restore();
      const done = pace.pose(open);
      const p = window.m1Pose(done, true);
      pace.align(done,p);
      const spread = pace.clearance(open);
      if (spread) pace.placeBoards(p, open);
      pace.apply(pieces,p,done,false);
      route(p);
      rack.spread(spread, spread ? pace.cables(open) : null);
    }
    // Fit the projected outline, including the moving cables, to the space
    // between the controls. Avoid a fixed bounding sphere shrinking the kit.
    function draw() {
      if (!width || !height || lost) return;
      arrange();
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      camera.position.set(sy * cp * 900, sp * 900, cy * cp * 900);
      camera.lookAt(0, 0, 0);
      let left = Infinity, right = -Infinity, top = -Infinity, bottom = Infinity;
      for (const part of pieces) {
        const pos = part.m.position;
        const dx = pos.x - part.baseX, dy = pos.y - part.baseY, dz = pos.z - part.baseZ;
        for (const v of part.corners) {
          const x = v.x + dx, z = v.z + dz;
          const a = x * cy - z * sy, b = (v.y + dy) * cp - (x * sy + z * cy) * sp;
          left = Math.min(left, a); right = Math.max(right, a);
          top = Math.max(top, b); bottom = Math.min(bottom, b);
        }
      }
      const unit = Math.max((right - left) / width, (top - bottom) / height) * 1.08 / zoomFactor;
      const midX = (left + right) / 2, midY = (top + bottom) / 2;
      camera.left = midX - width * unit / 2; camera.right = midX + width * unit / 2;
      camera.bottom = midY - height * unit / 2; camera.top = midY + height * unit / 2;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
    function schedule() {
      if (!raf && !lost && onscreen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function tick(time) {
      raf = 0;
      if (lost || !onscreen || document.hidden) return;
      const elapsed = now ? Math.max(0, time - now) : 0;
      const dt = motion && goal[mode] < open ? elapsed : Math.min(450, elapsed);
      now = time;
      if (motion) {
        motion.elapsed += dt;
        const f = reduced.matches ? 1 : ease(motion.elapsed / motion.duration);
        open = reduced.matches ? goal[mode] : pace.advance(open, goal[mode], dt / 1000);
        const phase = open === goal[mode] ? t('Kéo để xoay', 'Drag to rotate') : pace.caption(open, goal[mode], en);
        if (hint.textContent !== phase) hint.textContent = phase;
        if (motion.orbit) {
          yaw = motion.yaw + motion.turn * f;
          pitch = motion.pitch + motion.tilt * f;
        }
        if (open === goal[mode] && (f === 1 || !motion.orbit)) motion = null;
      }
      if (spinning) yaw += dt * .00054;
      draw();
      if (motion || spinning) schedule(); else now = 0;
    }
    function setZoom(value) {
      scale.value = String(Math.round(clamp(value, 70, 280)));
      zoomFactor = Number(scale.value) / 100;
      output.value = scale.value + '%';
      schedule();
    }
    function pauseOrbit() {
      if (motion) motion.orbit = false;
      if (spinning) { spinning = false; sync(); }
    }
    function select(value) {
      mode = value;
      spinning = false;
      const [az, alt] = [home, [.36, .31], [.09, .14]][mode];
      const turn = Math.atan2(Math.sin(az - yaw), Math.cos(az - yaw));
      now = performance.now();
      motion = { yaw, pitch, turn, tilt: alt - pitch, orbit: true, elapsed: 0, duration: goal[mode] > open ? 1200 : 600 };
      setZoom(100);
      sync();
    }
    spin.onclick = () => {
      if (motion) motion.orbit = false;
      spinning = !spinning;
      sync();
      schedule();
    };
    split.onclick = () => select(mode ? 0 : 1);
    wire.onclick = () => select(mode === 2 ? 1 : 2);
    reset.onclick = () => select(0);
    scale.oninput = () => setZoom(+scale.value);
    canvas.onkeydown = e => {
      const arrows = { ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowDown: [0, -.14], ArrowUp: [0, .14] };
      if (Object.hasOwn(arrows, e.key)) {
        pauseOrbit();
        yaw += arrows[e.key][0];
        pitch = clamp(pitch + arrows[e.key][1], -1.56, 1.56);
        schedule();
      } else if (['+', '=', '-'].includes(e.key)) setZoom(+scale.value + (e.key === '-' ? -15 : 15));
      else if (e.key === '0') select(0);
      else if (e.key === ' ') spin.click();
      else return;
      e.preventDefault();
    };
    canvas.addEventListener('wheel', e => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      setZoom(+scale.value * Math.exp(-clamp(e.deltaY * (e.deltaMode ? .03 : .0018), -.3, .3)));
    }, { passive: false });
    const pointers = new Map();
    const distance = () => {
      const [a, b] = pointers.values();
      return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
    };
    canvas.onpointerdown = e => {
      if (e.button !== 0 || pointers.size > 1) return;
      pauseOrbit();
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, e);
      canvas.focus({ preventScroll: true });
    };
    let pinchZoom = 0;
    canvas.onpointermove = e => {
      const before = pointers.get(e.pointerId);
      if (!before) return;
      const pinch = pointers.size === 2 ? distance() : 0;
      pointers.set(e.pointerId, e);
      if (pinch) {
        pinchZoom = clamp((pinchZoom || +scale.value) * distance() / pinch, 70, 280);
        return setZoom(pinchZoom);
      }
      yaw -= (e.clientX - before.clientX) * 5.8 / width;
      pitch = clamp(pitch + (e.clientY - before.clientY) * 3.1 / height, -1.56, 1.56);
      schedule();
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = e => {
      pointers.delete(e.pointerId); pinchZoom = 0;
    };
    window.addEventListener('blur', () => { pointers.clear(); pinchZoom = 0; });
    function resize() {
      width = frame.clientWidth;
      height = frame.clientHeight;
      if (!width || !height || lost) return;
      renderer.setPixelRatio(Math.min(2, Math.max(1.25, devicePixelRatio), Math.sqrt(2400000 / width / height)));
      renderer.setSize(width, height, false);
      schedule();
    }
    const box = new ResizeObserver(resize);
    box.observe(frame);
    const visible = new IntersectionObserver(entries => {
      onscreen = entries[0].isIntersecting;
      now = 0;
      if (onscreen) schedule();
    });
    visible.observe(frame);
    document.addEventListener('visibilitychange', () => { now = 0; schedule(); });
    canvas.addEventListener('webglcontextlost', still, { once: true });
    window.addEventListener('pagehide', e => {
      if (e.persisted) return;
      cancelAnimationFrame(raf);
      box.disconnect(); visible.disconnect();
      rack.dispose();
      const materials = new Set(), geometry = new Set();
      model.traverse(obj => {
        if (obj.geometry) geometry.add(obj.geometry);
        if (obj.material) materials.add(obj.material);
      });
      geometry.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      sky.dispose(); renderer.dispose();
    });
    sync();
    menu.hidden = zoom.hidden = false;
    resize();
    draw();
    canvas.hidden = false;
    photo.hidden = true;
  }
  try { init(window.THREE); }
  catch (error) { console.warn('M1', error); still(); }
})();
