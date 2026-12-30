/* ANV New Year 2027 — standalone cute countdown and surprise */
(function () {
  "use strict";
  const TARGET = new Date("2027-01-01T00:00:00+07:00").getTime();
  const END = new Date("2027-01-02T00:00:00+07:00").getTime();
  const PREVIEW = new URLSearchParams(window.location.search).get("ny2027-preview") === "1";
  let timer = null, foundStars = new Set(), memories = [], memoryIndex = 0, revealShown = false;
  const $ = (id) => document.getElementById(id);
  const left = () => Math.max(0, TARGET - Date.now());
  const expired = () => !PREVIEW && Date.now() >= END;
  const unlocked = () => PREVIEW || left() === 0;
  const pad = (n) => String(n).padStart(2, "0");

  function styles() {
    const s = document.createElement("style");
    s.textContent = [
      ".ny-entry{margin:15px auto 0;max-width:470px;padding:15px 17px;border:1px solid #f4d4df;border-radius:22px;background:linear-gradient(135deg,#fff7fa,#fff0f5 55%,#f8f1ff);box-shadow:0 10px 30px #bf709117;text-align:center}",
      ".ny-entry-kicker{font-size:11px;letter-spacing:.13em;color:#b47791;font-weight:700}.ny-entry-title{font-size:20px;font-weight:700;color:#98566f;margin:4px 0}.ny-entry-copy{font-size:12px;color:#a77d8e;line-height:1.6}",
      ".ny-entry-button{margin-top:10px;border:0;border-radius:999px;padding:10px 17px;background:linear-gradient(135deg,#ee9db8,#c77bc0);color:white;font-weight:700;box-shadow:0 5px 15px #d98eae44}",
      ".ny-entry .ny-countdown{margin:13px auto 8px;gap:6px}.ny-entry .ny-time{padding:9px 3px;border-radius:13px}.ny-entry .ny-time b{font-size:clamp(20px,5vw,27px)}.ny-entry .ny-time span{font-size:9px}.ny-fireworks{font-size:clamp(32px,9vw,58px);letter-spacing:5px;margin:18px 0;animation:nyFloat 1.2s ease-in-out infinite}",
      ".ny-overlay{position:fixed;inset:0;z-index:95;display:none;overflow-y:auto;padding:18px 14px;background:radial-gradient(circle at 15% 10%,#fff 0,#fff7fa 34%,#f5edff 100%);color:#68485b}.ny-overlay.open{display:flex;align-items:center;justify-content:center;animation:nyFade .35s ease}",
      ".ny-firework-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:.9}.ny-shell{z-index:1}",
      ".ny-shell{position:relative;width:min(100%,650px);min-height:min(760px,calc(100dvh - 36px));padding:clamp(22px,5vw,42px);border:1px solid #fff;border-radius:32px;background:#ffffffd1;box-shadow:0 25px 90px #a96d8b26;text-align:center;overflow:hidden}",
      ".ny-shell:before,.ny-shell:after{content:'';position:absolute;width:150px;height:150px;border-radius:50%;background:#f8dce8;opacity:.55;z-index:0}.ny-shell:before{top:-90px;left:-70px}.ny-shell:after{right:-85px;bottom:-95px;background:#e9defd}.ny-content{position:relative;z-index:1}",
      ".ny-close{position:absolute;z-index:2;top:14px;right:14px;width:38px;height:38px;border:0;border-radius:50%;background:#fff0f5;color:#a55d7c;font-size:22px}.ny-pill{display:inline-block;padding:7px 13px;border-radius:999px;background:#fff0f5;color:#b36d8a;font-size:11px;font-weight:700;letter-spacing:.08em}",
      ".ny-heading{margin:16px 0 7px;font-size:clamp(30px,7vw,47px);line-height:1.15;color:#9d5d7b;font-weight:800}.ny-sub{max-width:440px;margin:0 auto;color:#a47c90;font-size:14px;line-height:1.8}.ny-sparkle{font-size:35px;letter-spacing:9px;margin:14px 0;color:#e8a2bf;animation:nyFloat 3s ease-in-out infinite}",
      ".ny-countdown{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;max-width:480px;margin:28px auto 12px}.ny-time{padding:15px 5px 12px;border:1px solid #f5dce6;border-radius:19px;background:linear-gradient(160deg,#fff,#fff3f7);box-shadow:0 7px 18px #b8799620}.ny-time b{display:block;font-size:clamp(25px,6vw,36px);color:#b86f90;font-variant-numeric:tabular-nums}.ny-time span{font-size:10px;color:#b18a9c}.ny-date{margin-top:15px;font-size:12px;color:#b18a9c}",
      ".ny-primary,.ny-secondary{border:0;border-radius:999px;padding:12px 22px;font-weight:700;margin:18px 5px 0;transition:transform .2s}.ny-primary{background:linear-gradient(135deg,#ed9fba,#c984c8);color:#fff;box-shadow:0 8px 20px #d48eae55}.ny-secondary{background:#fff0f5;color:#a65f7d}.ny-primary:active,.ny-secondary:active{transform:scale(.97)}",
      ".ny-stars{display:flex;justify-content:center;gap:clamp(8px,4vw,22px);margin:28px 0 12px}.ny-star{width:clamp(65px,17vw,90px);height:clamp(65px,17vw,90px);border:1px solid #f4d8e4;border-radius:25px;background:linear-gradient(145deg,#fff,#fff0f6);font-size:35px;color:#e6a4bd;box-shadow:0 8px 20px #bd819c1e;transition:.2s}.ny-star.found{background:#fff0c9;border-color:#f2d68a;transform:translateY(-7px) rotate(-8deg);color:#e3a83c}.ny-progress{font-size:12px;color:#b18a9c;margin-top:10px}",
      ".ny-envelope{width:min(240px,65vw);height:155px;margin:30px auto 12px;position:relative;border:0;background:transparent;filter:drop-shadow(0 12px 15px #b8799630)}.ny-envelope-base{position:absolute;inset:20px 0 0;background:#f6c7d8;border-radius:12px;overflow:hidden}.ny-envelope-base:before,.ny-envelope-base:after{content:'';position:absolute;bottom:0;width:0;height:0;border-style:solid}.ny-envelope-base:before{left:0;border-width:0 120px 105px 0;border-color:transparent transparent #edaec5 transparent}.ny-envelope-base:after{right:0;border-width:105px 120px 0 0;border-color:#f2b9ce transparent transparent transparent}.ny-envelope-flap{position:absolute;top:20px;left:0;width:0;height:0;border-left:120px solid transparent;border-right:120px solid transparent;border-top:85px solid #eaa6bf;transform-origin:top;transition:transform .5s;z-index:2}.ny-envelope.opened .ny-envelope-flap{transform:rotateX(180deg)}.ny-envelope-heart{position:absolute;z-index:3;left:0;right:0;top:75px;font-size:28px;color:#fff}",
      ".ny-letter{max-width:470px;margin:22px auto 0;padding:23px 20px;border:1px solid #f2dbe5;border-radius:22px;background:#fffafd;text-align:left;color:#79566a;line-height:1.95;white-space:pre-line;box-shadow:0 8px 25px #b8799614}.ny-letter strong{display:block;margin-bottom:9px;color:#b36d8a;font-size:17px}",
      ".ny-memory{margin:22px auto 0;max-width:460px}.ny-memory-frame{width:100%;aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:22px;background:linear-gradient(135deg,#fff0f5,#f0eaff);border:5px solid white;box-shadow:0 10px 30px #b8799624}.ny-memory-frame img{width:100%;height:100%;object-fit:cover}.ny-memory-empty{padding:25px;color:#b18a9c;font-size:13px;line-height:1.8}.ny-memory-controls{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:12px;color:#ad8297;font-size:12px}.ny-memory-controls button{width:38px;height:38px;border:0;border-radius:50%;background:#fff0f5;color:#a65f7d;font-size:20px}",
      ".ny-final{margin:25px auto 0;padding:20px;border-radius:22px;background:linear-gradient(135deg,#fff0f5,#f4efff);color:#9a617c;line-height:1.9}.ny-final b{display:block;font-size:clamp(26px,6vw,38px);margin-bottom:7px}",
      "@keyframes nyFade{from{opacity:0}to{opacity:1}}@keyframes nyFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}",
      "@media(max-width:420px){.ny-overlay{padding:8px}.ny-shell{min-height:calc(100dvh - 16px);padding:58px 17px 25px;border-radius:25px}.ny-countdown{gap:6px}.ny-time{padding:12px 3px 10px}.ny-time span{font-size:9px}}",
      "@media(prefers-reduced-motion:reduce){.ny-overlay,.ny-sparkle{animation:none!important}.ny-primary,.ny-secondary,.ny-star{transition:none!important}}"
    ].join("");

    s.textContent += [
      "body:not(.dark){--ny-panel:rgba(31,20,39,.88);--ny-panel-border:rgba(255,255,255,.16);--ny-text:#fff1f7;--ny-muted:#d8bfd0;--ny-accent:#ffc1d8;--ny-soft:rgba(255,255,255,.09);--ny-shadow:rgba(8,5,18,.38)}",
      "body.dark{--ny-panel:rgba(18,12,25,.86);--ny-panel-border:rgba(255,255,255,.12);--ny-text:var(--dark);--ny-muted:var(--muted);--ny-accent:#f3a9c9;--ny-soft:color-mix(in srgb,var(--soft) 72%,transparent);--ny-shadow:rgba(0,0,0,.48)}",
      ".ny-entry{background:linear-gradient(135deg,color-mix(in srgb,var(--card) 92%,#9a547b 8%),var(--card));border-color:var(--line);box-shadow:0 10px 30px var(--shadow);color:var(--dark)}",
      ".ny-entry-kicker,.ny-entry-copy{color:var(--muted)}.ny-entry-title{color:var(--pink2)}.ny-entry-button{background:var(--pink);box-shadow:0 5px 15px color-mix(in srgb,var(--pink) 25%,transparent)}",
      ".ny-overlay{background:radial-gradient(ellipse at 50% 0%,rgba(103,58,103,.42),transparent 55%),linear-gradient(145deg,#171321 0%,#211526 48%,#121522 100%);color:var(--ny-text);backdrop-filter:blur(5px)}",
      "body.dark .ny-overlay{background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--pink) 20%,transparent),transparent 58%),linear-gradient(145deg,color-mix(in srgb,var(--bg1) 88%,#171321),var(--bg1) 55%,#11131d)}",
      ".ny-firework-canvas{opacity:.78}.ny-shell{background:var(--ny-panel);border-color:var(--ny-panel-border);box-shadow:0 25px 90px var(--ny-shadow);backdrop-filter:blur(18px);color:var(--ny-text)}",
      ".ny-shell:before,.ny-shell:after{opacity:.13;background:var(--pink)}.ny-shell:after{background:#a88ae8}",
      ".ny-heading{color:var(--ny-accent)}.ny-sub,.ny-date,.ny-progress{color:var(--ny-muted)}.ny-pill{background:var(--ny-soft);color:var(--ny-accent);border:1px solid var(--ny-panel-border)}",
      ".ny-time{background:rgba(255,255,255,.075);border-color:var(--ny-panel-border);box-shadow:none}.ny-time b{color:var(--ny-accent)}.ny-time span{color:var(--ny-muted)}",
      ".ny-star,.ny-memory-frame{background:rgba(255,255,255,.075);border-color:var(--ny-panel-border);box-shadow:none}.ny-star{color:#f6b5d0}.ny-star.found{background:rgba(255,209,102,.18);border-color:#ffd166;color:#ffd166}",
      ".ny-close,.ny-secondary,.ny-memory-controls button{background:var(--ny-soft);color:var(--ny-accent);border:1px solid var(--ny-panel-border)}",
      ".ny-primary{background:linear-gradient(135deg,#d978a2,#936dc5);box-shadow:0 7px 18px rgba(0,0,0,.22)}",
      ".ny-letter,.ny-final{background:rgba(255,255,255,.085);border-color:var(--ny-panel-border);color:var(--ny-text);box-shadow:none}.ny-letter strong,.ny-final b{color:var(--ny-accent)}",
      ".ny-envelope-base{background:#b9688c}.ny-envelope-base:before{border-color:transparent transparent #a9577e transparent}.ny-envelope-base:after{border-color:#c87999 transparent transparent transparent}.ny-envelope-flap{border-top-color:#d58bab}",
      ".ny-memory-empty{color:var(--ny-muted)}"
    ].join("");
    document.head.appendChild(s);
  }

  function build() {
    const lockCard = document.querySelector("#lock .card");
    if (lockCard && !$("nyEntry")) {
      const entry = document.createElement("div");
      entry.className = "ny-entry";
      entry.id = "nyEntry";
      entry.innerHTML = '<div class="ny-entry-kicker">A LITTLE NEW YEAR MAGIC</div><div class="ny-entry-title">ปีใหม่นี้ มีอะไรให้เธอด้วยนะ ♡</div><div class="ny-entry-copy" id="nyEntryCopy"></div><button class="ny-entry-button" id="nyOpenButton" type="button">ดูเวลาที่เหลืออยู่ ✨</button>';
      const pin = lockCard.querySelector("#pin");
      if (pin) pin.insertAdjacentElement("beforebegin", entry); else lockCard.appendChild(entry);
      $("nyOpenButton").addEventListener("click", open);
    }
    if (!$("nyExperience")) {
      const overlay = document.createElement("div");
      overlay.className = "ny-overlay";
      overlay.id = "nyExperience";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-label", "ANV New Year 2027 Surprise");
      overlay.innerHTML = '<canvas class="ny-firework-canvas" id="nyFireworkCanvas" aria-hidden="true"></canvas><div class="ny-shell"><button class="ny-close" id="nyClose" type="button" aria-label="ปิด">×</button><div class="ny-content" id="nyContent"></div></div>';
      document.body.appendChild(overlay);
      $("nyClose").addEventListener("click", close);
      overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && overlay.classList.contains("open")) close(); });
    }
  }

  function updateEntry() {
    if (!$("nyEntry")) return;
    const ms = left();
    const days = Math.floor(ms / 86400000);
    const hours = Math.floor((ms % 86400000) / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    $("nyEntry").innerHTML = unlocked()
      ? '<div class="ny-entry-kicker">HAPPY NEW YEAR 2027</div><div class="ny-entry-title">เซอร์ไพรส์ปีใหม่พร้อมแล้ว ♡</div><div class="ny-entry-copy">กำลังเปิดความทรงจำและพลุฉลองปีใหม่ให้เธอ…</div>'
      : '<div class="ny-entry-kicker">COUNTDOWN TO OUR NEW YEAR</div><div class="ny-entry-title">อีกนิดเดียวก็ปีใหม่แล้ว ♡</div><div class="ny-countdown"><div class="ny-time"><b>'+pad(days)+'</b><span>วัน</span></div><div class="ny-time"><b>'+pad(hours)+'</b><span>ชั่วโมง</span></div><div class="ny-time"><b>'+pad(minutes)+'</b><span>นาที</span></div><div class="ny-time"><b>'+pad(seconds)+'</b><span>วินาที</span></div></div><div class="ny-entry-copy">1 มกราคม 2027 · 00:00 น. · เวลาไทย</div>';
  }

  function newYearReveal() {
    if (revealShown) return;
    revealShown = true;
    memories = (typeof allPhotos !== "undefined" && Array.isArray(allPhotos)) ? allPhotos.filter((p) => p && p.url) : [];
    memoryIndex = 0;
    $("nyExperience").classList.add("open");
    document.body.style.overflow = "hidden";
    startFireworks();
    $("nyContent").innerHTML = '<div class="ny-pill">HAPPY NEW YEAR · 2027</div><div class="ny-fireworks" aria-hidden="true">🎆 ✨ 🎇 ✨ 🎆</div><h2 class="ny-heading">สวัสดีปีใหม่นะ ♡</h2><p class="ny-sub">ขอให้ปีนี้เต็มไปด้วยรอยยิ้มและช่วงเวลาดี ๆ ของเรา</p><div class="ny-memory"><div class="ny-memory-frame" id="nyMemoryFrame"></div><div class="ny-memory-controls"><span id="nyMemoryCount"></span></div></div><p class="ny-sub">ทุกภาพคือช่วงเวลาที่อยากเก็บไว้ด้วยกัน</p><button class="ny-primary" id="nyContinue" type="button">ไปต่อกันในปี 2027 ♡</button>';
    if (memories.length) {
      const img = document.createElement("img");
      img.src = memories[0].url; img.alt = "ความทรงจำของเรา"; $("nyMemoryFrame").replaceChildren(img);
      $("nyMemoryCount").textContent = "1 / " + memories.length;
      if (memories.length > 1) {
        let i = 0;
        const slide = window.setInterval(() => {
          if (!$("nyExperience").classList.contains("open") || $("nyContinue") == null) { window.clearInterval(slide); return; }
          i = (i + 1) % memories.length;
          const next = document.createElement("img"); next.src = memories[i].url; next.alt = "ความทรงจำของเรา";
          $("nyMemoryFrame").replaceChildren(next); $("nyMemoryCount").textContent = (i + 1) + " / " + memories.length;
        }, 2600);
      }
    } else {
      $("nyMemoryFrame").innerHTML = '<div class="ny-memory-empty">รูปความทรงจำของเราจะอยู่ตรงนี้ ♡</div>';
      $("nyMemoryCount").textContent = "Our memories";
    }
    $("nyContinue").addEventListener("click", () => { close(); });
  }

  function countdown() {
    const ms = left();
    const days = Math.floor(ms / 86400000);
    const hours = Math.floor((ms % 86400000) / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    $("nyContent").innerHTML = '<div class="ny-pill">OUR LITTLE NEW YEAR · 2027</div><div class="ny-sparkle">✦ ♡ ✦</div><h2 class="ny-heading">' + (unlocked() ? "Happy New Year!" : "อีกนิดเดียวก็ปีใหม่แล้ว") + '</h2><p class="ny-sub">' + (unlocked() ? "ปีใหม่มาถึงแล้วนะ พร้อมเปิดกล่องความสุขเล็ก ๆ ของเราหรือยัง?" : "ขอเก็บช่วงเวลาสุดท้ายของปีนี้ไว้ด้วยกัน แล้วไปเริ่มบทใหม่ที่น่ารักกว่าเดิมนะ") + '</p>' +
      (unlocked() ? "" : '<div class="ny-countdown"><div class="ny-time"><b>' + pad(days) + '</b><span>วัน</span></div><div class="ny-time"><b>' + pad(hours) + '</b><span>ชั่วโมง</span></div><div class="ny-time"><b>' + pad(minutes) + '</b><span>นาที</span></div><div class="ny-time"><b>' + pad(seconds) + '</b><span>วินาที</span></div></div><div class="ny-date">1 มกราคม 2027 · 00:00 น. · เวลาไทย</div>') +
      '<button class="ny-primary" id="nyStart" type="button">' + (unlocked() ? "เริ่มเซอร์ไพรส์ของเรา ♡" : "รอเปิดของขวัญด้วยกัน ✨") + '</button>';
    $("nyStart").addEventListener("click", () => {
      if (unlocked()) welcome();
      else $("nyContent").insertAdjacentHTML("beforeend", '<p class="ny-progress">ของขวัญจะเปิดได้เมื่อถึงเวลาเที่ยงคืนของประเทศไทยนะ ♡</p>');
    });
  }

  let fireworkFrame = 0, fireworkParticles = [], fireworkLast = 0, fireworkResize = null;
  function stopFireworks() {
    if (fireworkFrame) cancelAnimationFrame(fireworkFrame);
    fireworkFrame = 0; fireworkParticles = [];
    if (fireworkResize) window.removeEventListener("resize", fireworkResize);
    fireworkResize = null;
  }
  function startFireworks() {
    stopFireworks();
    const canvas = $("nyFireworkCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, lastBurst = 0;
    const colors = ["#ff8fb1", "#ffd166", "#b69cff", "#8edcf5", "#ffb4a2", "#ffffff"];
    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function burst(x, y) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const count = reduced ? 12 : 48;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + Math.random() * .12;
        const speed = 1.1 + Math.random() * (reduced ? 1.5 : 3.4);
        fireworkParticles.push({x, y, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed, life:45+Math.random()*28, age:0, size:1.3+Math.random()*2.2, color});
      }
    }
    resize();
    fireworkResize = resize;
    window.addEventListener("resize", fireworkResize);
    burst(w * .25, h * .28); burst(w * .75, h * .24); burst(w * .5, h * .18);
    function frame(now) {
      ctx.clearRect(0, 0, w, h);
      if (now - lastBurst > (reduced ? 1800 : 620)) {
        burst(w * (.12 + Math.random() * .76), h * (.12 + Math.random() * .48));
        lastBurst = now;
      }
      fireworkParticles = fireworkParticles.filter(p => p.age < p.life);
      for (const p of fireworkParticles) {
        p.age++; p.x += p.vx; p.y += p.vy; p.vy += .025; p.vx *= .985;
        const alpha = Math.max(0, 1 - p.age / p.life);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        if (p.age < 10) {
          ctx.globalAlpha = alpha * .35;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      fireworkFrame = requestAnimationFrame(frame);
    }
    fireworkFrame = requestAnimationFrame(frame);
  }

  function open() {
    $("nyExperience").classList.add("open");
    document.body.style.overflow = "hidden";
    countdown();
  }
  function close() {
    $("nyExperience").classList.remove("open");
    stopFireworks();
    document.body.style.overflow = "";
  }

  function welcome() {
    $("nyContent").innerHTML = '<div class="ny-pill">A NEW CHAPTER BEGINS</div><div class="ny-sparkle">🎀 ✨ ♡</div><h2 class="ny-heading">ของขวัญเล็ก ๆ<br>สำหรับคนพิเศษ</h2><p class="ny-sub">ก่อนจะเริ่มปีใหม่ไปด้วยกัน มีดาวสามดวงที่อยากให้เธอช่วยเก็บให้ครบก่อนนะ</p><button class="ny-primary" id="nyPlay" type="button">ไปตามหาดาวกัน ♡</button>';
    $("nyPlay").addEventListener("click", stars);
  }

  function stars() {
    foundStars = new Set();
    $("nyContent").innerHTML = '<div class="ny-pill">A TINY LITTLE GAME</div><h2 class="ny-heading">เก็บดาวให้ครบ 3 ดวง</h2><p class="ny-sub">แตะดาวแต่ละดวงเพื่อเก็บความน่ารัก แล้วไปเปิดของขวัญกัน!</p><div class="ny-stars"><button class="ny-star" data-star="1" type="button" aria-label="ดาวดวงที่ 1">☆</button><button class="ny-star" data-star="2" type="button" aria-label="ดาวดวงที่ 2">☆</button><button class="ny-star" data-star="3" type="button" aria-label="ดาวดวงที่ 3">☆</button></div><div class="ny-progress" id="nyStarProgress">เก็บดาวแล้ว 0 / 3 ดวง</div>';
    document.querySelectorAll(".ny-star").forEach((button) => button.addEventListener("click", () => {
      const n = Number(button.dataset.star);
      if (foundStars.has(n)) return;
      foundStars.add(n); button.classList.add("found"); button.textContent = "★";
      $("nyStarProgress").textContent = "เก็บดาวแล้ว " + foundStars.size + " / 3 ดวง";
      if (foundStars.size === 3) {
        $("nyStarProgress").textContent = "ครบแล้ว! กล่องของขวัญกำลังเปิด ♡";
        window.setTimeout(envelope, 650);
      }
    }));
  }

  function envelope() {
    $("nyContent").innerHTML = '<div class="ny-pill">ONE LITTLE LETTER FOR YOU</div><h2 class="ny-heading">มีจดหมายมาถึงเธอ 💌</h2><p class="ny-sub">แตะซองจดหมายเพื่อเปิดอ่านข้อความข้างใน</p><button class="ny-envelope" id="nyEnvelope" type="button" aria-label="เปิดจดหมาย"><span class="ny-envelope-base"></span><span class="ny-envelope-flap"></span><span class="ny-envelope-heart">♡</span></button><div class="ny-progress">จากใจ… ถึงเธอ</div>';
    $("nyEnvelope").addEventListener("click", () => { $("nyEnvelope").classList.add("opened"); window.setTimeout(letter, 450); });
  }

  function letter() {
    $("nyContent").innerHTML = '<div class="ny-pill">A LETTER TO MY FAVORITE PERSON</div><h2 class="ny-heading">ถึงเธอคนเก่ง ♡</h2><div class="ny-letter"><strong>Happy New Year 2027!</strong>ขอบคุณที่ทำให้ปี 2026 มีเรื่องราวน่ารัก ๆ ให้จดจำมากมาย\n\nไม่ว่าปีที่ผ่านมาเราจะเจอวันแบบไหน ดีใจบ้าง เหนื่อยบ้าง หรือมีเรื่องให้เรียนรู้อีกตั้งเท่าไหร่ ฉันก็อยากเก็บทุกช่วงเวลาไว้เป็นส่วนหนึ่งของเรื่องราวของเรา\n\nขอให้ปี 2027 ใจดีกับเธอมาก ๆ มีรอยยิ้มในทุกวัน ได้ทำสิ่งที่ตั้งใจ และมีความสุขกับเรื่องเล็ก ๆ รอบตัว\n\nปีใหม่นี้ก็ขอจับมือเดินไปด้วยกันอีกปีนะ\n\n<strong>รักเธอเสมอ · 2027 ♡</strong></div><button class="ny-primary" id="nyToMemories" type="button">ย้อนดูความทรงจำของเรา 📷</button>';
    $("nyToMemories").addEventListener("click", showMemories);
  }

  function showMemories() {
    memories = (typeof allPhotos !== "undefined" && Array.isArray(allPhotos)) ? allPhotos.filter((p) => p && p.url) : [];
    memoryIndex = 0;
    $("nyContent").innerHTML = '<div class="ny-pill">LITTLE MOMENTS, BIG MEMORIES</div><h2 class="ny-heading">เรื่องราวของเรา ♡</h2><p class="ny-sub">ทุกภาพมีความทรงจำซ่อนอยู่ ขอบคุณที่สร้างช่วงเวลาเหล่านี้ด้วยกันนะ</p><div class="ny-memory"><div class="ny-memory-frame" id="nyMemoryFrame"></div><div class="ny-memory-controls"><button id="nyPrevMemory" type="button" aria-label="รูปก่อนหน้า">‹</button><span id="nyMemoryCount"></span><button id="nyNextMemory" type="button" aria-label="รูปถัดไป">›</button></div></div><button class="ny-primary" id="nyFinish" type="button">ข้อความสุดท้ายของเรา ♡</button>';
    $("nyPrevMemory").addEventListener("click", () => showMemory(-1));
    $("nyNextMemory").addEventListener("click", () => showMemory(1));
    $("nyFinish").addEventListener("click", finalMessage);
    showMemory(0);
  }

  function showMemory(direction) {
    const frame = $("nyMemoryFrame");
    if (!memories.length) {
      frame.innerHTML = '<div class="ny-memory-empty">ความทรงจำของเรายังรอรูปภาพอยู่ตรงนี้<br>แต่ทุกช่วงเวลาที่มีเธอก็มีความหมายเสมอ ♡</div>';
      $("nyMemoryCount").textContent = "Our memories";
      $("nyPrevMemory").disabled = true; $("nyNextMemory").disabled = true;
      return;
    }
    memoryIndex = (memoryIndex + direction + memories.length) % memories.length;
    const img = document.createElement("img");
    img.src = memories[memoryIndex].url; img.alt = "ความทรงจำของเรา"; img.loading = "eager";
    frame.replaceChildren(img);
    $("nyMemoryCount").textContent = (memoryIndex + 1) + " / " + memories.length;
  }

  function finalMessage() {
    $("nyContent").innerHTML = '<div class="ny-pill">TO MORE LITTLE MOMENTS TOGETHER</div><div class="ny-sparkle">♡ ✨ ♡</div><h2 class="ny-heading">ยินดีต้อนรับ<br>สู่ปี 2027</h2><div class="ny-final"><b>ปีนี้ก็อยู่ด้วยกันนะ</b>ขอให้เป็นอีกปีที่เต็มไปด้วยรอยยิ้ม ความเข้าใจ และเรื่องราวดี ๆ ของเรา<br><span style="font-size:25px">♡ ♡ ♡</span></div><button class="ny-primary" id="nyReplay" type="button">เริ่มเซอร์ไพรส์อีกครั้ง</button><button class="ny-secondary" id="nyDone" type="button">กลับไปหน้า ANV</button>';
    $("nyReplay").addEventListener("click", welcome);
    $("nyDone").addEventListener("click", close);
  }

  function init() {
    if (expired()) return;
    styles(); build(); updateEntry();
    if (unlocked()) window.setTimeout(newYearReveal, 500);
    timer = window.setInterval(() => {
      if (expired()) {
        if (timer) window.clearInterval(timer);
        const entry = $("nyEntry"); if (entry) entry.remove();
        const experience = $("nyExperience"); if (experience) experience.remove();
        document.body.style.overflow = "";
        return;
      }
      updateEntry();
      if (unlocked() && !revealShown) newYearReveal();
    }, 1000);
    window.addEventListener("beforeunload", () => { if (timer) window.clearInterval(timer); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();