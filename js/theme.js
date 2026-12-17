/* ==========================================================================
   Didit SB — portfolio interactions
   Vanilla JS, no dependencies.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;

  /* ---------- Color theme ---------- */
  var themeToggle = doc.getElementById("themeToggle");
  var themeMeta = doc.querySelector('meta[name="theme-color"]');
  var prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  function applyTheme(theme, persist) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }

    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "dark" ? "#071d33" : "#0f5ea8");
    }

    if (persist) {
      try {
        localStorage.setItem("theme", theme);
      } catch (e) {
        /* storage is optional */
      }
    }
  }

  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light", false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  }

  var onSchemeChange = function (event) {
    var saved = null;
    try {
      saved = localStorage.getItem("theme");
    } catch (e) {
      saved = null;
    }
    if (!saved) {
      applyTheme(event.matches ? "dark" : "light", false);
    }
  };

  if (prefersDark.addEventListener) {
    prefersDark.addEventListener("change", onSchemeChange);
  } else if (prefersDark.addListener) {
    prefersDark.addListener(onSchemeChange);
  }
  /* ---------- Header state ---------- */
  var header = doc.getElementById("siteHeader");
  var lastScrolled = null;

  function syncHeader() {
    var scrolled = window.scrollY > 24;
    if (scrolled !== lastScrolled) {
      header.classList.toggle("is-scrolled", scrolled);
      lastScrolled = scrolled;
    }
  }

  if (header) {
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  var nav = doc.getElementById("siteNav");
  var burger = doc.getElementById("navToggle");

  function closeNav() {
    if (!nav || !burger) return;
    nav.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    body.classList.remove("is-locked");
  }

  function openNav() {
    if (!nav || !burger) return;
    nav.classList.add("is-open");
    burger.classList.add("is-open");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Close menu");
    body.classList.add("is-locked");
  }

  if (nav && burger) {
    burger.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) {
        closeNav();
      } else {
        openNav();
      }
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    doc.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || burger.contains(event.target)) return;
      closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) closeNav();
    });
  }

  /* ---------- Active nav link ---------- */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll(".nav-link"));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      var section = id && id.length > 1 ? doc.querySelector(id) : null;
      return section ? { link: link, section: section } : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach(function (item) {
      navObserver.observe(item.section);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(
    doc.querySelectorAll("[data-reveal]")
  );

  if ("IntersectionObserver" in window && revealItems.length) {
    var parents = new Map();

    revealItems.forEach(function (item) {
      var parent = item.parentNode;
      var index = parents.get(parent) || 0;
      item.style.setProperty("--reveal-delay", Math.min(index, 4) * 70 + "ms");
      parents.set(parent, index + 1);
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- Footer year ---------- */
  var year = doc.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
