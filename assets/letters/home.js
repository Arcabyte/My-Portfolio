const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = id => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

/* ---------- Navigation: the lens slides to the section on screen ---------- */
{
  const nav = $("nav"), links = [...nav.querySelectorAll("a")];
  const spots = links.map(a => document.querySelector(a.hash));
  let now = -1;
  const place = () => { const a = links[now]; nav.style.setProperty("--x", a.offsetLeft + "px"); nav.style.setProperty("--w", a.offsetWidth + "px"); };
  const spy = () => {
    let i = 0;
    spots.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * .45) i = k; });
    if (scrollY + innerHeight > document.documentElement.scrollHeight - 6) i = links.length - 1;
    if (i === now) return;
    links[now]?.removeAttribute("aria-current"); now = i; links[i].setAttribute("aria-current", "true"); place();
  };
  addEventListener("scroll", spy, { passive: true });
  addEventListener("resize", place); spy(); document.fonts.ready.then(place);

  /* Real refraction at the edge of the bar where the browser can do it (Chrome, Edge) */
  if (navigator.userAgentData) {
    const w = nav.offsetWidth, h = nav.offsetHeight, c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d"), im = x.createImageData(w, h), r = h / 2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const cx = Math.max(r, Math.min(w - r, i)), dx = i - cx, dy = j - r, d = Math.hypot(dx, dy) / r, k = Math.min(1, d) ** 4, l = d * r || 1, o = (j * w + i) * 4;
      im.data[o] = 128 - dx / l * k * 127; im.data[o + 1] = 128 - dy / l * k * 127; im.data[o + 2] = 128; im.data[o + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="bend" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="44" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    nav.style.backdropFilter = "blur(3px) url(#bend) blur(3px) saturate(1.7)";
  }
}

