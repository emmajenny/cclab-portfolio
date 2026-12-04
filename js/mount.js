// p5.js (global mode) adds its canvas to the end of the page.
// This helper moves the main canvas into the #sketch box on each project page,
// so the sketch code from OpenProcessing can run here without changes.
(function () {
  const holder = document.getElementById("sketch");
  if (!holder) return;

  const move = () => {
    // the main canvas: p5 gives it an id like "defaultCanvas0";
    // hidden canvases (createGraphics) stay where they are
    document.querySelectorAll('canvas[id^="defaultCanvas"]').forEach((canvas) => {
      if (canvas.style.display === "none" || holder.contains(canvas)) return;
      holder.appendChild(canvas);
    });
  };

  new MutationObserver(move).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("load", move);
})();
