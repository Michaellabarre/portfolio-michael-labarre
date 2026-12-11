/* =========================================================
   Michael Heritiana Labarre — Portfolio
   Interactions : menu mobile accessible + année du pied de page
   ========================================================= */

(function () {
  'use strict';

  var year = document.getElementById('year');
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('navlinks');
  if (!toggle || !menu) {
    return;
  }

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.dataset.open = String(open);
  }

  toggle.addEventListener('click', function () {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  menu.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      setOpen(false);
    }
  });

  document.addEventListener('click', function (event) {
    if (!toggle.contains(event.target) && !menu.contains(event.target)) {
      setOpen(false);
    }
  });

  setOpen(false);
})();
