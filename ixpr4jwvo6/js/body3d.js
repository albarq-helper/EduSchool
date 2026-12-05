/* Human Body Lab: 3D viewer (Three.js).
   The page decides WHAT to show (appearance values); this file only draws it.
   Appearance values: muscle and fat in -1..1 (0 = typical), beard, bhair and tint in 0..1. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const host = document.getElementById("view3d"), canvas = host.querySelector("canvas");
const $ = s => document.querySelector(s), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const KEYS = ["muscle", "fat", "beard", "bhair", "tint", "breast", "gyn", "wStub", "wMesh", "wShort"];
const STYLE = { none: [0, 0, 1], stubble: [1, 0, 1], short: [0, 1, 1], full: [0, 1, 0] };   // [stubble layer, beard mesh, trimmed close]
const Z0 = { muscle: 0, fat: 0, beard: 0, bhair: 0, tint: 0, breast: 0, gyn: 0, wStub: 0, wMesh: 0, wShort: 1 };
let renderer, scene, camera, controls, rig, main, ghost, ready = false;
const st = { cur: { ...Z0 }, now: { ...Z0 }, base: { ...Z0 }, mode: "after", female: false, x: 0, hl: 0, hlTo: 0, hlName: null, view: "front", tw: null, snap: false };
const FOV = 30;

function fail(msg) { console.warn("3D unavailable:", msg); window.NO3D = true; const v = $("#vload"); if (v) v.remove(); if (typeof paint === "function") paint(); }

try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true, powerPreference: "high-performance" }); }
catch (e) { fail(e.message); }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  renderer.autoClear = false;
  scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.06).texture;
  scene.environmentIntensity = 0.5;
  camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 0.5; controls.maxDistance = 9; controls.maxPolarAngle = Math.PI * 0.56; controls.enablePan = false;

  // soft studio light: broad key from the front-left, low fill, gentle back light. Same for every view and for before/after.
  const key = new THREE.DirectionalLight(0xfff1e0, 1.7); key.position.set(-1.4, 3.4, 3.6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.012;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -0.5, near: 0.5, far: 12 });
  const fill = new THREE.DirectionalLight(0xe4ecff, 0.55); fill.position.set(3, 1.6, 2.4);
  const back = new THREE.DirectionalLight(0xffffff, 0.45); back.position.set(0.8, 2.6, -3.2);
  scene.add(key, fill, back, new THREE.HemisphereLight(0xffffff, 0xc8b8ac, 0.4));

  const cc = document.createElement("canvas"); cc.width = cc.height = 256; const g2 = cc.getContext("2d");
  const gr = g2.createRadialGradient(128, 128, 6, 128, 128, 128); gr.addColorStop(0, "rgba(35,40,55,0.30)"); gr.addColorStop(0.4, "rgba(35,40,55,0.12)"); gr.addColorStop(1, "rgba(35,40,55,0)");
  g2.fillStyle = gr; g2.fillRect(0, 0, 256, 256);
  const mkContact = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cc), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.002; scene.add(m); return m; };
  const c1 = mkContact();
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3, 64), new THREE.ShadowMaterial({ opacity: 0.07 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  rig = new THREE.Group(); scene.add(rig);

  const WHITE = new THREE.Color(0xffffff), YEL = new THREE.Color(0xf2e08a), HLC = new THREE.Color(0x00a6c8);
  const regionTex = {};
  for (const n of ["muscle", "fat"]) { const t = new THREE.TextureLoader().load("assets/models/region_" + n + ".jpg?v=5"); t.flipY = false; t.colorSpace = THREE.NoColorSpace; regionTex[n] = t; }

  const AN = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const MATS = new Map();
  function prep(root) {
    const mats = {}, spawn = [], first = !root.userData.spawned;
    root.traverse(o => {
      if (!o.isMesh || !o.material) return;
      o.castShadow = true; o.receiveShadow = true;
      const old = o.material, nm = old.name;
      if (nm === "Skin") {
        // one matte skin material for the whole body: no clearcoat, very little sheen, so shoulders and arms do not look wet or patchy
        o.material = new THREE.MeshPhysicalMaterial({ map: old.map, normalMap: old.normalMap, normalScale: new THREE.Vector2(0.15, 0.15), roughness: 0.72, metalness: 0,
          sheen: 0.18, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xffd2bd), emissive: 0x000000, emissiveMap: regionTex.muscle });
      } else {
        o.material = old.clone();
        if (nm === "Shorts" && o.userData.band) {   // waistband and hem trim: thin bands of the same fitted surface
          const b = o.userData.band;
          o.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -b[0]), new THREE.Plane(new THREE.Vector3(0, -1, 0), b[1])];
          Object.assign(o.material, { clipShadows: true, side: THREE.DoubleSide, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
          o.material.color.set(b[2]); o.castShadow = false;
        } else if (nm === "Shorts") {
          if (first) { spawn.push([o, { band: [0.951, 0.972, 0x8f9bd0] }]); spawn.push([o, { band: [0.74, 0.7515, 0xb9c1e6] }]); }
          o.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.74), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.972)];
          o.material.clipShadows = true; o.material.side = THREE.DoubleSide; o.material.roughness = 0.92; o.castShadow = false;
        }
        if (nm === "Beard") {
          // Fitted beard mesh. Its texture alpha is a growth field (dense inside, breaking into strand shapes toward the border), so the edge is soft
          // and a lower density opens strand-shaped gaps instead of making the whole beard see-through.
          const u = { uDens: { value: 1 }, uW: { value: 0 } };
          o.material = new THREE.MeshLambertMaterial({ map: old.map });   // matte: no specular glint where the beard is seen edge-on
          Object.assign(o.material, { transparent: true, depthWrite: false, side: THREE.FrontSide, roughness: 0.85, envMapIntensity: 0.15, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
          o.material.color.set(0x5a4638); o.material.vertexColors = true; o.material.userData.u = u; o.castShadow = false; o.receiveShadow = false; o.renderOrder = 3;
          o.material.onBeforeCompile = sh => {
            Object.assign(sh.uniforms, u);
            sh.fragmentShader = "uniform float uDens; uniform float uW;\n" + sh.fragmentShader.replace("#include <map_fragment>",
              "#include <map_fragment>\n float bf = diffuseColor.a;\n#ifdef USE_COLOR_ALPHA\n bf *= vColor.a;\n#endif\n float thr = mix( 1.25, mix( 0.74, 0.30, uDens ), uW ); diffuseColor.a = smoothstep( thr - 0.13, thr + 0.13, bf ); if ( diffuseColor.a < 0.03 ) discard;");
          };
        }
        if (nm === "BodyHair" || nm === "Brows" || nm === "Lashes" || nm === "Stubble") {
          Object.assign(o.material, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, roughness: 0.9, envMapIntensity: 0.1 });
          o.castShadow = false; o.receiveShadow = false; o.renderOrder = 2;
          if (nm === "Brows" || nm === "Lashes") o.material.color.set(0x3a2a20);
        }
        if (nm === "Hair") {   // fitted hair mesh with an alpha texture: cut-out with coverage anti-aliasing, so strands sort correctly from every angle
          Object.assign(o.material, { transparent: false, alphaTest: 0.35, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.62, envMapIntensity: 0.35 });
          o.material.color.set(0x8c7566); o.renderOrder = 1; o.receiveShadow = false; o.castShadow = false;
          if (o.userData.soft) Object.assign(o.material, { alphaTest: 0.03, alphaToCoverage: false, transparent: true, depthWrite: false }), o.renderOrder = 4;   // second pass: soft, blended strand tips over the solid pass
          else { o.material.alphaTest = 0.55; if (first) spawn.push([o, { soft: true }]); }
        }
        if (nm === "BodyHair" || nm === "Stubble") {
          // the texture holds three nested sets of hairs (R: first to appear, G: more, B: all). The level fades sets in one after another,
          // so more hormone effect means MORE hairs, each one fully dark, instead of one pale see-through layer.
          const u = { uLevel: { value: 0 }, uW: { value: 1 }, uCol: { value: new THREE.Color(nm === "Stubble" ? 0x34261d : 0x4a3527) } };
          o.material.userData.u = u; o.material.map.colorSpace = THREE.NoColorSpace; o.material.map.needsUpdate = true;
          o.material.onBeforeCompile = sh => {
            Object.assign(sh.uniforms, u);
            sh.fragmentShader = "uniform float uLevel; uniform float uW; uniform vec3 uCol;\n" + sh.fragmentShader.replace("#include <map_fragment>",
              "vec4 hm = texture2D( map, vMapUv ); float lv = uLevel * 3.0; float ha = hm.r * clamp( lv, 0.0, 1.0 ); ha = mix( ha, hm.g, clamp( lv - 1.0, 0.0, 1.0 ) ); ha = mix( ha, hm.b, clamp( lv - 2.0, 0.0, 1.0 ) ); diffuseColor = vec4( uCol, ha * uW );");
          };
        }
      }
      for (const k of ["map", "normalMap"]) if (o.material[k]) o.material[k].anisotropy = AN;
      o.material.name = nm; mats[nm] = o.material;
      if (o.morphTargetDictionary) o.userData.d = o.morphTargetDictionary;
    });
    for (const [o, ud] of spawn) { const c = o.clone(); Object.assign(c.userData, ud); o.parent.add(c); }
    if (spawn.length) { root.userData.spawned = true; return prep(root); }   // run once more so the new pieces get their own materials
    MATS.set(root, mats);
  }

  new GLTFLoader().load("assets/models/adult_male.glb?v=16", g => {
    main = g.scene; prep(main); rig.add(main);
    ghost = main.clone(true); prep(ghost); ghost.visible = false; rig.add(ghost);
    // baseline outline: depth-only pass, then an inflated back-face hull in a flat colour, so only the baseline's silhouette line is drawn
    const clip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.74), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.972)];
    ghost.traverse(o => {
      if (!o.isMesh) return; const nm = o.material.name;
      if (nm !== "Skin" && nm !== "Shorts") { o.userData.noOutline = true; return; }
      // the depth-only pass also marks the baseline silhouette in the stencil buffer; the hull is then drawn only outside it, so no lines appear inside the body
      const dm = new THREE.MeshBasicMaterial({ colorWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
      const hm = new THREE.MeshBasicMaterial({ color: 0x0b6ef5, side: THREE.BackSide, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc });
      hm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = vec3( position ) + normal * 0.0045;"); };
      if (nm === "Shorts") { dm.clippingPlanes = clip; hm.clippingPlanes = clip; dm.side = THREE.DoubleSide; }
      o.userData.real = o.material; o.userData.depthMat = dm; o.userData.hullMat = hm;
    });
    ready = true; const v = $("#vload"); if (v) v.remove();
    resize(); goView("front", true); if (typeof paint === "function") paint();
  }, undefined, e => fail(e.message || e));

  function applyTo(root, c, hl) {
    const mu = clamp(c.muscle, -1, 1), f = clamp(c.fat, -1, 1);
    const a = { muscle_max: Math.max(mu, 0), muscle_min: Math.max(-mu, 0), weight_max: Math.max(f, 0), weight_min: Math.max(-f, 0) };
    // corrective shapes: exact MakeHuman body for combined muscle + weight, instead of simply adding the two changes
    a.fix_mmax_wmax = a.muscle_max * a.weight_max; a.fix_mmax_wmin = a.muscle_max * a.weight_min;
    a.fix_mmin_wmax = a.muscle_min * a.weight_max; a.fix_mmin_wmin = a.muscle_min * a.weight_min;
    a.breast_dev = clamp(c.breast); a.fat_gynoid = clamp(c.gyn);   // soft-tissue shapes of the feminizing-exposure scenario
    a.beard_short = c.wShort;   // beard length is a grooming choice (style), separate from growth density
    root.traverse(o => { const d = o.userData.d; if (d) for (const k in a) if (d[k] !== undefined) o.morphTargetInfluences[d[k]] = a[k]; });
    const m = MATS.get(root);
    m.Skin.color.copy(WHITE).lerp(YEL, clamp(c.tint) * 0.55);
    m.Skin.emissive.copy(HLC).multiplyScalar(hl * 0.38);
    if (st.hlName && m.Skin.emissiveMap !== regionTex[st.hlName]) { m.Skin.emissiveMap = regionTex[st.hlName]; m.Skin.needsUpdate = true; }
    const bd = clamp(c.beard), bv = clamp(bd / 0.15);   // density 0 means no beard at all (never developed), whatever the grooming style
    m.Beard.userData.u.uDens.value = bd; m.Beard.userData.u.uW.value = c.wMesh * bv; m.Beard.visible = c.wMesh * bv > 0.005;
    m.Stubble.userData.u.uLevel.value = 0.25 + 0.75 * bd; m.Stubble.userData.u.uW.value = c.wStub * bv; m.Stubble.visible = c.wStub * bv > 0.005; m.BodyHair.userData.u.uLevel.value = clamp(c.bhair);
  }

  const VIEWS = {
    front: { d: [0, 0.02, 1], t: [0, 0.875, 0], h: 1.86, w: 0.98, full: 1 }, three: { d: [0.7, 0.02, 0.72], t: [0, 0.875, 0], h: 1.86, w: 0.9, full: 1 }, torso34: { d: [0.7, 0.03, 0.72], t: [0, 1.15, 0.02], h: 0.95, w: 0.6 }, torsoside: { d: [1, 0.02, 0.02], t: [0, 1.15, 0.02], h: 0.95, w: 0.5 }, side: { d: [1, 0.02, 0], t: [0, 0.875, 0], h: 1.86, w: 0.6, full: 1 }, back: { d: [0, 0.02, -1], t: [0, 0.875, 0], h: 1.86, w: 0.98, full: 1 },
    face: { d: [0, 0, 1], t: [0, 1.61, 0.06], h: 0.36, w: 0.3 }, face34: { d: [0.7, 0.02, 0.72], t: [0, 1.61, 0.05], h: 0.36, w: 0.3 }, faceside: { d: [1, 0, 0.05], t: [0, 1.61, 0.04], h: 0.36, w: 0.3 }, chest: { d: [0.25, 0.05, 1], t: [0, 1.33, 0.04], h: 0.6, w: 0.66 },
    arm: { d: [0.45, 0.05, 0.9], t: [0.3, 1.14, 0], h: 0.85, w: 0.5 }, belly: { d: [0.25, 0, 1], t: [0, 1.08, 0.04], h: 0.55, w: 0.55 }, legs: { d: [0, 0.05, 1], t: [0, 0.44, 0], h: 0.98, w: 0.62 }
  };
  function camFor(name) {
    const v = VIEWS[name] || VIEWS.front, tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist = Math.max(v.h / (2 * tan), v.w / (2 * tan * camera.aspect));
    const dir = new THREE.Vector3(...v.d).normalize(), tgt = new THREE.Vector3(...v.t);
    return { cam: tgt.clone().addScaledVector(dir, dist), tgt };
  }
  function goView(name, instant) {
    st.view = VIEWS[name] ? name : "front"; const c = camFor(st.view);
    if (instant) { camera.position.copy(c.cam); controls.target.copy(c.tgt); st.tw = null; } else st.tw = c;
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = (st.mode === "side" ? w / 2 : w) / h; camera.updateProjectionMatrix();
    if (ready) goView(st.view, true);
  }
  new ResizeObserver(resize).observe(host);
  document.getElementById("views").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (b) goView(b.dataset.v); });

  window.Body3D = {
    ready: () => ready, goView,
    // now: the changed body; base: the same person before the change; opt.mode: "after" | "before" | "side"
    show(now, base, opt) {
      const sw = STYLE[opt.beardStyle] || STYLE.none, sty = { wStub: sw[0], wMesh: sw[1], wShort: sw[2] };
      const sb = STYLE[opt.baseBeardStyle] || sw, styB = { wStub: sb[0], wMesh: sb[1], wShort: sb[2] };   // the saved baseline keeps its own beard (e.g. before hair removal)
      Object.assign(st.now, Z0, now, sty); Object.assign(st.base, Z0, base, styB);
      st.female = !!opt.female; const pend = $("#pend"); if (pend) pend.hidden = !st.female;
      st.hlTo = opt.highlight ? 1 : 0; if (opt.highlight) st.hlName = opt.highlight;
      st.outline = !!opt.outline;
      if (opt.mode !== st.mode) { const was = st.mode === "side", is = opt.mode === "side"; st.mode = opt.mode; if (was !== is) resize(); }
      const l = $("#vlbl"); if (l) l.innerHTML = st.female ? "" : st.mode === "side" ? "<span>Before</span><span>After</span>" : "<span>" + (st.mode === "before" ? "Before" : "After") + "</span>";
    },
    jump() { st.snap = true; },
    turn(on) { st.spin = on === undefined ? !st.spin : !!on; if (st.spin) st.tw = null; return st.spin; },
    spinBy(rad) { const o = camera.position.clone().sub(controls.target); o.applyAxisAngle(new THREE.Vector3(0, 1, 0), rad); camera.position.copy(controls.target).add(o); }
  };

  let last = performance.now();
  renderer.setAnimationLoop(t => {
    if (window.__t3 !== undefined) t = window.__t3 * 1000;   // test hook: a fixed clock for frame-by-frame recording
    const dt = Math.max(0, Math.min(0.13, (t - last) / 1000)); last = t;
    if (st.spin && ready) window.Body3D.spinBy(dt * 0.9);
    const k = st.snap ? 1 : 1 - Math.exp(-dt * 2.6);            // slow, even easing so a change is seen as a transition, not a jump
    if (ready) {
      const tgt = st.mode === "before" ? st.base : st.now;
      for (const n of KEYS) st.cur[n] += (tgt[n] - st.cur[n]) * k;
      st.hl += (st.hlTo - st.hl) * k;
      applyTo(main, st.cur, st.hl); applyTo(ghost, st.base, 0);
      c1.visible = !st.female;
      if (st.snap && st.tw) { camera.position.copy(st.tw.cam); controls.target.copy(st.tw.tgt); st.tw = null; }
      st.snap = false;
    }
    if (st.tw) {
      const kk = 1 - Math.exp(-dt * 5);
      camera.position.lerp(st.tw.cam, kk); controls.target.lerp(st.tw.tgt, kk);
      if (camera.position.distanceTo(st.tw.cam) < 0.005) st.tw = null;
    }
    controls.update();
    const W = canvas.width, H = canvas.height, side = st.mode === "side" && ready && !st.female;
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W / renderer.getPixelRatio(), H / renderer.getPixelRatio()); renderer.clear();
    if (!ready || st.female) { if (ready) { main.visible = false; ghost.visible = false; } renderer.render(scene, camera); return; }
    if (side) {
      // split view: baseline left, changed body right. One camera and one set of lights, so rotation, zoom, scale and lighting are identical.
      const w = W / renderer.getPixelRatio() / 2, h = H / renderer.getPixelRatio();
      renderer.setScissorTest(true);
      renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); main.visible = false; ghost.visible = true; renderer.render(scene, camera);
      renderer.setViewport(w, 0, w, h); renderer.setScissor(w, 0, w, h); main.visible = true; ghost.visible = false; renderer.render(scene, camera);
      renderer.setScissorTest(false);
    } else {
      main.visible = true; ghost.visible = false; renderer.render(scene, camera);
      if (st.outline && st.mode === "after") {
        main.visible = false; floor.visible = false; c1.visible = false; ghost.visible = true;
        const sw = k => ghost.traverse(o => { if (!o.isMesh) return; if (o.userData.noOutline) o.visible = k === "real"; else o.material = k === "real" ? o.userData.real : o.userData[k]; });
        renderer.clearDepth(); renderer.clearStencil(); sw("depthMat"); renderer.render(scene, camera); sw("hullMat"); renderer.render(scene, camera); sw("real");
        ghost.visible = false; main.visible = true; floor.visible = true; c1.visible = true;
      }
    }
  });
  canvas.addEventListener("pointerdown", () => { st.tw = null; if (st.spin) { st.spin = false; const b = document.getElementById("turn"); if (b) { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); } } });
}
