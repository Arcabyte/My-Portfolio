/* The glass envelope on the first screen. It is real 3D glass: the name behind it is drawn
   into the scene, so it bends as the envelope moves. Without WebGL the plain page shows. */
import * as T from "./three.min.js";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hero = document.getElementById("home"), canvas = document.getElementById("glass"), btn = document.getElementById("envelope"), name = document.getElementById("name");
await Promise.all([document.fonts.load("800 100px Wide", "Ali Qahtani"), document.fonts.load("500 40px Text", "Hello")]);

const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 10, 9000);

/* Studio lights, seen only as reflections in the glass */
{
  const s = new T.Scene(); s.background = new T.Color("#2b2070");
  const box = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box("#ffffff", 7, 5, 2, 0, 7, 3); box("#ff8ac4", 9, 1.2, 7, -7, 1, 3); box("#6fd6f2", 9, 1.6, 6, 7, 0, 1); box("#ffffff", 3, 6, .5, 1, -6, 4); box("#ffffff", 3, 1, 1, 2, 3, 8);
  const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(s, .025).texture;
}
const sun = new T.DirectionalLight("#fff", 1.6); sun.position.set(-1, 2, 3); scene.add(sun);

/* Backdrop: the night city, the moon and the name */
const paint = document.createElement("canvas"), pen = paint.getContext("2d");
const tex = new T.CanvasTexture(paint); tex.colorSpace = T.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = 1006;
const wall = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex })); scene.add(wall);

/* Envelope, modelled 100 units wide */
const W = 100, H = 66, env = new T.Group(); scene.add(env);
const poly = (pts, r) => { const s = new T.Shape(), n = pts.length; pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], u = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) / l * r, p[1] + (q[1] - p[1]) / l * r]; }, A = u(a), B = u(b); i ? s.lineTo(...A) : s.moveTo(...A); s.quadraticCurveTo(p[0], p[1], ...B); }); s.closePath(); return s; };
const slab = (sh, d, b) => new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 6, curveSegments: 14 });
const glass = (o) => new T.MeshPhysicalMaterial({ transmission: 1, roughness: .07, ior: 1.42, thickness: 9, color: "#ffffff", attenuationColor: new T.Color("#cfc2ff"), attenuationDistance: 60, envMapIntensity: 1.7, emissive: new T.Color("#7d63ff"), emissiveIntensity: .07, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: .04, ...o });
const body = new T.Mesh(slab(poly([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]], 8), 3, 2.4), glass({ dispersion: 3 })); body.position.z = -3; env.add(body);
const pocket = new T.Mesh(slab(poly([[-W / 2 + .6, -H / 2 + .6], [W / 2 - .6, -H / 2 + .6], [W / 2 - .6, H / 2 - 14], [0, -8], [-W / 2 + .6, H / 2 - 14]], 5), .8, 1.1), glass({ roughness: .24, thickness: 5, emissiveIntensity: .13 })); pocket.position.z = 4.4; env.add(pocket);
const flap = new T.Group(); flap.position.set(0, H / 2 - .8, 5.6); env.add(flap);
const lid = new T.Mesh(slab(poly([[-W / 2 + 1, 0], [W / 2 - 1, 0], [0, -40]], 6), .9, 1.1), glass({ roughness: .13, thickness: 6, emissiveIntensity: .22 })); flap.add(lid);
/* Seal */
const seal = new T.Group(); { const pts = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2, r = i % 2 ? 6.9 : 7.9; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const m = new T.Mesh(slab(poly(pts, .4), 1, .5), new T.MeshPhysicalMaterial({ color: "#ffffff", roughness: .32, clearcoat: 1 })); seal.add(m);
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#46309a"; x.font = "800 118px Wide"; x.textAlign = "center"; x.fillText("AQ", 128, 170);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const f = new T.Mesh(new T.PlaneGeometry(9.6, 9.6), new T.MeshBasicMaterial({ map: t, transparent: true })); f.position.z = 1.62; seal.add(f);
  seal.position.set(0, -31, 2.4); flap.add(seal); }
