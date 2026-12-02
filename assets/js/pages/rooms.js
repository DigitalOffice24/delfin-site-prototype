/* Просмотр фото номера во весь экран. Без скрипта фото открывается обычной ссылкой на файл. */
(function () {
  "use strict";
  var links = Array.prototype.slice.call(document.querySelectorAll("[data-lb]"));
  if (!links.length) return;

  var cur = 0, opener = null, box = null, img, cap, count, closeBtn, startX = null;
  var ICON = {
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  function build() {
    box = document.createElement("div");
    box.className = "lb";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Просмотр фотографий номера");
    box.innerHTML =
      '<div class="lb__bar"><span class="lb__count" aria-live="polite"></span>' +
      '<button class="lb__btn lb__close" type="button" aria-label="Закрыть">' + ICON.close + "</button></div>" +
      '<div class="lb__stage"><button class="lb__btn lb__nav lb__nav--prev lb__nav--wide" type="button" aria-label="Предыдущее фото">' + ICON.prev + "</button>" +
      '<img class="lb__img" alt="">' +
      '<button class="lb__btn lb__nav lb__nav--next lb__nav--wide" type="button" aria-label="Следующее фото">' + ICON.next + "</button></div>" +
      '<p class="lb__cap"></p>' +
      '<div class="lb__foot"><button class="lb__btn lb__nav lb__nav--prev lb__nav--foot" type="button" aria-label="Предыдущее фото">' + ICON.prev + "</button>" +
      '<button class="lb__btn lb__nav lb__nav--next lb__nav--foot" type="button" aria-label="Следующее фото">' + ICON.next + "</button></div>";
    document.body.appendChild(box);
    img = box.querySelector(".lb__img");
    cap = box.querySelector(".lb__cap");
    count = box.querySelector(".lb__count");
    closeBtn = box.querySelector(".lb__close");
    closeBtn.addEventListener("click", close);
    Array.prototype.forEach.call(box.querySelectorAll(".lb__nav--prev"), function (b) { b.addEventListener("click", function () { go(-1); }); });
    Array.prototype.forEach.call(box.querySelectorAll(".lb__nav--next"), function (b) { b.addEventListener("click", function () { go(1); }); });
    box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("lb__stage")) close(); });
    box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    });
  }

  function show(i) {
    cur = (i + links.length) % links.length;
    var a = links[cur], im = a.querySelector("img");
    img.src = a.href;
    img.alt = im ? im.alt : "";
    cap.textContent = img.alt;
    count.textContent = (cur + 1) + " из " + links.length;
  }
  function go(d) { show(cur + d); }

  function open(i, from) {
    if (!box) build();
    opener = from;
    show(i);
    box.hidden = false;
    document.documentElement.classList.add("rm-lock");
    closeBtn.focus();
    document.addEventListener("keydown", onKey);
  }
  function close() {
    box.hidden = true;
    document.documentElement.classList.remove("rm-lock");
    document.removeEventListener("keydown", onKey);
    if (opener) opener.focus();
  }
  function onKey(e) {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "Tab") {
      var f = Array.prototype.filter.call(box.querySelectorAll("button"), function (b) { return b.offsetParent !== null; }), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  links.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      open(i, a);
    });
  });
})();
