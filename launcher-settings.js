(() => {
  const openToggle = document.getElementById("launcherSettingsOpen");
  const soundToggle = document.getElementById("launcherNativeSoundToggle");
  const keyboardLabels = document.querySelectorAll('label[for="launcherSettingsOpen"]');

  if (soundToggle) {
    soundToggle.checked = localStorage.getItem("match-word-music-enabled") !== "false";
    soundToggle.addEventListener("change", () => {
      window.PLBackgroundMusic?.setEnabled(soundToggle.checked);
    });
    window.addEventListener("pl:sound-preference", (event) => {
      soundToggle.checked = event.detail?.enabled !== false;
    });
  }

  keyboardLabels.forEach((label) => {
    label.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        label.click();
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && openToggle?.checked) openToggle.checked = false;
  });
})();