/* Letter */
const letter = new T.Group(); { const c = document.createElement("canvas"); c.width = 1024; c.height = 700; const x = c.getContext("2d"); x.fillStyle = "#f3eefc"; x.fillRect(0, 0, 1024, 700);
  x.fillStyle = "#46309a"; x.font = "800 104px Wide"; x.fillText("Hello.", 78, 170); x.fillStyle = "#120d33"; x.font = "500 58px Text"; ["You opened the envelope.", "Most people just scroll."].forEach((l, i) => x.fillText(l, 80, 280 + i * 80)); x.fillText("Ali", 80, 470);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const g = new T.ShapeGeometry(poly([[-43, 0], [43, 0], [43, 58.8], [-43, 58.8]], 3)), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 43) / 86, p.getY(i) / 58.8);
  letter.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: t, side: T.DoubleSide }))); letter.position.set(0, -H / 2 + 5, 3.2); letter.visible = false; env.add(letter); }

let w, h, size, home, phone;
function city() {
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r();
  pen.fillStyle = "#120d33"; pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#b9add9"; for (let i = 0; i < 70; i++) { pen.globalAlpha = .25 + r() * .6; pen.fillRect(r() * w, r() * h * .5, 2, 2); } pen.globalAlpha = 1;
  const mx = w * (phone ? .82 : .9), my = h * (phone ? .27 : .24), mr = phone ? 34 : Math.min(w, h) * .085;
  pen.fillStyle = "#1c1550"; pen.beginPath(); pen.arc(mx, my, mr * 2.1, 0, 7); pen.fill();
  pen.fillStyle = "#f3eefc"; pen.beginPath(); pen.arc(mx, my, mr, 0, 7); pen.fill();
  const floor = h * (phone ? .66 : .74), u = phone ? .62 : 1;
  const row = (color, lo, hi, lit) => { for (let x = -20; x < w;) { const bw = (54 + r() * 74) * u, bh = h * (lo + r() * (hi - lo)), y = floor - bh; pen.fillStyle = color; pen.fillRect(x, y, bw + 1, h - y);
    if (r() < .3) pen.fillRect(x + bw * .45, y - 26 * u, 3, 28 * u);
    if (lit) for (let a = x + 11 * u; a < x + bw - 14 * u; a += 17 * u) for (let b = y + 14 * u; b < floor - 6; b += 24 * u) { const k = r(); if (k < .2) { pen.fillStyle = k < .035 ? "#ff8ac4" : k < .12 ? "#6fd6f2" : "#7f6ad8"; pen.globalAlpha = k < .12 ? .8 : .6; pen.fillRect(a, b, 7 * u, 11 * u); pen.globalAlpha = 1; } }
    x += bw + (r() < .25 ? 12 * u : 0); } };
  row("#1a1348", .22, .42, false); row("#231a5c", .06, .27, true);
  const g = pen.createLinearGradient(0, floor - h * .05, 0, floor + h * .04); g.addColorStop(0, "rgba(18,13,51,0)"); g.addColorStop(1, "#120d33"); pen.fillStyle = g; pen.fillRect(0, floor - h * .05, w, h);
}
function layout() {
  const r = hero.getBoundingClientRect(); w = r.width; h = r.height; phone = w < 700;
  const d = Math.min(devicePixelRatio, phone ? 2 : 1.75); gl.setPixelRatio(d); gl.setSize(w, h, false);
  cam.aspect = w / h; cam.position.z = h / 2 / Math.tan(cam.fov * Math.PI / 360); cam.far = cam.position.z * 2; cam.updateProjectionMatrix();
  wall.scale.set(w, h, 1);
  paint.width = Math.round(w * d); paint.height = Math.round(h * d); pen.setTransform(d, 0, 0, d, 0, 0);
  city();
  const cs = getComputedStyle(name), fs = parseFloat(cs.fontSize); pen.fillStyle = "#fff"; pen.font = `800 ${fs}px Wide`; pen.textBaseline = "alphabetic";
  for (const s of name.children) { const b = s.getBoundingClientRect(), m = pen.measureText(s.textContent), a = m.fontBoundingBoxAscent, e = m.fontBoundingBoxDescent; pen.fillText(s.textContent, b.left - r.left, b.top - r.top + (b.height - a - e) / 2 + a); }
  tex.dispose(); tex.needsUpdate = true;
  size = phone ? Math.min(w * .78, h * .42) : Math.min(w * .39, h * .74);
  home = phone ? [w * .03, h * .135] : [w * .235, h * .07];
  env.scale.setScalar(size / 100);
  const bw = size * 1.04, bh = size * .72; btn.style.cssText = `width:${bw}px;height:${bh}px;left:${w / 2 + home[0] - bw / 2}px;top:${h / 2 - home[1] - bh / 2}px`;
  need = true;
}

