/* ===== УПРАВЛЕНИЕ МУЗЫКОЙ ===== */
document.addEventListener("DOMContentLoaded", function () {
  var musicBtn = document.getElementById("musicToggle");
  var bgMusic = document.getElementById("bgMusic");

  if (musicBtn && bgMusic) {
    musicBtn.addEventListener("click", function () {
      if (bgMusic.paused) {
        bgMusic.play();
        var glyph = musicBtn.querySelector(".icon-glyph");
        if (glyph) glyph.textContent = "▶";
      } else {
        bgMusic.pause();
        var glyph = musicBtn.querySelector(".icon-glyph");
        if (glyph) glyph.textContent = "♫";
      }
    });
  }
});
