const snowContainer = document.querySelector(".snowfall");
const page = document.querySelector("#greeting");
const openButton = document.querySelector(".open-button");
const replayButton = document.querySelector(".replay-button");
const wish = document.querySelector("#wish");
const motionButton = document.querySelector(".motion-control");
const motionLabel = document.querySelector(".motion-control__label");
const motionIcon = document.querySelector(".motion-control__icon");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const parallaxElements = Array.from(document.querySelectorAll("[data-depth]"));
let parallaxFrame = 0;

function resetParallax() {
  if (parallaxFrame) window.cancelAnimationFrame(parallaxFrame);
  parallaxFrame = 0;
  for (const element of parallaxElements) {
    element.style.removeProperty("--shift-x");
    element.style.removeProperty("--shift-y");
  }
}

function createSnowfall() {
  if (reducedMotion.matches) return;

  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 38; index += 1) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.setAttribute("aria-hidden", "true");
    flake.style.setProperty("--snow-x", `${Math.random() * 100}%`);
    flake.style.setProperty("--snow-size", `${2 + Math.random() * 3}px`);
    flake.style.setProperty("--snow-alpha", `${0.2 + Math.random() * 0.55}`);
    flake.style.setProperty("--snow-speed", `${12 + Math.random() * 16}s`);
    flake.style.setProperty("--snow-delay", `${-Math.random() * 26}s`);
    flake.style.setProperty("--snow-drift", `${Math.round(Math.random() * 70 - 35)}px`);
    fragment.append(flake);
  }
  snowContainer.append(fragment);
}

function revealWish() {
  page.classList.add("is-open");
  openButton.setAttribute("aria-expanded", "true");
  openButton.hidden = true;
  wish.hidden = false;
  replayButton.hidden = false;
  wish.querySelector("h2").focus({ preventScroll: true });
}

function replayGreeting() {
  page.classList.remove("is-open");
  openButton.setAttribute("aria-expanded", "false");
  openButton.hidden = false;
  wish.hidden = true;
  replayButton.hidden = true;
  openButton.focus({ preventScroll: true });
}

openButton.addEventListener("click", revealWish);
replayButton.addEventListener("click", replayGreeting);

motionButton.addEventListener("click", () => {
  const isPaused = page.classList.toggle("motion-paused");
  if (isPaused) resetParallax();
  snowContainer.classList.toggle("motion-paused", isPaused);
  motionButton.setAttribute("aria-pressed", String(isPaused));
  motionLabel.textContent = isPaused ? "Tiếp tục chuyển động" : "Tạm dừng chuyển động";
  motionIcon.textContent = isPaused ? "▶" : "Ⅱ";
});

function syncMotionPreference() {
  if (reducedMotion.matches) {
    snowContainer.replaceChildren();
    resetParallax();
    snowContainer.classList.add("motion-paused");
    page.classList.add("motion-paused");
    motionButton.setAttribute("aria-pressed", "true");
    motionLabel.textContent = "Chuyển động đã tắt";
    motionButton.disabled = true;
    return;
  }

  snowContainer.classList.remove("motion-paused");
  page.classList.remove("motion-paused");
  motionButton.setAttribute("aria-pressed", "false");
  motionLabel.textContent = "Tạm dừng chuyển động";
  motionButton.disabled = false;
  createSnowfall();
}

reducedMotion.addEventListener("change", syncMotionPreference);
syncMotionPreference();

if (window.matchMedia("(pointer: fine)").matches && !reducedMotion.matches) {
  window.addEventListener("pointermove", (event) => {
    if (page.classList.contains("motion-paused") || reducedMotion.matches) return;
    if (parallaxFrame) window.cancelAnimationFrame(parallaxFrame);
    parallaxFrame = window.requestAnimationFrame(() => {
      const offsetX = (event.clientX / window.innerWidth - 0.5) * 28;
      const offsetY = (event.clientY / window.innerHeight - 0.5) * 20;
      for (const element of parallaxElements) {
        const depth = Number(element.dataset.depth);
        element.style.setProperty("--shift-x", `${(offsetX * depth).toFixed(1)}px`);
        element.style.setProperty("--shift-y", `${(offsetY * depth).toFixed(1)}px`);
      }
      parallaxFrame = 0;
    });
  }, { passive: true });
}
