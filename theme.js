(function () {
  const THEME_KEY = "tivinite-theme";
  const TEXT_SIZE_KEY = "tivinite-text-size";
  const CONTRAST_KEY = "tivinite-contrast";
  const TEXT_SIZES = ["normal", "large", "xlarge"];
  const root = document.documentElement;
  const mediaQuery = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: light)")
    : null;

  function readStorage(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function writeStorage(key, val) {
    try { localStorage.setItem(key, val); } catch (_) {}
  }

  function getSystemTheme() {
    return mediaQuery && mediaQuery.matches ? "light" : "dark";
  }

  function applyTheme(theme, persist) {
    const resolved = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", resolved);
    root.style.colorScheme = resolved;
    if (document.body) document.body.setAttribute("data-theme", resolved);
    if (persist) writeStorage(THEME_KEY, resolved);
    const nextLabel = resolved === "dark" ? "Day" : "Dark";
    const aria = resolved === "dark" ? "Switch to day (light) mode" : "Switch to dark mode";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", aria);
      btn.setAttribute("title", aria);
      btn.setAttribute("aria-pressed", resolved === "light" ? "true" : "false");
      const label = btn.querySelector(".theme-label");
      if (label) label.textContent = nextLabel;
    });
  }

  function applyTextSize(size, persist) {
    const resolved = TEXT_SIZES.includes(size) ? size : "normal";
    root.setAttribute("data-text-size", resolved);
    if (persist) writeStorage(TEXT_SIZE_KEY, resolved);
    const map = { normal: "A", large: "A+", xlarge: "A++" };
    document.querySelectorAll("[data-text-toggle]").forEach((btn) => {
      btn.textContent = map[resolved];
      btn.setAttribute("aria-label", `Text size: ${resolved}. Click to change.`);
      btn.setAttribute("title", `Text size: ${resolved}`);
    });
  }

  function applyContrast(mode, persist) {
    const resolved = mode === "high" ? "high" : "normal";
    root.setAttribute("data-contrast", resolved);
    if (persist) writeStorage(CONTRAST_KEY, resolved);
    document.querySelectorAll("[data-contrast-toggle]").forEach((btn) => {
      btn.classList.toggle("active", resolved === "high");
      btn.setAttribute("aria-pressed", resolved === "high" ? "true" : "false");
    });
  }

  // Apply preferences early in <head> to prevent FOUC
  applyTheme(readStorage(THEME_KEY) || getSystemTheme(), false);
  applyTextSize(readStorage(TEXT_SIZE_KEY) || "normal", false);
  applyContrast(readStorage(CONTRAST_KEY) || "normal", false);

  if (mediaQuery) {
    const onSystemChange = (event) => {
      if (!readStorage(THEME_KEY)) applyTheme(event.matches ? "light" : "dark", false);
    };
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", onSystemChange);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(onSystemChange);
    }
  }

  // Delegated click handlers so toggles always work reliably
  document.addEventListener("click", (event) => {
    const themeBtn = event.target.closest ? event.target.closest("[data-theme-toggle]") : null;
    if (themeBtn) {
      event.preventDefault();
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      applyTheme(current === "dark" ? "light" : "dark", true);
      return;
    }
    const textBtn = event.target.closest ? event.target.closest("[data-text-toggle]") : null;
    if (textBtn) {
      event.preventDefault();
      const cur = root.getAttribute("data-text-size") || "normal";
      const next = TEXT_SIZES[(TEXT_SIZES.indexOf(cur) + 1) % TEXT_SIZES.length];
      applyTextSize(next, true);
      return;
    }
    const contrastBtn = event.target.closest ? event.target.closest("[data-contrast-toggle]") : null;
    if (contrastBtn) {
      event.preventDefault();
      const cur = root.getAttribute("data-contrast") || "normal";
      applyContrast(cur === "high" ? "normal" : "high", true);
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(root.getAttribute("data-theme") || getSystemTheme(), false);
    applyTextSize(root.getAttribute("data-text-size") || "normal", false);
    applyContrast(root.getAttribute("data-contrast") || "normal", false);

    // Staggered scroll-reveal animations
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
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );
      reveals.forEach((el, idx) => {
        if (!el.style.getPropertyValue("--reveal-delay")) {
          const siblingIndex = Array.from(el.parentElement ? el.parentElement.children : []).indexOf(el);
          const delay = siblingIndex >= 0 ? Math.min(siblingIndex * 70, 350) : Math.min((idx % 4) * 70, 210);
          el.style.setProperty("--reveal-delay", `${delay}ms`);
        }
        observer.observe(el);
      });
    } else {
      reveals.forEach((el) => el.classList.add("visible"));
    }

    // Subtle pointer-driven 3D tilt on desktop hover
    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (!reduceMotion && finePointer) {
      document.querySelectorAll(".tilt-stage").forEach((stage) => {
        let rafId = null;
        stage.addEventListener("mousemove", (e) => {
          const rect = stage.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            stage.style.setProperty("--rx", `${(-py * 5).toFixed(2)}deg`);
            stage.style.setProperty("--ry", `${(px * 6).toFixed(2)}deg`);
          });
        });
        stage.addEventListener("mouseleave", () => {
          if (rafId) cancelAnimationFrame(rafId);
          stage.style.setProperty("--rx", "0deg");
          stage.style.setProperty("--ry", "0deg");
        });
      });
    }

    // Hero 4-Slide Real-App Carousel with Synchronized Remote-in-Hand Clicking Animation
    const carousel = document.querySelector("[data-hero-carousel]");
    if (carousel) {
      const slides = Array.from(carousel.querySelectorAll("[data-carousel-slide]"));
      const tabs = Array.from(carousel.querySelectorAll("[data-carousel-tab]"));
      const prevBtn = carousel.querySelector("[data-carousel-prev]");
      const nextBtn = carousel.querySelector("[data-carousel-next]");
      const toggleBtn = carousel.querySelector("[data-carousel-toggle]");
      const remoteBtn = carousel.querySelector("[data-remote-trigger]");
      const counter = carousel.querySelector("[data-carousel-counter]");
      const viewport = carousel.querySelector("[data-carousel-viewport]");

      const INTERVAL_MS = 4500;
      const CLICK_SWAP_DELAY_MS = 140;
      let current = 0;
      let playing = true;
      let intervalId = null;
      let swapTimeoutId = null;

      function applySlide(nextIndex) {
        current = (nextIndex + slides.length) % slides.length;
        slides.forEach((slide, i) => slide.classList.toggle("active", i === current));
        tabs.forEach((tab, i) => {
          tab.classList.remove("active");
          if (i === current) {
            void tab.offsetWidth;
            tab.classList.add("active");
          }
          tab.setAttribute("aria-selected", i === current ? "true" : "false");
        });
        if (counter) counter.textContent = `${current + 1} / ${slides.length}`;
      }

      function triggerRemoteClickAndGo(nextIndex, restartTimer) {
        if (remoteBtn) {
          remoteBtn.classList.remove("is-clicking");
          void remoteBtn.offsetWidth;
          remoteBtn.classList.add("is-clicking");
        }
        if (swapTimeoutId) clearTimeout(swapTimeoutId);
        if (reduceMotion) {
          applySlide(nextIndex);
        } else {
          swapTimeoutId = setTimeout(() => applySlide(nextIndex), CLICK_SWAP_DELAY_MS);
        }
        if (restartTimer && playing) startAuto();
      }

      function startAuto() {
        stopAuto();
        intervalId = setInterval(() => triggerRemoteClickAndGo(current + 1, false), INTERVAL_MS);
      }

      function stopAuto() {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      }

      function setPlaying(nextPlaying) {
        playing = nextPlaying;
        carousel.classList.toggle("paused", !playing);
        if (toggleBtn) {
          toggleBtn.textContent = playing ? "Pause" : "Play";
          toggleBtn.setAttribute("aria-pressed", playing ? "false" : "true");
          toggleBtn.setAttribute("aria-label", playing ? "Pause auto-play" : "Resume auto-play");
        }
        if (playing) startAuto();
        else stopAuto();
      }

      tabs.forEach((tab, idx) => {
        tab.addEventListener("click", () => triggerRemoteClickAndGo(idx, true));
        tab.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            const next = (idx + 1) % tabs.length;
            tabs[next].focus();
            triggerRemoteClickAndGo(next, true);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            const prev = (idx - 1 + tabs.length) % tabs.length;
            tabs[prev].focus();
            triggerRemoteClickAndGo(prev, true);
          }
        });
      });
      if (prevBtn) prevBtn.addEventListener("click", () => triggerRemoteClickAndGo(current - 1, true));
      if (nextBtn) nextBtn.addEventListener("click", () => triggerRemoteClickAndGo(current + 1, true));
      if (remoteBtn) remoteBtn.addEventListener("click", () => triggerRemoteClickAndGo(current + 1, true));
      if (toggleBtn) toggleBtn.addEventListener("click", () => setPlaying(!playing));

      if (viewport) {
        let startX = 0;
        viewport.addEventListener(
          "touchstart",
          (e) => {
            if (e.touches && e.touches.length) startX = e.touches[0].clientX;
          },
          { passive: true }
        );
        viewport.addEventListener(
          "touchend",
          (e) => {
            if (!e.changedTouches || !e.changedTouches.length) return;
            const dx = e.changedTouches[0].clientX - startX;
            if (Math.abs(dx) > 40) {
              triggerRemoteClickAndGo(dx < 0 ? current + 1 : current - 1, true);
            }
          },
          { passive: true }
        );
      }

      applySlide(0);
      startAuto();
    }
  });
})();
