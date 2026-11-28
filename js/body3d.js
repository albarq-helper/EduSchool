/* Human Body Lab: 3D viewer (Three.js).
   Model: adult male, built from the MakeHuman CC0 base mesh and body-shape targets (assets/models/README.md).
   Wired now: muscle volume (morph targets muscle_min / muscle_max) and a skin-colour tint.
   Everything else is shown as pending in the page. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const host = document.getElementById("view3d"), canvas = host.querySelector("canvas");
const $ = s => document.querySelector(s), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
let renderer, scene, camera, controls, rig, main, ghost, ready = false, want = null;
const tw = { cam: null, tgt: null };
const state = { cur: { mmax: 0, mmin: 0, tint: 0 }, to: { mmax: 0, mmin: 0, tint: 0 }, cmp: false, female: false, x: 0 };

function fail(msg) { console.warn("3D unavailable:", msg); window.NO3D = true; const v = $("#vload"); if (v) v.remove(); if (typeof paint === "function") paint(); }

try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (e) { fail(e.message); }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 1.05, 4.1);
  controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.95, 0);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 0.7; controls.maxDistance = 7; controls.maxPolarAngle = Math.PI * 0.56;
  controls.enablePan = false;
  // lights: soft key, cool fill, rim
  const key = new THREE.DirectionalLight(0xfff4e8, 2.1); key.position.set(2.6, 3.8, 3.2); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -0.5, near: 0.5, far: 12 });
  const fill = new THREE.DirectionalLight(0xd6e4ff, 0.7); fill.position.set(-3, 1.8, 2.2);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1); rim.position.set(-1.5, 2.8, -3.2);
  scene.add(key, fill, rim, new THREE.HemisphereLight(0xffffff, 0xb8c0cc, 0.25));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.2, 64), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  rig = new THREE.Group(); scene.add(rig);

  const SKIN = new THREE.Color(0xd2a186), YEL = new THREE.Color(0xdcc062);
  function prep(root, tag) {
    root.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      if (o.material) {
        const old = o.material;
        if (old.name === "Skin") {
          o.material = new THREE.MeshPhysicalMaterial({ color: SKIN.clone(), roughness: 0.58, metalness: 0, sheen: 0.5, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xffd9c4), clearcoat: 0.08, clearcoatRoughness: 0.5 });
          o.material.name = "Skin";
        } else {
          o.material = old.clone();
          if (old.name === "Shorts") { // the model's fitted 'tights' layer, trimmed to shorts with clean horizontal cuts
            o.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.745), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.968)];
            o.material.clipShadows = true; o.material.side = THREE.DoubleSide;
          }
        }
      }
    });
  }
  new GLTFLoader().load("assets/models/adult_male.glb", g => {
    main = g.scene; prep(main);
    main.traverse(o => { if (o.isMesh && o.morphTargetDictionary) o.userData.body = true; });
    rig.add(main);
    ghost = main.clone(true); prep(ghost); ghost.visible = false; rig.add(ghost);
    ready = true; const v = $("#vload"); if (v) v.remove();
    resize(); if (typeof paint === "function") paint();
  }, undefined, e => fail(e.message || e));

  function applyTo(root, mmax, mmin, tint) {
    root.traverse(o => {
      if (!o.isMesh) return;
      if (o.morphTargetDictionary) {
        const d = o.morphTargetDictionary, i = o.morphTargetInfluences;
        if (d.muscle_max !== undefined) i[d.muscle_max] = mmax;
        if (d.muscle_min !== undefined) i[d.muscle_min] = mmin;
      }
      if (o.material && o.material.name === "Skin") o.material.color.copy(SKIN).lerp(YEL, tint);
    });
  }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);

  const VIEWS = {
    front: [0, 1.05, 4.1, 0, 0.95, 0], side: [4.1, 1.05, 0, 0, 0.95, 0], back: [0, 1.05, -4.1, 0, 0.95, 0], face: [0, 1.62, 1.0, 0, 1.6, 0]
  };
  function goView(name) {
    let v = VIEWS[name]; if (!v) return;
    if (state.cmp && name !== "face") { const k = 1.25; v = [v[0] * k, v[1], v[2] * k, v[3], v[4], v[5]]; }
    tw.cam = new THREE.Vector3(v[0], v[1], v[2]); tw.tgt = new THREE.Vector3(v[3], v[4], v[5]);
  }
  document.getElementById("views").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (b) goView(b.dataset.v); });

  window.Body3D = {
    ready: () => ready,
    goView,
    update(m, opt) {
      state.female = !!opt.female;
      const pend = $("#pend"); if (pend) pend.hidden = !state.female;
      const d = m.muscle - m.base.muscle;               // illustrative change vs a typical body of this sex
      state.to.mmax = clamp(d / 0.18); state.to.mmin = clamp(-d / 0.5); state.to.tint = clamp(m.jaundice);
      if (opt.cmp !== state.cmp) { state.cmp = opt.cmp; goView("front"); }
      const l = $("#vlbl"); if (l) l.innerHTML = state.cmp ? "<span>Typical (before)</span><span>Now</span>" : "";
    }
  };

  let last = performance.now();
  renderer.setAnimationLoop(t => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    const k = 1 - Math.exp(-dt * 4);                   // smooth, gradual transition of the body shape
    for (const n of ["mmax", "mmin", "tint"]) state.cur[n] += (state.to[n] - state.cur[n]) * k;
    if (ready) {
      main.visible = !state.female; ghost.visible = !state.female && state.cmp;
      applyTo(main, state.cur.mmax, state.cur.mmin, state.cur.tint);
      applyTo(ghost, 0, 0, 0);
      const tx = state.cmp ? 0.55 : 0; state.x += (tx - state.x) * k;
      main.position.x = state.x; ghost.position.x = -state.x;
    }
    if (tw.cam) {
      camera.position.lerp(tw.cam, k * 1.4); controls.target.lerp(tw.tgt, k * 1.4);
      if (camera.position.distanceTo(tw.cam) < 0.01) tw.cam = null;
    }
    controls.update();
    renderer.render(scene, camera);
  });
}
