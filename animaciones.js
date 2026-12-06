(function () {
  "use strict";
  const WHATSAPP_NUMBER = "5491100000000";
  const DEFAULT_MSG = "Hola, quiero consultar planes y horarios en Tu Marca.";
  const reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function openWhatsApp(rawMessage) {
    const message = (rawMessage || DEFAULT_MSG).trim();

    const url =
      "https://wa.me/" +
      WHATSAPP_NUMBER.replace(/\D/g, "") +
      "?text=" +
      encodeURIComponent(message);

    var win = null;
    try {
      win = window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      win = null;
    }
    if (win === null || win === undefined) window.location.href = url;
  }

  document.addEventListener("click", function (e) {
    const trigger = e.target.closest("[data-wa]");
    if (!trigger) return;
    e.preventDefault();
    openWhatsApp(trigger.getAttribute("data-wa-msg"));
  });

  const reveals = Array.prototype.slice.call(
    document.querySelectorAll("[data-reveal]"),
  );

  if (!reveals.length) {
  } else if (reducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("is-in", "no-anim");
    });
  } else {
    function show(el, animated) {
      if (el._shown) return;
      el._shown = true;
      el.classList.add("is-in");
      if (!animated) el.classList.add("no-anim");
      revealObserver.unobserve(el);
    }

    const vh = function () {
      return window.innerHeight || document.documentElement.clientHeight;
    };

    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          const el = entry.target;
          if (el._shown) return;
          if (entry.isIntersecting) return show(el, true);
          if (entry.boundingClientRect.top < 0) return show(el, false);
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -10% 0px",
        threshold: 0.08,
      },
    );

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
    reveals.forEach(function (el) {
      const box = el.getBoundingClientRect();
      if (box.top < vh() * 0.85 && box.bottom > 0) show(el, true);
      else if (box.bottom <= 0) show(el, false); // entrada profunda por ancla
    });
  }

  const nav = document.querySelector(".nav");
  if (nav) {
    const sentinel = document.createElement("span");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.style.cssText =
      "position:absolute;top:0;left:0;width:1px;height:1px;";
    (nav.parentNode || document.body).insertBefore(sentinel, nav.nextSibling);

    if ("IntersectionObserver" in window) {
      const navObserver = new IntersectionObserver(
        function (entries) {
          nav.classList.toggle("is-stuck", !entries[0].isIntersecting);
        },
        { threshold: 0 },
      );
      navObserver.observe(sentinel);
    } else {
      nav.classList.add("is-stuck");
    }
  }

  const floatWrap = document.querySelector(".wa-float");
  const ctas = Array.prototype.slice.call(
    document.querySelectorAll("header [data-wa], main [data-wa]"),
  );

  if (floatWrap && ctas.length) {
    const mqCompact = window.matchMedia("(max-width: 900px)");
    let queued = false;
    let tucked = false;

    function checkTuck() {
      queued = false;
      const f = floatWrap.getBoundingClientRect();
      let clash = false;
      for (let i = 0; i < ctas.length; i++) {
        const r = ctas[i].getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) continue;
        if (
          Math.min(f.right, r.right) - Math.max(f.left, r.left) > 3 &&
          Math.min(f.bottom, r.bottom) - Math.max(f.top, r.top) > 3
        ) {
          clash = true;
          break;
        }
      }
      if (clash === tucked) return; // sin mutación si no cambió
      tucked = clash;
      floatWrap.classList.toggle("is-tucked", clash && mqCompact.matches);
    }

    function schedule() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(checkTuck);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    mqCompact.addEventListener
      ? mqCompact.addEventListener("change", schedule)
      : mqCompact.addListener(schedule);
    schedule();
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function () {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) target.setAttribute("tabindex", "-1");
    });
  });
})();
