const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Intro video (assets/video/intro.mp4). Non-blocking on iOS/macOS Safari: opens site immediately if video cannot play.
(function () {
  const intro = $("#intro"),
    video = $("#introVideo");
  if (!intro || !video) return;
  let done = false;
  let started = false;

  function finish() {
    if (done) return;
    done = true;
    try {
      video.pause();
    } catch (_) {}
    intro.classList.add("hide");
    document.body.classList.remove("intro-on");
    setTimeout(() => intro.remove(), 500);
  }

  video.addEventListener("playing", () => {
    if (done) return;
    started = true;
    document.body.classList.add("intro-on");
  });

  video.addEventListener("ended", finish);
  video.addEventListener("error", finish);

  video.addEventListener("stalled", () => {
    if (!started) finish();
  });

  const skipBtn = $("#skipBtn");
  const soundBtn = $("#soundBtn");

  if (skipBtn) skipBtn.addEventListener("click", finish);

  if (soundBtn) {
    soundBtn.addEventListener("click", (e) => {
      video.muted = !video.muted;
      e.target.textContent = video.muted ? "Sound on" : "Sound off";
    });
  }

  video.muted = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.src = "assets/video/intro.mp4";

  const playPromise = video.play();

  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(finish);
  }

  setTimeout(() => {
    if (!started || video.currentTime === 0) finish();
  }, 1500);
})();

// Keep ticker ribbons seamless & continuous across wide viewports
(function () {
  $$(".ticker-track").forEach((track) => {
    const spans = [...track.querySelectorAll("span")];

    if (!spans.length) return;

    const baseText = spans[0].textContent.trim();
    const unit = baseText + " ✦ ";
    const targetWidth = Math.max(window.innerWidth * 2, 2400);

    spans.forEach((span) => {
      span.textContent = unit;

      while (span.scrollWidth < targetWidth) {
        span.textContent += unit;
      }
    });
  });
})();

// Resolve image extension/case mismatches on team & gallery photos
const ALT_IMAGE_EXTS = [
  ".jpeg",
  ".jpg",
  ".JPG",
  ".JPEG",
  ".png",
  ".PNG",
  ".webp",
  ".WEBP",
];

function attachImageFallback(img) {
  if (!img || img.dataset.fbBound) return;

  img.dataset.fbBound = "1";

  const rawSrc = img.getAttribute("src") || "";
  const dotIdx = rawSrc.lastIndexOf(".");

  if (dotIdx === -1) return;

  const stem = rawSrc.slice(0, dotIdx);
  const currentExt = rawSrc.slice(dotIdx);

  const candidates = ALT_IMAGE_EXTS.filter(
    (ext) => ext !== currentExt
  );

  let step = 0;

  img.addEventListener("error", () => {
    if (step < candidates.length) {
      img.src = stem + candidates[step++];
    }
  });
}

$$(".photo img, .dev-photo img").forEach(attachImageFallback);

// Keep gallery zig-zag (up/down) alternating, resolve case/extension mismatches & sync loop group
(function () {
  const groups = $$("#galleryTrack .carousel-group");

  if (!groups.length) return;

  function syncLoopGroup() {
    if (groups.length < 2) return;

    const firstShots = [...groups[0].querySelectorAll(".shot")];

    groups[1].innerHTML = firstShots
      .map((shot, idx) => {
        const img = shot.querySelector("img");
        const src = img ? img.getAttribute("src") : "";
        const dir = idx % 2 === 0 ? "up" : "down";

        return `<button class="shot ${dir}" type="button" tabindex="-1"><span class="shot-frame"><img src="${src}" alt="" loading="lazy" /></span></button>`;
      })
      .join("");
  }

  groups.forEach((group, gIdx) => {
    const shots = [...group.querySelectorAll(".shot")];

    shots.forEach((shot, idx) => {
      const dir = idx % 2 === 0 ? "up" : "down";

      shot.classList.remove("up", "down");
      shot.classList.add(dir);

      const img = shot.querySelector("img");

      attachImageFallback(img);

      if (gIdx === 0 && img) {
        img.addEventListener("load", syncLoopGroup, { once: true });
      }
    });
  });

  syncLoopGroup();
})();

// Countdown to 17 January 2027, 9:00 AM IST
const START = new Date("2027-01-17T09:00:00+05:30");

function tick() {
  const left = Math.max(0, START - Date.now()) / 1000;

  const v = {
    days: left / 86400,
    hours: (left / 3600) % 24,
    mins: (left / 60) % 60,
    secs: left % 60,
  };

  for (const unit in v) {
    const el = $(`[data-unit="${unit}"]`);

    if (el) {
      el.textContent = String(Math.floor(v[unit])).padStart(2, "0");
    }
  }
}

tick();
setInterval(tick, 1000);

