/* Семейство «other»: просмотр фото галереи во весь экран и заглушка формы на странице бронирования. */
(function () {
  "use strict";

  /* ---- Форма дат на странице бронирования: кнопка ведёт к блоку с телефонами ---- */
  var form = document.querySelector("[data-booking]");
  var phones = document.getElementById("o-phones");
  if (form && phones) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      phones.scrollIntoView({ behavior: "smooth", block: "center" });
      if (history.replaceState) history.replaceState(null, "", "#o-phones");
    });
  }

  /* ---- Просмотр фото ---- */
  var box = document.querySelector("[data-lb]");
  var links = Array.prototype.slice.call(document.querySelectorAll("[data-gal]"));
  if (!box || !links.length) return;
  var img = box.querySelector("[data-lb-img]");
  var cap = box.querySelector("[data-lb-cap]");
  var count = box.querySelector("[data-lb-count]");
  var closeBtn = box.querySelector("[data-lb-close]");
  var idx = 0, opener = null, startX = null;

  function show(i) {
    idx = (i + links.length) % links.length;
    var a = links[idx];
    img.src = a.href;
    img.alt = a.getAttribute("data-alt") || "";
    cap.textContent = a.getAttribute("data-alt") || "";
    count.textContent = (idx + 1) + " из " + links.length;
    // подгружаем соседние кадры заранее
    [idx + 1, idx - 1].forEach(function (j) { var p = new Image(); p.src = links[(j + links.length) % links.length].href; });
  }
  function open(i, from) {
    opener = from || null;
    box.hidden = false;
    document.body.classList.add("o-lb-open");
    show(i);
    closeBtn.focus();
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true;
    document.body.classList.remove("o-lb-open");
    img.removeAttribute("src");
    if (opener) opener.focus();
  }

  links.forEach(function (a, i) {
    a.addEventListener("click", function (e) { e.preventDefault(); open(i, a); });
  });
  box.querySelector("[data-lb-prev]").addEventListener("click", function () { show(idx - 1); });
  box.querySelector("[data-lb-next]").addEventListener("click", function () { show(idx + 1); });
  closeBtn.addEventListener("click", close);
  box.addEventListener("click", function (e) { if (e.target === box) close(); });

  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") { close(); }
    else if (e.key === "ArrowRight") { show(idx + 1); }
    else if (e.key === "ArrowLeft") { show(idx - 1); }
    else if (e.key === "Tab") {
      // фокус остаётся внутри окна просмотра
      var f = box.querySelectorAll("button");
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // листание пальцем
  box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(dx < 0 ? idx + 1 : idx - 1);
  }, { passive: true });
})();
