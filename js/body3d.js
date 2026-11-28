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
const N0 = { mmax: 0, mmin: 0, wmax: 0, wmin: 0, tint: 0, beard: 0, bhair: 0 };
const state = { cur: { ...N0 }, to: { ...N0 }, cmp: false, female: false, x: 0 };

function fail(msg) { console.warn("3D unavailable:", msg); window.NO3D = true; const v = $("#vload"); if (v) v.remove(); if (typeof paint === "function") paint(); }

try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (e) { fail(e.message); }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;
  scene.background = null;
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 1.05, 4.1);
  controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.95, 0);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 0.7; controls.maxDistance = 7; controls.maxPolarAngle = Math.PI * 0.56;
  controls.enablePan = false;
  // soft studio lighting: large key, gentle fill, warm rim, ambient bounce
  const key = new THREE.DirectionalLight(0xfff1e2, 1.7); key.position.set(1.6, 4.6, 2.8); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 9; key.shadow.blurSamples = 16; key.shadow.bias = -0.0003; key.shadow.normalBias = 0.01;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -0.5, near: 0.5, far: 12 });
  const fill = new THREE.DirectionalLight(0xdbe6ff, 0.8); fill.position.set(-3.2, 1.6, 2.6);
  const rim = new THREE.DirectionalLight(0xffeedd, 1.0); rim.position.set(-1.8, 2.6, -3.0);
  scene.add(key, fill, rim, new THREE.HemisphereLight(0xffffff, 0xc9ccd4, 0.35));
  // floor: soft radial pad + subtle contact shadow under the feet
  const cc = document.createElement("canvas"); cc.width = cc.height = 256; const cx2 = cc.getContext("2d");
  const gr = cx2.createRadialGradient(128, 128, 8, 128, 128, 128); gr.addColorStop(0, "rgba(40,45,60,0.34)"); gr.addColorStop(0.35, "rgba(40,45,60,0.16)"); gr.addColorStop(1, "rgba(40,45,60,0)");
  cx2.fillStyle = gr; cx2.fillRect(0, 0, 256, 256);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cc), transparent: true, depthWrite: false }));
  contact.rotation.x = -Math.PI / 2; contact.position.y = 0.002; scene.add(contact); state.contact = contact; state.contact2 = contact.clone(); scene.add(state.contact2);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  rig = new THREE.Group(); scene.add(rig);

  const SKIN = new THREE.Color(0xffffff), YEL = new THREE.Color(0xf0dc7a);
  function prep(root) {
    root.traverse(o => {
      if (!o.isMesh || !o.material) return;
      o.castShadow = true; o.receiveShadow = true;
      const old = o.material, nm = old.name;
      if (nm === "Skin") {
        o.material = new THREE.MeshPhysicalMaterial({ map: old.map, normalMap: old.normalMap, normalScale: new THREE.Vector2(0.22, 0.22), color: 0xffffff, roughness: 0.56, metalness: 0,
          sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffc9b0), clearcoat: 0.06, clearcoatRoughness: 0.45 });
        o.material.name = "Skin";
      } else {
        o.material = old.clone(); o.material.name = nm;
        if (nm === "Shorts") {  // fitted layer trimmed to athletic shorts, slightly inflated so it never sinks into the skin as the body changes
          o.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.745), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.968)];
          o.material.clipShadows = true; o.material.side = THREE.DoubleSide; o.material.roughness = 0.88;
          o.material.polygonOffset = true; o.material.polygonOffsetFactor = -2; o.material.polygonOffsetUnits = -2;
        }
        if (nm === "Beard" || nm === "BodyHair") { o.material.transparent = true; o.material.depthWrite = false; o.material.polygonOffset = true; o.material.polygonOffsetFactor = -1; o.material.polygonOffsetUnits = -1; o.castShadow = false; }
        if (nm === "Hair") { o.material.alphaTest = 0.5; o.material.sheen = 0.3; }
      }
    });
  }
  new GLTFLoader().load("assets/models/adult_male.glb?v=4", g => {
    main = g.scene; prep(main);
    main.traverse(o => { if (o.isMesh && o.morphTargetDictionary) o.userData.body = true; });
    rig.add(main);
    ghost = main.clone(true); prep(ghost); ghost.visible = false; rig.add(ghost);
    ready = true; const v = $("#vload"); if (v) v.remove();
    resize(); if (typeof paint === "function") paint();
  }, undefined, e => fail(e.message || e));

  function applyTo(root, c) {
    root.traverse(o => {
      if (!o.isMesh) return;
      if (o.morphTargetDictionary) {
        const d = o.morphTargetDictionary, i = o.morphTargetInfluences;
        for (const k of ["muscle_max", "muscle_min", "weight_max", "weight_min"]) if (d[k] !== undefined) i[d[k]] = { muscle_max: c.mmax, muscle_min: c.mmin, weight_max: c.wmax, weight_min: c.wmin }[k];
      }
      const n = o.material && o.material.name;
      if (n === "Skin") o.material.color.copy(SKIN).lerp(YEL, c.tint * 0.6);
      else if (n === "Beard") o.material.opacity = c.beard, o.visible = c.beard > 0.02;
      else if (n === "BodyHair") o.material.opacity = c.bhair, o.visible = c.bhair > 0.02;
    });
  }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);

  const VIEWS = {
    front: [0, 1.05, 4.1, 0, 0.95, 0], side: [4.1, 1.05, 0, 0, 0.95, 0], back: [0, 1.05, -4.1, 0, 0.95, 0], face: [0, 1.62, 0.95, 0, 1.6, 0.07],
    chest: [0, 1.36, 1.6, 0, 1.32, 0.05], arm: [1.25, 1.2, 1.2, 0.3, 1.15, 0.05], belly: [0, 1.1, 1.6, 0, 1.08, 0.05], legs: [0, 0.55, 2.3, 0, 0.5, 0.05]
  };
  function goView(name) {
    let v = VIEWS[name]; if (!v) return;
    if (state.cmp && name !== "face" && name !== "arm") { const k = 1.25; v = [v[0] * k, v[1], v[2] * k, v[3], v[4], v[5]]; }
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
      const df = m.fat - m.base.fat;
      state.to.wmax = clamp(df / 0.3); state.to.wmin = clamp(-df / 0.2);
      state.base = { beard: clamp((m.base.face - 0.15) / 0.6), bhair: clamp((m.base.hair - 0.1) / 0.6) };
      state.to.beard = 0.8 * clamp((m.face - 0.15) / 0.6); state.to.bhair = clamp((m.hair - 0.1) / 0.6);
      if (opt.cmp !== state.cmp) { state.cmp = opt.cmp; goView("front"); }
      const l = $("#vlbl"); if (l) l.innerHTML = state.cmp ? "<span>Typical (before)</span><span>Now</span>" : "";
    }
  };

  let last = performance.now();
  renderer.setAnimationLoop(t => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    const k = 1 - Math.exp(-dt * 4);                   // smooth, gradual transition of the body shape
    for (const n of Object.keys(N0)) state.cur[n] += (state.to[n] - state.cur[n]) * k;
    if (ready) {
      main.visible = !state.female; ghost.visible = !state.female && state.cmp;
      applyTo(main, state.cur);
      applyTo(ghost, { ...N0, beard: state.base.beard, bhair: state.base.bhair });
      const tx = state.cmp ? 0.55 : 0; state.x += (tx - state.x) * k;
      main.position.x = state.x; ghost.position.x = -state.x;
      state.contact.visible = !state.female; state.contact2.visible = !state.female && state.cmp;
      state.contact.position.x = state.x; state.contact2.position.x = -state.x;
    }
    if (tw.cam) {
      camera.position.lerp(tw.cam, k * 1.4); controls.target.lerp(tw.tgt, k * 1.4);
      if (camera.position.distanceTo(tw.cam) < 0.01) tw.cam = null;
    }
    controls.update();
    renderer.render(scene, camera);
  });
}
