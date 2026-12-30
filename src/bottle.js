// The live 3D bottle on the scents section. Build with: npm run build
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import LOGO from './logo.js';

const logo = new Path2D(LOGO);
const V = (x, y) => new THREE.Vector2(x, y);

// ---- soft moving light behind the glass: one pool of colour per scent note
const LIGHT = /* glsl */ `
  uniform vec3 uBg, uA, uB, uC; uniform float uT, uAspect, uSize; uniform vec2 uCenter;
  vec3 backdrop(vec2 p){
    vec2 q = (p - uCenter) * vec2(uAspect, 1.) / uSize;
    vec3 c = uBg;
    float a = exp(-3.2*dot(q-vec2(-.42+.10*sin(uT*.5), .30+.08*cos(uT*.4)), q-vec2(-.42+.10*sin(uT*.5), .30+.08*cos(uT*.4))));
    float b = exp(-3.6*dot(q-vec2( .46+.08*cos(uT*.45), .08+.12*sin(uT*.35)), q-vec2( .46+.08*cos(uT*.45), .08+.12*sin(uT*.35))));
    float d = exp(-3.4*dot(q-vec2(-.10+.14*sin(uT*.3),-.48+.06*cos(uT*.6)), q-vec2(-.10+.14*sin(uT*.3),-.48+.06*cos(uT*.6))));
    c = mix(c, uA, a*.85); c = mix(c, uB, b*.8); c = mix(c, uC, d*.8);
    return c;
  }`;

function studio(renderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x8d8073);
  const box = (w, h, x, y, z, i, c = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(2.2, 7, -6, 2, 3, 9);
  box(1, 6, 6, 1, 3.4, 7, 0xffeed8);
  box(6, 2, 0, 7, 1, 6);
  box(5, 3, 2, 2, -7, 2.5, 0xffe4c4);
  box(9, 9, 0, -6, 0, 1.1, 0xe8c79c);
  box(1.6, 7, 2.6, 0, 7, .05); box(.9, 7, -2.6, 0, 7, .08); // dark flags give metal and glass their edges
  const g = new THREE.PMREMGenerator(renderer);
  const t = g.fromScene(s, 0.02).texture; g.dispose();
  return t;
}

