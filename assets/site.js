(function () {
  // Тема: світла / темна, запам'ятовується в браузері
  var root = document.documentElement;
  var btn = document.querySelector(".theme");
  if (btn) btn.addEventListener("click", function () {
    var dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  });

  // Лінія під шапкою з'являється після прокрутки
  var header = document.querySelector("header.top");
  var onScroll = function () { if (header) header.classList.toggle("scrolled", scrollY > 8); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Фільтр кейсів за роллю
  var chips = document.querySelectorAll(".chip[data-f]");
  var cards = document.querySelectorAll(".work[data-roles]");
  var status = document.getElementById("filter-status");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.dataset.f, shown = 0;
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
      cards.forEach(function (card) {
        var ok = f === "all" || card.dataset.roles.split(" ").indexOf(f) > -1;
        card.hidden = !ok; if (ok) shown++;
      });
      // перерахувати ритм модулів 7+5, 4+4+4 для видимих робіт
      var rhythm = [7, 5, 4, 4, 4], k = 0;
      cards.forEach(function (card) {
        if (card.hidden) return;
        var span = card.dataset.featured === "1" ? 7 : rhythm[k % rhythm.length]; k++;
        card.className = card.className.replace(/\bs\d+\b/, "s" + span).replace(/\bwide\b/, "").trim() + (span >= 7 ? " wide" : "");
      });
      if (f !== "all" && location.hash !== "#works") document.getElementById("works").scrollIntoView({ block: "start" });
      if (status) status.textContent = f === "all" ? "" : "Показано кейсів: " + shown;
    });
  });

  // Відео YouTube/Vimeo вантажиться лише після натискання
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".facade[data-embed]");
    if (!b) return;
    var f = document.createElement("iframe");
    f.src = b.dataset.embed;
    f.title = b.dataset.title || "Відео";
    f.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
    f.allowFullscreen = true;
    b.replaceWith(f);
    f.focus();
  });

  // 3D-модель не обертається сама, якщо людина просить менше руху
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.querySelectorAll("model-viewer[auto-rotate]").forEach(function (m) { m.removeAttribute("auto-rotate"); });

  // Обкладинки-відео не крутяться, якщо людина просить менше руху
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.querySelectorAll("video[autoplay]").forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); });
})();
