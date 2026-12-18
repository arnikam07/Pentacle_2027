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
})();
