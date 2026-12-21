(function () {
  const STORAGE_KEY = "tivinite-theme";
  const root = document.documentElement;
  const mediaQuery = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: light)")
    : null;

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {}
    return null;
  }

  function getSystemTheme() {
    return mediaQuery && mediaQuery.matches ? "light" : "dark";
  }

  function updateToggleButtons(theme) {
    const nextLabel = theme === "dark" ? "Day" : "Dark";
    const aria = theme === "dark" ? "Switch to day (light) mode" : "Switch to dark mode";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", aria);
      btn.setAttribute("title", aria);
      btn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
      const label = btn.querySelector(".theme-label");
      if (label) label.textContent = nextLabel;
    });
  }

  function applyTheme(theme, persist) {
    const resolved = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", resolved);
    root.style.colorScheme = resolved;
    if (document.body) {
      document.body.setAttribute("data-theme", resolved);
    }
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, resolved);
      } catch (_) {}
    }
    updateToggleButtons(resolved);
  }

  // Apply immediately in <head> to avoid FOUC without locking out OS theme changes.
  applyTheme(getSavedTheme() || getSystemTheme(), false);

  // Follow live OS theme changes when user hasn't explicitly chosen a theme.
  if (mediaQuery) {
    const onSystemChange = (event) => {
      if (!getSavedTheme()) {
        applyTheme(event.matches ? "light" : "dark", false);
      }
    };
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", onSystemChange);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(onSystemChange);
    }
  }

  // Delegated click handler ensures toggles always work regardless of render timing.
  document.addEventListener("click", (event) => {
    const btn = event.target.closest ? event.target.closest("[data-theme-toggle]") : null;
    if (!btn) return;
    event.preventDefault();
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    applyTheme(current === "dark" ? "light" : "dark", true);
  });

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(root.getAttribute("data-theme") || getSavedTheme() || getSystemTheme(), false);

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

    // Subtle pointer-driven 3D tilt on desktop hover (respects reduced motion)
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
  });
})();
