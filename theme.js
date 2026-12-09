/* Light / dark theme.
   Loaded in <head> (not deferred) so the right theme is set before the page
   is drawn, with no flash of the wrong colours. Uses the choice saved from the
   header toggle if there is one, otherwise follows the phone or computer. */
(function () {
  var KEY = "wb-theme";
  var root = document.documentElement;
  var system = window.matchMedia("(prefers-color-scheme: dark)");

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    var bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.setAttribute("content", theme === "dark" ? "#0C1622" : "#F2F8FE");
    var buttons = document.querySelectorAll(".js-theme");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      buttons[i].setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
  }

  apply(saved() || (system.matches ? "dark" : "light"));

  // If you haven't picked one yourself, keep following the device.
  var follow = function (e) { if (!saved()) apply(e.matches ? "dark" : "light"); };
  if (system.addEventListener) system.addEventListener("change", follow);
  else if (system.addListener) system.addListener(follow);

  document.addEventListener("DOMContentLoaded", function () {
    apply(root.getAttribute("data-theme")); // label the buttons now that they exist
    var buttons = document.querySelectorAll(".js-theme");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (e) {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        try { localStorage.setItem(KEY, next); } catch (err) {}
        switchTo(next, e.currentTarget);
      });
    }
  });

  // The new theme grows out of the toggle as a circle. The browser takes a
  // picture of the page before and after and animates between the two, so
  // everything (gradients, images, icons) changes together in one sweep.
  // Browsers without view transitions, or people who prefer less motion,
  // just get the switch straight away.
  function switchTo(theme, button) {
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || calm) { apply(theme); return; }

    var box = button.getBoundingClientRect();
    var x = box.left + box.width / 2;
    var y = box.top + box.height / 2;
    var reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    var transition = document.startViewTransition(function () { apply(theme); });
    transition.ready.then(function () {
      root.animate(
        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + reach + "px at " + x + "px " + y + "px)"] },
        { duration: 600, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    });
  }
})();
