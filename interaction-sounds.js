(() => {
  const preferenceKey = "match-word-music-enabled";
  const root = new URL("assets/audio/ui/", document.baseURI);
  const sources = {
    tap:new URL("tap.wav",root).href,
    answer:new URL("answer-pop.wav",root).href,
    primary:new URL("primary-chime.wav",root).href,
    navigation:new URL("navigation.wav",root).href,
    toggle:new URL("toggle.wav",root).href
  };
  const volumes = { tap:.26, answer:.28, primary:.34, navigation:.27, toggle:.25 };

  const enabled = () => localStorage.getItem(preferenceKey) !== "false";
  const protectedGame08 = () => /(?:^|#)game-word-basket(?:$|[?&])/i.test(location.hash);

  function play(kind = "tap") {
    if (!enabled() || protectedGame08()) return;
    const sound = new Audio(sources[kind] || sources.tap);
    sound.preload = "auto";
    sound.volume = volumes[kind] || volumes.tap;
    sound.play().catch(() => {});
  }

  function soundKind(control) {
    if (control.matches('input[type="checkbox"],label[for],.pl-sound,[data-word-music-button],.launcher-setting-switch')) return "toggle";
    if (control.matches('.pl-start,.word-main-play,.pl-next,.pl-play-again,.pl-complete-home,.launcher-settings-done,[data-word-action="play-level"],[data-word-action="play-again"]')) return "primary";
    // Answer controls play their own result-specific correct/wrong feedback.
    // A generic click sound here masked that distinction and made both outcomes
    // sound the same.
    if (control.matches('[data-answer],[data-word-choice],.pl-jigsaw-piece,.pl-puzzle-piece,.pl-shape-piece')) return null;
    if (control.matches('.pl-home,.word-home-control,[data-word-action="home"],[data-word-action="launcher"],[data-action="home"],.launcher-home')) return "navigation";
    return "tap";
  }

  document.addEventListener("click", (event) => {
    if (protectedGame08()) return;
    const control = event.target.closest('button,a[href],[role="button"],label[for],input[type="checkbox"],.game-card,[data-word-choice],[data-answer]');
    if (!control || control.matches(':disabled,[aria-disabled="true"]')) return;
    if (control.closest('[data-game-number="08"],[data-game-id="word-basket"]')) return;
    control.classList.remove("is-ui-clicked");
    void control.offsetWidth;
    control.classList.add("is-ui-clicked");
    window.setTimeout(() => control.classList.remove("is-ui-clicked"), 260);
    const kind = soundKind(control);
    if (kind) play(kind);
  }, { capture:true });

  window.PLInteractionSounds = { play, isEnabled:enabled };
})();
