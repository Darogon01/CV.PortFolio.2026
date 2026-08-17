/**
 * main.js — Comportamiento de la página.
 *
 * Sin dependencias. Todo es mejora progresiva: si este archivo no carga,
 * la página sigue siendo legible y navegable en español.
 *
 * Bloques: idioma · tema · etapa audiovisual · copiar correo · imprimir ·
 * progreso de lectura · revelado al scroll · capítulo activo · arranque.
 */

(function (global) {
  'use strict';

  // La clase .js ya la aplica el arranque en línea de <head>,
  // antes del primer pintado, para evitar un parpadeo del contenido.

  /* ======================================================================
     DICCIONARIO DE IDIOMAS
     Los textos viven en assets/js/i18n.js. Si ese fichero no carga, la
     página se queda en español, que es el idioma escrito en el HTML.
     ====================================================================== */
  var I18N = global.DRG_I18N || { es: {}, en: {} };

  /* ======================================================================
     UTILIDADES
     ====================================================================== */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var refreshLayer = document.getElementById('einkRefresh');

  /** Destello de refresco de tinta electrónica. */
  function einkRefresh() {
    if (reduceMotion || !refreshLayer) return;
    refreshLayer.classList.remove('eink-refresh--firing');
    void refreshLayer.offsetWidth; // fuerza reflow para reiniciar la animación
    refreshLayer.classList.add('eink-refresh--firing');
  }

  function t(key, lang) {
    var pack = I18N[lang] || I18N.es;
    return Object.prototype.hasOwnProperty.call(pack, key) ? pack[key] : null;
  }

  /* ======================================================================
     IDIOMA
     ====================================================================== */
  var currentLang = 'es';
  var langToggle = document.getElementById('langToggle');
  var langCurrent = document.getElementById('langCurrent');
  var langOther = document.getElementById('langOther');

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(function (node) {
      var value = t(node.getAttribute('data-i18n'), lang);
      if (value === null) return;
      if (value.indexOf('<') !== -1) { node.innerHTML = value; }
      else { node.textContent = value; }
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(function (node) {
      node.getAttribute('data-i18n-attr').split('|').forEach(function (pair) {
        var parts = pair.split(':');
        var value = t(parts[1], lang);
        if (value !== null) node.setAttribute(parts[0], value);
      });
    });

    if (langCurrent) langCurrent.textContent = lang.toUpperCase();
    if (langOther) langOther.textContent = lang === 'es' ? '/ EN' : '/ ES';

    syncThemeLabel();
    syncLegacyLabel();
    try { localStorage.setItem('drg-lang', lang); } catch (e) {}
  }

  if (langToggle) {
    langToggle.addEventListener('click', function () {
      einkRefresh();
      applyLanguage(currentLang === 'es' ? 'en' : 'es');
    });
  }

  /* ======================================================================
     TEMA (papel / tinta invertida)
     ====================================================================== */
  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = document.getElementById('themeLabel');
  var themeGlyph = document.getElementById('themeGlyph');

  function syncThemeLabel() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (themeLabel) themeLabel.textContent = t(dark ? 'ui.themeInk' : 'ui.themePaper', currentLang);
    if (themeGlyph) themeGlyph.textContent = dark ? '◑' : '◐';
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(dark));
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    syncThemeLabel();
    try { localStorage.setItem('drg-theme', theme); } catch (e) {}
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      einkRefresh();
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      applyTheme(dark ? 'paper' : 'dark');
    });
  }

  /* ======================================================================
     ETAPA AUDIOVISUAL (mostrar / ocultar)
     ====================================================================== */
  var legacyToggle = document.getElementById('legacyToggle');
  var legacyTimeline = document.getElementById('legacyTimeline');
  var legacyToggleLabel = document.getElementById('legacyToggleLabel');

  function syncLegacyLabel() {
    if (!legacyToggle || !legacyToggleLabel) return;
    var open = legacyToggle.getAttribute('aria-expanded') === 'true';
    legacyToggleLabel.textContent = t(open ? 'exp.legacyHide' : 'exp.legacyShow', currentLang);
  }

  if (legacyToggle && legacyTimeline) {
    legacyToggle.addEventListener('click', function () {
      var open = legacyToggle.getAttribute('aria-expanded') === 'true';
      legacyToggle.setAttribute('aria-expanded', String(!open));
      legacyTimeline.hidden = open;
      syncLegacyLabel();
      einkRefresh();
      if (!open) {
        legacyTimeline.querySelectorAll('.reveal').forEach(function (n) { n.classList.add('is-visible'); });
      }
    });
  }

  /* ======================================================================
     COPIAR CORREO
     ====================================================================== */
  var copyBtn = document.getElementById('copyEmailBtn');
  var copyFeedback = document.getElementById('copyFeedback');
  var EMAIL = 'dromang5@gmail.com';

  function showFeedback(key) {
    if (!copyFeedback) return;
    copyFeedback.textContent = t(key, currentLang);
    window.setTimeout(function () { copyFeedback.textContent = ''; }, 4000);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL)
          .then(function () { showFeedback('contact.copied'); })
          .catch(function () { showFeedback('contact.copyFail'); });
      } else {
        showFeedback('contact.copyFail');
      }
    });
  }

  /* ======================================================================
     IMPRIMIR / GUARDAR COMO PDF
     ====================================================================== */
  var printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      if (legacyTimeline) legacyTimeline.hidden = false;
      if (legacyToggle) { legacyToggle.setAttribute('aria-expanded', 'true'); syncLegacyLabel(); }
      window.print();
    });
  }

  /* ======================================================================
     PROGRESO DE LECTURA + POSICIÓN (indicador tipo lector electrónico)
     ====================================================================== */
  var barFill = document.getElementById('readingBarFill');
  var locatorInk = document.getElementById('locatorInk');
  var locatorPct = document.getElementById('locatorPct');
  var locatorPos = document.getElementById('locatorPos');
  var TOTAL_LOC = 1480;
  var ticking = false;

  function updateProgress() {
    var doc = document.documentElement;
    var scrollable = doc.scrollHeight - window.innerHeight;
    var ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    var pct = Math.round(ratio * 100);

    if (barFill) barFill.style.width = pct + '%';
    if (locatorInk) locatorInk.style.width = pct + '%';
    if (locatorPct) locatorPct.textContent = pct + '%';
    if (locatorPos) locatorPos.textContent = String(Math.max(1, Math.round(ratio * TOTAL_LOC)));
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(updateProgress); }
  }, { passive: true });

  /* ======================================================================
     REVELADO AL SCROLL
     ====================================================================== */
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: .08 });

    document.querySelectorAll('.reveal').forEach(function (n) { revealObserver.observe(n); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (n) { n.classList.add('is-visible'); });
  }

  /* ======================================================================
     CAPÍTULO ACTIVO EN LA NAVEGACIÓN
     ====================================================================== */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('nav-link--current', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ======================================================================
     ARRANQUE
     ====================================================================== */
  var savedLang = null;
  var savedTheme = null;
  try {
    savedLang = localStorage.getItem('drg-lang');
    savedTheme = localStorage.getItem('drg-theme');
  } catch (e) {}

  if (!savedLang && (navigator.language || '').toLowerCase().indexOf('es') !== 0) savedLang = 'en';
  if (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches) savedTheme = 'dark';

  applyTheme(savedTheme === 'dark' ? 'dark' : 'paper');
  applyLanguage(savedLang === 'en' ? 'en' : 'es');

  var yearNode = document.getElementById('year');
  if (yearNode) yearNode.textContent = String(new Date().getFullYear());

  updateProgress();
})(window);
