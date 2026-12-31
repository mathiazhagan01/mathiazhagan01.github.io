const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

const themeSelect = document.querySelector("#theme-select");
const themePreferenceKey = "portfolio-theme";
const themeColor = document.querySelector('meta[name="theme-color"]');
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

if (themeSelect instanceof HTMLSelectElement) {
  let themePreference = document.documentElement.dataset.themePreference ?? "system";
  themeSelect.value = themePreference;

  const applyTheme = () => {
    const isDark =
      themePreference === "dark" ||
      (themePreference === "system" && systemTheme.matches);
    document.documentElement.dataset.themePreference = themePreference;
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    if (themeColor instanceof HTMLMetaElement) {
      themeColor.content = isDark ? "#101820" : "#233831";
    }
  };

  themeSelect.addEventListener("change", () => {
    themePreference = themeSelect.value;
    applyTheme();
    try {
      localStorage.setItem(themePreferenceKey, themePreference);
    } catch (error) {
      console.warn("Theme preference could not be saved.", error);
    }
  });

  systemTheme.addEventListener("change", () => {
    if (themePreference === "system") applyTheme();
  });

  applyTheme();
}

if (menuButton && navigation) {
  menuButton.hidden = false;
  navigation.dataset.collapsed = "true";

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    navigation.dataset.collapsed = String(isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest("a")) return;
    menuButton.setAttribute("aria-expanded", "false");
    navigation.dataset.collapsed = "true";
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menuButton.getAttribute("aria-expanded") !== "true") return;
    menuButton.setAttribute("aria-expanded", "false");
    navigation.dataset.collapsed = "true";
    menuButton.focus();
  });
}

document.querySelectorAll("[data-blog-carousel]").forEach((carousel) => {
  const slides = Array.from(carousel.querySelectorAll("[data-carousel-slide]"));
  const controls = carousel.querySelector("[data-carousel-controls]");
  const previousButton = carousel.querySelector("[data-carousel-previous]");
  const nextButton = carousel.querySelector("[data-carousel-next]");
  const status = carousel.querySelector("[data-carousel-status]");

  if (
    slides.length < 2 ||
    !(controls instanceof HTMLElement) ||
    !(previousButton instanceof HTMLButtonElement) ||
    !(nextButton instanceof HTMLButtonElement) ||
    !(status instanceof HTMLElement)
  ) {
    return;
  }

  let activeSlide = 0;

  const showSlide = (index) => {
    activeSlide = Math.max(0, Math.min(index, slides.length - 1));
    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== activeSlide;
    });
    previousButton.disabled = activeSlide === 0;
    nextButton.disabled = activeSlide === slides.length - 1;
    status.textContent = `${activeSlide + 1} / ${slides.length}`;
  };

  showSlide(activeSlide);
  controls.hidden = false;
  previousButton.addEventListener("click", () => showSlide(activeSlide - 1));
  nextButton.addEventListener("click", () => showSlide(activeSlide + 1));
});

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const revealTargets = document.querySelectorAll(
  [
    ".work-section > .section-topline",
    ".work-section > .section-title",
    ".work-card",
    ".work-note",
    ".about-inner > *",
    ".play-section .section-topline",
    ".play-section .section-title",
    ".interests-intro",
    ".play-card",
    ".journey-section .section-topline",
    ".journey-section .section-title",
    ".journey-item",
    ".journey-extras",
    ".footer-main > div",
  ].join(", "),
);

const animateCounters = (container) => {
  container.querySelectorAll(".count-up[data-count-to]").forEach((counter) => {
    const targetValue = Number(counter.dataset.countTo);
    if (!Number.isFinite(targetValue)) return;

    const suffix = counter.dataset.countSuffix ?? "";
    const duration = 2100;
    const startTime = performance.now();
    let displayedValue = 0;
    counter.textContent = `0${suffix}`;

    const updateCounter = (timestamp) => {
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easedProgress = 1 - (1 - progress) ** 3;
      const nextValue = Math.round(targetValue * easedProgress);

      if (nextValue !== displayedValue) {
        displayedValue = nextValue;
        counter.textContent = `${displayedValue}${suffix}`;
        counter.animate(
          [
            { transform: "translateY(35%)", opacity: 0.4 },
            { transform: "translateY(0)", opacity: 1 },
          ],
          { duration: 180, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" },
        );
      }

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        counter.textContent = `${targetValue}${suffix}`;
      }
    };

    requestAnimationFrame(updateCounter);
  });
};

revealTargets.forEach((target) => target.classList.add("reveal-on-scroll"));

[
  ".work-card",
  ".play-card",
  ".journey-item",
].forEach((selector) => {
  document.querySelectorAll(selector).forEach((target, index) => {
    target.style.setProperty("--reveal-delay", `${(index % 4) * 115}ms`);
  });
});

if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (entry.target.matches(".about-facts")) animateCounters(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
  );

  revealTargets.forEach((target) => revealObserver.observe(target));
}
