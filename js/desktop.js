// Рабочий стол: окна, панель задач, меню Пуск
(function () {
  const desktop = document.getElementById('desktop');
  const tasks = document.getElementById('tasks');
  const startBtn = document.getElementById('startBtn');
  const startMenu = document.getElementById('startMenu');
  const clock = document.getElementById('clock');

  const windows = Array.from(document.querySelectorAll('.window'));
  const isMobile = () => window.matchMedia('(max-width: 760px)').matches;

  let zTop = 100;
  let offset = 0;

  /* --- Часы --- */
  function tick() {
    const d = new Date();
    clock.textContent =
      String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0');
  }
  tick();
  setInterval(tick, 10000);

  /* --- Панель задач --- */
  function taskButton(win) {
    return tasks.querySelector('[data-task="' + win.id + '"]');
  }

  function addTask(win) {
    if (taskButton(win)) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'task';
    b.dataset.task = win.id;
    b.textContent = win.querySelector('.window-title').textContent;
    b.addEventListener('click', function () {
      if (win.hidden) openWindow(win.id);
      else if (win.classList.contains('is-active')) minimize(win);
      else focusWindow(win);
    });
    tasks.appendChild(b);
  }

  function removeTask(win) {
    const b = taskButton(win);
    if (b) b.remove();
  }

  function markActive(win) {
    windows.forEach(w => w.classList.remove('is-active'));
    tasks.querySelectorAll('.task').forEach(t => t.classList.remove('is-active'));
    win.classList.add('is-active');
    const b = taskButton(win);
    if (b) b.classList.add('is-active');
  }

  function focusWindow(win) {
    win.style.zIndex = ++zTop;
    markActive(win);
  }

  /* --- Открытие / закрытие --- */
  function openWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;

    closeStart();

    if (!win.hidden) { focusWindow(win); return; }

    win.hidden = false;
    win.classList.remove('is-closing');

    if (!isMobile() && !win.dataset.placed) {
      win.style.left = (130 + offset) + 'px';
      win.style.top = (60 + offset) + 'px';
      offset = (offset + 26) % 130;
      win.dataset.placed = '1';
    }

    // двойной rAF, чтобы transition сработал после снятия hidden
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        win.classList.add('is-open');
      });
    });

    addTask(win);
    focusWindow(win);
  }

  function hideWindow(win, keepTask) {
    win.classList.remove('is-open');
    win.classList.add('is-closing');
    setTimeout(function () {
      win.hidden = true;
      win.classList.remove('is-closing');
    }, 150);
    if (!keepTask) removeTask(win);
  }

  function closeWindow(win) { hideWindow(win, false); }
  function minimize(win) {
    hideWindow(win, true);
    const b = taskButton(win);
    if (b) b.classList.remove('is-active');
  }

  /* --- Иконки и меню --- */
  document.querySelectorAll('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openWindow(btn.dataset.open);
    });
  });

  windows.forEach(function (win) {
    win.addEventListener('pointerdown', function () { focusWindow(win); });
    win.querySelector('[data-close]').addEventListener('click', () => closeWindow(win));
    win.querySelector('[data-min]').addEventListener('click', () => minimize(win));
    win.querySelector('[data-max]').addEventListener('click', function () {
      win.classList.toggle('is-max');
      focusWindow(win);
    });
  });

  /* --- Перетаскивание --- */
  windows.forEach(function (win) {
    const bar = win.querySelector('[data-drag]');
    let dragging = false, startX = 0, startY = 0, baseX = 0, baseY = 0;

    bar.addEventListener('pointerdown', function (e) {
      if (isMobile() || win.classList.contains('is-max')) return;
      if (e.target.closest('.wbtn')) return;

      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      baseX = win.offsetLeft;
      baseY = win.offsetTop;
      bar.setPointerCapture(e.pointerId);
      focusWindow(win);
    });

    bar.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      const maxX = desktop.clientWidth - 80;
      const maxY = desktop.clientHeight - 80;
      const x = Math.min(Math.max(baseX + e.clientX - startX, -win.offsetWidth + 120), maxX);
      const y = Math.min(Math.max(baseY + e.clientY - startY, 0), maxY);
      win.style.left = x + 'px';
      win.style.top = y + 'px';
    });

    bar.addEventListener('pointerup', function () { dragging = false; });
    bar.addEventListener('pointercancel', function () { dragging = false; });
  });

  /* --- Меню Пуск --- */
  function openStart() {
    startMenu.hidden = false;
    requestAnimationFrame(() => startMenu.classList.add('is-open'));
    startBtn.setAttribute('aria-expanded', 'true');
  }
  function closeStart() {
    if (startMenu.hidden) return;
    startMenu.classList.remove('is-open');
    startBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { startMenu.hidden = true; }, 160);
  }

  startBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    startMenu.hidden ? openStart() : closeStart();
  });

  document.addEventListener('click', function (e) {
    if (!startMenu.hidden && !e.target.closest('#startMenu, #startBtn')) closeStart();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!startMenu.hidden) { closeStart(); return; }
    const active = windows.filter(w => !w.hidden).sort((a, b) => (b.style.zIndex || 0) - (a.style.zIndex || 0))[0];
    if (active) closeWindow(active);
  });

  /* --- Копирование Discord --- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        const old = btn.textContent;
        btn.textContent = 'скопировано ✓';
        setTimeout(() => { btn.textContent = old; }, 1600);
      } catch (err) {
        btn.textContent = 'выдели вручную';
      }
    });
  });

  /* --- Завершение работы --- */
  document.getElementById('shutdownBtn').addEventListener('click', function () {
    closeStart();
    windows.forEach(w => { if (!w.hidden) closeWindow(w); });
    desktop.classList.remove('is-ready');
    setTimeout(function () {
      localStorage.removeItem('kiritosha_booted');
      location.reload();
    }, 700);
  });

  /* --- Старт после загрузки --- */
  document.addEventListener('desktop:ready', function () {
    openWindow('readme');
  }, { once: true });
})();