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

  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Відео в галереї кейсу: грають без звуку, коли видно на екрані
  var autos = document.querySelectorAll("video[data-auto]");
  if ("IntersectionObserver" in window && autos.length) {
    var vio = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && !calm && !v.dataset.user) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else if (!en.isIntersecting) v.pause();
      });
    }, { rootMargin: "150px 0px", threshold: 0.15 });
    autos.forEach(function (v) { vio.observe(v); });
  }
  // Кнопка звуку: вмикає звук і елементи керування в одному відео, решта лишаються тихими
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".snd");
    if (!b) return;
    var v = b.parentNode.querySelector("video");
    var on = v.muted;
    autos.forEach(function (o) { if (o !== v && !o.muted) { o.muted = true; var ob = o.parentNode.querySelector(".snd"); if (ob) { ob.setAttribute("aria-pressed", "false"); ob.firstChild.textContent = "🔇"; ob.setAttribute("aria-label", "Увімкнути звук"); } } });
    v.muted = !on; v.controls = on; if (on) { v.dataset.user = "1"; v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    b.setAttribute("aria-pressed", String(on)); b.firstChild.textContent = on ? "🔊" : "🔇"; b.setAttribute("aria-label", on ? "Вимкнути звук" : "Увімкнути звук");
  });

  // Плавна поява карток при прокрутці (лише тих, що нижче екрана)
  if (!calm && "IntersectionObserver" in window) {
    var items = document.querySelectorAll("article .tile, .gallery .media-item, .board > .tile.num");
    var rio = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); rio.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    var k = 0;
    items.forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add("rv"); el.style.setProperty("--d", (k++ % 4) * 70 + "ms"); rio.observe(el);
    });
  }
})();

// Захист від простого завантаження: без пункту «Зберегти» в меню, без перетягування, без кнопки в плеєрі
(function () {
  function guard(v) { v.setAttribute("controlslist", "nodownload noremoteplayback"); v.disablePictureInPicture = true; }
  document.querySelectorAll("video").forEach(guard);
  var isMedia = function (t) { return t && t.closest && t.closest("video, img, picture, .vwrap, .media-item, model-viewer"); };
  document.addEventListener("contextmenu", function (e) { if (isMedia(e.target)) e.preventDefault(); });
  document.addEventListener("dragstart", function (e) { if (isMedia(e.target)) e.preventDefault(); });
})();
