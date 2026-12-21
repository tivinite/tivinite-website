(function () {
  const STORAGE_KEY = "tivinite-theme";
  const root = document.documentElement;

  function resolveInitialTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {}
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (_) {}
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
      btn.setAttribute(
        "title",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    });
  }

  applyTheme(resolveInitialTheme());

  document.addEventListener("DOMContentLoaded", function () {
    // Re-sync button aria-labels
    applyTheme(root.getAttribute("data-theme") || "dark");

    // Theme toggle buttons
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
      });
    });

    // Scroll reveal animations
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && reveals.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      reveals.forEach((el) => observer.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("visible"));
    }

    // Hero interactive UX showcase tabs + gentle auto-cycle
    const tabs = Array.from(document.querySelectorAll("[data-showcase-tab]"));
    const slides = Array.from(document.querySelectorAll("[data-showcase-slide]"));
    if (tabs.length && slides.length) {
      let current = 0;
      let timer = null;

      function activate(index) {
        current = index;
        tabs.forEach((t, i) => {
          const active = i === index;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        slides.forEach((s, i) => s.classList.toggle("active", i === index));
      }

      function startAuto() {
        stopAuto();
        timer = setInterval(() => activate((current + 1) % tabs.length), 6000);
      }

      function stopAuto() {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      }

      tabs.forEach((tab, idx) => {
        tab.addEventListener("click", () => {
          activate(idx);
          startAuto();
        });
      });

      const stage = document.querySelector(".showcase-stage");
      if (stage) {
        stage.addEventListener("mouseenter", stopAuto);
        stage.addEventListener("mouseleave", startAuto);
      }

      startAuto();
    }

    // Interactive Playback Journey Demo (Mobile + TV view, Play/Pause, Swipe)
    const journeyWrap = document.querySelector("[data-journey]");
    if (journeyWrap) {
      const device = journeyWrap.querySelector("[data-demo-device]");
      const stepBtns = Array.from(journeyWrap.querySelectorAll("[data-journey-step]"));
      const dots = Array.from(journeyWrap.querySelectorAll("[data-demo-dot]"));
      const deviceBtns = Array.from(journeyWrap.querySelectorAll("[data-device-mode]"));
      const playPauseBtn = journeyWrap.querySelector("[data-journey-toggle]");
      const prevBtn = journeyWrap.querySelector("[data-journey-prev]");
      const nextBtn = journeyWrap.querySelector("[data-journey-next]");
      const screen = journeyWrap.querySelector("[data-demo-screen]");
      const stepPill = journeyWrap.querySelector("[data-demo-pill]");
      const stepTitle = journeyWrap.querySelector("[data-demo-title]");
      const stepDesc = journeyWrap.querySelector("[data-demo-desc]");

      const journeyData = [
        {
          pill: "Step 1 of 4 • Quick Setup",
          title: "Add Playlist via App Remote QR",
          desc: "Scan on your phone to paste M3U, Xtream, or Stalker links without TV typing.",
          mobileImg: "assets/phone-remote-qr.jpg",
          tvImg: "assets/phone-remote-qr.jpg",
        },
        {
          pill: "Step 2 of 4 • Live Guide",
          title: "Browse Channels & Live Preview",
          desc: "Instant channel list & 3-pane EPG with live mini-player preview.",
          mobileImg: "assets/mobile-playback-demo.jpg",
          tvImg: "assets/epg-miniplayer.jpg",
        },
        {
          pill: "Step 3 of 4 • Cinema Player",
          title: "Fullscreen 4K HDR & Telemetry HUD",
          desc: "Auto Frame Rate, Deinterlacing, Audio/Subtitle switching & quick actions.",
          mobileImg: "assets/fullscreen-player.jpg",
          tvImg: "assets/fullscreen-player.jpg",
        },
        {
          pill: "Step 4 of 4 • Multi-Device",
          title: "Background Playlist Casting & Sync",
          desc: "Cast to your TV while keeping background playback and encrypted sync active.",
          mobileImg: "assets/casting-background.jpg",
          tvImg: "assets/casting-background.jpg",
        },
      ];

      let mode = window.innerWidth <= 768 ? "mobile" : "tv";
      let index = 0;
      let playing = true;
      let intervalId = null;

      function setMode(nextMode) {
        mode = nextMode;
        if (device) {
          device.classList.toggle("mode-mobile", mode === "mobile");
          device.classList.toggle("mode-tv", mode === "tv");
        }
        deviceBtns.forEach((b) => {
          const active = b.getAttribute("data-device-mode") === mode;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderImages();
      }

      function renderImages() {
        if (!screen) return;
        const imgs = Array.from(screen.querySelectorAll("img"));
        journeyData.forEach((item, i) => {
          const img = imgs[i];
          if (!img) return;
          const targetSrc = mode === "mobile" ? item.mobileImg : item.tvImg;
          if (img.getAttribute("src") !== targetSrc) img.setAttribute("src", targetSrc);
          img.classList.toggle("active", i === index);
        });
      }

      function goTo(nextIdx, restartTimer) {
        index = (nextIdx + journeyData.length) % journeyData.length;
        const data = journeyData[index];
        stepBtns.forEach((btn, i) => {
          btn.classList.remove("active");
          // Force reflow so the 5s progress bar restarts cleanly
          if (i === index) {
            void btn.offsetWidth;
            btn.classList.add("active");
          }
          btn.setAttribute("aria-current", i === index ? "step" : "false");
        });
        dots.forEach((d, i) => d.classList.toggle("active", i === index));
        if (stepPill) stepPill.textContent = data.pill;
        if (stepTitle) stepTitle.textContent = data.title;
        if (stepDesc) stepDesc.textContent = data.desc;
        renderImages();
        if (restartTimer && playing) startTimer();
      }

      function startTimer() {
        stopTimer();
        intervalId = setInterval(() => goTo(index + 1, false), 5000);
      }

      function stopTimer() {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      }

      function setPlaying(nextPlaying) {
        playing = nextPlaying;
        journeyWrap.classList.toggle("paused", !playing);
        if (playPauseBtn) playPauseBtn.textContent = playing ? "Pause" : "Play";
        if (playing) startTimer();
        else stopTimer();
      }

      stepBtns.forEach((btn, i) => btn.addEventListener("click", () => goTo(i, true)));
      dots.forEach((dot, i) => dot.addEventListener("click", () => goTo(i, true)));
      deviceBtns.forEach((btn) =>
        btn.addEventListener("click", () => setMode(btn.getAttribute("data-device-mode")))
      );
      if (playPauseBtn) playPauseBtn.addEventListener("click", () => setPlaying(!playing));
      if (prevBtn) prevBtn.addEventListener("click", () => goTo(index - 1, true));
      if (nextBtn) nextBtn.addEventListener("click", () => goTo(index + 1, true));

      // Mobile touch swipe left/right inside demo frame
      if (device) {
        let startX = 0;
        device.addEventListener(
          "touchstart",
          (e) => {
            if (e.touches && e.touches.length) startX = e.touches[0].clientX;
          },
          { passive: true }
        );
        device.addEventListener(
          "touchend",
          (e) => {
            if (!e.changedTouches || !e.changedTouches.length) return;
            const dx = e.changedTouches[0].clientX - startX;
            if (Math.abs(dx) > 40) goTo(dx < 0 ? index + 1 : index - 1, true);
          },
          { passive: true }
        );
      }

      setMode(mode);
      goTo(0, true);
    }
  });
})();