// Toast helper, register fallback & email copy helper
let timer;

function showToast(msg) {
  const t = $("#toast");

  if (!t) return;

  t.textContent = msg;
  t.classList.add("show");

  clearTimeout(timer);

  timer = setTimeout(() => t.classList.remove("show"), 2600);
}

$$(".register").forEach((btn) =>
  btn.addEventListener("click", (e) => {
    if (btn.getAttribute("href") !== "#sports") return;

    e.preventDefault();

    showToast(`${btn.dataset.sport} registration opens soon`);
  }),
);

$$('a[href^="mailto:"]').forEach((mailLink) => {
  mailLink.addEventListener("click", () => {
    const email = mailLink
      .getAttribute("href")
      .replace(/^mailto:/i, "")
      .split("?")[0];

    if (!email) return;

    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      navigator.clipboard.writeText(email).catch(() => {});
    }

    showToast(`Email: ${email} (copied)`);
  });
});

// Gallery Lightbox (with Safari fallback if showModal isn't supported)
const box = $("#lightbox");

document.addEventListener("click", (e) => {
  const shot = e.target.closest(".shot");

  if (!shot || !box) return;

  const src = shot.querySelector("img")?.getAttribute("src");

  if (!src) return;

  box.querySelector("img").src = src;

  if (typeof box.showModal === "function") {
    box.showModal();
  } else {
    box.setAttribute("open", "");
  }
});

if (box) {
  box.addEventListener("click", (e) => {
    if (e.target.tagName !== "IMG") {
      if (typeof box.close === "function") box.close();
      else box.removeAttribute("open");
    }
  });
}

// Mobile Menu
const menu = $("#menu"),
  menuBtn = $("#menuBtn");

function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
}

menuBtn.addEventListener("click", () =>
  setMenu(!menu.classList.contains("open")),
);

menu.addEventListener("click", () => setMenu(false));

// Scroll Progress & Active Nav Highlight
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;

  $("#progress").style.transform =
    `scaleX(${max > 0 ? scrollY / max : 0})`;

  let current = "";

  $$("main section").forEach((s) => {
    if (s.getBoundingClientRect().top < innerHeight * 0.42) {
      current = s.id;
    }
  });

  $$("#menu a").forEach((a) =>
    a.classList.toggle("active", a.hash === "#" + current),
  );
}

addEventListener("scroll", onScroll, { passive: true });

onScroll();

// Scroll Reveal
if (!calm && "IntersectionObserver" in window) {
  const watcher = new IntersectionObserver(
    (list) =>
      list.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          watcher.unobserve(en.target);
        }
      }),
    { threshold: 0.1 },
  );

  $$(".head, .card, .panel-card, .web-person").forEach((el, i) => {
    el.style.setProperty("--d", `${(i % 5) * 75}ms`);
    el.classList.add("reveal");
    watcher.observe(el);
  });
}

// Card Spotlight & Tilt + Hero Mascot Parallax
if (!calm && matchMedia("(hover: hover)").matches) {
  $$(".card").forEach((card) => {
    const inner = card.querySelector(".card-inner");

    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();

      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;

      inner.style.setProperty("--mx", `${x * 100}%`);
      inner.style.setProperty("--my", `${y * 100}%`);

      inner.style.transform = `translateY(-8px) rotateY(${(x - 0.5) * 7}deg) rotateX(${(0.5 - y) * 7}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      inner.style.transform = "";
    });
  });

  $("#home").addEventListener("mousemove", (e) => {
    const x = e.clientX / innerWidth - 0.5;
    const y = e.clientY / innerHeight - 0.5;

    $("#emblem").style.transform =
      `translate(${x * 14}px, ${y * 10}px)`;
  });
} else if ("IntersectionObserver" in window) {
  const mid = new IntersectionObserver(
    (list) =>
      list.forEach((en) =>
        en.target.classList.toggle("lit", en.isIntersecting),
      ),
    { rootMargin: "-40% 0px -40% 0px" },
  );

  $$(".card").forEach((c) => mid.observe(c));
}

// Parallax for floating bolts / splats (v2028)
if (!calm) {
  const bits = [...$$(".deco .d")].map((el, i) => ({
    el,
    s: [0.08, -0.1, 0.05, -0.06][i % 4],
    sec: el.closest("section"),
  }));

  let busy = false;

  const move = () => {
    busy = false;

    bits.forEach(({ el, s, sec }) => {
      const r = sec.getBoundingClientRect();

      if (r.bottom < 0 || r.top > innerHeight) return;

      el.style.transform =
        `translateY(${(r.top + r.height / 2 - innerHeight / 2) * s}px)`;
    });
  };

  addEventListener(
    "scroll",
    () => {
      if (!busy) {
        busy = true;
        requestAnimationFrame(move);
      }
    },
    { passive: true },
  );

  move();
}