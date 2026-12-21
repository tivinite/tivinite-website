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
    applyTheme(root.getAttribute("data-theme") || "dark");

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
        { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
      );
      reveals.forEach((el) => observer.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("visible"));
    }

    // Hero TV / Mobile Device Demo switcher (defaults to Mobile View on mobile screens)
    const heroDemo = document.querySelector("[data-hero-demo]");
    if (heroDemo) {
      const device = heroDemo.querySelector("[data-demo-device]");
      const modeTriggers = Array.from(heroDemo.querySelectorAll("[data-device-mode]"));
      const imgs = Array.from(heroDemo.querySelectorAll("[data-img-mode]"));
      const pill = heroDemo.querySelector("[data-demo-pill]");
      const title = heroDemo.querySelector("[data-demo-title]");
      const desc = heroDemo.querySelector("[data-demo-desc]");

      const copy = {
        tv: {
          pill: "Android TV & Smart TV",
          title: "3-Pane EPG & Live Mini-Player",
          desc: "Mini-player preview on left, EPG program info on right, and full-height timeline below.",
        },
        mobile: {
          pill: "Android Phone & Tablet",
          title: "Mobile Playback Journey",
          desc: "Live player on top with instant Cast, Audio, Subtitles, and quick channel switching below.",
        },
      };

      function setMode(mode) {
        if (device) {
          device.classList.toggle("mode-mobile", mode === "mobile");
          device.classList.toggle("mode-tv", mode === "tv");
        }
        modeTriggers.forEach((el) => {
          el.classList.toggle("active", el.getAttribute("data-device-mode") === mode);
        });
        imgs.forEach((img) => {
          img.classList.toggle("active", img.getAttribute("data-img-mode") === mode);
        });
        const info = copy[mode] || copy.tv;
        if (pill) pill.textContent = info.pill;
        if (title) title.textContent = info.title;
        if (desc) desc.textContent = info.desc;
      }

      modeTriggers.forEach((el) => {
        el.addEventListener("click", () => setMode(el.getAttribute("data-device-mode")));
      });

      setMode(window.innerWidth <= 768 ? "mobile" : "tv");
    }
  });
})();
