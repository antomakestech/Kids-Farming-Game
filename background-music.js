(() => {
  const preferenceKey = "match-word-music-enabled";
  const normalVolume = .16;
  const duckedVolume = .035;
  const track = new Audio(new URL("assets/audio/music/play-learn-theme.wav", document.baseURI).href);
  track.loop = true;
  track.preload = "auto";
  track.volume = normalVolume;
  let unlocked = false;
  let duckTimer = 0;

  const enabled = () => localStorage.getItem(preferenceKey) !== "false";
  const isProtectedGame08 = () => /(?:^|#)game-word-basket(?:$|[?&])/i.test(location.hash);
  const mayPlay = () => enabled() && !isProtectedGame08() && !document.hidden;

  const pause = () => {
    track.pause();
    window.clearTimeout(duckTimer);
    duckTimer = 0;
    track.volume = normalVolume;
  };

  const play = () => {
    if (!mayPlay()) { pause(); return; }
    const attempt = track.play();
    attempt?.then(() => { unlocked = true; }).catch(() => {});
  };

  const setEnabled = (value) => {
    localStorage.setItem(preferenceKey, String(Boolean(value)));
    document.documentElement.dataset.globalSound = value ? "on" : "off";
    if (value) play(); else pause();
    window.dispatchEvent(new CustomEvent("pl:sound-preference", { detail:{ enabled:Boolean(value) } }));
  };

  const duck = (duration = 1800) => {
    if (!mayPlay() || track.paused) return;
    window.clearTimeout(duckTimer);
    track.volume = duckedVolume;
    duckTimer = window.setTimeout(() => {
      track.volume = normalVolume;
      duckTimer = 0;
    }, duration);
  };

  const unlock = () => {
    unlocked = true;
    play();
  };

  document.addEventListener("pointerdown", unlock, { once:true, capture:true });
  document.addEventListener("keydown", unlock, { once:true, capture:true });
  window.addEventListener("hashchange", () => { if (isProtectedGame08()) pause(); else if (unlocked) play(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); else if (unlocked) play(); });

  document.documentElement.dataset.globalSound = enabled() ? "on" : "off";
  window.PLBackgroundMusic = { play, pause, setEnabled, duck, isEnabled:enabled };
})();
