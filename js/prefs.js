// Apply saved preferences before the page is drawn, so it never flashes the wrong colours.
const DEFAULTS = {
  name: "", theme: "auto", size: "1", friend: "panda", contrast: "normal", space: "normal", speed: "1",
  motion: matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on"
};
let prefs = { ...DEFAULTS };
try { prefs = { ...DEFAULTS, ...JSON.parse(localStorage.getItem("croc-prefs")) }; } catch { /* storage blocked: use defaults */ }
const deviceDark = matchMedia("(prefers-color-scheme: dark)");

function paint() {
  const root = document.documentElement;
  root.dataset.theme = prefs.theme === "auto" ? (deviceDark.matches ? "night" : "day") : prefs.theme;
  root.dataset.friend = prefs.friend;
  root.dataset.motion = prefs.motion;
  root.dataset.contrast = prefs.contrast;
  root.dataset.space = prefs.space;
  root.style.setProperty("--size", prefs.size);
}
paint();
deviceDark.addEventListener("change", paint);
