(() => {
  const C = window.CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const fmt = (t) => {
    t = Math.max(0, Math.floor(t || 0));
    return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  };

  /* ---------------- isi konten dari config ---------------- */
  const L = C.lagu || {};
  const V = C.voiceNote || {};
  $("#spTitle").textContent = L.judul || "Mystery of Love";
  $("#spArtist").textContent = L.artis || "Sufjan Stevens";
  const cover = L.cover || (L.youtubeId ? `https://i.ytimg.com/vi/${L.youtubeId}/hqdefault.jpg` : "");
  if (cover) $("#spCover").style.backgroundImage = `url("${cover}")`;
  $("#vnTitle").textContent = V.judul || ("A note from " + (C.dari || ""));
  $("#vnSub").textContent = V.sub || "tap to listen";

  $("#lTanggal").textContent = C.tanggal || "";
  $("#lKop").textContent = C.kop || "";
  $("#lKop2").textContent = C.kop || "";
  $("#lDari").textContent = C.dari || "";
  $("#lSalam").textContent = C.salam || ("Dear " + (C.untuk || "") + ",");
  $("#lPenutup").textContent = C.penutup || "";
  $("#lTtd").textContent = C.tandaTangan || C.dari || "";
  $("#lCatatan").textContent = C.catatanBawah || "";
  const pesan = Array.isArray(C.pesan) ? C.pesan : [String(C.pesan || "")];
  const pesanBox = $("#lPesan");
  const paras = pesan.map((txt) => {
    const p = document.createElement("p");
    p.dataset.full = txt;
    p.textContent = C.efekKetik === false ? txt : "";
    pesanBox.appendChild(p);
    return p;
  });

  // bintang-bintang pink di kertas
  (() => {
    const pts = [[30,8,13],[72,18,11],[12,38,12],[60,52,13],[90,46,12],[38,72,11],[82,82,13],[6,90,10]];
    const star = (cx, cy, r, rot, op) => {
      let d = "";
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? r * 0.45 : r;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(2) + " " + (cy + rr * Math.sin(a)).toFixed(2);
      }
      return `<path d="${d}Z" fill="#e59aaf" fill-opacity="${op}" stroke="#d98197" stroke-opacity=".5" stroke-width=".8" stroke-linejoin="round" transform="rotate(${rot} ${cx} ${cy})"/>`;
    };
    $("#stars").innerHTML = `<svg viewBox="0 0 100 100">${pts.map(([x,y,r]) => star(x, y, r * 0.75, rand(-25, 25), rand(.55, .9).toFixed(2))).join("")}</svg>`;
  })();

  // waveform voice note
  const wave = $("#vnWave");
  const heights = [8,12,16,10,20,14,22,12,18,9,14,20,11,16,8,13,19,10,15,21,9,12,17,10,14,8];
  heights.forEach((h, i) => {
    const b = document.createElement("i");
    b.style.height = h + "px";
    b.style.animationDelay = (i % 7) * 0.09 + "s";
    wave.appendChild(b);
  });
  const bars = [...wave.children];

  /* ---------------- MUSIK ---------------- */
  const Music = (() => {
    let mode = null, audio = null, yt = null, ytReady = false, want = false;
    const start = L.mulaiDetik || 0;

    function initYT() {
      if (!L.youtubeId) return;
      mode = "yt";
      window.onYouTubeIframeAPIReady = () => {
        yt = new YT.Player("yt-player", {
          width: 200, height: 200, videoId: L.youtubeId,
          playerVars: { autoplay: 0, controls: 0, playsinline: 1, start, rel: 0, disablekb: 1 },
          events: {
            onReady: () => { ytReady = true; yt.setVolume(100); if (want) yt.playVideo(); },
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.ENDED) { yt.seekTo(start, true); yt.playVideo(); }
            },
          },
        });
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    }
    function initAudio(src) {
      mode = "audio";
      audio = new Audio(src);
      audio.preload = "auto";
      audio.loop = true;
      audio.addEventListener("loadedmetadata", () => { if (start) audio.currentTime = start; }, { once: true });
      audio.addEventListener("error", () => { audio = null; initYT(); if (want) play(); });
    }
    function play() {
      want = true;
      if (mode === "audio" && audio) audio.play().catch(() => { want = false; });
      else if (ytReady) yt.playVideo();
    }
    function pause() {
      want = false;
      if (audio) audio.pause();
      if (ytReady) yt.pauseVideo();
    }
    function playing() {
      if (mode === "audio" && audio) return !audio.paused;
      if (ytReady) { const s = yt.getPlayerState(); return s === 1 || (s === 3 && want); }
      return false;
    }
    const time = () => (mode === "audio" && audio ? audio.currentTime : ytReady ? yt.getCurrentTime() : 0);
    const duration = () => (mode === "audio" && audio ? audio.duration || 0 : ytReady ? yt.getDuration() : 0);
    function seek(t) { if (mode === "audio" && audio) audio.currentTime = t; else if (ytReady) yt.seekTo(t, true); }

    if (L.fileMp3) initAudio(L.fileMp3); else initYT();
    return { play, pause, playing, time, duration, seek, toggle: () => ((mode === "audio" ? playing() : playing() || want) ? pause() : play()) };
  })();

  // voice note: file sendiri, atau ikut memutar lagu
  const voice = V.file ? new Audio(V.file) : null;
  if (voice) voice.preload = "auto";

  $("#spPlay").addEventListener("click", () => {
    if (voice && !voice.paused) voice.pause();
    Music.toggle();
  });
  $("#spAdd").addEventListener("click", (e) => e.currentTarget.classList.toggle("liked"));
  $("#spBar").addEventListener("click", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const d = Music.duration();
    if (d) Music.seek(((e.clientX - r.left) / r.width) * d);
  });
  const vnToggle = () => {
    if (voice) {
      if (voice.paused) { Music.pause(); voice.currentTime = voice.ended ? 0 : voice.currentTime; voice.play(); }
      else { voice.pause(); }
    } else Music.toggle();
  };
  $("#vn").addEventListener("click", vnToggle);
  $("#vn").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); vnToggle(); } });
  if (voice) voice.addEventListener("ended", () => Music.play());

  // update UI
  const sp = $("#sp"), vn = $("#vn");
  setInterval(() => {
    const mp = Music.playing();
    const t = Music.time(), d = Music.duration();
    sp.classList.toggle("playing", mp);
    $("#spFill").style.width = d ? (t / d) * 100 + "%" : "0%";
    $("#spTimeCur").textContent = fmt(t);
    $("#spTimeDur").textContent = fmt(d);

    let vp, vt, vd;
    if (voice) { vp = !voice.paused; vt = voice.currentTime; vd = voice.duration || 0; }
    else { vp = mp; vt = t; vd = d; }
    vn.classList.toggle("playing", vp);
    $("#vnTime").textContent = vp || vt > 0 ? fmt(vt) : vd ? fmt(vd) : "0:15";
    const on = vd ? Math.round((vt / vd) * bars.length) : 0;
    bars.forEach((b, i) => b.classList.toggle("on", i < Math.max(on, vp ? 1 : 9)));
  }, 250);

  /* ---------------- BUNGA ---------------- */
  const FLOWERS = [
    ["rose_pink", 5], ["rose_light", 4], ["peony_white", 3], ["camellia", 3],
    ["lily_pink", 3], ["peony_red", 2], ["rose_deep", 2], ["lily_soft", 2],
  ];
  const pool = FLOWERS.flatMap(([n, w]) => Array(w).fill(`assets/flowers/${n}.webp`));
  pool.forEach((src) => { const i = new Image(); i.src = src; });

  function bloom(origin) {
    const layer = $("#bloom");
    const W = innerWidth, H = innerHeight;
    const s = Math.max(120, Math.min(310, Math.min(W, H) * 0.34));
    const step = s * 0.45;
    const r = origin.getBoundingClientRect();
    const ox = r.left + r.width / 2, oy = r.top + r.height / 2;
    const pts = [];
    for (let y = -step * 0.3; y < H + step; y += step)
      for (let x = -step * 0.3; x < W + step; x += step)
        pts.push([x + rand(-step * 0.4, step * 0.4), y + rand(-step * 0.4, step * 0.4)]);
    // kuncup tengah agar terlihat tumbuh dari amplop
    for (let i = 0; i < 10; i++) pts.push([ox + rand(-s * 0.4, s * 0.4), oy + rand(-s * 0.5, s * 0.5)]);

    const maxD = Math.max(...pts.map(([x, y]) => Math.hypot(x - ox, y - oy)));
    let longest = 0;
    const frag = document.createDocumentFragment();
    pts.forEach(([x, y]) => {
      const img = new Image();
      img.src = pool[(Math.random() * pool.length) | 0];
      const w = s * rand(0.75, 1.25);
      img.style.width = w + "px";
      img.style.left = x - w / 2 + "px";
      img.style.top = y - w / 2 + "px";
      img.style.zIndex = (Math.random() * 100) | 0;
      const dist = Math.hypot(x - ox, y - oy) / maxD;
      const delay = Math.pow(dist, 0.9) * 1700 + rand(0, 220);
      const dur = rand(1100, 1600);
      longest = Math.max(longest, delay + dur);
      const r0 = rand(-120, 120), r1 = rand(-30, 30);
      const dx = (ox - x) * 0.85, dy = (oy - y) * 0.85;
      img.animate(
        [
          { transform: `translate(${dx}px,${dy}px) scale(.05) rotate(${r0}deg)`, opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: `translate(0,0) scale(1.06) rotate(${r1 + 4}deg)`, offset: 0.8 },
          { transform: `translate(0,0) scale(1) rotate(${r1}deg)`, opacity: 1 },
        ],
        { duration: dur, delay, easing: "cubic-bezier(.22,.75,.3,1)", fill: "both" }
      );
      frag.appendChild(img);
    });
    layer.appendChild(frag);
    return longest;
  }

  /* ---------------- ALUR PEMBUKAAN ---------------- */
  const env = $("#envelope");
  let opened = false;
  env.addEventListener("click", () => {
    if (opened) return;
    opened = true;
    Music.play(); // dalam gesture klik → boleh autoplay
    env.classList.add("open");
    setTimeout(() => {
      env.classList.add("gone");
      const total = bloom(env);
      setTimeout(() => {
        document.body.classList.add("revealed");
        document.body.classList.remove("locked");
        window.scrollTo(0, 0);
        layoutScript();
        const layer = $("#bloom");
        layer.classList.add("fade");
        setTimeout(() => { layer.remove(); $("#scrollCue").classList.add("show"); }, 1900);
        observeReveal();
      }, total + 500);
    }, 750);
  });

  /* ---------------- scroll reveal + efek ketik ---------------- */
  let typed = false;
  function observeReveal() {
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

    const io2 = new IntersectionObserver((ents) => {
      if (ents[0].isIntersecting && !typed) { typed = true; typeLetter(); io2.disconnect(); }
    }, { threshold: 0.35 });
    io2.observe($("#lSalam"));
  }

  const closing = $("#lClosing");
  if (C.efekKetik !== false) closing.classList.add("wait");
  let skip = false;
  $("#letter").addEventListener("click", () => (skip = true));
  async function typeLetter() {
    if (C.efekKetik === false) return;
    const totalChars = pesan.join("").length || 1;
    const speed = Math.max(12, Math.min(38, 9000 / totalChars)); // maks ±9 detik
    for (const p of paras) {
      const full = p.dataset.full;
      p.classList.add("typing");
      for (let i = 1; i <= full.length; i++) {
        if (skip) break;
        p.textContent = full.slice(0, i);
        const ch = full[i - 1];
        await new Promise((r) => setTimeout(r, speed * (".,!?".includes(ch) ? 6 : 1)));
      }
      p.textContent = full;
      p.classList.remove("typing");
      if (!skip) await new Promise((r) => setTimeout(r, 300));
    }
    closing.classList.remove("wait");
  }

  /* ---------------- background tulisan tangan (sobekan) ---------------- */
  function layoutScript() {
    const board = $("#board"), bg = $("#bgScript"), letter = $("#letter");
    const top = letter.getBoundingClientRect().top - board.getBoundingClientRect().top + letter.offsetHeight * 0.3;
    bg.style.top = top + "px";
    let poly = "0% 18px";
    for (let x = 2; x <= 100; x += 2) poly += `, ${x}% ${Math.round(rand(2, 26))}px`;
    bg.style.clipPath = `polygon(${poly}, 100% 100%, 0% 100%)`;
  }
  layoutScript();
  addEventListener("resize", layoutScript);

  addEventListener("scroll", () => {
    if (scrollY > 80) $("#scrollCue").classList.remove("show");
  }, { passive: true });

  // mode pratinjau: index.html#preview (langsung ke halaman utama), #auto (animasi otomatis)
  if (location.hash === "#preview") {
    opened = true;
    document.body.classList.add("revealed");
    document.body.classList.remove("locked");
    $("#bloom").remove();
    layoutScript();
    observeReveal();
  } else if (location.hash === "#auto") {
    setTimeout(() => env.click(), 400);
  }
})();
