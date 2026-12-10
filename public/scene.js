"use strict";
// 3D scroll design: a gold room key with a tag that turns by itself and moves between
// sections as the guest scrolls. Works on top of app.js and never touches the booking logic.
(function () {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const money = (n) => new Intl.NumberFormat("en-US").format(n) + " ֏";
  const TAG = {
    en: { room: "ROOM", beds: "beds" },
    ru: { room: "КОМНАТА", beds: "кровати" },
    hy: { room: "ՍԵՆՅԱԿ", beds: "մահճակալներ" }
  };

  function start() {
    root.classList.add("js-rv");
    const sections = [...document.querySelectorAll("section.d3s[data-k]")];
    const keys = sections.map((s) => s.dataset.k.split(",").map(Number));
    const hideM = sections.map((s) => s.hasAttribute("data-mh"));

    // ---- reveal + rating counter ----
    const counter = document.querySelector("[data-count]");
    const fmtScore = (v) => v.toFixed(1).replace(".", root.lang === "en" ? "." : ",");
    const setScore = (v) => { if (counter && counter.firstChild) counter.firstChild.nodeValue = fmtScore(v); };
    let counted = false;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      if (counter && !counted && e.target.contains(counter)) {
        counted = true;
        const n = +counter.dataset.count, t0 = performance.now();
        if (reduce) { setScore(n); return; }
        const tick = (tm) => { const k = Math.min(1, (tm - t0) / 1300); setScore(n * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }
    }), { threshold: 0.15 });
    sections.forEach((s) => io.observe(s));
    if (counter) setScore(0);

    // hide the sticky button while the booking form is on screen
    new IntersectionObserver((es) => es.forEach((e) => document.body.classList.toggle("in-book", e.isIntersecting)), { threshold: 0.1 })
      .observe($("book"));

    // ---- rooms: numbers and bed ranges for the tag ----
    let rooms = [];
    fetch("/rooms.json", { cache: "no-cache" }).then((r) => r.json()).then((cfg) => {
      let from = 1;
      rooms = (cfg.rooms || []).map((r, i) => {
        const beds = (r.rooms || 1) * (r.bedsPerRoom || r.capacity || 1);
        const o = { id: r.id, no: i + 1, range: from + "–" + (from + beds - 1), price: r.pricePerNight };
        from += beds;
        return o;
      });
      lastKey = "";
    }).catch(() => {});

    let lastKey = "", lastLang = "";
    function syncUi(drawTag) {
      const sel = $("roomSelect");
      const id = (sel && sel.value) || (rooms[0] && rooms[0].id) || "";
      const key = id + "|" + root.lang + "|" + rooms.length;
      if (root.lang !== lastLang) { lastLang = root.lang; if (counted) setScore(+counter.dataset.count); }
      const modal = !$("svcModal").hidden || !$("lightbox").hidden;
      document.body.classList.toggle("modal-open", modal);
      if (key === lastKey) return;
      lastKey = key;
      document.querySelectorAll(".room[data-room]").forEach((c) => c.classList.toggle("sel", c.dataset.room === id));
      if (drawTag) drawTag(rooms.find((r) => r.id === id));
    }

    if (!window.THREE) { setInterval(() => syncUi(null), 300); return; }
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: $("scene"), antialias: true, alpha: true }); }
    catch (e) { setInterval(() => syncUi(null), 300); return; }

    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 10);
    scene.add(new THREE.AmbientLight(0xfff4e0, 0.45));
    const kl = new THREE.DirectionalLight(0xfff1d6, 1.8); kl.position.set(-3, 4, 6); scene.add(kl);
    const ra = new THREE.PointLight(0xffc56b, 3.4, 20); ra.position.set(4, -1, -3); scene.add(ra);
    const rb = new THREE.PointLight(0x6f8cff, 2.6, 20); rb.position.set(-5, 2, -2); scene.add(rb);
    const fl = new THREE.DirectionalLight(0xffffff, 0.5); fl.position.set(2, -3, 4); scene.add(fl);

    const lin = (c) => new THREE.Color(c).convertSRGBToLinear();
    const gold = new THREE.MeshStandardMaterial({ color: lin("#d9a94a"), metalness: 0.78, roughness: 0.27 });
    const model = new THREE.Group(); scene.add(model);
    const kg = new THREE.Group(); kg.position.x = -0.35; model.add(kg);
    const add = (g, x, y) => { const o = new THREE.Mesh(g, gold); o.position.set(x || 0, y || 0, 0); kg.add(o); };
    add(new THREE.TorusGeometry(0.48, 0.13, 24, 64), 0, 1.35);
    add(new THREE.TorusGeometry(0.22, 0.05, 16, 48), 0, 1.35);
    add(new THREE.CylinderGeometry(0.09, 0.09, 2.3, 32), 0, -0.25);
    add(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 32), 0, 0.78);
    add(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 32), 0, 0.6);
    add(new THREE.SphereGeometry(0.09, 24, 12), 0, -1.4);
    [[-1.25, 0.42, 0.16], [-1.0, 0.3, 0.12], [-0.78, 0.38, 0.1]].forEach(([y, w, h]) => add(new THREE.BoxGeometry(w, h, 0.1), w / 2 + 0.04, y));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 12, 48), gold);
    ring.position.set(0.05, 1.95, 0); ring.rotation.y = Math.PI / 2; model.add(ring);

    const tag = new THREE.Group(); tag.position.set(0.62, 1.05, -0.05); model.add(tag);
    const tw = 0.95, th = 1.7, tr = 0.18, sh = new THREE.Shape();
    sh.moveTo(-tw / 2 + tr, -th / 2); sh.lineTo(tw / 2 - tr, -th / 2); sh.quadraticCurveTo(tw / 2, -th / 2, tw / 2, -th / 2 + tr);
    sh.lineTo(tw / 2, th / 2 - 0.35); sh.lineTo(0, th / 2); sh.lineTo(-tw / 2, th / 2 - 0.35);
    sh.lineTo(-tw / 2, -th / 2 + tr); sh.quadraticCurveTo(-tw / 2, -th / 2, -tw / 2 + tr, -th / 2);
    const hole = new THREE.Path(); hole.absarc(0, th / 2 - 0.2, 0.07, 0, Math.PI * 2, true); sh.holes.push(hole);
    const tg = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 20 });
    tg.translate(0, -th / 2 + 0.2, -0.03);
    tag.add(new THREE.Mesh(tg, [new THREE.MeshStandardMaterial({ color: lin("#0b1e4e"), roughness: 0.45, metalness: 0.15 }), gold]));
    const tc = document.createElement("canvas"); tc.width = 380; tc.height = 680;
    const tx = tc.getContext("2d");
    const tex = new THREE.CanvasTexture(tc); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    const face = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, metalness: 0.2 });
    [1, -1].forEach((s) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(tw * 0.86, th * 0.7), face);
      p.position.set(0, -th / 2 + 0.08, s * 0.055); if (s < 0) p.rotation.y = Math.PI; tag.add(p);
    });

    function fit(text, size, weight, family, max) {
      let fs = size;
      do { tx.font = `${weight} ${fs}px ${family}`; fs--; } while (tx.measureText(text).width > max && fs > 14);
    }
    function drawTag(r) {
      const W = 380, H = 680, L = TAG[root.lang] || TAG.en;
      const g = tx.createLinearGradient(0, 0, W, H);
      [[0, "#b8892f"], [0.3, "#e3bd5e"], [0.5, "#f6dc95"], [0.72, "#d6aa48"], [1, "#b8892f"]].forEach(([o, c]) => g.addColorStop(o, c));
      tx.clearRect(0, 0, W, H);
      tx.strokeStyle = g; tx.fillStyle = g;
      tx.lineWidth = 6; tx.strokeRect(14, 14, W - 28, H - 28);
      tx.lineWidth = 2; tx.strokeRect(30, 30, W - 60, H - 60);
      tx.textAlign = "center";
      tx.font = "bold 66px Georgia, serif"; tx.fillText("ELITE", W / 2, 140);
      tx.font = "600 26px system-ui, sans-serif"; tx.fillText("HOSTEL · YEREVAN", W / 2, 186);
      tx.fillRect(W / 2 - 50, 222, 100, 3);
      if (r) {
        fit(L.room, 30, 600, "system-ui, sans-serif", 280); tx.fillText(L.room, W / 2, 280);
        tx.font = "bold 150px Georgia, serif"; tx.fillText("№" + r.no, W / 2, 448);
        const b = L.beds + " " + r.range; fit(b, 30, 600, "system-ui, sans-serif", 280); tx.fillText(b, W / 2, 506);
        tx.font = "bold 38px Georgia, serif"; tx.fillText(money(r.price), W / 2, 596);
      } else {
        tx.font = "bold 150px Georgia, serif"; tx.fillText("E", W / 2, 470);
      }
      tex.needsUpdate = true;
    }
    drawTag(null);

    // ---- scroll keyframes: x, y, rotY, rotX, scale per section ----
    const cur = { x: 0, y: 0, ry: 0, rx: 0, s: 1 }, tgt = { ...cur };
    const ease = (v) => v * v * (3 - 2 * v);
    let mobile = false, centers = [];
    // Desktop: put the key in the middle of the empty side next to the text and shrink it
    // so that, even while it spins, it never covers the text. Too little room = hide it.
    let slots = [];
    function measure() {
      centers = sections.map((s) => s.offsetTop + s.offsetHeight / 2 - innerHeight / 2);
      const W = innerWidth, hw = Math.tan(16 * Math.PI / 180) * 10 * camera.aspect, hh = Math.tan(16 * Math.PI / 180) * 10;
      slots = sections.map((s, i) => {
        const copy = s.querySelector(".copy");
        if (!copy || s.classList.contains("hero") || s.classList.contains("gal")) return null;
        const r = copy.getBoundingClientRect();
        const pad = 24;
        const a = s.classList.contains("right") ? pad : r.right + pad;
        const b = s.classList.contains("right") ? r.left - pad : W - pad;
        const free = b - a;
        if (free < 220) return { x: keys[i][0], s: 0 };
        const x = ((a + b) / 2 / W * 2 - 1) * hw;
        const fit = Math.min((free / W) * 2 * hw / 2.9, (2 * hh * 0.82) / 3.9);
        return { x, s: Math.min(keys[i][4], fit) };
      });
    }
    function resize() {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
      mobile = innerWidth < 760; measure();
    }
    addEventListener("resize", resize); resize();
    new ResizeObserver(measure).observe(document.body);
    function target() {
      const y = scrollY, vis = sections.map((s) => !s.hidden);
      let i = 0; while (i < centers.length - 1 && y > centers[i + 1]) i++;
      const j = Math.min(i + 1, centers.length - 1);
      const f = i === j ? 0 : ease(Math.max(0, Math.min(1, (y - centers[i]) / ((centers[j] - centers[i]) || 1))));
      const a = keys[i], b = keys[j], m = (k) => a[k] + (b[k] - a[k]) * f;
      const sx = (n, k) => (!mobile && slots[n] ? (k === 0 ? slots[n].x : slots[n].s) : keys[n][k]);
      tgt.x = mobile ? 0 : sx(i, 0) + (sx(j, 0) - sx(i, 0)) * f;
      const oa = i === 0 ? -0.2 : 0.9, ob = j === 0 ? -0.2 : 0.9;
      tgt.y = mobile ? m(1) + oa + (ob - oa) * f : m(1);
      tgt.ry = m(2); tgt.rx = m(3);
      if (mobile) {
        const sa = hideM[i] || !vis[i] ? 0 : a[4], sb = hideM[j] || !vis[j] ? 0 : b[4];
        tgt.s = (sa + (sb - sa) * f) * 0.62;
      } else tgt.s = sx(i, 4) + (sx(j, 4) - sx(i, 4)) * f;
    }
    let mx = 0, my = 0;
    addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
    const v = new THREE.Vector3();
    function frame(tm) {
      syncUi(drawTag);
      target();
      const k = reduce ? 1 : 0.07;
      for (const p in cur) cur[p] += (tgt[p] - cur[p]) * k;
      model.visible = cur.s > 0.01;
      if (model.visible) {
        const spin = reduce ? 0 : (tm / 1000) * (Math.PI * 2 / 12);
        model.position.set(cur.x, cur.y + (reduce ? 0 : Math.sin(tm / 1100) * 0.05), 0);
        model.rotation.set(cur.rx + my * 0.12 + (reduce ? 0 : Math.sin(tm / 2300) * 0.08), cur.ry + spin + mx * 0.2, 0);
        tag.rotation.z = 0.32 + (reduce ? 0 : Math.sin(tm / 900) * 0.05);
        model.scale.setScalar(Math.max(cur.s, 0.001));
        v.copy(model.position).project(camera);
        root.style.setProperty("--gx", ((v.x + 1) / 2 * 100).toFixed(1) + "%");
        root.style.setProperty("--gy", ((1 - v.y) / 2 * 100).toFixed(1) + "%");
      }
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
