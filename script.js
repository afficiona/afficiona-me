// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Fade-in sections as they scroll into view
const targets = document.querySelectorAll(".section");
targets.forEach((el) => el.classList.add("reveal"));

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  targets.forEach((el) => observer.observe(el));
} else {
  targets.forEach((el) => el.classList.add("visible"));
}

// Journey timeline: the rail fills as you scroll; nodes and cards appear as they enter view
const timeline = document.querySelector(".timeline");
if (timeline) {
  const items = timeline.querySelectorAll(":scope > li");
  const fillRail = () => {
    const r = timeline.getBoundingClientRect();
    const p = (window.innerHeight * 0.6 - r.top) / r.height;
    timeline.style.setProperty("--p", Math.min(Math.max(p, 0), 1).toFixed(3));
  };
  fillRail();
  window.addEventListener("scroll", fillRail, { passive: true });
  window.addEventListener("resize", fillRail);

  if ("IntersectionObserver" in window) {
    timeline.classList.add("timeline-ready");
    const itemObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            itemObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    items.forEach((li) => itemObserver.observe(li));
  } else {
    items.forEach((li) => li.classList.add("in"));
  }
}

// Inertial wheel scrolling: eases the page toward each wheel target.
// Skipped for reduced motion and touch/coarse pointers (native scrolling is better there).
const canSmooth =
  !matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !matchMedia("(pointer: coarse)").matches;

if (canSmooth) {
  let current = window.scrollY;
  let target = window.scrollY;
  let lastWritten = null;
  let raf = null;

  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

  const step = () => {
    // Another input (keyboard, scrollbar, anchor link) moved the page: adopt its position.
    if (lastWritten !== null && Math.abs(window.scrollY - lastWritten) > 1) {
      current = target = window.scrollY;
    }
    current += (target - current) * 0.1;
    if (Math.abs(target - current) < 0.5) current = target;
    lastWritten = current;
    window.scrollTo({ top: current, behavior: "instant" });
    raf = current === target ? null : requestAnimationFrame(step);
    if (raf === null) lastWritten = null;
  };

  window.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey) return; // pinch-zoom / browser zoom
      e.preventDefault();
      if (raf === null) {
        current = target = window.scrollY;
      }
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      target = Math.min(Math.max(target + e.deltaY * unit, 0), maxScroll());
      if (raf === null) raf = requestAnimationFrame(step);
    },
    { passive: false }
  );
}
