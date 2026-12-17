/* =====================================================
   Anxo Campos · Portfolio
   Pequeños detalles interactivos, sin dependencias.
   ===================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Idioma (ES / EN) ---------- */
  const LANG_KEY = "anxo-portfolio-lang";
  const langButtons = Array.from(document.querySelectorAll("[data-lang]"));
  const typeTarget = document.querySelector("[data-typewriter]");

  const PAGE_META = {
    es: {
      title: "Anxo Campos · Portfolio de desarrollo web",
      description: "Portfolio de Anxo Campos, desarrollador web full stack con formación DAW en Vigo, Galicia. Proyectos, stack y contacto.",
    },
    en: {
      title: "Anxo Campos · Web development portfolio",
      description: "Portfolio of Anxo Campos, a full-stack web developer with DAW training in Vigo, Galicia. Projects, tech stack and contact.",
    },
  };

  // Guardamos los textos originales (en español) para poder volver
  const originalText = new WeakMap();
  const originalHtml = new WeakMap();
  const originalAria = new WeakMap();

  let typeToken = 0;

  function applyLanguage(lang) {
    const isEn = lang === "en";
    const current = isEn ? "en" : "es";
    document.documentElement.lang = current;

    document.querySelectorAll("[data-en]").forEach((el) => {
      if (!originalText.has(el)) originalText.set(el, el.textContent);
      el.textContent = isEn ? el.dataset.en : originalText.get(el);
    });

    document.querySelectorAll("[data-en-html]").forEach((el) => {
      if (!originalHtml.has(el)) originalHtml.set(el, el.innerHTML);
      el.innerHTML = isEn ? el.dataset.enHtml : originalHtml.get(el);
    });

    document.querySelectorAll("[data-en-aria-label]").forEach((el) => {
      if (!originalAria.has(el)) originalAria.set(el, el.getAttribute("aria-label") || "");
      el.setAttribute("aria-label", isEn ? el.dataset.enAriaLabel : originalAria.get(el));
    });

    // El diálogo del hero se completa de golpe en el idioma elegido
    if (typeTarget) {
      typeToken += 1;
      const text = isEn ? typeTarget.dataset.typewriterEn : typeTarget.dataset.typewriter;
      if (text) typeTarget.textContent = text;
    }

    const meta = PAGE_META[current];
    document.title = meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", meta.description);

    langButtons.forEach((btn) => {
      const active = btn.dataset.lang === current;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    try {
      localStorage.setItem(LANG_KEY, current);
    } catch (e) { /* sin almacenamiento */ }
  }

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  let initialLang = "es";
  try {
    initialLang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "es";
  } catch (e) { /* sin almacenamiento */ }
  applyLanguage(initialLang);

  /* ---------- Efecto máquina de escribir en el diálogo del hero ---------- */
  function startTypewriter() {
    if (!typeTarget) return;
    const isEn = document.documentElement.lang === "en";
    const fullText = (isEn ? typeTarget.dataset.typewriterEn : typeTarget.dataset.typewriter) || typeTarget.textContent.trim();

    if (prefersReducedMotion) {
      typeTarget.textContent = fullText;
      return;
    }

    const token = ++typeToken;
    let index = 0;
    typeTarget.textContent = "";

    const typeNext = () => {
      if (token !== typeToken) return;
      index += 1;
      typeTarget.textContent = fullText.slice(0, index);
      if (index < fullText.length) {
        window.setTimeout(typeNext, 18 + Math.random() * 28);
      }
    };

    window.setTimeout(typeNext, 550);
  }
  startTypewriter();

  /* ---------- Aparición de secciones al hacer scroll ---------- */
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- Enlace activo en la navegación ---------- */
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = new Map(
    Array.from(document.querySelectorAll(".nav a[href^='#']")).map((link) => [
      link.getAttribute("href").slice(1),
      link,
    ])
  );

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const link = navLinks.get(entry.target.id);
        if (!link) return;
        navLinks.forEach((item) => item.classList.remove("active"));
        link.classList.add("active");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ---------- Pantalla de carga ---------- */
  const loader = document.getElementById("loader");

  if (loader && document.documentElement.classList.contains("skip-loader")) {
    // Ya se vio en una visita anterior: se retira sin mostrarla
    loader.remove();
    document.body.classList.remove("is-loading");
  } else if (loader) {
    const startedAt = performance.now();
    // Duración fija: "reducir movimiento" solo desactiva animaciones (CSS), no acorta la espera
    const minDuration = 1750;
    const barFill = loader.querySelector(".loader-bar span");
    const pctLabel = loader.querySelector(".loader-pct");
    const climbSkiddo = loader.querySelector(".loader-skiddo");
    let hidden = false;

    const updateProgress = (now) => {
      const t = Math.min(1, (now - startedAt) / minDuration);
      const pct = Math.round(t * 100);
      if (barFill) barFill.style.width = pct + "%";
      if (pctLabel) pctLabel.textContent = pct + "%";
      // Skiddo sube la montaña al ritmo de la carga: 12%->42% en horizontal, 0->65% en vertical
      if (climbSkiddo) {
        climbSkiddo.style.left = (12 + t * 30) + "%";
        climbSkiddo.style.bottom = (t * 65) + "%";
      }
      if (t < 1 && !hidden) window.requestAnimationFrame(updateProgress);
    };
    window.requestAnimationFrame(updateProgress);

    const hide = () => {
      if (hidden) return;
      hidden = true;
      try { localStorage.setItem("anxo-portfolio-loader-v6", "1"); } catch (e) { /* sin almacenamiento */ }
      jumpToBadge();
      loader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      window.setTimeout(() => loader.remove(), 600);
    };

    // Skiddo salta del cargador al badge del nav y "entra" en el icono
    const jumpToBadge = () => {
      const from = loader.querySelector(".loader-skiddo");
      const to = document.querySelector(".brand-badge");
      if (!from || !to) return;
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      if (!a.width || !b.width) return;

      from.style.visibility = "hidden";

      const popBadge = () => {
        to.classList.add("is-hit");
        window.setTimeout(() => to.classList.remove("is-hit"), 550);
      };

      const clone = document.createElement("img");
      clone.src = "assets/skiddo.png";
      clone.alt = "";
      clone.className = "jump-skiddo";
      clone.style.left = a.left + "px";
      clone.style.top = a.top + "px";
      clone.style.width = a.width + "px";
      clone.style.height = a.height + "px";
      document.body.appendChild(clone);

      const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
      const dy = (b.top + b.height / 2) - (a.top + a.height / 2);

      if (typeof clone.animate !== "function") {
        clone.remove();
        popBadge();
        return;
      }

      const jump = clone.animate([
        { transform: "translate(0, 0) scale(-1, 1)" },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 80}px) scale(-.8, .8)`, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(-.72, .72)` }
      ], { duration: 900, easing: "ease-in-out" });

      jump.onfinish = () => {
        clone.remove();
        popBadge();
      };
    };

    const finish = () => {
      const wait = Math.max(0, minDuration - (performance.now() - startedAt));
      window.setTimeout(hide, wait);
    };

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });

    // Seguro por si algún recurso externo tarda demasiado
    window.setTimeout(finish, 4000);

    // Clic = saltar la pantalla (solo tras 1 s, para evitar cierres accidentales)
    loader.addEventListener("click", () => {
      if (performance.now() - startedAt < 1000) return;
      if (barFill) barFill.style.width = "100%";
      if (pctLabel) pctLabel.textContent = "100%";
      if (climbSkiddo) {
        climbSkiddo.style.left = "42%";
        climbSkiddo.style.bottom = "65%";
      }
      window.setTimeout(hide, 200);
    });
  }

  /* ---------- Año del footer ---------- */
  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
})();
