// Экран загрузки в стиле WinXP
(function () {
  function startBoot() {
    const boot = document.getElementById("boot");
    const desktop = document.getElementById("desktop");
    const blocks = document.querySelectorAll(".boot-block");
    const status = document.getElementById("bootStatus");
    const socials = document.getElementById("bootSocials");
    const skip = document.getElementById("bootSkip");
    const logo = boot ? boot.querySelector(".boot-logo-img") : null;

    if (!boot || !desktop) {
      if (desktop) desktop.classList.add("is-ready");
      document.dispatchEvent(new CustomEvent("desktop:ready"));
      return;
    }

    let finished = false;
    const timers = [];

    function later(fn, delay) {
      timers.push(setTimeout(fn, delay));
    }

    function finishBoot() {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      boot.classList.add("is-done");
      desktop.classList.add("is-ready");
      localStorage.setItem("kiritosha_booted", "1");
      
      // --- ЗАПУСК МУЗЫКИ ---
      const music = document.getElementById("bgMusic");
      if (music) {
        music.volume = 0.3; // Громкость 30%, чтобы не оглушить
        music.play().catch(error => {
          console.log("Автовоспроизведение заблокировано браузером:", error);
        });
      }
      // ---------------------

      setTimeout(() => {
        if (boot.parentNode) boot.remove();
        document.dispatchEvent(new CustomEvent("desktop:ready"));
      }, 600);
    }

    // Аварийный таймер
    later(finishBoot, 5000);

    if (skip) skip.addEventListener("click", finishBoot);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wasBooted = localStorage.getItem("kiritosha_booted") === "1";

    if (reducedMotion || wasBooted) {
      if (logo) logo.classList.add("is-visible");
      if (socials) socials.classList.add("is-visible");
      blocks.forEach(b => b.classList.add("active")); // Заполняем все блоки сразу
      if (status) status.textContent = "С возвращением.";
      later(finishBoot, 900);
      return;
    }

    // Анимация появления
    later(() => { if (logo) logo.classList.add("is-visible"); }, 100);
    
    // Анимация блоков (бегущая волна)
    let currentBlock = 0;
    const interval = setInterval(() => {
      if (currentBlock < blocks.length) {
        blocks[currentBlock].classList.add("active");
        currentBlock++;
      } else {
        clearInterval(interval);
        // После заполнения начинаем мигать или просто ждем
      }
    }, 180);

    later(() => { if (status) status.textContent = "Загрузка профиля…"; }, 600);
    later(() => { if (status) status.textContent = "Подключение воспоминаний…"; }, 1400);
    later(() => { if (status) status.textContent = "Инициализация рабочего стола…"; }, 2200);
    later(() => { if (socials) socials.classList.add("is-visible"); }, 2600);
    later(finishBoot, 3500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startBoot);
  } else {
    startBoot();
  }
})();