/* ---------- The town: tap a building and it posts a letter to another one ---------- */
{
  const svg = $("scene"), hub = $("hub"), say = $("hubsay"), NS = "http://www.w3.org/2000/svg";
  const wins = (x, y, cols, rows, w, h, gx, gy) => { let s = ""; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<rect class="win" x="${x + c * gx}" y="${y + r * gy}" width="${w}" height="${h}" rx="2"/>`; return s; };
  /* x = centre, y = roof (where letters leave and land) */
  const T = [
    { n: "the university", x: 110, y: 318, s: `<path fill="#f3d9b4" d="M20 455V340h180v115z"/><path fill="#8a1538" d="M10 342 110 296l100 46z"/>` + wins(42, 362, 5, 1, 18, 62, 30, 0) },
    { n: "the council", x: 275, y: 210, s: `<path fill="#fff" d="M225 455V214h100v241z"/><path fill="#d8ecf7" d="M275 214h50v241h-50z"/>` + wins(240, 234, 4, 8, 12, 14, 20, 26).replaceAll('class="win"', 'class="win dk"') },
    { n: "the ministry", x: 445, y: 262, s: `<path fill="#8a1538" d="M365 455V262h160v193z"/><path fill="#701029" d="M445 262h80v193h-80z"/>` + wins(384, 284, 5, 5, 14, 20, 28, 32) },
    { n: "the authority", x: 625, y: 180, s: `<path fill="#075f66" d="M575 455V230c0-70 50-50 50-50s50-20 50 50v225z"/><path fill="#064c52" d="M625 180s50-20 50 50v225h-50z"/>` + wins(592, 236, 4, 8, 11, 13, 18, 25) },
    { n: "the hospital", x: 805, y: 288, s: `<path fill="#fff" d="M715 455V300h180v155z"/><path fill="#d8ecf7" d="M805 300h90v155h-90z"/><path fill="#d1284f" d="M794 312h22v13h13v22h-13v13h-22v-13h-13v-22h13z" transform="translate(0 -4)"/>` + wins(734, 372, 6, 2, 14, 20, 26, 36).replaceAll('class="win"', 'class="win dk"') },
    { n: "the municipality", x: 1040, y: 246, s: `<path fill="#e8a64c" d="M950 455V330h180v125z"/><path fill="#cf8d35" d="M1010 455V250h60v205z"/><path fill="#8a1538" d="m1002 252 38-34 38 34z"/>` + wins(966, 350, 2, 2, 14, 24, 24, 42) + wins(1084, 350, 2, 2, 14, 24, 22, 42) + `<circle cx="1040" cy="290" r="16" fill="#fff"/><path d="M1040 281v9l6 5" stroke="#26060f" stroke-width="3" fill="none"/>` },
  ];
  const wave = (y, c, o) => `<path fill="${c}" d="M-200 ${y}${Array.from({ length: 20 }, (_, i) => `q50 ${i % 2 ? 14 : -14} 100 0`).join("")}V600H-200z"><animateTransform attributeName="transform" type="translate" values="0 0;${o} 0;0 0" dur="${8 + Math.abs(o) / 20}s" repeatCount="${calm ? 0 : "indefinite"}" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" keyTimes="0;.5;1"/></path>`;
  svg.innerHTML = `<style>.win.dk{fill:rgba(7,95,102,.38)!important}.lit .win.dk{fill:#f2b53a!important}</style>
    <circle cx="930" cy="120" r="54" fill="#fff3c4"/>
    <g fill="#fff" opacity=".85"><path d="M90 150h150a26 26 0 0 0-22-40 44 44 0 0 0-82-8 28 28 0 0 0-46 48z"/><path d="M700 96h110a19 19 0 0 0-16-30 32 32 0 0 0-60-6 20 20 0 0 0-34 36z" opacity=".7"/></g>
    <path fill="#e9c892" d="M-200 448h1600v40H-200z"/>
    ${T.map((t, i) => `<g class="b" data-i="${i}" tabindex="0" role="button" aria-label="Send a letter from ${t.n}"><g class="box">${t.s}</g></g>`).join("")}
    ${wave(476, "#1aa6a6", 40)}
    <g><path fill="#7a3f1d" d="M470 486c30 8 150 8 190-14-8 34-30 50-50 50H510c-20 0-34-18-40-36z"/><path fill="#fff" d="M566 384c46 20 66 54 66 86h-66z"/><path stroke="#4c2410" stroke-width="6" d="M564 376v106"/>${calm ? "" : `<animateTransform attributeName="transform" type="translate" values="-90 0;70 3;-90 0" dur="26s" repeatCount="indefinite"/>`}</g>
    ${wave(508, "#0f8b8d", -50)}<g id="air" style="pointer-events:none"></g>`;
  const air = $("air"), el = [...svg.querySelectorAll(".b")];
  let set = [], sent = 0, busy = 0, touched = false, seen = false;
  const fit = () => { const small = innerWidth < 700; svg.setAttribute("viewBox", small ? "350 0 560 560" : "0 0 1200 560"); set = small ? [2, 3, 4] : [0, 1, 2, 3, 4, 5]; el.forEach((e, i) => e.setAttribute("tabindex", set.includes(i) ? 0 : -1)); };
  fit(); addEventListener("resize", fit);
  const post = (a, mine) => {
    const o = set.filter(i => i !== a), b = o[Math.random() * o.length | 0], A = T[a], B = T[b], mid = innerWidth < 700 ? 630 : 600, top = 70;
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<rect x="-24" y="-16" width="48" height="32" rx="5" fill="#fff"/><path d="M-21-12 0 4l21-16" fill="none" stroke="#c9aab4" stroke-width="3" stroke-linejoin="round"/><circle r="8" cy="3" fill="#8a1538" class="s" opacity="0"/>`;
    air.append(g); el[a].classList.add("go"); setTimeout(() => el[a].classList.remove("go"), 220); busy++;
    const t0 = performance.now(), D = calm ? 1 : 2300; let done = false;
    const q = (p, c, r, t) => (1 - t) ** 2 * p + 2 * (1 - t) * t * c + t * t * r;
    const step = now => {
      const t = Math.min(1, (now - t0) / D), e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      const f = e < .5 ? e * 2 : (e - .5) * 2, P = e < .5 ? [A.x, A.y, A.x, top, mid, top] : [mid, top, B.x, top, B.x, B.y];
      const x = q(P[0], P[2], P[4], f), y = q(P[1], P[3], P[5], f), z = Math.min(1, t * 8, (1 - t) * 10);
      g.setAttribute("transform", `translate(${x} ${y}) rotate(${Math.sin(t * 9) * 12}) scale(${z})`);
      if (!done && e >= .5) { done = true; g.querySelector(".s").setAttribute("opacity", 1); hub.classList.remove("stamp"); void hub.offsetWidth; hub.classList.add("stamp"); }
      if (t < 1) return requestAnimationFrame(step);
      g.remove(); busy--; el[b].classList.add("lit"); setTimeout(() => el[b].classList.remove("lit"), 1700);
      if (mine) say.textContent = sent === 1 ? `Delivered to ${B.n}` : `Delivered to ${B.n}. That's ${sent} letters.`;
    };
    requestAnimationFrame(step);
  };
  svg.addEventListener("click", e => { const b = e.target.closest(".b"); if (b && busy < 12) { touched = true; sent++; post(+b.dataset.i, true); } });
  svg.addEventListener("keydown", e => { const b = e.target.closest(".b"); if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); touched = true; sent++; post(+b.dataset.i, true); } });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 }).observe($("town"));
  if (!calm) setInterval(() => { if (seen && !touched && !document.hidden) post(set[Math.random() * set.length | 0]); }, 2600);
}