function labelTexture(kind, name, mini) {
  const paper = kind === 'italiana' && !mini, W = 1024, H = paper ? 860 : 1024;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const ink = kind === 'italiana' ? '#1c1511' : '#f0c66c';
  if (paper) {
    c.fillStyle = '#f3ede2'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#6b5a45'; c.lineWidth = 3; c.strokeRect(34, 34, W - 68, H - 68);
  }
  c.fillStyle = ink;
  const draw = (x, y, w) => { c.save(); c.translate(x, y); c.scale(w / 2128, w / 2128); c.fill(logo, 'evenodd'); c.restore(); };
  if (mini) { // monogram only
    c.save(); c.beginPath(); c.rect(0, 0, W, 1024 * .94); c.clip(); c.translate(-500 * .9, 30); c.scale(.9, .9);
    c.beginPath(); c.rect(480, 0, 1160, 1062); c.clip(); c.fill(logo, 'evenodd'); c.restore();
  } else {
    const w = paper ? 520 : 640; draw((W - w) / 2, paper ? 90 : 120, w);
    const text = kind === 'letters' ? name : name.toUpperCase();
    let size = paper ? 92 : kind === 'jewel' ? 124 : 118;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if ('letterSpacing' in c) c.letterSpacing = kind === 'letters' ? '1px' : '8px';
    do { c.font = `${size}px Marcellus, serif`; size -= 4; } while (c.measureText(text).width > W * .84);
    c.fillText(text, W / 2, paper ? 690 : 840);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function mount(canvas, opts = {}) {
  // Computers that would have to fake 3D in software get the pre-rendered stills instead
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !opts.force });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, .1, 50);

  const U = {
    uBg: { value: new THREE.Color('#d3c3a6') }, uA: { value: new THREE.Color('#fff') }, uB: { value: new THREE.Color('#fff') }, uC: { value: new THREE.Color('#fff') },
    uT: { value: 0 }, uAspect: { value: 1 }, uSize: { value: 1 }, uCenter: { value: V(.5, .5) }, uRes: { value: V(1, 1) },
  };
  const goal = { uBg: U.uBg.value.clone(), uA: U.uA.value.clone(), uB: U.uB.value.clone(), uC: U.uC.value.clone() };

  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: U, depthWrite: false, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy*.5+.5; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec2 vP; ${LIGHT} void main(){ gl_FragColor = vec4(backdrop(vP), 1.); 
      #include <colorspace_fragment>
    }`,
  }));
  back.frustumCulled = false; back.renderOrder = -10; scene.add(back);

  // ---- materials
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xe9b355, metalness: 1, roughness: .19, envMapIntensity: 1.05 });
  const goldFlat = gold.clone(); goldFlat.flatShading = true; goldFlat.roughness = .14;
  const clear = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, ior: 1.46, thickness: .5, roughness: .015, specularIntensity: 1, attenuationColor: new THREE.Color('#fff3df'), attenuationDistance: 4 });
  const shell = (c, flat) => new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, ior: 1.5, thickness: .35, roughness: .015, attenuationColor: new THREE.Color(c).lerp(new THREE.Color('#fff'), .35), attenuationDistance: 1.1, flatShading: !!flat, envMapIntensity: 1.15 });
  // The liquid: the backdrop seen through colour, deep at the shoulders and glowing at the base
  const liquid = (c, deep) => new THREE.ShaderMaterial({
    uniforms: { ...U, uTint: { value: new THREE.Color(c) }, uDeep: { value: deep } }, toneMapped: false,
    vertexShader: 'varying vec4 vC; varying vec3 vN, vE; varying float vY; void main(){ vec4 m = modelViewMatrix*vec4(position,1.); vC = projectionMatrix*m; vN = normalize(normalMatrix*normal); vE = normalize(-m.xyz); vY = position.y; gl_Position = vC; }',
    fragmentShader: `varying vec4 vC; varying vec3 vN, vE; varying float vY; uniform vec3 uTint; uniform float uDeep; ${LIGHT}
      void main(){ vec3 n = normalize(vN); vec2 p = vC.xy/vC.w*.5+.5;
        float rim = pow(1.-abs(dot(n, normalize(vE))), 1.5), low = smoothstep(.75, -1., vY);
        vec3 through = backdrop(p + n.xy*.06) * uTint * 1.25;
        vec3 body = uTint * mix(.16, 1.2, low) * (1. - .35*n.x);
        vec3 c = mix(through, body, uDeep) * (1. - .62*rim);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });

  // ---- one bottle per collection; body centre sits near y = 0
  const lathe = (pts, seg, mat) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts, seg), mat); return m; };
  function build(kind, tint, name, mini) {
    const g = new THREE.Group(); let top, front, lw, lh, ly, cord = '#8a6420';
    if (kind === 'italiana') {
      g.add(new THREE.Mesh(new RoundedBoxGeometry(2.1, 2.1, .95, 8, .24), clear));
      const j = new THREE.Mesh(new RoundedBoxGeometry(1.84, 1.76, .66, 8, .16), liquid(tint, .3)); j.position.y = .03; g.add(j);
      const c = lathe([V(0, 0), V(.36, 0), V(.36, .15), V(.5, .15), V(.53, .18), V(.53, .95), V(.5, .98), V(0, .98)], 72, gold); c.position.y = 1.04; g.add(c);
      top = 2.02; front = () => .482; lw = mini ? .95 : 1.42; lh = mini ? .95 : 1.19; ly = -.12;
    } else if (kind === 'letters') {
      const R = 1.14, H = 1.12, n = 2.35, r = y => R * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y / H), n)), 1 / n), pts = [];
      for (let i = 0; i <= 60; i++) { const y = -H * Math.cos(i / 60 * Math.PI); pts.push(V(r(y), y)); }
      const b = lathe(pts, 96, shell(tint)); b.scale.z = .5; g.add(b);
      const j = lathe(pts.map(p => V(p.x * .93, p.y * .93)), 96, liquid(tint, .62)); j.scale.z = .46; g.add(j);
      const c = lathe([V(0, 0), V(.33, 0), V(.35, .02), V(.35, .17), V(.33, .19), V(0, .19)], 64, gold); c.position.y = 1.06; g.add(c);
      const s = new THREE.Mesh(new THREE.SphereGeometry(.5, 64, 48), gold); s.position.y = 1.7; g.add(s);
      top = 2.2; cord = '#8e1420'; lw = lh = mini ? .95 : 1.3; ly = -.12;
      front = (x, y) => .5 * Math.sqrt(Math.max(.01, r(y) ** 2 - x * x)) + .008;
    } else {
      const b = lathe([V(0, -1.1), V(.86, -1.1), V(1.06, -.93), V(1.06, .82), V(.9, 1), V(.34, 1.05), V(0, 1.05)], 8, shell(tint, true));
      const j = lathe([V(0, -.96), V(.8, -.96), V(.97, -.82), V(.97, .74), V(0, .74)], 8, liquid(tint, .7)); j.geometry = j.geometry.toNonIndexed(); j.geometry.computeVertexNormals(); j.rotation.y = Math.PI / 8;
      b.rotation.y = Math.PI / 8; const bz = new THREE.Group(); bz.add(b, j); bz.scale.z = .82; g.add(bz);
      const n = lathe([V(0, 0), V(.3, 0), V(.3, .17), V(0, .17)], 48, gold); n.position.y = 1.04; g.add(n);
      const c = lathe([V(0, 0), V(.38, 0), V(.66, .3), V(.42, .64), V(0, .64)], 8, goldFlat); c.rotation.y = Math.PI / 8; c.position.y = 1.2; g.add(c);
      top = 1.84; cord = '#c99738'; front = () => .82 * 1.06 * Math.cos(Math.PI / 8) + .008; lw = lh = mini ? .8 : 1.02; ly = -.1;
    }
    const lg = new THREE.PlaneGeometry(lw, lh, 28, 28), p = lg.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, front(p.getX(i), p.getY(i) + ly));
    lg.computeVertexNormals();
    const tex = labelTexture(kind, name, mini), paper = kind === 'italiana' && !mini;
    const lm = paper ? new THREE.MeshStandardMaterial({ map: tex, roughness: .8, envMapIntensity: .3, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .68 })
      : new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, metalness: kind === 'italiana' ? 0 : .55, roughness: .35, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: kind === 'italiana' ? 0 : .42 });
    const l = new THREE.Mesh(lg, lm); l.position.y = ly; l.renderOrder = 5; g.add(l);
    if (mini) {
      const loop = new THREE.CatmullRomCurve3([[0, 0], [.2, .42], [.42, 1], [.3, 1.5], [0, 1.68], [-.3, 1.5], [-.42, 1], [-.2, .42], [0, 0]].map(([x, y]) => new THREE.Vector3(x, y + top - .04, 0)));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(loop, 90, .05, 12), new THREE.MeshStandardMaterial({ color: cord, roughness: .55 })));
      top += 1.68;
    }
    g.userData = { top, tex };
    return g;
  }

  const pivot = new THREE.Group(), spin = new THREE.Group(); pivot.add(spin); scene.add(pivot);
  let cur = null, state = null, pending = null, turn = 1, dragX = 0, vel = 0, down = null, px = 0, py = 0, sway = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  function swap(s) {
    if (cur) {
      spin.remove(cur); cur.userData.tex.dispose();
      cur.traverse(o => { o.geometry?.dispose(); if (o.material && ![gold, goldFlat, clear].includes(o.material)) o.material.dispose(); });
    }
    cur = build(s.kind, s.tint, s.name, s.mini); spin.add(cur); state = s;
    if (s.mini) { // hangs from the top of its cord
      const k = .74, len = cur.userData.top; cur.scale.setScalar(k); cur.position.y = -len * k; pivot.position.y = 1.72; sway = .28;
    } else { cur.scale.setScalar(1); cur.position.y = -.42; pivot.position.y = 0; pivot.rotation.z = 0; }
  }
  function colours(s, now) {
    goal.uBg.set(s.bg);['uA', 'uB', 'uC'].forEach((k, i) => goal[k].set(s.lights[i % s.lights.length]).lerp(s.kind === 'jewel' ? new THREE.Color(s.tint) : goal.uBg, s.kind === 'jewel' ? .72 : .34).lerp(goal.uBg, s.kind === 'jewel' ? .45 : 0));
    if (now) for (const k in goal) U[k].value.copy(goal[k]);
  }
  function set(s) {
    colours(s, !state || still.matches);
    if (!state || still.matches) { swap(s); pending = null; turn = 1; draw(); return; }
    pending = s; if (turn >= .5) turn = 0;
  }

  // ---- drag to turn; the label always comes back to face you
  canvas.addEventListener('pointerdown', e => { down = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch { } });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5;
    if (down !== null) { const d = (e.clientX - down) * .009; dragX += d; vel = d; down = e.clientX; if (still.matches) draw(); }
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(ev, () => { down = null; if (still.matches) { dragX = 0; draw(); } });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w > 900 ? 1.5 : 2)); renderer.setSize(w, h, false);
    const fit = Math.max(1, Math.min(h, 760) / h), px4 = 5 * h / Math.min(h, 760); // bottle keeps its size in tall sections
    const need = Math.max(px4, 3.0 * h / Math.min(w, 900)) * fit;
    camera.position.set(0, 0, need / (2 * Math.tan(13 * Math.PI / 180))); camera.aspect = w / h; camera.updateProjectionMatrix();
    U.uAspect.value = w / h; U.uSize.value = Math.min(1.1, 820 / h, w / h * 1.05); draw();
  }
  function draw() {
    if (!cur) return;
    const e = turn < 1 ? (turn < .5 ? 4 * turn ** 3 : 1 - Math.pow(-2 * turn + 2, 3) / 2) : 0;
    spin.rotation.y = (opts.pose || 0) + dragX + e * Math.PI * 2; spin.scale.setScalar(1 - Math.sin(Math.min(turn, 1) * Math.PI) * .1);
    renderer.render(scene, camera);
  }
  let last = 0, on = false, raf = 0, count = 0, clock = 0;
  function frame(t) {
    raf = 0; if (!on) return;
    if (++count === 12) clock = t; // skip start-up, then check the machine keeps up
    if (count === 42 && (t - clock) / 30 > 70 && !document.hidden) { on = false; opts.onfail?.(); return; }
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; U.uT.value += dt;
    if (turn < 1) { turn = Math.min(1, turn + dt / 1.15); if (pending && turn >= .5) { swap(pending); pending = null; } }
    if (down === null) { dragX += vel; vel *= .93; const home = Math.round(dragX / (Math.PI * 2)) * Math.PI * 2 + px * .5 + Math.sin(U.uT.value * .5) * .1; dragX += (home - dragX) * (1 - Math.exp(-dt * 2.2)); }
    if (state?.mini) { sway *= Math.exp(-dt * .5); pivot.rotation.z = Math.sin(U.uT.value * 2.1) * (sway + .035); pivot.rotation.x = 0; }
    else { pivot.position.y = Math.sin(U.uT.value * .8) * .035; pivot.rotation.x = py * .12; }
    for (const k in goal) U[k].value.lerp(goal[k], 1 - Math.exp(-dt * 3));
    draw(); raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (on && !raf && !still.matches) { last = performance.now(); if (count < 42) count = 0; raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(es => { on = es[0].isIntersecting; wake(); }, { rootMargin: '80px' }).observe(canvas);
  still.addEventListener('change', () => { wake(); draw(); });
  new ResizeObserver(resize).observe(canvas); resize();
  canvas.addEventListener('webglcontextlost', () => opts.onfail?.());
  return { set };
}

window.AmoraBottle = { mount };
