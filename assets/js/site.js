/* Дельфин: небольшой скрипт без зависимостей.
   Шапка при прокрутке, мобильное меню, выбор гостей, панель действий, появление блоков. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desktopNav = window.matchMedia("(min-width: 75em)");

  /* ---- Шапка: уменьшается при прокрутке; на телефоне прячется при прокрутке вниз ---- */
  var header = document.querySelector("[data-header]");
  var lastY = window.scrollY;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
      var goingDown = y > lastY + 4;
      var goingUp = y < lastY - 4;
      if (!desktopNav.matches) {
        if (goingDown && y > 160) header.classList.add("is-hidden");
        else if (goingUp || y <= 160) header.classList.remove("is-hidden");
      } else {
        header.classList.remove("is-hidden");
      }
    }
    if (Math.abs(y - lastY) > 4) lastY = y;
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---- Мобильное меню ---- */
  var menu = document.getElementById("mobile-menu");
  var openBtn = document.querySelector("[data-menu-open]");
  var closeBtn = document.querySelector("[data-menu-close]");
  function openMenu() {
    if (!menu) return;
    menu.hidden = false;
    document.body.classList.add("is-locked");
    if (openBtn) openBtn.setAttribute("aria-expanded", "true");
    if (closeBtn) closeBtn.focus();
  }
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    document.body.classList.remove("is-locked");
    if (openBtn) { openBtn.setAttribute("aria-expanded", "false"); openBtn.focus(); }
  }
  if (openBtn) openBtn.addEventListener("click", openMenu);
  if (closeBtn) closeBtn.addEventListener("click", closeMenu);
  if (menu) {
    menu.addEventListener("click", function (e) {
      var link = e.target.closest("[data-menu-link]");
      if (link) {
        menu.hidden = true;
        document.body.classList.remove("is-locked");
        if (openBtn) openBtn.setAttribute("aria-expanded", "false");
      }
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeMenu(); closeGuests(); }
  });
  desktopNav.addEventListener("change", function () { if (desktopNav.matches) closeMenu(); });

  /* ---- Форма дат: выбор числа гостей (макет: настоящий выбор дат даст виджет TravelLine; форма ведёт на booking/) ---- */
  var form = document.querySelector("[data-booking]");
  var toggle = document.querySelector("[data-guests-toggle]");
  var pop = document.querySelector("[data-guests-pop]");
  var num = document.querySelector("[data-guests-num]");
  var val = document.querySelector("[data-guests-value]");
  var guests = 2;
  function plural(n) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return n + " гость";
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return n + " гостя";
    return n + " гостей";
  }
  function renderGuests() {
    if (num) num.textContent = guests;
    if (val) { val.textContent = plural(guests); val.classList.add("is-set"); }
  }
  function closeGuests() {
    if (pop && !pop.hidden) { pop.hidden = true; if (toggle) toggle.setAttribute("aria-expanded", "false"); }
  }
  if (toggle && pop) {
    toggle.addEventListener("click", function () {
      var willOpen = pop.hidden;
      pop.hidden = !willOpen;
      toggle.setAttribute("aria-expanded", String(willOpen));
    });
    pop.querySelector("[data-guests-minus]").addEventListener("click", function () { guests = Math.max(1, guests - 1); renderGuests(); });
    pop.querySelector("[data-guests-plus]").addEventListener("click", function () { guests = Math.min(6, guests + 1); renderGuests(); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".booking__cell--guests")) closeGuests(); });
  }

  /* ---- Закреплённая панель действий: появляется, когда форма дат ушла выше экрана ---- */
  var bar = document.querySelector("[data-action-bar]");
  if (bar && form && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      var entry = entries[0];
      var passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      bar.classList.toggle("is-visible", passed);
    }, { threshold: 0 }).observe(form);
  }

  /* ---- Появление блоков: один раз при входе в экран ---- */
  var items = document.querySelectorAll("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }
})();

/* Видео первого экрана и якоря. Отдельный блок, чтобы не зависеть от остального скрипта. */
(function () {
  "use strict";

  /* Если на странице стоит <base href="/"> (так выкатывается прототип), якоря «#book» вели бы на главную. */
  if (document.querySelector("base")) {
    var here = location.pathname + location.search;
    [].forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
      var h = a.getAttribute("href");
      if (h.length > 1) a.setAttribute("href", here + h);
    });
  }

  /* Видео берёт источник только если не просили «уменьшить движение» и нет экономии трафика; иначе остаётся постер. */
  var v = document.querySelector("[data-hero-video]");
  if (!v) return;
  var c = navigator.connection || {};
  var slow = c.saveData || /(^|-)2g$/.test(c.effectiveType || "");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || slow) return;
  var small = window.matchMedia("(max-width: 700px)").matches;
  v.src = (small && v.getAttribute("data-src-sm")) || v.getAttribute("data-src");
  v.muted = true;
  v.preload = "auto";
  var p = v.play();
  if (p && p.catch) p.catch(function () { /* автозапуск запрещён: остаётся постер */ });
})();
