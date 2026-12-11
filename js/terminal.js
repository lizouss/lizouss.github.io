/* 交互终端：内容全部来自 data.js */
(function () {
  const S = window.SITE, P = S.profile, cfg = S.terminal || {};
  const body = document.getElementById("termBody");
  if (!body) return;
  const user = cfg.user || "guest", host = cfg.host || "home";
  document.getElementById("termTitle").textContent = `${user}@${host}`;

  const strip = h => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent.replace(/\s+/g, " ").trim(); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const prompt = () => `<span class="p-user">${user}@${host}</span><span class="t-dim">:</span><span class="p-path">~</span><span class="p-sym">$</span>`;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const history = []; let hIdx = 0, busy = false;

  const inputLine = document.createElement("div");
  inputLine.className = "term-in";
  inputLine.innerHTML = prompt() + `<input aria-label="Terminal input" autocomplete="off" autocapitalize="off" spellcheck="false" />`;
  body.appendChild(inputLine);
  const input = inputLine.querySelector("input");

  function print(html, cls = "") {
    const d = document.createElement("div");
    d.className = "term-line " + cls; d.innerHTML = html;
    body.insertBefore(d, inputLine); body.scrollTop = body.scrollHeight;
    return d;
  }
  const go = id => { const el = document.getElementById(id); if (el) (window.lenis ? window.lenis.scrollTo(el, { offset: -70 }) : el.scrollIntoView({ behavior: "smooth" })); };
  const sections = () => [...document.querySelectorAll("section[data-nav]")].map(s => s.id);

  const files = {
    "about.md": () => P.bio.map(strip).join("\n\n"),
    "interests.txt": () => P.interests.map((t, k) => `<span style="color:${window.Latent ? window.Latent.colorOf(k) : "inherit"}">●</span> ${esc(t)}`).join("\n"),
    "news.log": () => S.news.slice(0, 5).map(n => `<span class="t-dim">${n.date}</span>  ${esc(strip(n.text))}`).join("\n"),
  };

  const commands = {
    help: { d: "list commands", f: () =>
      Object.entries(commands).filter(([, c]) => c.d).map(([k, c]) => `<span class="t-acc">${k.padEnd(9)}</span><span class="t-dim">${c.d}</span>`).join("\n") },
    whoami: { d: "who I am", f: () =>
      `<span class="t-hi">${esc(P.name)}</span>${P.nameAlt ? "  " + esc(P.nameAlt) : ""}\n${esc(P.role)}, ${esc(P.affiliation)}` + (P.now ? `\n<span class="t-ok">now</span>  ${esc(P.now)}` : "") },
    ls: { d: "list files", f: () => Object.keys(files).join("   ") + (P.cv ? "   cv.pdf" : "") },
    cat: { d: "print a file", f: a => {
      if (a[0] === "cv.pdf") return commands.cv.f();
      return files[a[0]] ? files[a[0]]() : `<span class="t-warn">cat: ${esc(a[0] || "")}: no such file</span>  (try ls)`;
    } },
    pubs: { d: "selected publications", f: () => {
      const sel = S.publications.filter(p => p.selected), L = sel.length ? sel : S.publications;
      setTimeout(() => go("publications"), 1200);
      return L.map((p, i) => `<span class="t-dim">[${i + 1}]</span> ${esc(p.title)} <span class="t-acc">${esc(p.venueShort || "")}</span>`).join("\n");
    } },
    train: { d: "train a tiny model", f: () => { train(); return null; } },
    morph: { d: "reshape Fig. 1", f: a => {
      const L = window.Latent; if (!L) return "Fig. 1 is not available.";
      if (!L.shapes.includes(a[0])) return `usage: morph ${L.shapes.join(" | ")}`;
      L.setShape(a[0]); if (scrollY > innerHeight * 0.4) go("home");
      return `Fig. 1 → ${a[0]}`;
    } },
    contact: { d: "how to reach me", f: () => `email   <a href="mailto:${P.email}">${esc(P.email)}</a>\n` + P.links.map(l => `${esc(l.label).padEnd(15)} <a href="${l.url}" target="_blank" rel="noopener">${esc(l.url.replace(/^https?:\/\//, ""))}</a>`).join("\n") },
    cv: { d: "open my CV", f: () => { if (!P.cv) return "No CV linked yet."; window.open(P.cv, "_blank"); return "Opening cv.pdf"; } },
    goto: { d: "jump to a section", f: a => sections().includes(a[0]) ? (go(a[0]), `→ ${a[0]}`) : `usage: goto ${sections().join(" | ")}` },
    clear: { d: "clear the screen", f: () => { body.querySelectorAll(".term-line").forEach(n => n.remove()); return null; } },
    news: { f: () => files["news.log"]() },
    date: { f: () => new Date().toString() },
    echo: { f: a => esc(a.join(" ")) },
    sudo: { f: () => `<span class="t-warn">Permission denied.</span> Reviewer 2 has root access.` },
    nvidia: { f: () => "GPU 0: 0% util. Someone forgot to launch the job again." },
    "nvidia-smi": { f: () => "GPU 0..7: 100% util, 79.8/80 GB. Please wait for your turn." },
  };

  async function train() {
    busy = true;
    print(`<span class="t-dim">loading dataset…  1.2T tokens</span>`);
    await sleep(400);
    let loss = 2.9 + Math.random() * 0.3;
    for (let e = 1; e <= 5; e++) {
      const line = print("");
      for (let s = 0; s <= 20; s++) {
        loss = Math.max(1.6, loss - 0.012 - Math.random() * 0.01);
        line.innerHTML = `epoch ${e}/5 <span class="t-acc">${"█".repeat(s)}</span><span class="t-dim">${"░".repeat(20 - s)}</span> loss <span class="t-hi">${loss.toFixed(3)}</span>`;
        await sleep(28);
      }
    }
    print(`<span class="t-ok">done.</span> val loss ${(loss + 0.04).toFixed(3)}. Writing the paper is left as an exercise.`);
    busy = false;
  }

  function run(raw) {
    const line = raw.trim();
    print(prompt() + esc(line));
    if (!line) return;
    history.push(line); hIdx = history.length;
    const [cmd, ...args] = line.split(/\s+/);
    const c = commands[cmd.toLowerCase()];
    const out = c ? c.f(args) : `<span class="t-warn">command not found: ${esc(cmd)}</span>  (try help)`;
    if (out != null) print(out);
  }

  input.addEventListener("keydown", e => {
    if (busy) { e.preventDefault(); return; }
    if (e.key === "Enter") { const v = input.value; input.value = ""; run(v); }
    else if (e.key === "ArrowUp") { if (hIdx > 0) input.value = history[--hIdx]; e.preventDefault(); }
    else if (e.key === "ArrowDown") { hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ""; e.preventDefault(); }
    else if (e.key === "Tab") {
      e.preventDefault();
      const parts = input.value.split(/\s+/), last = parts[parts.length - 1];
      const pool = parts.length === 1 ? Object.keys(commands).filter(k => commands[k].d)
        : { cat: Object.keys(files), goto: sections(), morph: (window.Latent || {}).shapes || [] }[parts[0]] || [];
      const hit = pool.filter(k => k.startsWith(last));
      if (hit.length === 1) { parts[parts.length - 1] = hit[0]; input.value = parts.join(" ") + " "; }
      else if (hit.length > 1) print(hit.join("   "), "t-dim");
    }
  });
  body.addEventListener("click", () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });

  async function type(cmd) {
    if (busy) return;
    busy = true;
    for (const ch of cmd) { input.value += ch; await sleep(45 + Math.random() * 50); }
    await sleep(180);
    input.value = ""; busy = false; run(cmd);
  }
  let played = false;
  async function autoplay() {
    if (played) return; played = true;
    print(`<span class="t-dim">Type</span> help <span class="t-dim">to see what this terminal can do.</span>`);
    for (const c of cfg.autoplay || []) { await sleep(350); await type(c); }
  }

  const chips = document.getElementById("termChips");
  ["help", "whoami", "pubs", "train", "morph galaxy", "contact"].forEach(c => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = c;
    b.onclick = () => type(c);
    chips.appendChild(b);
  });

  window.Terminal = { run, type, autoplay };
})();