/* ---------- The diary: pick a day, its page turns and fills with ink ---------- */
{
  const days = $("days"), page = $("page"), ink = $("ink"); let on;
  days.innerHTML = Array.from({ length: 28 }, (_, i) => `<button type="button" aria-label="Day ${i + 1}">${i + 1}</button>`).join("");
  const open = b => {
    on?.classList.remove("on"); on?.classList.add("used"); on?.removeAttribute("aria-pressed"); on = b; b.classList.add("on"); b.setAttribute("aria-pressed", "true");
    const n = +b.textContent; $("pageday").textContent = n;
    let s = n * 7919, r = () => (s = s * 16807 % 2147483647) / 2147483647; r();
    ink.innerHTML = Array.from({ length: 3 + n % 3 }, (_, i) => {
      let x = 4, y = 22 + i * 27, d = `M${x} ${y}`; const end = 120 + r() * 130;
      while (x < end) { if (r() < .16) { x += 10; d += `M${x} ${y}`; } const w = 5 + r() * 5, h = 5 + r() * 11; d += `q${w * .3} ${-h} ${w * .6} ${-h * .2}t${w * .5} ${h * .2}`; x += w * 1.1; }
      return `<path pathLength="1" style="--i:${i}" d="${d}"/>`;
    }).join("");
    page.classList.remove("turn"); void page.offsetWidth; page.classList.add("turn");
  };
  days.addEventListener("click", e => { const b = e.target.closest("button"); if (b) open(b); });
  const bs = days.children; [2, 3, 7, 8, 9].forEach(i => bs[i].classList.add("used")); open(bs[new Date().getDate() - 1] || bs[27]);
}

/* ---------- The spreadsheet leans toward the pointer ---------- */
{
  const s = $("shot");
  if (!calm && matchMedia("(hover:hover)").matches) {
    s.addEventListener("pointermove", e => { const r = s.getBoundingClientRect(); s.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 7 + "deg"); s.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 6 + "deg"); });
    s.addEventListener("pointerleave", () => { s.style.setProperty("--ry", "0deg"); s.style.setProperty("--rx", "0deg"); });
  }
}

/* ---------- Copy email: the address goes off in an envelope ---------- */
{
  const c = $("copy"); let t;
  c.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText("ali.qahtani@proton.me"); c.textContent = "Copied"; }
    catch { getSelection().selectAllChildren(c.previousElementSibling); c.textContent = "Selected"; }
    clearTimeout(t); t = setTimeout(() => c.textContent = "Copy email", 2400);
    if (calm) return;
    const r = c.getBoundingClientRect(), f = document.createElement("div"); f.className = "flyer";
    f.style.cssText = `left:${r.left + r.width / 2 - 27}px;top:${r.top}px`;
    f.innerHTML = `<svg viewBox="-27 -19 54 38"><rect x="-25" y="-17" width="50" height="34" rx="6" fill="#fff"/><path d="M-22-13 0 4l22-17" fill="none" stroke="#8a1538" stroke-width="3" stroke-linejoin="round"/></svg>`;
    document.body.append(f);
    f.animate([{ transform: "translate(0,0) scale(.3)" }, { transform: "translate(30px,-90px) rotate(-14deg) scale(1.5)", offset: .35 }, { transform: `translate(${innerWidth * .4}px,${-innerHeight}px) rotate(24deg) scale(1)` }], { duration: 1500, easing: "cubic-bezier(.4,0,.5,1)" }).onfinish = () => f.remove();
  });
}
