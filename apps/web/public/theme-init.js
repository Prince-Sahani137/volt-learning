/*
 * Applies the saved theme before first paint so dark-mode users never see a
 * light flash. Kept as an external file so the app can ship a strict
 * Content-Security-Policy without inline scripts.
 */
(function () {
  try {
    var raw = localStorage.getItem("volt.settings.v1");
    var state = raw && JSON.parse(raw).state;
    if (state && state.theme === "dark") document.documentElement.classList.add("dark");
  } catch (error) {
    /* Storage can be blocked (private mode, embedded webview): stay light. */
  }
})();
