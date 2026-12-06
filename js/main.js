const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Intro video (assets/video/intro.mp4). If missing or blocked, the site opens directly.
(function () {
  const intro = $("#intro"), video = $("#introVideo");
  let done = false;
  function finish() {
    if (done) return;
    done = true;
    video.pause();
    intro.classList.add("hide");
    setTimeout(() => { intro.remove(); document.body.classList.remove("intro-on"); }, 600);
  }
  document.body.classList.add("intro-on");
  video.addEventListener("ended", finish);
  video.addEventListener("error", finish);
  $("#skipBtn").addEventListener("click", finish);
  $("#soundBtn").addEventListener("click", e => {
    video.muted = !video.muted;
    e.target.textContent = video.muted ? "Sound on" : "Sound off";
  });
  video.src = "assets/video/intro.mp4";
  video.play().catch(finish);
  setTimeout(() => { if (video.currentTime === 0) finish(); }, 8000);
})();

// Countdown (change the start time here)
const START = new Date("2027-01-16T09:00:00+05:30");
function tick() {
  const left = Math.max(0, START - Date.now()) / 1000;
  const v = { days: left / 86400, hours: (left / 3600) % 24, mins: (left / 60) % 60, secs: left % 60 };
  for (const unit in v) $(`[data-unit="${unit}"]`).textContent = String(Math.floor(v[unit])).padStart(2, "0");
}
tick();
setInterval(tick, 1000);

// Message while a register link is still empty
let timer;
$$(".register").forEach(btn => btn.addEventListener("click", e => {
  if (btn.getAttribute("href") !== "#sports") return;
  e.preventDefault();
  const t = $("#toast");
  t.textContent = `${btn.dataset.sport} registration opens soon`;
  t.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => t.classList.remove("show"), 2500);
}));

// Gallery lightbox
const box = $("#lightbox");
$$(".shot").forEach(shot => shot.addEventListener("click", () => {
  box.querySelector("img").src = shot.querySelector("img").getAttribute("src");
  box.showModal();
}));
box.addEventListener("click", e => { if (e.target.tagName !== "IMG") box.close(); });

// Mobile menu
const menu = $("#menu"), menuBtn = $("#menuBtn");
function setMenu(open) { menu.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); }
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", () => setMenu(false));

// Progress bar and active menu link
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  let current = "";
  $$("main section").forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
  $$("#menu a").forEach(a => a.classList.toggle("active", a.hash === "#" + current));
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Fade in on scroll (content stays visible if this script ever fails)
if (!calm && "IntersectionObserver" in window) {
  const watcher = new IntersectionObserver(list => list.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); watcher.unobserve(en.target); }
  }), { threshold: 0.1 });
  $$(".head, .card, .shot, .person").forEach((el, i) => {
    el.style.setProperty("--d", `${(i % 5) * 80}ms`);
    el.classList.add("reveal");
    watcher.observe(el);
  });
}

// Card tilt and spotlight
if (!calm && matchMedia("(hover: hover)").matches) {
  $$(".card").forEach(card => {
    const inner = card.querySelector(".card-inner");
    card.addEventListener("mousemove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inner.style.setProperty("--mx", `${x * 100}%`);
      inner.style.setProperty("--my", `${y * 100}%`);
      inner.style.transform = `translateY(-12px) rotateY(${(x - 0.5) * 10}deg) rotateX(${(0.5 - y) * 10}deg)`;
    });
    card.addEventListener("mouseleave", () => inner.style.transform = "");
  });
  $("#home").addEventListener("mousemove", e => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    $("#emblem").style.transform = `translate(${x * 16}px, ${y * 10}px)`;
  });
} else if ("IntersectionObserver" in window) {
  // phones have no hover: light up the card in the middle of the screen
  const mid = new IntersectionObserver(list => list.forEach(en => en.target.classList.toggle("lit", en.isIntersecting)),
    { rootMargin: "-40% 0px -40% 0px" });
  $$(".card").forEach(c => mid.observe(c));
}
