const musicWidget = document.querySelector("[data-music-widget]");

if (musicWidget) {
  const toggle = musicWidget.querySelector("[data-music-toggle]");
  const label = musicWidget.querySelector("[data-music-label]");
  const panel = musicWidget.querySelector("[data-music-panel]");
  const closeButton = musicWidget.querySelector("[data-music-close]");
  const playerContainer = musicWidget.querySelector("[data-music-player]");
  const status = musicWidget.querySelector("[data-music-status]");
  const spotifyUri = "spotify:track:0bYg9bo50gSsH3LtXe2SQn";
  const songTitle = "All I Want for Christmas Is You";
  let player;
  let isReady = false;
  let isPlaying = false;
  let apiPromise;

  function setPlaying(playing) {
    isPlaying = playing;
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.setAttribute(
      "aria-label",
      `${playing ? "Tạm dừng" : "Phát"} ${songTitle} của Mariah Carey`
    );
    label.textContent = playing ? "Tạm dừng nhạc" : "Phát nhạc";
    if (isReady) {
      status.textContent = playing
        ? "Đang phát trong trình phát Spotify chính thức."
        : "Trình phát sẵn sàng. Nhấn Phát để nghe.";
    }
  }

  function loadSpotifyApi() {
    if (window.SpotifyIframeApi) return Promise.resolve(window.SpotifyIframeApi);
    if (apiPromise) return apiPromise;

    apiPromise = new Promise((resolve, reject) => {
      const previousCallback = window.onSpotifyIframeApiReady;
      const apiScript = document.createElement("script");
      apiScript.src = "https://open.spotify.com/embed/iframe-api/v1";
      apiScript.async = true;
      apiScript.onerror = () => reject(new Error("Spotify player could not load."));
      window.onSpotifyIframeApiReady = (SpotifyIframeApi) => {
        if (typeof previousCallback === "function") previousCallback();
        window.SpotifyIframeApi = SpotifyIframeApi;
        resolve(SpotifyIframeApi);
      };
      document.head.append(apiScript);
    });

    return apiPromise;
  }

  function createPlayer(SpotifyIframeApi) {
    SpotifyIframeApi.createController(
      playerContainer,
      {
        width: 260,
        height: 152,
        uri: spotifyUri,
        theme: "dark"
      },
      (embedController) => {
        player = embedController;
        player.addListener("ready", () => {
          isReady = true;
          const iframe = musicWidget.querySelector(".music-player iframe");
          if (iframe) iframe.title = `${songTitle} của Mariah Carey trên Spotify`;
          toggle.disabled = false;
          setPlaying(false);
        });
        player.addListener("playback_update", (event) => {
          setPlaying(!event.data.isPaused);
        });
      }
    );

    window.setTimeout(() => {
      if (isReady) return;
      if (player) player.destroy();
      player = null;
      playerContainer.replaceChildren();
      toggle.disabled = false;
      label.textContent = "Thử tải lại nhạc";
      toggle.setAttribute("aria-label", `Thử tải lại ${songTitle} của Mariah Carey`);
      status.textContent = "Trình phát đang mất nhiều thời gian. Bạn có thể mở bài hát chính thức bên dưới.";
    }, 15000);
  }

  async function openPlayer() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    toggle.disabled = true;
    label.textContent = "Đang tải bài hát";
    status.textContent = "Đang kết nối với trình phát chính thức của Spotify.";

    try {
      const SpotifyIframeApi = await loadSpotifyApi();
      createPlayer(SpotifyIframeApi);
    } catch {
      apiPromise = null;
      toggle.disabled = false;
      label.textContent = "Thử tải lại nhạc";
      toggle.setAttribute("aria-label", `Thử tải lại ${songTitle} của Mariah Carey`);
      status.textContent = "Không thể tải trình phát. Hãy mở bài hát chính thức trên Spotify.";
    }
  }

  toggle.addEventListener("click", () => {
    if (!player) {
      openPlayer();
      return;
    }

    if (!isReady) return;
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    if (isPlaying) {
      player.pause();
    } else {
      player.resume();
    }
  });

  closeButton.addEventListener("click", () => {
    if (player && isReady) player.pause();
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    setPlaying(false);
    toggle.focus();
  });
}
