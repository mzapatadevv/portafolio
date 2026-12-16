// Hero 3D scene: a slowly turning wireframe polyhedron with an inner core and dust.
// Bundled with esbuild so only the used parts of three.js ship (see README).
import {
  Scene, PerspectiveCamera, WebGLRenderer, Group, Color,
  IcosahedronGeometry, OctahedronGeometry, EdgesGeometry, LineSegments, LineBasicMaterial,
  Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, MathUtils
} from 'three';

export function initHero(canvas, { reduced = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.z = 6.2;

  const ink = new Color('#ededeb');
  const accent = new Color('#e2b866');
  const root = new Group();
  scene.add(root);

  // outer shell
  const shellGeo = new IcosahedronGeometry(1.7, 2);
  const shell = new LineSegments(new EdgesGeometry(shellGeo, 1), new LineBasicMaterial({ color: ink, transparent: true, opacity: 0.2 }));
  const nodes = new Points(shellGeo, new PointsMaterial({ color: accent, size: 0.035, transparent: true, opacity: 0.9, sizeAttenuation: true }));
  root.add(shell, nodes);

  // inner core
  const core = new LineSegments(
    new EdgesGeometry(new OctahedronGeometry(0.8, 1)),
    new LineBasicMaterial({ color: accent, transparent: true, opacity: 0.55 })
  );
  root.add(core);

  // dust
  const N = 380, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 2.4 + Math.random() * 2.6, t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(p) * Math.cos(t);
    pos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
    pos[i * 3 + 2] = r * Math.cos(p);
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  const dust = new Points(dustGeo, new PointsMaterial({ color: ink, size: 0.012, transparent: true, opacity: 0.45 }));
  scene.add(dust);

  const state = { mx: 0, my: 0, tx: 0, ty: 0, scroll: 0, visible: true, running: false, raf: 0, t: 0 };

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

  addEventListener('pointermove', e => {
    state.tx = (e.clientX / innerWidth - 0.5) * 2;
    state.ty = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  function frame(now) {
    state.raf = 0;
    if (!state.visible || document.hidden) { state.running = false; return; }
    const dt = Math.min((now - state.t) / 1000 || 0.016, 0.05); state.t = now;
    state.mx += (state.tx - state.mx) * 0.05;
    state.my += (state.ty - state.my) * 0.05;
    root.rotation.y += dt * 0.12 + state.scroll * 0.0008;
    root.rotation.x = MathUtils.lerp(root.rotation.x, state.my * 0.35 + state.scroll * 0.9, 0.06);
    root.rotation.z = state.mx * 0.12;
    core.rotation.y -= dt * 0.35; core.rotation.x += dt * 0.2;
    dust.rotation.y += dt * 0.015;
    const s = 1 - state.scroll * 0.35;
    root.scale.setScalar(s);
    root.position.x = state.mx * 0.18;
    renderer.render(scene, camera);
    state.raf = requestAnimationFrame(frame);
  }
  function start() { if (!state.running && !reduced) { state.running = true; state.t = performance.now(); state.raf = requestAnimationFrame(frame); } }

  new IntersectionObserver(([e]) => { state.visible = e.isIntersecting; if (state.visible) start(); }, { threshold: 0 }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });

  renderer.render(scene, camera); // first frame (also the only one with reduced motion)
  start();

  return {
    setScroll(p) { state.scroll = p; if (reduced) renderer.render(scene, camera); },
    destroy() { cancelAnimationFrame(state.raf); ro.disconnect(); renderer.dispose(); }
  };
}
