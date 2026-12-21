(function () {
  const THEME_KEY = "tivinite-theme";
  const DESIGN_KEY = "tivinite-design";
  const TEXT_SIZE_KEY = "tivinite-text-size";
  const CONTRAST_KEY = "tivinite-contrast";
  const root = document.documentElement;
  const mediaQuery = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: light)")
    : null;

  const DESIGNS = [
    { id: "01", name: "Borderless Cinema", note: "Open frameless flow", c: ["#07090f", "#3b82f6", "#22d3ee"] },
    { id: "02", name: "Liquid Glass", note: "Frosted specular slabs", c: ["#050814", "#60a5fa", "#a78bfa"] },
    { id: "03", name: "Organic Curves", note: "Fluid soft radii", c: ["#0c0f17", "#818cf8", "#38bdf8"] },
    { id: "04", name: "Pure OLED Stealth", note: "True #000 canvas", c: ["#000000", "#06b6d4", "#67e8f9"] },
    { id: "05", name: "Nordic Minimalist", note: "Airy calm slate", c: ["#0f1720", "#5eead4", "#7dd3fc"] },
    { id: "06", name: "Editorial Serif", note: "Magazine typography", c: ["#121110", "#f59e0b", "#fde68a"] },
    { id: "07", name: "Aurora Mesh", note: "Violet & cyan glow", c: ["#080418", "#a855f7", "#22d3ee"] },
    { id: "08", name: "Warm Cinema Amber", note: "Theater gold warmth", c: ["#0e0a07", "#f59e0b", "#fb923c"] },
    { id: "09", name: "Emerald Lounge", note: "Deep forest calm", c: ["#04110e", "#10b981", "#2dd4bf"] },
    { id: "10", name: "Sunset Coral", note: "Coral & rose flow", c: ["#12090d", "#fb7185", "#fdba74"] },
    { id: "11", name: "Cyber Neon", note: "Cyan & magenta lines", c: ["#05020f", "#00e5ff", "#f472b6"] },
    { id: "12", name: "Bauhaus Geometric", note: "Bold graphic bands", c: ["#101218", "#ef4444", "#facc15"] },
    { id: "13", name: "Soft Neumorphism", note: "Sculpted tactile depth", c: ["#161b26", "#21293a", "#38bdf8"] },
    { id: "14", name: "Capsule Bento", note: "Ultra-round pills", c: ["#0b0e14", "#34d399", "#60a5fa"] },
    { id: "15", name: "Brushed Titanium", note: "Shield hardware silver", c: ["#111315", "#94a3b8", "#76b900"] },
    { id: "16", name: "Velvet Rose", note: "Deep plum & rose", c: ["#120814", "#e879f9", "#fda4af"] },
    { id: "17", name: "Arctic Frost", note: "Cool glacier glass", c: ["#07131e", "#38bdf8", "#bae6fd"] },
    { id: "18", name: "Mono Ultra-Clean", note: "Pure black & white", c: ["#0a0a0a", "#ffffff", "#a3a3a3"] },
    { id: "19", name: "Theater Spotlight", note: "Overhead beam stage", c: ["#05070c", "#3b82f6", "#f8fafc"] },
    { id: "20", name: "Floating Horizon", note: "Diffused soft elevation", c: ["#0b1020", "#6366f1", "#22d3ee"] },
  ];

  const TEXT_SIZES = ["normal", "large", "xlarge"];

  function readStorage(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function writeStorage(key, val) {
    try { localStorage.setItem(key, val); } catch (_) {}
  }

  function getSystemTheme() {
    return mediaQuery && mediaQuery.matches ? "light" : "dark";
  }

  function getUrlDesign() {
    try {
      const p = new URLSearchParams(window.location.search).get("design");
      if (p) {
        const padded = p.padStart(2, "0");
        if (DESIGNS.some((d) => d.id === padded)) return padded;
      }
    } catch (_) {}
    return null;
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

  function applyDesign(id, persist) {
    const valid = DESIGNS.find((d) => d.id === id) || DESIGNS[0];
    root.setAttribute("data-design", valid.id);
    if (persist) writeStorage(DESIGN_KEY, valid.id);
    const label = document.querySelector("[data-design-label]");
    if (label) label.textContent = `${valid.id}/20 · ${valid.name}`;
    document.querySelectorAll("[data-design-pick]").forEach((btn) => {
      const active = btn.getAttribute("data-design-pick") === valid.id;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function applyTextSize(size, persist) {
    const resolved = TEXT_SIZES.includes(size) ? size : "normal";
    root.setAttribute("data-text-size", resolved);
    if (persist) writeStorage(TEXT_SIZE_KEY, resolved);
    document.querySelectorAll("[data-text-toggle]").forEach((btn) => {
      const map = { normal: "A", large: "A+", xlarge: "A++" };
      btn.textContent = map[resolved];
      btn.setAttribute("aria-label", `Text size: ${resolved}. Click to change.`);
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
  applyDesign(getUrlDesign() || readStorage(DESIGN_KEY) || "01", false);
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

  // Delegated click handler for Dark/Day toggle
  document.addEventListener("click", (event) => {
    const btn = event.target.closest ? event.target.closest("[data-theme-toggle]") : null;
    if (!btn) return;
    event.preventDefault();
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    applyTheme(current === "dark" ? "light" : "dark", true);
  });

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(root.getAttribute("data-theme") || getSystemTheme(), false);
    applyDesign(root.getAttribute("data-design") || "01", false);
    applyTextSize(root.getAttribute("data-text-size") || "normal", false);
    applyContrast(root.getAttribute("data-contrast") || "normal", false);

    // Populate 20-Design Picker Drawer
    const grid = document.querySelector("[data-design-grid]");
    const backdrop = document.querySelector("[data-design-backdrop]");
    const openBtn = document.querySelector("[data-design-open]");
    const closeBtn = document.querySelector("[data-design-close]");
    const prevDesignBtn = document.querySelector("[data-design-prev]");
    const nextDesignBtn = document.querySelector("[data-design-next]");

    if (grid) {
      grid.innerHTML = "";
      DESIGNS.forEach((d) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "design-option";
        btn.setAttribute("data-design-pick", d.id);
        btn.setAttribute("aria-pressed", d.id === root.getAttribute("data-design") ? "true" : "false");
        btn.innerHTML = `
          <div class="design-swatches" aria-hidden="true">
            ${d.c.map((col) => `<span class="swatch-dot" style="background:${col}"></span>`).join("")}
          </div>
          <strong>${d.id}. ${d.name}</strong>
          <small>${d.note}</small>
        `;
        btn.addEventListener("click", () => {
          applyDesign(d.id, true);
          closeDrawer();
        });
        grid.appendChild(btn);
      });
      applyDesign(root.getAttribute("data-design") || "01", false);
    }

    function openDrawer() {
      if (!backdrop) return;
      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden", "false");
      const activeCard = backdrop.querySelector(".design-option.active") || backdrop.querySelector(".design-option");
      if (activeCard) activeCard.focus();
    }

    function closeDrawer() {
      if (!backdrop || !backdrop.classList.contains("open")) return;
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden", "true");
      if (openBtn) openBtn.focus();
    }

    function stepDesign(delta) {
      const curIdx = DESIGNS.findIndex((d) => d.id === root.getAttribute("data-design"));
      const nextIdx = (curIdx + delta + DESIGNS.length) % DESIGNS.length;
      applyDesign(DESIGNS[nextIdx].id, true);
    }

    if (openBtn) openBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (prevDesignBtn) prevDesignBtn.addEventListener("click", () => stepDesign(-1));
    if (nextDesignBtn) nextDesignBtn.addEventListener("click", () => stepDesign(1));
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeDrawer();
      });
    }

    document.querySelectorAll("[data-text-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cur = root.getAttribute("data-text-size") || "normal";
        const next = TEXT_SIZES[(TEXT_SIZES.indexOf(cur) + 1) % TEXT_SIZES.length];
        applyTextSize(next, true);
      });
    });

    document.querySelectorAll("[data-contrast-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cur = root.getAttribute("data-contrast") || "normal";
        applyContrast(cur === "high" ? "normal" : "high", true);
      });
    });

    // TV Remote / Keyboard D-pad Navigation inside Design Drawer & Carousel Tabs
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop && backdrop.classList.contains("open")) {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (backdrop && backdrop.classList.contains("open") && grid) {
        const items = Array.from(grid.querySelectorAll(".design-option"));
        const idx = items.indexOf(document.activeElement);
        if (idx >= 0) {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            items[(idx + 1) % items.length].focus();
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            items[(idx - 1 + items.length) % items.length].focus();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            items[Math.min(idx + 4, items.length - 1)].focus();
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            items[Math.max(idx - 4, 0)].focus();
          }
        }
      }
    });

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
