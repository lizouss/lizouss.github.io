/* 页面渲染与交互。内容都在 data.js，一般不需要改这里 */
(function () {
  const S = window.SITE, P = S.profile;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ext = url => /^https?:/.test(url || "") ? ' target="_blank" rel="noopener"' : "";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = getComputedStyle(document.documentElement);
  const COLORS = [1, 2, 3, 4, 5].map(i => css.getPropertyValue(`--c${i}`).trim());
  const colorOf = k => COLORS[((k % COLORS.length) + COLORS.length) % COLORS.length];
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

  /* ---------- 自动封面：一张小散点图，与 Fig. 1 同一套颜色 ---------- */
  function cover(seed) {
    let s = seed * 9301 + 49297;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const k0 = seed % COLORS.length, n = 2 + (seed % 2);
    let dots = "";
    for (let c = 0; c < n; c++) {
      const cx = 34 + r() * 96, cy = 24 + r() * 50, col = colorOf(k0 + c * 2);
      for (let i = 0; i < 22; i++) {
        const a = r() * 6.283, d = Math.pow(r(), 0.8) * 20;
        dots += `<circle cx="${(cx + Math.cos(a) * d * 1.3).toFixed(1)}" cy="${(cy + Math.sin(a) * d * 0.8).toFixed(1)}" r="${(1.2 + r() * 1.6).toFixed(1)}" fill="${col}" fill-opacity="${(0.55 + r() * 0.4).toFixed(2)}"/>`;
      }
    }
    let path = "M14 18";
    for (let x = 22; x <= 150; x += 8) path += ` L${x} ${(86 - 64 * Math.exp(-(x - 14) / 34) - r() * 3 - 4).toFixed(1)}`;
    return `<svg class="gen" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="160" height="100" fill="${colorOf(k0)}" fill-opacity=".07"/>
      <path d="M12 8V90H152" fill="none" stroke="#1a1d2e" stroke-opacity=".14" stroke-width=".8"/>
      <path d="${path}" fill="none" stroke="${colorOf(k0)}" stroke-opacity=".3" stroke-width="1"/>${dots}</svg>`;
  }

  /* ---------- 首屏 ---------- */
  document.title = P.name;
  $("#navName").textContent = P.name;
  $("#name").textContent = P.name;
  $("#nameAlt").textContent = P.nameAlt || "";
  // 中文名字体：只按需下载这几个字（几 KB）
  const zhFont = (family, text) => {
    const chars = [...new Set(text)].join("");
    if (!chars.trim()) return;
    const l = document.createElement("link"); l.rel = "stylesheet";
    l.href = `https://fonts.loli.net/css2?family=${family}&display=swap&text=${encodeURIComponent(chars)}`;
    document.head.appendChild(l);
  };
  const TRV = S.travel || [];
  zhFont("Noto+Serif+SC:wght@600", (P.nameAlt || "") + TRV.map(t => t.nameZh || "").join(""));
  zhFont("Ma+Shan+Zheng", TRV.map(t => t.captionZh || "").join(""));
  $("#role").innerHTML = `${esc(P.role)}, <a href="${P.affiliationUrl}"${ext(P.affiliationUrl)}>${esc(P.affiliation)}</a>`;
  if (P.now) $("#now .now-text").textContent = P.now; else $("#now").remove();

  const iconLink = l => `<a class="btn round" href="${l.url}"${ext(l.url)} title="${esc(l.label)}" aria-label="${esc(l.label)}"><i class="${l.icon}"></i></a>`;
  $("#heroActions").innerHTML = [
    P.cv ? `<a class="btn solid" href="${P.cv}" target="_blank"><i class="fa-regular fa-file-lines"></i> CV</a>`
         : `<span class="btn soon" title="CV coming soon"><i class="fa-regular fa-file-lines"></i> CV <small>soon</small></span>`,
    P.email && `<a class="btn" href="mailto:${P.email}"><i class="fa-regular fa-envelope"></i> Email</a>`,
    ...P.links.map(iconLink),
  ].filter(Boolean).join("");

  /* 标语：像大模型一样逐 token 生成 */
  function tokenize(text) {
    const words = text.match(/\s*[^\s,.;:!?]+|\s*[,.;:!?]/g) || [];
    const out = [];
    words.forEach(w => {
      const lead = w.length - w.trimStart().length, core = w.trim();
      if (core.length > 8) { const cut = lead + 3 + (core.length % 3); out.push(w.slice(0, cut), w.slice(cut)); }
      else out.push(w);
    });
    return out;
  }
  function streamTagline() {
    const el = $("#tagline"), toks = tokenize(P.tagline || "");
    if (!toks.length) return el.remove();
    el.textContent = P.tagline; el.style.minHeight = el.offsetHeight + "px"; // 预留高度，避免生成时页面跳动
    if (reduce) { el.classList.add("done"); return; }
    el.innerHTML = `<span class="cursor"></span>`;
    const cursor = $(".cursor", el);
    let i = 0;
    (function next() {
      if (i >= toks.length) return setTimeout(() => el.classList.add("done"), 700);
      const t = toks[i], lead = t.match(/^\s*/)[0];
      if (lead) el.insertBefore(document.createTextNode(lead), cursor);
      const span = document.createElement("span");
      span.className = "tok"; span.textContent = t.slice(lead.length);
      span.style.backgroundColor = rgba(colorOf(i), 0.16);
      el.insertBefore(span, cursor);
      i++; setTimeout(next, 70 + Math.random() * 60);
    })();
  }

  /* ---------- About ---------- */
  $("#bio").innerHTML = P.bio.map(p => `<p>${p}</p>`).join("");
  $("#interests").innerHTML = P.interests.map((t, k) =>
    `<li><button type="button" data-k="${k}" style="--k:${colorOf(k)}" title="Highlight in Fig. 1"><i></i>${esc(t)}</button></li>`).join("");
  const hi = k => window.Latent && window.Latent.highlight(k);
  $("#interests").addEventListener("pointerover", e => { const b = e.target.closest("button"); if (b) hi(+b.dataset.k); });
  $("#interests").addEventListener("pointerout", e => { if (e.target.closest("button")) hi(null); });
  $("#interests").addEventListener("focusin", e => { const b = e.target.closest("button"); if (b) hi(+b.dataset.k); });
  $("#interests").addEventListener("focusout", () => hi(null));

  /* News */
  const NV = S.newsVisible || 6;
  if (S.news && S.news.length) {
    $("#news").innerHTML = S.news.map((n, i) => `<li${i >= NV ? " hidden" : ""}><time>${esc(n.date)}</time><span>${n.text}</span></li>`).join("");
    const more = $("#newsMore");
    if (S.news.length > NV) {
      let open = false;
      const label = () => (more.textContent = open ? "Show fewer" : `Show all ${S.news.length} updates`);
      label();
      more.onclick = () => { open = !open; label(); $$("#news li").forEach((li, i) => { if (i >= NV) li.hidden = !open; }); refresh(); };
    } else more.remove();
  } else $("#newsBlock").remove();

  /* ---------- Publications ---------- */
  const LINK = { paper: ["fa-regular fa-file-pdf", "Paper"], pdf: ["fa-regular fa-file-pdf", "PDF"], arxiv: ["ai ai-arxiv", "arXiv"], code: ["fa-brands fa-github", "Code"],
    project: ["fa-solid fa-globe", "Project page"], video: ["fa-brands fa-youtube", "Video"], slides: ["fa-solid fa-person-chalkboard", "Slides"], poster: ["fa-regular fa-image", "Poster"], data: ["fa-solid fa-database", "Data"], openreview: ["ai ai-openreview", "OpenReview"] };
  const me = (S.me || P.name).toLowerCase();
  const pubs = (S.publications || []).map((p, i) => ({ ...p, _i: i })).sort((a, b) => (b.year || 0) - (a.year || 0));
  const authors = list => list.map(a => a.replace(/[*†]/g, "").trim().toLowerCase() === me ? `<span class="me">${esc(a)}</span>` : esc(a)).join(", ");
  function pubHTML(p) {
    const links = Object.entries(p.links || {}).filter(([, u]) => u).map(([k, u]) => {
      const [ic, name] = LINK[k] || ["fa-solid fa-link", k[0].toUpperCase() + k.slice(1)];
      return `<a href="${u}"${ext(u)}><i class="${ic}"></i>${name}</a>`;
    }).join("") + (p.bibtex ? `<button type="button" data-bib="${p._i}"><i class="fa-solid fa-quote-right"></i>Copy BibTeX</button>` : "");
    const thumb = p.image
      ? `<button type="button" class="thumb fig" data-fig="${p._i}" aria-label="Enlarge figure: ${esc(p.title)}"><img src="${p.image}" alt="" loading="lazy"><span class="place-zoom" aria-hidden="true"><i class="fa-solid fa-expand"></i></span></button>`
      : `<div class="thumb">${cover(p._i + 1)}</div>`;
    return `<article class="pub enter${p.image ? " has-fig" : ""}">
      ${thumb}
      <div>
        <h3 class="pub-title">${esc(p.title)}</h3>
        <p class="pub-authors">${authors(p.authors || [])}</p>
        <p class="pub-venue"><em>${esc(p.venueShort || p.venue || "")}</em>${p.award ? `<span class="award">${esc(p.award)}</span>` : ""}</p>
        ${p.tldr ? `<p class="pub-tldr">${p.tldr}</p>` : ""}
        <div class="pub-links">${links}</div>
      </div></article>`;
  }
  const tags = [...new Set(pubs.flatMap(p => p.tags || []))];
  const filters = [...(pubs.some(p => p.selected) && pubs.some(p => !p.selected) ? [["Selected", p => p.selected]] : []), ["All", () => true], ...tags.map(t => [t, p => (p.tags || []).includes(t)])];
  $("#filters").innerHTML = filters.map(([n, f], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">${esc(n)}<sup>${pubs.filter(f).length}</sup></button>`).join("");
  function renderPubs(fi) {
    const [name, f] = filters[fi];
    let html = "", year = null;
    pubs.filter(f).forEach(p => {
      if (name === "All" && p.year !== year) { year = p.year; html += `<div class="pub-year">${year}</div>`; }
      html += pubHTML(p);
    });
    $("#pubs").innerHTML = html;
    refresh();
  }
  $("#filters").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#filters button").forEach(x => x.setAttribute("aria-selected", x === b));
    renderPubs(+b.dataset.i);
  });
  $("#pubs").addEventListener("click", e => {
    const b = e.target.closest("[data-bib]"); if (b) copy(S.publications[+b.dataset.bib].bibtex, "BibTeX copied");
    const f = e.target.closest("[data-fig]"); if (f) openFig(S.publications[+f.dataset.fig], f);
  });
  /* 论文配图放大 */
  const fz = $("#figzoom"); let fzFrom = null;
  function openFig(p, from) {
    fzFrom = from;
    $("#figImg").src = p.figure || p.image; $("#figImg").alt = `Figure from ${p.title}`;
    $("#figCap").innerHTML = `<b>${esc(p.title)}</b>${p.venueShort ? `. ${esc(p.venueShort)}` : ""}`;
    fz.hidden = false; document.body.style.overflow = "hidden"; window.lenis && window.lenis.stop();
    requestAnimationFrame(() => fz.classList.add("show"));
    $(".lb-close", fz).focus({ preventScroll: true });
  }
  function closeFig() {
    if (fz.hidden) return;
    fz.classList.remove("show"); setTimeout(() => (fz.hidden = true), 250);
    document.body.style.overflow = ""; window.lenis && window.lenis.start();
    fzFrom && fzFrom.focus({ preventScroll: true });
  }
  fz.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeFig(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeFig(); });

  /* ---------- Projects ---------- */
  if (S.projects && S.projects.length) {
    $("#projects-list").innerHTML = S.projects.map((p, i) => `
      <${p.url ? "a" : "div"} class="proj"${p.url ? ` href="${p.url}"${ext(p.url)}` : ""}>
        <div class="thumb">${p.image ? `<img src="${p.image}" alt="" loading="lazy">` : cover(i + 11)}</div>
        <div>
          <h3>${esc(p.name)}</h3>${p.stat ? `<span class="stat">${esc(p.stat)}</span>` : ""}
          <p>${p.desc}</p>
          ${p.tags && p.tags.length ? `<div class="tags">${p.tags.map(esc).join(", ")}</div>` : ""}
        </div></${p.url ? "a" : "div"}>`).join("");
  } else $("#projects").remove();

  /* ---------- Experience & Honors ---------- */
  const EXP = S.experience || [], AW = S.awards || [], SV = S.service || [];
  $("#timeline").innerHTML = EXP.map(e => `
    <li style="--k:${e.type === "edu" ? colorOf(0) : colorOf(2)}">
      <div class="tl-period">${esc(e.period)}</div>
      <h3 class="tl-title">${esc(e.title)}</h3>
      <div class="tl-org">${e.url && e.url !== "#" ? `<a href="${e.url}"${ext(e.url)}>${esc(e.org)}</a>` : esc(e.org)}</div>
      ${e.desc ? `<p class="tl-desc">${e.desc}</p>` : ""}
    </li>`).join("");
  $("#awards").innerHTML = AW.map(a => `<li><span>${esc(a.year)}</span><div>${a.text}</div></li>`).join("");
  $("#service").innerHTML = SV.map(s => `<li><b>${esc(s.role)}</b>: ${s.text}</li>`).join("");
  if (!SV.length) { $("#serviceHead").remove(); $("#service").remove(); }
  if (!AW.length) $("#awards").remove();
  if (!AW.length && !SV.length) $("#honorsCol").remove();
  if (!EXP.length) $("#timeline").parentElement.remove();
  if (!EXP.length && !AW.length && !SV.length) $("#experience").remove();

  /* ---------- Contact & Footer ---------- */
  const C = S.contact || {};
  $("#contactTitle").textContent = C.title || "Get in touch";
  $("#contactText").innerHTML = C.text || "";
  $("#mailLink").href = `mailto:${P.email}`; $("#mailLink").textContent = P.email;
  $("#copyMail").onclick = () => copy(P.email, "Email address copied");
  $("#contactLinks").innerHTML = P.links.map(iconLink).join("");
  $("#footer").innerHTML = `<span>© ${new Date().getFullYear()} ${esc(P.name)}</span><span>Last updated ${esc(P.updated || "")}</span>`;

  /* ---------- 导航 ---------- */
  const nav = $("#nav"), navLinks = $("#navLinks"), bar = $(".nav-bar");
  let secs = [];
  let activeId = null;
  function setActive(id) {
    if (id === activeId) return; activeId = id;
    let on = null;
    $$("a", navLinks).forEach(a => { const m = a.dataset.id === id; a.classList.toggle("active", m); if (m) on = a; });
    if (on) { bar.style.left = on.offsetLeft + "px"; bar.style.width = on.offsetWidth + "px"; bar.style.opacity = 1; } else bar.style.opacity = 0;
  }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const t = a.getAttribute("href").length > 1 && $(a.getAttribute("href")); if (!t) return;
    e.preventDefault(); nav.classList.remove("open"); $(".nav-toggle").setAttribute("aria-expanded", "false");
    if (window.lenis) window.lenis.scrollTo(t.id === "home" ? 0 : t, { offset: t.id === "home" ? 0 : -70, duration: 1.3 });
    else t.scrollIntoView({ behavior: "smooth" });
  });
  $(".nav-toggle").onclick = () => { const o = nav.classList.toggle("open"); $(".nav-toggle").setAttribute("aria-expanded", o); };

  /* ---------- 平滑滚动 ---------- */
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    window.lenis = lenis;
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }

  /* ---------- 滚动联动：导航高亮 + Fig. 1 变形 ---------- */
  const SHAPE = { home: "clusters", about: "sphere", publications: "landscape", projects: "layers", experience: "galaxy", contact: "globe" };
  let lastY = 0;
  function onScroll() {
    const y = scrollY, docH = document.documentElement.scrollHeight;
    nav.classList.toggle("scrolled", y > 10);
    if (!nav.classList.contains("open") && y > lastY + 2 && y > innerHeight) nav.classList.add("hide");
    if (y < lastY - 2 || y < innerHeight) nav.classList.remove("hide");
    lastY = y;
    let cur = "home";
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.45) cur = s.id; });
    if (y > 100 && innerHeight + y >= docH - 4 && secs.length) cur = secs[secs.length - 1].id;
    setActive(cur === "home" ? null : cur);
    if (window.Latent) window.Latent.setShape(SHAPE[cur] || "clusters");
  }
  function refresh() { window.lenis && window.lenis.resize(); window.Latent && window.Latent.remeasure(); }

  if (pubs.length) renderPubs(0); else $("#publications").remove();
  secs = $$("section[data-nav]");
  secs.forEach(s => navLinks.insertAdjacentHTML("beforeend", `<a href="#${s.id}" data-id="${s.id}">${s.dataset.nav}</a>`));
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { activeId = null; onScroll(); });

  /* ---------- 页底地球：图钉 + 照片导览 ---------- */
  const TR = S.travel || [], pinsEl = $("#pins"), track = $("#placesTrack");
  if (TR.length && window.Latent && $("#globeSpace")) {
    let cur = -1, userTouched = 0, globeVisible = false, autoplaying = false, lbOpen = false;
    const pins = TR.map((t, i) => {
      const d = document.createElement("div");
      d.className = "pin" + (t.lon > 118 ? " flip" : "");
      d.style.setProperty("--k", colorOf(i));
      d.innerHTML = `<button type="button" class="pin-dot" aria-label="${esc(t.name)}"></button><span class="pin-label">${esc(t.name)}</span>`;
      d.querySelector("button").onclick = () => { userTouched = Date.now(); select(i, true); };
      pinsEl.appendChild(d);
      return d;
    });
    track.innerHTML = TR.map((t, i) => `
      <button type="button" class="place" data-i="${i}" style="--k:${colorOf(i)}">
        <span class="place-img">${t.photo ? `<img src="${t.thumb || t.photo}" alt="${esc(t.name)}" loading="lazy">` : cover(i + 21)}<span class="place-zoom" aria-hidden="true"><i class="fa-solid fa-expand"></i></span></span>
        <span class="place-name"><i></i>${esc(t.name)}${t.nameZh ? `<span class="zh">${esc(t.nameZh)}</span>` : ""}</span>
        ${t.caption ? `<span class="place-cap">${esc(t.caption)}</span>` : ""}
      </button>`).join("");
    const cards = $$(".place", track);
    function select(i, scroll) {
      i = (i + TR.length) % TR.length;
      if (i === cur) return;
      cur = i;
      cards.forEach((c, k) => c.classList.toggle("active", k === i));
      pins.forEach((p, k) => p.classList.toggle("active", k === i));
      $("#placeCount").textContent = `${i + 1} / ${TR.length}`;
      window.Latent.setActive(i);
      if (scroll) track.scrollTo({ left: cards[i].offsetLeft - track.offsetLeft - 2, behavior: reduce ? "auto" : "smooth" });
    }
    track.addEventListener("click", e => { const c = e.target.closest(".place"); if (c) { userTouched = Date.now(); select(+c.dataset.i, true); openLB(+c.dataset.i, $(".place-img", c)); } });
    $("#placePrev").onclick = () => { userTouched = Date.now(); select(cur - 1, true); };
    $("#placeNext").onclick = () => { userTouched = Date.now(); select(cur + 1, true); };
    // 手动滑动照片带时，按最靠左的卡片切换
    let st;
    track.addEventListener("scroll", () => {
      clearTimeout(st);
      st = setTimeout(() => {
        if (Date.now() - userTouched > 1200 && autoplaying) return;
        const x = track.scrollLeft + 10;
        let best = 0; cards.forEach((c, k) => { if (c.offsetLeft - track.offsetLeft <= x) best = k; });
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4 && cur > best) return;
        select(best, false);
      }, 120);
    }, { passive: true });
    ["pointerdown", "wheel", "touchstart"].forEach(ev => track.addEventListener(ev, () => (userTouched = Date.now()), { passive: true }));
    select(0, false);
    // 自动导览：地球在视野中、且 8 秒内没有手动操作时，每 3.6 秒前进一站
    if (!reduce) setInterval(() => {
      autoplaying = globeVisible && !lbOpen && Date.now() - userTouched > 8000;
      if (autoplaying) select(cur + 1, true);
    }, 3600);

    /* ---- 照片放大查看 ---- */
    const lb = $("#lb"), lbMedia = $("#lbMedia"), lbImg = $("#lbImg");
    let lbPlace = 0, lbPhoto = 0, lastFocus = null;
    const photosOf = t => [t.photo, ...(t.gallery || [])].filter(Boolean);
    const coord = (v, pos, neg) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;
    function showPhoto(k) {
      const list = photosOf(TR[lbPlace]);
      lbPhoto = (k + list.length) % Math.max(1, list.length);
      const src = list[lbPhoto] || "";
      const t = TR[lbPlace];
      if (lbPhoto === 0 && t.thumb) { lbImg.src = t.thumb; lbImg.style.opacity = 1; } // 先显示缩略图，大图加载完再替换
      else lbImg.style.opacity = 0;
      const img = new Image();
      img.onload = img.onerror = () => { lbImg.src = src; lbImg.alt = TR[lbPlace].name; lbImg.style.opacity = 1; };
      img.src = src;
      $("#lbBlur").style.backgroundImage = src ? `url("${src}")` : "none";
      $("#lbDots").innerHTML = list.length > 1 ? list.map((_, j) => `<i class="${j === lbPhoto ? "on" : ""}"></i>`).join("") : "";
      $("#lbPhotoPrev").hidden = $("#lbPhotoNext").hidden = list.length < 2;
    }
    function fillLB(i) {
      lbPlace = (i + TR.length) % TR.length;
      const t = TR[lbPlace];
      lb.style.setProperty("--k", colorOf(lbPlace));
      $("#lbMeta").innerHTML = [t.date ? `<b>${esc(t.date)}</b>` : "", `${coord(t.lat, "N", "S")}, ${coord(t.lon, "E", "W")}`].filter(Boolean).join("&ensp;");
      $("#lbTitle").textContent = t.name;
      $("#lbZh").textContent = t.nameZh || "";
      $("#lbCap").textContent = t.caption || ""; $("#lbCap").hidden = !t.caption;
      $("#lbCapZh").textContent = t.captionZh || ""; $("#lbCapZh").hidden = !t.captionZh;
      $("#lbStory").innerHTML = t.story || "";
      $("#lbCount").textContent = `${lbPlace + 1} / ${TR.length}`;
      $("#lbPrev").innerHTML = `<i class="fa-solid fa-arrow-left"></i> ${esc(TR[(lbPlace - 1 + TR.length) % TR.length].name)}`;
      $("#lbNext").innerHTML = `${esc(TR[(lbPlace + 1) % TR.length].name)} <i class="fa-solid fa-arrow-right"></i>`;
      showPhoto(0);
      select(lbPlace, true);
    }
    function openLB(i, fromEl) {
      lastFocus = document.activeElement; lbOpen = true;
      fillLB(i);
      lb.hidden = false; document.body.style.overflow = "hidden"; window.lenis && window.lenis.stop();
      // 从卡片位置放大（FLIP）
      if (fromEl && !reduce) {
        const a = fromEl.getBoundingClientRect(), b = lbMedia.getBoundingClientRect();
        lbMedia.style.transition = "none";
        lbMedia.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
        lbMedia.style.borderRadius = "10px";
        lbMedia.getBoundingClientRect();
        lbMedia.style.transition = "transform .55s cubic-bezier(.2,.8,.2,1), border-radius .55s";
        lbMedia.style.transform = ""; lbMedia.style.borderRadius = "";
      }
      requestAnimationFrame(() => lb.classList.add("show"));
      $(".lb-close").focus({ preventScroll: true });
    }
    function closeLB() {
      if (!lbOpen) return;
      lbOpen = false; userTouched = Date.now();
      lb.classList.remove("show");
      setTimeout(() => { lb.hidden = true; }, 250);
      document.body.style.overflow = ""; window.lenis && window.lenis.start();
      lastFocus && lastFocus.focus({ preventScroll: true });
    }
    lb.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeLB(); });
    $("#lbPhotoPrev").onclick = () => showPhoto(lbPhoto - 1);
    $("#lbPhotoNext").onclick = () => showPhoto(lbPhoto + 1);
    $("#lbPrev").onclick = () => fillLB(lbPlace - 1);
    $("#lbNext").onclick = () => fillLB(lbPlace + 1);
    document.addEventListener("keydown", e => {
      if (!lbOpen) return;
      const n = photosOf(TR[lbPlace]).length;
      if (e.key === "Escape") closeLB();
      else if (e.key === "ArrowRight") (lbPhoto < n - 1 ? showPhoto(lbPhoto + 1) : fillLB(lbPlace + 1));
      else if (e.key === "ArrowLeft") (lbPhoto > 0 ? showPhoto(lbPhoto - 1) : fillLB(lbPlace - 1));
      else if (e.key === "Tab") { // 焦点留在弹窗内
        const f = $$("button:not([hidden])", lb).filter(b => b.offsetParent);
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    // 手机上左右滑动图片切换
    let tx = null;
    lbMedia.addEventListener("touchstart", e => (tx = e.touches[0].clientX), { passive: true });
    lbMedia.addEventListener("touchend", e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) showPhoto(lbPhoto + (d < 0 ? 1 : -1)); tx = null; });

    window.Latent.onPins((P, vis) => {
      globeVisible = !!P && vis > 0.6;
      if (!P) { pins.forEach(x => { x.style.opacity = 0; x.classList.remove("on"); }); return; }
      P.forEach((o, i) => {
        const el = pins[i], op = vis * Math.min(1, Math.max(0, o.z / 0.2));
        el.style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px)`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = i === cur ? 2 : 1;
        el.classList.toggle("on", op > 0.5);
      });
    });
  } else if ($("#globeFigure")) { $("#places") && $("#places").remove(); if (!TR.length) $("#globeFigure figcaption").textContent = ""; }

  /* 终端进入视野时自动演示 */
  const term = $("#term");
  if (term && window.Terminal) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { window.Terminal.autoplay(); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(term);
  }

  /* ---------- 工具 ---------- */
  function copy(text, msg) {
    const fallback = () => { const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); toast(msg); } catch (_) {} t.remove(); };
    if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(text).then(() => toast(msg), fallback); else fallback();
  }
  let tt;
  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 1800); }

  /* ---------- 启动 ---------- */
  const fontsReady = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1000))]) : Promise.resolve();
  fontsReady.then(() => {
    document.body.classList.add("ready");
    refresh(); onScroll();
    setTimeout(streamTagline, reduce ? 0 : 450);
  });
})();
