/**
 * Alucard Portfolio Hero — Vanilla JavaScript + jQuery Interactions
 */
(function () {
  "use strict";

  const preloaderEl = document.getElementById("preloader");
  const canvas = document.getElementById("preloaderCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const brandEl = document.querySelector(".preloader-brand");

  let animFrameId = null;

  /**
   * Resize preloader canvas to match device pixel ratio cleanly.
   */
  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Run the two-stage preloader canvas animation matching video 00:00 - 00:01,
   * then wipe upward to reveal the hero section (00:02 - 00:03).
   */
  function runPreloaderSequence() {
    if (!preloaderEl || !canvas || !ctx) {
      document.body.classList.remove("is-loading");
      document.body.classList.add("hero-ready");
      return;
    }

    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
    }

    resizeCanvas();
    document.body.classList.add("is-loading");
    document.body.classList.remove("hero-ready", "hero-instant");
    preloaderEl.classList.remove("is-hidden", "is-leaving");
    if (brandEl) brandEl.classList.remove("has-dot");

    const totalDuration = 1750;
    const startTime = performance.now();

    function drawFrame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      const baseRadius = Math.min(Math.max(Math.min(w, h) * 0.21, 175), w * 0.42);

      ctx.clearRect(0, 0, w, h);

      // Phase 1 (0.00 -> 0.45): Glowing comet arc sweeping toward orbit (00:00)
      if (progress < 0.48) {
        const p1 = Math.min(progress / 0.45, 1);
        const startAngle = -Math.PI * 0.65;
        const sweep = Math.PI * 1.15 * p1;
        const trailSamples = 36;

        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= trailSamples; i++) {
          const t = i / trailSamples;
          const ang = startAngle + sweep * t;
          const r = baseRadius * (1.28 - 0.28 * t * p1);
          const x = cx + Math.cos(ang) * r;
          const y = cy + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(247, 247, 245, 0.72)";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Comet head dot
        const headAng = startAngle + sweep;
        const headR = baseRadius * (1.28 - 0.28 * p1);
        const hx = cx + Math.cos(headAng) * headR;
        const hy = cy + Math.sin(headAng) * headR;

        ctx.beginPath();
        ctx.arc(hx, hy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.restore();
      }

      // Phase 2 (0.40 -> 1.00): Organic undulating wavy ring around Alucard (00:01)
      if (progress >= 0.38) {
        const p2 = Math.min((progress - 0.38) / 0.62, 1);
        const alpha = Math.sin(Math.min(p2 * 1.4, 1) * (Math.PI / 2)) * (progress > 0.9 ? 1 - (progress - 0.9) * 5 : 1);
        const steps = 180;
        const waveAmp = baseRadius * 0.085 * (0.65 + 0.35 * Math.sin(p2 * Math.PI));

        if (brandEl && p2 > 0.22) {
          brandEl.classList.add("has-dot");
        }

        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const theta = (i / steps) * Math.PI * 2;
          const wave =
            Math.sin(theta * 5 + elapsed * 0.004) * waveAmp * 0.6 +
            Math.cos(theta * 3 - elapsed * 0.003) * waveAmp * 0.4;
          const r = baseRadius + wave;
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(247, 247, 245, ${Math.max(0, alpha * 0.55)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();
      }

      if (progress < 1) {
        animFrameId = requestAnimationFrame(drawFrame);
      } else {
        revealHero();
      }
    }

    animFrameId = requestAnimationFrame(drawFrame);
  }

  /**
   * Transition from preloader curtain into the Hero Section.
   */
  function revealHero() {
    if (!preloaderEl) return;
    preloaderEl.classList.add("is-leaving");
    document.body.classList.remove("is-loading");
    document.body.classList.add("hero-ready");

    window.setTimeout(function () {
      preloaderEl.classList.add("is-hidden");
    }, 900);
  }

  window.addEventListener("resize", resizeCanvas);

  // jQuery DOM Ready: Navigation, quick-links, toast feedback, and intro replay
  $(function () {
    const $toast = $("#heroToast");
    let toastTimer = null;

    function showToast(label) {
      if (!$toast.length) return;
      $toast.text(label).addClass("is-visible");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(function () {
        $toast.removeClass("is-visible");
      }, 1900);
    }

    // Top Nav active state + Bootstrap collapse auto-close on mobile
    $(".hero-nav-list .nav-link").on("click", function (e) {
      e.preventDefault();
      const $clicked = $(this);
      $(".hero-nav-list .nav-link").removeClass("active");
      $clicked.addClass("active");

      const sectionLabel = $clicked.data("section") || $clicked.text().trim();
      const target = $clicked.attr("href");
      if (target === "#home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (target === "#about" || target === "#experience") {
        const el = document.querySelector(target);
        if (el) window.scrollTo({ top: el.offsetTop, behavior: "smooth" });
      } else {
        showToast(sectionLabel + " — HERO PREVIEW");
      }

      const $navMenu = $("#heroNavMenu");
      if ($navMenu.hasClass("show") && typeof bootstrap !== "undefined") {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance($navMenu[0]);
        bsCollapse.hide();
      }
    });

    // Bottom-right quick links & top-right social icons interaction
    $(".hero-quick-links a, .social-icon-link").on("click", function (e) {
      e.preventDefault();
      const label = $(this).data("section") || $(this).text().trim();
      showToast("OPENING " + label);
    });

    // Bottom-left circular arrow replays intro / signals explore
    $("#replayIntroBtn").on("click", function () {
      runPreloaderSequence();
    });

    // Boot sequence (allow ?skipIntro=1 for direct hero view)
    const params = new URLSearchParams(window.location.search);
    if (params.get("skipIntro") === "1") {
      if (preloaderEl) preloaderEl.classList.add("is-hidden");
      document.body.classList.remove("is-loading");
      document.body.classList.add("hero-instant", "hero-ready");
    } else {
      runPreloaderSequence();
    }
  });

  /* ======================================================================
     About section — card expansion, starry backdrop, horizontal journey
     ====================================================================== */
  function initAbout() {
    const intro = document.getElementById("about");
    const journey = document.getElementById("experience");
    if (!intro || !journey) return;

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const smooth = (t) => t * t * (3 - 2 * t);

    const tabs = Array.from(document.querySelectorAll(".j-tab"));
    const labelEl = document.getElementById("journeyLabel");
    const ghostEl = document.getElementById("journeyGhost");
    const labels = ["EDUCATION & FOUNDATIONS", "HIGHER DIPLOMA IN SOFTWARE ENGINEERING", "INTERMEDIATE IN COMPUTER SCIENCE"];
    const ghosts = [
      "SOFTWARE ENGINEERING STUDENT \u00A0 2026 \u00A0 APTECH PAKISTAN",
      "HDSE \u00A0 JUNE 2026 \u00A0 PRESENT",
      "INTERMEDIATE COMPUTER SCIENCE \u00A0 AUGUST 2026 \u00A0 PRESENT"
    ];
    let panel = 0;
    let lastY = window.scrollY;
    let vel = 0;

    // 0..1 progress through a tall wrapper while its sticky child is pinned
    function pinProgress(el) {
      const r = el.getBoundingClientRect();
      return clamp(-r.top / (el.offsetHeight - window.innerHeight), 0, 1);
    }

    // Horizontal stops (in vw): heading panel, HDSE, Intermediate in Computer Science
    function stops() {
      const narrow = window.innerWidth < 768;
      return [0, narrow ? 100 : 88, narrow ? 200 : 188];
    }

    // Progress with plateaus so each panel "holds" before sliding on
    function journeyX(j) {
      const s = stops();
      if (j < 0.1) return s[0];
      if (j < 0.4) return s[0] + (s[1] - s[0]) * smooth(seg(j, 0.1, 0.4));
      if (j < 0.58) return s[1];
      if (j < 0.88) return s[1] + (s[2] - s[1]) * smooth(seg(j, 0.58, 0.88));
      return s[2];
    }

    function update() {
      // Intro: card grows, ABOUT/ME fly out, card UI fades in
      const p = pinProgress(intro);
      intro.style.setProperty("--e", ease(seg(p, 0.04, 0.58)).toFixed(4));
      intro.style.setProperty("--s", smooth(seg(p, 0.08, 0.42)).toFixed(4));
      intro.style.setProperty("--c", seg(p, 0.5, 0.78).toFixed(4));
      intro.classList.toggle("is-live", p > 0.78);

      // Journey
      const j = pinProgress(journey);
      const x = journeyX(j);
      journey.style.setProperty("--jx", x.toFixed(3));
      journey.style.setProperty("--jp", j.toFixed(4));
      const s = stops();
      const idx = x < s[1] * 0.5 ? 0 : x < (s[1] + s[2]) / 2 ? 1 : 2;
      if (idx !== panel) {
        panel = idx;
        if (labelEl) labelEl.textContent = labels[idx];
        if (ghostEl) {
          ghostEl.classList.add("is-swap");
          window.setTimeout(function () {
            ghostEl.textContent = ghosts[idx];
            ghostEl.classList.remove("is-swap");
          }, 200);
        }
      }
      tabs.forEach(function (t) {
        t.classList.toggle("is-active", Number(t.dataset.panel) === Math.max(idx, 1));
      });

      // Nav highlight
      const y = window.scrollY + window.innerHeight * 0.4;
      const key = y >= journey.offsetTop ? "#experience" : y >= intro.offsetTop ? "#about" : "#home";
      document.querySelectorAll(".hero-nav-list .nav-link").forEach(function (a) {
        a.classList.toggle("active", a.getAttribute("href") === key);
      });
    }

    // Scroll velocity -> --v (text echo), decays smoothly to 0 when still
    function tick() {
      const y = window.scrollY;
      const d = Math.abs(y - lastY);
      lastY = y;
      vel += (clamp(d / 55, 0, 1) - vel) * 0.14;
      if (vel < 0.002) vel = 0;
      document.documentElement.style.setProperty("--v", vel.toFixed(3));
      window.requestAnimationFrame(tick);
    }

    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        const target = Number(t.dataset.panel) === 1 ? 0.49 : 0.95;
        const range = journey.offsetHeight - window.innerHeight;
        window.scrollTo({ top: journey.offsetTop + target * range, behavior: "smooth" });
      });
    });

    // Static starry-night backdrop (swirling sky + castle skyline), painted once per resize
    const sky = document.getElementById("starCanvas");
    function paintSky() {
      if (!sky) return;
      const ctx = sky.getContext("2d");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sky.width = window.innerWidth * dpr;
      sky.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = window.innerWidth, H = window.innerHeight, U = Math.min(W, H);
      ctx.fillStyle = "#070708"; ctx.fillRect(0, 0, W, H);

      let seed = 11;
      const rnd = function () { return (seed = (seed * 16807) % 2147483647) / 2147483647; };
      // [x, y, radius] of the swirling stars/moon
      const orbs = [[0.17, 0.2, 0.06], [0.4, 0.13, 0.04], [0.82, 0.2, 0.11], [0.95, 0.52, 0.04]].map(function (o) {
        return [o[0] * W, o[1] * H, o[2] * U];
      });
      const horizon = H * 0.76;

      function field(x, y) {
        let a = Math.sin(x * 0.007 + y * 0.003) * 1.5 + Math.cos(y * 0.01 - x * 0.002) * 1.3 - 0.35;
        for (let i = 0; i < orbs.length; i++) {
          const o = orbs[i], dx = x - o[0], dy = y - o[1], d = Math.hypot(dx, dy);
          if (d < o[2] * 2.1) a = Math.atan2(dy, dx) + Math.PI / 2 + d * 0.006;
        }
        return a;
      }
      ctx.lineCap = "round";
      for (let i = 0; i < 6200; i++) {
        let x = rnd() * W, y = rnd() * horizon;
        const bright = 0.14 + rnd() * 0.5;
        ctx.strokeStyle = "rgba(245,245,243," + bright.toFixed(2) + ")";
        ctx.lineWidth = 0.7 + rnd() * 1.1;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 0; k < 16; k++) { const a = field(x, y); x += Math.cos(a) * 4; y += Math.sin(a) * 4; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      // Spiral stars + moon
      orbs.forEach(function (o) {
        ctx.fillStyle = "rgba(8,8,9,0.55)";
        ctx.beginPath(); ctx.arc(o[0], o[1], o[2] * 1.15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(250,250,248,0.85)";
        ctx.lineWidth = Math.max(1, o[2] * 0.022);
        ctx.beginPath();
        const turns = 7;
        for (let t = 0; t <= turns * Math.PI * 2; t += 0.12) {
          const r = o[2] * (t / (turns * Math.PI * 2));
          const px = o[0] + Math.cos(t) * r, py = o[1] + Math.sin(t) * r;
          if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      });
      // Land + castle skyline
      ctx.fillStyle = "#050506";
      ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, horizon + 14);
      for (let x = 0; x <= W; x += 8) ctx.lineTo(x, horizon + Math.sin(x * 0.008) * 10 + (x > W * 0.55 ? -Math.pow((x - W * 0.55) / W, 1.2) * H * 0.12 : 0));
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      const cx = W * 0.15, towers = [[-9, 0.1, 0.05], [-5, 0.17, 0.07], [-1.5, 0.3, 0.1], [2, 0.2, 0.08], [6, 0.13, 0.06], [10, 0.08, 0.04]];
      towers.forEach(function (t) {
        const tx = cx + t[0] * U * 0.028, th = t[1] * H * 1.5, tw = t[2] * U * 0.4;
        ctx.beginPath();
        ctx.moveTo(tx - tw, horizon + 12); ctx.lineTo(tx - tw, horizon - th * 0.55);
        ctx.lineTo(tx, horizon - th); ctx.lineTo(tx + tw, horizon - th * 0.55); ctx.lineTo(tx + tw, horizon + 12);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(244,244,242,0.75)";
        for (let w = 0; w < 4; w++) ctx.fillRect(tx - 2 + (w % 2) * 6 - 3, horizon - th * (0.12 + w * 0.1), 2.5, 5);
        ctx.fillStyle = "#050506";
      });
      for (let x = W * 0.6; x < W; x += 9 + rnd() * 10) {
        const th = 20 + rnd() * 70;
        ctx.beginPath(); ctx.moveTo(x - 6, horizon + 20); ctx.lineTo(x, horizon - th); ctx.lineTo(x + 6, horizon + 20); ctx.fill();
      }
    }

    let ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", function () { paintSky(); update(); });

    paintSky();
    update();
    window.requestAnimationFrame(tick);
  }

  $(initAbout);




  // Continuation interactions: preserve the original first three sections.
  (function initPortfolioContinuation() {
    const serviceItems = document.querySelectorAll(".service-item");
    serviceItems.forEach(function (item) {
      const trigger = item.querySelector(".service-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", function () {
        const willOpen = !item.classList.contains("is-open");
        serviceItems.forEach(function (other) {
          other.classList.remove("is-open");
          const button = other.querySelector(".service-trigger");
          if (button) button.setAttribute("aria-expanded", "false");
        });
        if (willOpen) {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });

    // Three-panel perspective gallery: arrows, pagination, click-to-focus and drag.
    const carousel = document.querySelector("[data-project-carousel]");
    if (carousel) {
      const panels = Array.from(carousel.querySelectorAll(".project-panel"));
      const dots = Array.from(carousel.querySelectorAll("[data-project-dot]"));
      let active = 1;
      let pointerStart = null;
      let moved = false;
      function renderProjects() {
        carousel.dataset.active = String(active);
        panels.forEach(function (panel, index) {
          const offset = (index - active + panels.length) % panels.length;
          const position = offset === 0 ? "center" : offset === 1 ? "right" : "left";
          panel.dataset.position = position;
          panel.setAttribute("aria-current", offset === 0 ? "true" : "false");
          panel.style.zIndex = offset === 0 ? "3" : "1";
          panel.style.opacity = offset === 0 ? "1" : ".88";
          panel.style.filter = offset === 0 ? "none" : "saturate(.72)";
          panel.style.transform = position === "center"
            ? "translateX(0) scale(1) rotateY(0) rotateZ(0)"
            : position === "left"
              ? "translateX(-72%) scale(.76) rotateY(24deg) rotateZ(-2deg)"
              : "translateX(72%) scale(.76) rotateY(-24deg) rotateZ(2deg)";
        });
        dots.forEach(function (dot, index) { dot.classList.toggle("is-active", index === active); });
      }
      function moveProject(direction) { active = (active + direction + panels.length) % panels.length; renderProjects(); }
      carousel.querySelector(".project-prev").addEventListener("click", function () { moveProject(-1); });
      carousel.querySelector(".project-next").addEventListener("click", function () { moveProject(1); });
      dots.forEach(function (dot) { dot.addEventListener("click", function () { active = Number(dot.dataset.projectDot); renderProjects(); }); });
      panels.forEach(function (panel, index) {
        panel.addEventListener("click", function (event) {
          if (moved) { event.preventDefault(); moved = false; return; }
          if (index !== active) { event.preventDefault(); active = index; renderProjects(); }
        });
      });
      const track = carousel.querySelector(".project-track");
      track.addEventListener("pointerdown", function (event) { pointerStart = event.clientX; moved = false; track.setPointerCapture(event.pointerId); });
      track.addEventListener("pointermove", function (event) { if (pointerStart !== null && Math.abs(event.clientX - pointerStart) > 12) moved = true; });
      track.addEventListener("pointerup", function (event) {
        if (pointerStart !== null && moved) moveProject(event.clientX < pointerStart ? 1 : -1);
        pointerStart = null;
      });
      track.addEventListener("pointercancel", function () { pointerStart = null; });
      renderProjects();
    }

    // Scroll-linked, restrained movement on the hexagonal study composition.
    const orbitSection = document.querySelector("#landing-pages");
    const orbit = document.querySelector("[data-works-orbit]");
    let orbitFrame = false;
    function updateOrbitMotion() {
      orbitFrame = false;
      if (!orbitSection || !orbit) return;
      const rect = orbitSection.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
      orbit.style.setProperty("--orbit-progress", progress.toFixed(3));
      const outline = orbit.querySelector(".orbit-hex-outline");
      if (outline) outline.style.transform = "rotate(" + ((progress - .5) * 9).toFixed(2) + "deg)";
    }
    window.addEventListener("scroll", function () {
      if (orbitFrame) return;
      orbitFrame = true;
      window.requestAnimationFrame(updateOrbitMotion);
    }, { passive: true });
    updateOrbitMotion();

    const continuationSections = document.querySelectorAll("#projects, #landing-pages, #services, #contact");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("section-in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      continuationSections.forEach(function (section) {
        section.classList.add("section-reveal");
        revealObserver.observe(section);
      });
    }

    // Keep in-page links reliable on desktop and collapsed mobile navigation.
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        const target = document.querySelector(link.getAttribute("href"));
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        const navMenu = document.getElementById("heroNavMenu");
        if (navMenu && navMenu.classList.contains("show") && window.bootstrap) {
          const collapse = window.bootstrap.Collapse.getOrCreateInstance(navMenu);
          collapse.hide();
        }
      });
    });
  })();
})();
