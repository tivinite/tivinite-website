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
  });
})();
