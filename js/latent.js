/* =========================================================
 *  Latent space：3D 嵌入点云
 *  - 每个研究方向（data.js 的 interests）是一簇点，带标签
 *  - 滚动到不同板块时变形：簇 → 超球面 → loss landscape → Transformer 层 → 星系 → 地球
 *  - 页底变成地球，点阵拼出中国，图钉位置来自 data.js 的 travel
 *  - 鼠标：旋转视角，并像 attention 一样连向附近的点
 * ========================================================= */
(function () {
  const canvas = document.getElementById("latent");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const S = window.SITE || {};
  const LABELS = ((S.profile && S.profile.interests) || []).slice(0, 8);
  const TRAVEL = S.travel || [];
  const OUTLINE = window.CHINA_OUTLINE || [];
  const K = Math.max(3, LABELS.length);

  const css = getComputedStyle(document.documentElement);
  const COLORS = [1, 2, 3, 4, 5].map(i => css.getPropertyValue(`--c${i}`).trim() || "#3046d9");
  const colorOf = k => COLORS[k % COLORS.length];

  // ---------- 随机工具 ----------
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => { let u = 0, v = 0; while (!u) u = rand(); while (!v) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  // ---------- 状态 ----------
  let W = 0, H = 0, dpr = 1, N = 0;
  let cur, tgt, rate, cl, phase, base, sx, sy, sz, sa, dimC, dimT;
  let centers = [];
  const shapes = {};
  let shapeName = "clusters";
  const view = { cx: 0, cy: 0, s: 300, a: 1, yaw: 0.6, pitch: 0.25, yawM: 0, pitchM: 0, label: 0, globe: 0 };
  const mouse = { x: -1e4, y: -1e4, on: false };
  let anchor = null, gAnchor = null, introT = reduce ? 1 : 0, hl = -1, hlT = 0, labelFade = 1, globeW = 0, time = 0;
  let pinCb = null, active = -1, prevActive = -1, arcT = 1, focusYaw = 0, focusPitch = 0;
  const arcs = [];
  const sprites = [], pale = [];   // pale：页底地图用的低饱和、浅色版本

  // ---------- 地球几何 ----------
  const GR = 0.8;                       // 地球半径（单位坐标）
  const C_LON = 104, C_LAT = 34;        // 朝向镜头的中心点（中国中部）
  const D2R = Math.PI / 180;
  function geo(lon, lat, r = GR) {
    const l = (lon - C_LON) * D2R, p = lat * D2R, t = C_LAT * D2R;
    const x = Math.cos(p) * Math.sin(l), y = Math.sin(p), z = Math.cos(p) * Math.cos(l);
    return [x * r, (y * Math.cos(t) - z * Math.sin(t)) * r, (y * Math.sin(t) + z * Math.cos(t)) * r];
  }
  function inRing(x, y, ring) {
    let ins = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  const inChina = (lon, lat) => OUTLINE.some(r => inRing(lon, lat, r));

  // ---------- 形状生成（单位坐标约 [-1, 1]） ----------
  function byKey(pos, key, dim) {
    const idx = Array.from({ length: N }, (_, i) => i).sort((a, b) => key[a] - key[b]);
    const out = new Float32Array(N * 3), d = new Float32Array(N).fill(1);
    idx.forEach((j, r) => { out[r * 3] = pos[j * 3]; out[r * 3 + 1] = pos[j * 3 + 1]; out[r * 3 + 2] = pos[j * 3 + 2]; if (dim) d[r] = dim[j]; });
    return { pos: out, dim: d };
  }
  function buildShapes() {
    seed = 7;
    const ga = Math.PI * (3 - Math.sqrt(5));
    const full = () => new Float32Array(N).fill(1);

    // 1) 研究方向簇
    centers = [];
    for (let k = 0; k < K; k++) {
      const y = 1 - (k + 0.5) / K * 2, r = Math.sqrt(1 - y * y), t = k * ga + 0.4;
      centers.push([Math.cos(t) * r * 0.66, y * 0.5, Math.sin(t) * r * 0.66]);
    }
    const spread = centers.map(() => [0.1 + rand() * 0.1, 0.08 + rand() * 0.08, 0.1 + rand() * 0.1]);
    const c = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const k = cl[i];
      if (rand() < 0.08) {
        const u = rand() * 2 - 1, t = rand() * Math.PI * 2, r = Math.cbrt(rand()) * 1.05;
        c[i * 3] = Math.sqrt(1 - u * u) * Math.cos(t) * r; c[i * 3 + 1] = u * r * 0.7; c[i * 3 + 2] = Math.sqrt(1 - u * u) * Math.sin(t) * r;
      } else {
        c[i * 3] = centers[k][0] + gauss() * spread[k][0];
        c[i * 3 + 1] = centers[k][1] + gauss() * spread[k][1];
        c[i * 3 + 2] = centers[k][2] + gauss() * spread[k][2];
      }
    }
    shapes.clusters = { pos: c, dim: full(), pitch: 0.28 };

    // 2) 超球面
    let p = new Float32Array(N * 3), key = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const y = 1 - (i + 0.5) / N * 2, r = Math.sqrt(1 - y * y), t = i * ga, R = 0.86 + gauss() * 0.012;
      p[i * 3] = Math.cos(t) * r * R; p[i * 3 + 1] = y * R; p[i * 3 + 2] = Math.sin(t) * r * R;
      key[i] = Math.atan2(p[i * 3 + 2], p[i * 3]);
    }
    shapes.sphere = { ...byKey(p, key), pitch: 0.35 };

    // 3) Loss landscape
    p = new Float32Array(N * 3); key = new Float32Array(N);
    const G = Math.ceil(Math.sqrt(N));
    for (let i = 0; i < N; i++) {
      const gx = i % G, gz = Math.floor(i / G);
      const x = (gx / (G - 1) - 0.5) * 2.3, z = (gz / (G - 1) - 0.5) * 2.3;
      const f = 0.16 * Math.sin(2.1 * x + 0.6) * Math.cos(1.8 * z)
        - 0.55 * Math.exp(-((x - 0.35) ** 2 + (z + 0.25) ** 2) / 0.16)
        + 0.32 * Math.exp(-((x + 0.6) ** 2 + (z - 0.5) ** 2) / 0.22);
      p[i * 3] = x; p[i * 3 + 1] = f + 0.1; p[i * 3 + 2] = z;
      key[i] = Math.atan2(z, x);
    }
    shapes.landscape = { ...byKey(p, key), pitch: 0.62 };

    // 4) Transformer 层堆叠
    p = new Float32Array(N * 3); key = new Float32Array(N);
    const L = 5, per = Math.ceil(N / L), g = Math.ceil(Math.sqrt(per));
    for (let i = 0; i < N; i++) {
      const l = Math.floor(i / per), j = i % per;
      const x = ((j % g) / (g - 1) - 0.5) * 1.35, z = (Math.floor(j / g) / (g - 1) - 0.5) * 1.35;
      p[i * 3] = x; p[i * 3 + 1] = -0.8 + l * 0.4; p[i * 3 + 2] = z;
      key[i] = l * 10 + Math.atan2(z, x);
    }
    shapes.layers = { ...byKey(p, key), pitch: 0.42 };

    // 5) 星系
    p = new Float32Array(N * 3); key = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = i % K, r = Math.pow(rand(), 0.7) * 1.05;
      const t = a * Math.PI * 2 / K + r * 3.4 + gauss() * 0.16 / (r + 0.35);
      p[i * 3] = Math.cos(t) * r; p[i * 3 + 1] = gauss() * 0.045 * (1.2 - r); p[i * 3 + 2] = Math.sin(t) * r;
      key[i] = a;
    }
    shapes.galaxy = { ...byKey(p, key), pitch: 0.95 };

    // 6) 地球：经纬网（淡）+ 中国（点阵填充 + 国界）
    shapes.globe = buildGlobe();
  }

  function buildGlobe() {
    const pts = [], dims = [], keys = [];
    const push = (v, d, k) => { pts.push(v); dims.push(d); keys.push(k); };
    if (OUTLINE.length) {
      // 国界：按周长均匀取点
      const nB = Math.round(N * 0.16);
      const segs = []; let total = 0;
      OUTLINE.forEach(r => { for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, len]); total += len; } });
      let acc = 0, next = 0;
      for (const [a, b, len] of segs) {
        while (next <= acc + len && pts.length < nB) {
          const t = len ? (next - acc) / len : 0;
          push(geo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, GR * 1.004), 1.05, rand());
          next += total / nB;
        }
        acc += len;
      }
      // 内部填充：先估面积，再定网格步长
      const nF = Math.round(N * 0.5);
      let cnt = 0;
      for (let lon = 73; lon < 136; lon += 1) for (let lat = 17; lat < 54; lat += 1) if (inChina(lon, lat)) cnt++;
      const step = Math.sqrt(cnt / nF) * 1.0;
      const fill = [];
      for (let lat = 17; lat < 54; lat += step) for (let lon = 73; lon < 136; lon += step / Math.cos(lat * D2R) * 0.9) {
        const jl = lon + (rand() - 0.5) * step * 0.4, jt = lat + (rand() - 0.5) * step * 0.4;
        if (inChina(jl, jt)) fill.push([jl, jt]);
      }
      fill.sort(() => rand() - 0.5).slice(0, nF).forEach(([lo, la]) => push(geo(lo, la), 0.9, rand()));
    }
    // 经纬网
    const rest = N - pts.length, lines = [];
    for (let la = -60; la <= 60; la += 30) lines.push({ lat: la });
    for (let lo = 0; lo < 360; lo += 30) lines.push({ lon: lo });
    for (let i = 0; i < rest; i++) {
      const ln = lines[i % lines.length], t = (Math.floor(i / lines.length) + rand() * 0.3) / Math.ceil(rest / lines.length);
      const v = ln.lat != null ? geo(t * 360, ln.lat) : geo(ln.lon, -80 + t * 160);
      push(v, 0.4, 2 + rand());
    }
    const pos = new Float32Array(N * 3), key = new Float32Array(N), dim = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos.set(pts[i], i * 3); key[i] = keys[i]; dim[i] = dims[i]; }
    return { ...byKey(pos, key, dim), pitch: 0.1 };
  }

  // ---------- 初始化 ----------
  function alloc() {
    N = W < 700 ? 640 : 1200;
    cur = new Float32Array(N * 3); tgt = new Float32Array(N * 3);
    rate = new Float32Array(N); cl = new Uint8Array(N); phase = new Float32Array(N); base = new Float32Array(N);
    sx = new Float32Array(N); sy = new Float32Array(N); sz = new Float32Array(N); sa = new Float32Array(N);
    dimC = new Float32Array(N).fill(1); dimT = new Float32Array(N).fill(1);
    seed = 3;
    for (let i = 0; i < N; i++) {
      cl[i] = Math.floor(i * K / N);
      rate[i] = 0.022 + rand() * 0.04;
      phase[i] = rand() * Math.PI * 2;
      base[i] = 0.55 + rand() * 0.9;
    }
    buildShapes();
    cur.set(shapes[shapeName].pos); tgt.set(shapes[shapeName].pos);
    dimC.set(shapes[shapeName].dim); dimT.set(shapes[shapeName].dim);
  }
  function mix(hex, to, t) {
    const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    const ch = sh => Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t);
    return "#" + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
  }
  function makeSprites() {
    sprites.length = 0; pale.length = 0;
    // 浅色版：先去饱和（混入灰），再提亮（混入纸色）
    COLORS.forEach(col => pale.push(sprite(mix(mix(col, "#8a8fa3", 0.45), "#f6f7fb", 0.35))));
    COLORS.forEach(col => sprites.push(sprite(col)));
  }
  function sprite(col) {
    {
      const s = 64, c = document.createElement("canvas"); c.width = c.height = s;
      const g = c.getContext("2d"), grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      grd.addColorStop(0, col); grd.addColorStop(0.3, col);
      grd.addColorStop(0.36, hexA(col, 0.22)); grd.addColorStop(1, hexA(col, 0));
      g.fillStyle = grd; g.fillRect(0, 0, s, s);
      return c;
    }
  }
  function hexA(hex, a) {
    const n = parseInt(hex.replace("#", ""), 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  }
  function rectOf(id, k) {
    const el = document.getElementById(id);
    if (!el || !el.offsetParent) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, s: Math.min(r.width, r.height) * k };
  }
  function measureAnchor() {
    anchor = rectOf("figureSpace", W < 960 ? 0.62 : 0.5);
    gAnchor = rectOf("globeSpace", W < 960 ? 0.85 : 1.0);
  }
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const nw = innerWidth, nh = innerHeight, rebuild = !N || (nw < 700) !== (W < 700);
    W = nw; H = nh;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (rebuild) alloc();
    measureAnchor();
    if (reduce) frame();
  }

  // ---------- 每帧 ----------
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const clamp01 = t => Math.min(1, Math.max(0, t));

  function updateView() {
    measureAnchor();                 // 每帧重新测量，页面布局变化（字体、展开新闻等）时位置不会偏
    const mobile = W < 960;
    const p = smooth(clamp01(scrollY / (H * 0.85)));
    const amb = mobile ? { x: W * 0.5, y: H * 0.5, s: Math.min(W, H) * 0.5, a: 0.16 } : { x: W * 0.78, y: H * 0.54, s: Math.min(W, H) * 0.44, a: 0.3 };
    const an = anchor || amb;
    let cx = lerp(an.x, amb.x, p), cy = lerp(an.y - scrollY, amb.y, p), s = lerp(an.s, amb.s, p), a = lerp(1, amb.a, p);
    // 页底地球：靠近 #globeSpace 时移过去并完全显现
    let q = 0;
    if (gAnchor) {
      const gy = gAnchor.y - scrollY;
      q = smooth(clamp01(1.25 - Math.abs(gy - H / 2) / (H * 0.5)));
      cx = lerp(cx, gAnchor.x, q); cy = lerp(cy, gy, q); s = lerp(s, gAnchor.s, q); a = lerp(a, 1, q);
    }
    view.cx = cx; view.cy = cy; view.s = s; view.a = a; view.globe = q;
    labelFade += ((shapeName === "clusters" ? 1 : 0) - labelFade) * 0.06;
    globeW += ((shapeName === "globe" ? 1 : 0) - globeW) * (reduce ? 1 : 0.05);
    view.label = (1 - p) * labelFade * clamp01(introT * 1.4 - 0.4);
    const tp = shapes[shapeName].pitch;
    if (!reduce) {
      view.yaw += 0.0011 * (1 - globeW);
      const ty = mouse.on ? (mouse.x / W - 0.5) * (0.9 - 0.5 * globeW) : 0, tpm = mouse.on ? (mouse.y / H - 0.5) * (0.45 - 0.25 * globeW) : 0;
      view.yawM += (ty - view.yawM) * 0.04;
      view.pitchM += (tpm - view.pitchM) * 0.04;
    }
    view.pitch += (tp - view.pitch) * (reduce ? 1 : 0.05);
    hlT += ((hl >= 0 ? 1 : 0) - hlT) * 0.12;
  }

  let cY = 1, sY = 0, cP = 1, sP = 0;
  function setRot() {
    const TAU = Math.PI * 2;
    if (active >= 0 && TRAVEL[active]) {
      focusYaw += (-(TRAVEL[active].lon - C_LON) * D2R * 0.35 - focusYaw) * 0.04;
      focusPitch += ((TRAVEL[active].lat - C_LAT) * D2R * 0.25 - focusPitch) * 0.04;
    }
    const home = Math.round(view.yaw / TAU) * TAU + Math.sin(time * 0.35) * 0.08 + focusYaw;
    const yaw = lerp(view.yaw, home, smooth(globeW)) + view.yawM;
    cY = Math.cos(yaw); sY = Math.sin(yaw);
    const pt = view.pitch + view.pitchM + focusPitch * smooth(globeW);
    cP = Math.cos(pt); sP = Math.sin(pt);
  }
  function project(x, y, z, out) {
    const x1 = x * cY - z * sY, z1 = x * sY + z * cY;
    const y2 = y * cP - z1 * sP, z2 = y * sP + z1 * cP;
    const per = 3.2 / (3.2 - z2);
    out[0] = view.cx + x1 * view.s * per; out[1] = view.cy - y2 * view.s * per; out[2] = per; out[3] = z2;
  }

  const tmp = new Float32Array(4);
  function frame() {
    updateView();
    time += 0.016;
    if (introT < 1) introT = Math.min(1, introT + 0.011);
    setRot();
    ctx.clearRect(0, 0, W, H);
    if (view.a < 0.01) { pinCb && pinCb(null); return; }

    for (let i = 0; i < N; i++) {
      const o = i * 3;
      if (!reduce) {
        cur[o] += (tgt[o] - cur[o]) * rate[i];
        cur[o + 1] += (tgt[o + 1] - cur[o + 1]) * rate[i];
        cur[o + 2] += (tgt[o + 2] - cur[o + 2]) * rate[i];
        dimC[i] += (dimT[i] - dimC[i]) * rate[i];
      }
      const ap = clamp01((introT - (i % 97) / 97 * 0.45) / 0.55);
      const e = 1 - Math.pow(1 - ap, 3);
      const br = reduce ? 0 : Math.sin(time * 1.2 + phase[i]) * 0.012 * (1 - globeW);
      project(cur[o] * e, (cur[o + 1] + br) * e, cur[o + 2] * e, tmp);
      sx[i] = tmp[0]; sy[i] = tmp[1]; sz[i] = tmp[2];
      const depth = (tmp[3] + 1.1) / 2.2;
      sa[i] = (0.3 + 0.7 * depth) * ap * lerp(1, 0.2 + 0.8 * clamp01(tmp[3] / GR + 0.5), globeW);
    }

    // attention 弧线（仅首屏）
    if (!reduce && view.label > 0.2 && arcs.length < 4 && Math.random() < 0.03) {
      const a = (Math.random() * N) | 0, b = (Math.random() * N) | 0;
      if (cl[a] !== cl[b]) arcs.push({ a, b, t: 0, life: 150 + Math.random() * 80 });
    }
    for (let j = arcs.length - 1; j >= 0; j--) {
      const r = arcs[j]; r.t++;
      if (r.t > r.life) { arcs.splice(j, 1); continue; }
      const f = Math.sin(Math.PI * r.t / r.life) * view.label;
      const x0 = sx[r.a], y0 = sy[r.a], x1 = sx[r.b], y1 = sy[r.b];
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0;
      const qx = mx - dy * 0.3, qy = my + dx * 0.3;
      ctx.strokeStyle = hexA(colorOf(cl[r.a]), 0.4 * f); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(qx, qy, x1, y1); ctx.stroke();
      const u = Math.min(1, r.t / (r.life * 0.7)), v = 1 - u;
      const px = v * v * x0 + 2 * v * u * qx + u * u * x1, py = v * v * y0 + 2 * v * u * qy + u * u * y1;
      ctx.globalAlpha = f; ctx.drawImage(sprites[cl[r.a] % sprites.length], px - 7, py - 7, 14, 14); ctx.globalAlpha = 1;
    }

    // 鼠标 query → 附近的 key（地球模式下关闭）
    const near = [];
    if (mouse.on && view.a > 0.5 && globeW < 0.3) {
      const R = 120;
      for (let i = 0; i < N; i++) {
        const dx = sx[i] - mouse.x, dy = sy[i] - mouse.y, d = dx * dx + dy * dy;
        if (d < R * R) near.push([d, i]);
      }
      near.sort((a, b) => a[0] - b[0]).splice(14);
      ctx.lineWidth = 0.8;
      near.forEach(([d, i]) => {
        ctx.strokeStyle = hexA(colorOf(cl[i]), (1 - Math.sqrt(d) / R) * 0.55 * view.a);
        ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(sx[i], sy[i]); ctx.stroke();
      });
    }
    const boosted = new Set(near.map(n => n[1]));

    // 点
    for (let i = 0; i < N; i++) {
      const dm = dimC[i];
      let a = sa[i] * view.a * Math.min(1, dm * 1.1), d = (4 + base[i] * 5) * sz[i] * (0.45 + 0.55 * Math.min(1, dm));
      if (hlT > 0.01) { if (cl[i] === hl) { d *= 1 + 0.45 * hlT; a = Math.min(1, a * (1 + 0.5 * hlT)); } else a *= 1 - 0.78 * hlT; }
      if (boosted.has(i)) d *= 1.7;
      a *= 1 - 0.4 * globeW; d *= 1 - 0.18 * globeW;
      if (a < 0.01) continue;
      ctx.globalAlpha = a;
      ctx.drawImage((globeW > 0.5 ? pale : sprites)[cl[i] % sprites.length], sx[i] - d / 2, sy[i] - d / 2, d, d);
    }
    ctx.globalAlpha = 1;

    // 簇标签
    if (view.label > 0.02 && LABELS.length) {
      ctx.font = `500 ${W < 600 ? 12.5 : 14}px "IBM Plex Sans", system-ui, sans-serif`;
      ctx.textBaseline = "middle";
      LABELS.forEach((txt, k) => {
        const c = centers[k]; if (!c) return;
        project(c[0], c[1], c[2], tmp);
        const w = ctx.measureText(txt).width + 30, h = 26;
        const x = Math.min(W - w - 8, tmp[0] + 14 * tmp[2]), y = Math.max(76, tmp[1] - 30 * tmp[2]);
        let a = view.label * (0.55 + 0.45 * (tmp[3] + 1) / 2);
        if (hlT > 0.01 && k !== hl) a *= 1 - 0.7 * hlT;
        ctx.globalAlpha = a;
        ctx.strokeStyle = hexA(colorOf(k), 0.6); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(tmp[0], tmp[1]); ctx.lineTo(x, y + h / 2); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.9)";
        roundRect(x, y - h / 2, w, h, 13); ctx.fill();
        ctx.strokeStyle = "rgba(26,29,46,.12)"; ctx.stroke();
        ctx.fillStyle = colorOf(k);
        ctx.beginPath(); ctx.arc(x + 13, y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1a1d2e"; ctx.fillText(txt, x + 23, y + 0.5);
      });
      ctx.globalAlpha = 1;
    }

    // 地球：从上一站飞到当前站的航线 + 图钉坐标
    const vis = globeW * view.globe;
    if (TRAVEL.length && vis > 0.02) {
      const P = TRAVEL.map(t => { const v = geo(t.lon, t.lat, GR * 1.01); project(v[0], v[1], v[2], tmp); return { x: tmp[0], y: tmp[1], z: tmp[3], v }; });
      if (prevActive >= 0 && active >= 0 && prevActive !== active) {
        arcT = Math.min(1.6, arcT + 0.016);
        const A = P[prevActive].v, B = P[active].v, pts = [];
        const dist = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
        for (let k = 0; k <= 32; k++) {
          const t = k / 32, lift = 1 + (0.06 + dist * 0.35) * Math.sin(Math.PI * t);
          const x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t, z = A[2] + (B[2] - A[2]) * t;
          const r = GR * lift / (Math.hypot(x, y, z) || 1);
          project(x * r, y * r, z * r, tmp); pts.push([tmp[0], tmp[1]]);
        }
        const head = Math.min(1, smooth(Math.min(1, arcT))), n = Math.max(1, Math.round(head * 32));
        const fade = arcT > 1 ? 1 - (arcT - 1) / 0.6 * 0.5 : 1;
        ctx.strokeStyle = hexA(colorOf(active), 0.95 * vis * fade); ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.setLineDash([1, 6]);
        ctx.beginPath(); for (let k = 0; k <= n; k++) (k ? ctx.lineTo : ctx.moveTo).call(ctx, pts[k][0], pts[k][1]); ctx.stroke();
        ctx.setLineDash([]);
        if (head < 1) { const h = pts[n]; ctx.globalAlpha = vis; ctx.drawImage(sprites[active % sprites.length], h[0] - 8, h[1] - 8, 16, 16); ctx.globalAlpha = 1; }
      }
      pinCb && pinCb(P, vis);
    } else pinCb && pinCb(null);
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  let running = true;
  function loop() { if (running) frame(); requestAnimationFrame(loop); }

  // ---------- 事件 ----------
  addEventListener("resize", () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 120); });
  addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType === "mouse"; }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => (mouse.on = false));
  document.addEventListener("visibilitychange", () => (running = !document.hidden));
  if (reduce) addEventListener("scroll", () => requestAnimationFrame(frame), { passive: true });

  makeSprites();
  resize();
  if (!reduce) loop();

  window.Latent = {
    shapes: ["clusters", "sphere", "landscape", "layers", "galaxy", "globe"],
    setShape(name) {
      if (!shapes[name] || name === shapeName) return;
      shapeName = name; tgt.set(shapes[name].pos); dimT.set(shapes[name].dim);
      if (reduce) { cur.set(tgt); dimC.set(dimT); frame(); }
    },
    get shape() { return shapeName; },
    highlight(k) { hl = k == null ? -1 : k; if (reduce) frame(); },
    remeasure: measureAnchor,
    onPins(fn) { pinCb = fn; },
    setActive(i) { if (i === active) return; prevActive = active; active = i; arcT = 0; if (reduce) frame(); },
    colorOf,
  };
})();
