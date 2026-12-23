const musicWidget = document.querySelector("[data-music-widget]");

if (musicWidget) {
  const toggle = musicWidget.querySelector("[data-music-toggle]");
  const label = musicWidget.querySelector("[data-music-label]");
  const panel = musicWidget.querySelector("[data-music-panel]");
  const closeButton = musicWidget.querySelector("[data-music-close]");
  const audio = musicWidget.querySelector("[data-music-audio]");
  const volume = musicWidget.querySelector("[data-music-volume]");
  const status = musicWidget.querySelector("[data-music-status]");

  function setPlaying(playing) {
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.setAttribute(
      "aria-label",
      `${playing ? "Tạm dừng" : "Phát"} nhạc Giáng sinh`
    );
    label.textContent = playing ? "Tạm dừng nhạc" : "Phát nhạc";
  }

  function reportPlaybackError(error, autoplay) {
    setPlaying(false);
    if (error.name === "NotAllowedError") {
      status.textContent = autoplay
        ? "Trình duyệt đã chặn tự phát. Nhấn Phát nhạc để nghe."
        : "Trình duyệt chưa cho phép phát nhạc. Nhấn Phát nhạc để thử lại.";
      return;
    }
    status.textContent = "Không thể phát nhạc. Kiểm tra kết nối rồi thử lại.";
  }

  function playAudio(autoplay = false) {
    if (audio.ended) audio.currentTime = 0;
    try {
      const playback = audio.play();
      if (playback) playback.catch((error) => reportPlaybackError(error, autoplay));
    } catch (error) {
      reportPlaybackError(error, autoplay);
    }
  }

  audio.loop = true;
  audio.volume = 0.6;
  volume.value = "60";
  volume.setAttribute("aria-valuetext", "60%");

  audio.addEventListener("play", () => {
    setPlaying(true);
    status.textContent = "Đang phát nhạc Giáng sinh.";
  });
  audio.addEventListener("pause", () => {
    setPlaying(false);
    if (audio.currentTime > 0 && !audio.ended) {
      status.textContent = "Nhạc đã tạm dừng.";
    }
  });
  audio.addEventListener("ended", () => {
    setPlaying(false);
    status.textContent = "Nhạc đã phát xong. Nhấn Phát nhạc để nghe lại.";
  });
  audio.addEventListener("error", () => {
    setPlaying(false);
    status.textContent = "Không thể tải nhạc. Kiểm tra kết nối rồi thử lại.";
  });

  volume.addEventListener("input", () => {
    audio.volume = Number(volume.value) / 100;
    audio.muted = audio.volume === 0;
    volume.setAttribute("aria-valuetext", `${volume.value}%`);
  });

  toggle.addEventListener("click", () => {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    if (audio.paused) {
      playAudio();
    } else {
      audio.pause();
    }
  });

  closeButton.addEventListener("click", () => {
    audio.pause();
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  });

  playAudio(true);
}
