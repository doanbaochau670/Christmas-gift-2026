const snowContainer = document.querySelector(".snowfall");
const openButton = document.querySelector(".open-button");
const replayButton = document.querySelector(".replay-button");
const motionButton = document.querySelector(".motion-control");
const motionLabel = document.querySelector(".motion-control__label");
const motionIcon = document.querySelector(".motion-control__icon");
const wish = document.querySelector("#wish");
const greeting = document.querySelector("#greeting");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function createSnowfall() {
  if (reducedMotion.matches) return;

  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 38; index += 1) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.setAttribute("aria-hidden", "true");
    flake.style.setProperty("--snow-x", `${Math.random() * 100}%`);
    flake.style.setProperty("--snow-size", `${2 + Math.random() * 4}px`);
    flake.style.setProperty("--snow-alpha", `${0.3 + Math.random() * 0.55}`);
    flake.style.setProperty("--snow-speed", `${11 + Math.random() * 16}s`);
    flake.style.setProperty("--snow-delay", `${-Math.random() * 24}s`);
    flake.style.setProperty("--snow-drift", `${Math.round(Math.random() * 90 - 45)}px`);
    fragment.append(flake);
  }
  snowContainer.append(fragment);
}

function setGreetingOpen(isOpen) {
  greeting.classList.toggle("is-open", isOpen);
  openButton.setAttribute("aria-expanded", String(isOpen));
  openButton.querySelector(".open-button__text").textContent = isOpen
    ? "Khép tấm thiệp lại"
    : "Mở món quà nhỏ";
  wish.hidden = !isOpen;
  replayButton.hidden = !isOpen;

  if (isOpen) {
    wish.querySelector("h2").setAttribute("tabindex", "-1");
    wish.querySelector("h2").focus({ preventScroll: true });
  } else {
    openButton.focus({ preventScroll: true });
  }
}

openButton.addEventListener("click", () => {
  setGreetingOpen(openButton.getAttribute("aria-expanded") !== "true");
});

replayButton.addEventListener("click", () => setGreetingOpen(false));

motionButton.addEventListener("click", () => {
  const isPaused = greeting.classList.toggle("motion-paused");
  snowContainer.classList.toggle("motion-paused", isPaused);
  motionButton.setAttribute("aria-pressed", String(isPaused));
  motionLabel.textContent = isPaused ? "Tiếp tục chuyển động" : "Tạm dừng chuyển động";
  motionIcon.textContent = isPaused ? "▶" : "Ⅱ";
});

function syncMotionPreference() {
  if (reducedMotion.matches) {
    snowContainer.replaceChildren();
    snowContainer.classList.add("motion-paused");
    greeting.classList.add("motion-paused");
    motionButton.setAttribute("aria-pressed", "true");
    motionLabel.textContent = "Chuyển động đã tắt";
    motionButton.disabled = true;
  } else {
    snowContainer.classList.remove("motion-paused");
    greeting.classList.remove("motion-paused");
    motionButton.setAttribute("aria-pressed", "false");
    motionLabel.textContent = "Tạm dừng chuyển động";
    motionButton.disabled = false;
    createSnowfall();
  }
}

reducedMotion.addEventListener("change", syncMotionPreference);
syncMotionPreference();