let need = true, live = true, open = 0, want = 0, rx = 0, ry = 0, tx = 0, ty = 0, spin = 0, vs = 0, drag = null, moved = 0, t0 = performance.now(), last = t0;
const ease = t => 1 - (1 - t) ** 4, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), part = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function frame(now) {
  requestAnimationFrame(frame); if (!live || (calm && !need)) return;
  const dt = Math.min(.05, (now - last) / 1000), t = (now - t0) / 1000; last = now; need = false;
  open = calm ? want : open + clamp(want - open, -dt * 1.1, dt * 1.1);
  const inn = calm ? 1 : ease(clamp(t / 1.7, 0, 1)), k = 1 - Math.exp(-dt * 7);
  rx += (tx - rx) * k; ry += (ty - ry) * k;
  if (!drag) { const goal = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; vs += ((goal - spin) * 26 - vs * 5.5) * dt; spin += vs * dt; }
  const away = clamp(scrollY / h, 0, 1), fl = calm ? 0 : 1, up = part(open, .1, 1);
  env.position.set(home[0], home[1] + (1 - inn) * h * .9 + Math.sin(t * 1.1) * 7 * fl + away * h * .2 - up * size * (phone ? .2 : .2), size * .3);
  env.rotation.set(-.12 + rx + Math.sin(t * .8) * .035 * fl + away * .7 + (1 - inn) * 1.2, (-.34 + ry + Math.sin(t * .6) * .06 * fl) * (1 - up * .6) + spin + (1 - inn) * -3.4, (.13 + Math.sin(t * .7) * .015 * fl) * (1 - up * .5) + (1 - inn) * .8);
  flap.rotation.x = -part(open, 0, .5) * 3.36; flap.position.z = 5.6 - part(open, .2, .5) * 6;
  const rise = part(open, .42, 1); letter.visible = rise > .01; letter.scale.set(1, clamp(rise * 1.6, .01, 1), 1); letter.position.y = -H / 2 + 5 + rise * 36;
  gl.render(scene, cam);
  if (!hero.classList.contains("ready")) hero.classList.add("ready");
}

btn.addEventListener("pointerdown", e => { drag = { x: e.clientX, s: spin, t: now() }; moved = 0; vs = 0; btn.setPointerCapture(e.pointerId); });
const now = () => performance.now();
btn.addEventListener("pointermove", e => { if (!drag) return; const d = e.clientX - drag.x; moved = Math.max(moved, Math.abs(d)); const s = drag.s + d / size * 3.4, q = Math.max(8, now() - drag.t) / 1000; vs = clamp((s - spin) / q, -14, 14); drag.t = now(); spin = s; need = true; });
const drop = () => { drag = null; }; btn.addEventListener("pointerup", drop); btn.addEventListener("pointercancel", drop);
btn.addEventListener("click", () => { if (moved > 8) { moved = 0; return; } want = want ? 0 : 1; btn.setAttribute("aria-pressed", !!want); btn.setAttribute("aria-label", want ? "Close the envelope" : "Open the envelope"); need = true; });
if (matchMedia("(hover:hover)").matches) addEventListener("pointermove", e => { ty = (e.clientX / innerWidth - .5) * .55; tx = (e.clientY / innerHeight - .5) * .35; }, { passive: true });
new IntersectionObserver(([e]) => { live = e.isIntersecting; }).observe(hero);
let tm, lw = innerWidth; addEventListener("resize", () => { if (phone && innerWidth === lw && Math.abs(hero.clientHeight - h) < 2) return; lw = innerWidth; clearTimeout(tm); tm = setTimeout(layout, 80); });
layout(); requestAnimationFrame(frame);
