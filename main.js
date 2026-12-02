// Builds the work grid from window.WORKS (works.js) and runs the loops, timecode, viewer and cursor.
// Everything is silent: videos are muted and the files have no audio track.

const works = window.WORKS || [];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const pad = (n, w = 2) => String(n).padStart(w, "0");
const cards = []; // { video, time, bar, seconds } per work card, filled below

// --- Hero timecode: HH:MM:SS:FF driven by the montage's real playhead, plus a loop counter.
const montage = document.getElementById("montage");
const tc = document.getElementById("tc");
const loopEl = document.getElementById("loop");
let loops = 1, last = 0;
if (reduceMotion) montage.removeAttribute("autoplay"), montage.pause();
(function tick() {
  const t = montage.currentTime;
  if (t < last - 0.5) loopEl.textContent = `LOOP ${pad(++loops, 3)}`; // playhead jumped back = new loop
  last = t;
  const s = Math.floor(t);
  tc.textContent = `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(Math.floor((t % 1) * 30))}`;
  // Card captions: running timecode and progress bar for each clip that is playing.
  for (const c of cards) {
    if (c.video.paused) continue;
    const ct = c.video.currentTime;
    c.time.textContent = `00:${pad(Math.floor(ct))}:${pad(Math.floor((ct % 1) * 24))} / 00:${pad(c.seconds)}`;
    c.bar.style.transform = `scaleX(${c.video.duration ? ct / c.video.duration : 0})`;
  }
  requestAnimationFrame(tick);
})();

// --- Work cards. Each card's video loads and loops only while it is on screen.
const grid = document.getElementById("grid");
document.getElementById("count").textContent = `${pad(works.length)} pieces / silent previews`;

const playWhenVisible = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    const v = target.querySelector("video");
    if (isIntersecting) {
      if (!v.src) {
        v.src = v.dataset.src;
        // Start each clip at a different point in its loop so the timecodes and bars don't move in lockstep.
        // Golden-ratio steps spread the offsets evenly; a little randomness keeps reloads from looking identical.
        const i = cards.findIndex((c) => c.video === v);
        v.addEventListener("loadedmetadata", () => {
          v.currentTime = (((i + 1) * 0.618 + Math.random() * 0.15) % 1) * v.duration;
        }, { once: true });
      }
      v.play().then(() => target.classList.add("live")).catch(() => {});
    } else {
      v.pause();
    }
  }
}, { rootMargin: "200px 0px" });

works.forEach((w, i) => {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "card";
  el.setAttribute("aria-label", `View ${w.kind}: ${w.detail}`);
  el.innerHTML = `
    <div class="frame">
      <img src="media/${w.id}.jpg" alt="" loading="lazy">
      <video muted loop playsinline preload="none" data-src="media/${w.id}.mp4"></video>
    </div>
    <div class="prog"><i></i></div>
    <div class="cap">
      <span class="n">${pad(i + 1)}</span>
      <span class="s">${w.res} &middot; ${w.fps} FPS &middot; ${w.aspect}</span>
      <span class="t">00:00:00 / 00:${pad(w.seconds)}</span>
    </div>`;
  cards.push({ video: el.querySelector("video"), time: el.querySelector(".t"), bar: el.querySelector(".prog i"), seconds: w.seconds });
  el.addEventListener("click", () => openViewer(i));
  grid.append(el);
  if (!reduceMotion) playWhenVisible.observe(el);
});

// --- Full-screen viewer with previous / next.
const dialog = document.getElementById("viewer");
const big = dialog.querySelector("video");
let current = 0;

function openViewer(i) {
  current = (i + works.length) % works.length;
  const w = works[current];
  big.src = `media/${w.id}.mp4`;
  big.poster = `media/${w.id}.jpg`;
  dialog.querySelector(".idx").textContent = `${pad(current + 1)} / ${pad(works.length)}`;
  if (!dialog.open) dialog.showModal();
  big.play().catch(() => {});
}
function closeViewer() { big.pause(); dialog.close(); }

dialog.querySelectorAll("[data-step]").forEach((b) =>
  b.addEventListener("click", () => openViewer(current + Number(b.dataset.step))));
dialog.querySelector(".close").addEventListener("click", closeViewer);
dialog.addEventListener("cancel", (e) => { e.preventDefault(); closeViewer(); }); // Esc
dialog.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") openViewer(current + 1);
  if (e.key === "ArrowLeft") openViewer(current - 1);
});

// --- "VIEW" label that follows the mouse over cards.
if (finePointer) {
  const cur = document.querySelector(".cursor");
  addEventListener("pointermove", (e) => {
    cur.style.left = `${e.clientX}px`;
    cur.style.top = `${e.clientY}px`;
    cur.classList.toggle("on", !!e.target.closest(".card"));
  });
}

// Web demo preview: the iframe renders the demo at desktop width (1280px) and is scaled to fit its frame.
for (const frame of document.querySelectorAll(".demo-frame")) {
  new ResizeObserver(([e]) => frame.style.setProperty("--s", e.contentRect.width / 1280)).observe(frame);
}

// Header: blended over the hero, solid after it.
const header = document.querySelector(".top");
const hero = document.querySelector(".hero");
const setHeader = () => header.classList.toggle("solid", scrollY > hero.offsetHeight - header.offsetHeight);
addEventListener("scroll", setHeader, { passive: true });
setHeader();

document.getElementById("yr").textContent = new Date().getFullYear();
