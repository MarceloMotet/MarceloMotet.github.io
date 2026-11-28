/* ==========================================================================
   Marcelo Motet · Portfolio corporativo
   Un solo archivo para las dos páginas (index.html y portfolio.html).
   Cada bloque revisa que sus elementos existan, así no falla en ninguna.
   ========================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  /* Aviso breve (reemplaza a alert) ---------------------------------------- */
  var toast = $('toast');
  var toastTimer;
  function aviso(texto) {
    if (!toast) return;
    toast.textContent = texto;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 3500);
  }

  /* Saludo (tu función saludar) ---------------------------------------------- */
  function saludar(nombre, apellido) {
    console.log('Hola ' + nombre + ' ' + apellido);
    aviso('Bienvenido ' + nombre + ' ' + apellido);
  }
  window.saludar = saludar;
  var saludarBtn = $('saludar-btn');
  if (saludarBtn) saludarBtn.addEventListener('click', function () { saludar('Ticmas', 'Academy'); });

  /* Menú móvil --------------------------------------------------------------- */
  var header = document.querySelector('.site-header');
  var menuBtn = $('menu-btn');
  var navLinks = all('.nav__link');
  function setMenu(open) {
    if (!header || !menuBtn) return;
    header.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!header.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    });
    navLinks.forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  /* Progreso de lectura y botón "subir" ----------------------------------------- */
  var progress = $('progress');
  var topBtn = $('top-btn');
  var ticking = false;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    }
    if (topBtn) topBtn.hidden = y < 600;
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  if (topBtn) topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var t = $('inicio-portfolio') || document.body;
    if (t.focus) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  });
  onScroll();

  /* Sección activa en el menú ---------------------------------------------------- */
  if ('IntersectionObserver' in window && navLinks.length) {
    var map = {};
    navLinks.forEach(function (a) {
      var h = a.getAttribute('href') || '';
      if (h.charAt(0) === '#') map[h.slice(1)] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
          map[e.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    all('main section[id]').forEach(function (s) { if (map[s.id]) spy.observe(s); });
  }

  /* Habilidades: la barra se llena al aparecer y el número cuenta ---------------------- */
  var skills = $('skills');
  if (skills) {
    var played = false;
    var play = function () {
      if (played) return;
      played = true;
      skills.classList.add('is-in');
      all('#skills .skill').forEach(function (li) {
        var out = li.querySelector('.skill__num');
        var to = Number(li.getAttribute('data-value'));
        if (!out) return;
        if (reduce) { out.textContent = to; return; }
        var t0 = null;
        var step = function (t) {
          if (t0 === null) t0 = t;
          var k = Math.min(1, (t - t0) / 900);
          out.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        };
        out.textContent = '0';
        requestAnimationFrame(step);
      });
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { play(); io.disconnect(); }
      }, { threshold: 0.3 });
      io.observe(skills);
      setTimeout(play, 4000);
    } else { play(); }
  }

  /* Auto del carnet ------------------------------------------------------------------ */
  var car = $('car');
  var road = $('road');
  if (car && road) {
    car.addEventListener('click', function () {
      var run = road.clientWidth - car.offsetWidth;
      if (car.getAttribute('data-pos') === 'left') {
        car.classList.remove('is-driving');
        car.style.transform = '';
        void car.offsetWidth;
        car.removeAttribute('data-pos');
      }
      if (reduce) { car.style.transform = 'translateX(' + (-run) + 'px)'; car.setAttribute('data-pos', 'left'); return; }
      car.classList.add('is-driving');
      requestAnimationFrame(function () { car.style.transform = 'translateX(' + (-run) + 'px)'; });
      car.setAttribute('data-pos', 'left');
    });
  }

  /* Copiar al portapapeles ------------------------------------------------------------- */
  var status = $('status');
  function seleccionar(nodo) {
    var r = document.createRange();
    r.selectNodeContents(nodo);
    var s = window.getSelection();
    s.removeAllRanges();
    s.addRange(r);
  }
  function copiar(nodo, okMsg) {
    var texto = nodo.textContent.trim();
    var ok = function () {
      aviso(okMsg || 'Copiado');
      if (status) status.textContent = 'Copiado: ' + texto;
    };
    var fail = function () {
      seleccionar(nodo);
      var m = 'Seleccioné el texto, copialo manualmente.';
      aviso(m);
      if (status) status.textContent = m;
    };
    try { navigator.clipboard.writeText(texto).then(ok, fail); } catch (e) { fail(); }
  }
  all('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var nodo = $(b.getAttribute('data-copy'));
      if (nodo) copiar(nodo);
    });
  });

  /* Formulario (tu validación, sin alert) ------------------------------------------------- */
  var formulario = $('miFormulario');
  if (formulario) {
    var campos = [
      { id: 'nombre', msg: 'Es obligatorio ingresar tu nombre' },
      { id: 'apellido', msg: 'Es obligatorio ingresar tu apellido' },
      { id: 'correo', msg: 'Es obligatorio ingresar tu correo' },
      { id: 'comentarios', msg: 'Es obligatorio ingresar tus comentarios' }
    ];
    var emailOk = function (v) {
      var at = v.indexOf('@'), dot = v.lastIndexOf('.');
      return at > 0 && v.indexOf(' ') < 0 && dot > at + 1 && dot < v.length - 1;
    };
    var setError = function (id, msg) {
      var el = $(id), err = $('err-' + id);
      err.textContent = msg;
      if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    };
    var valor = function (id) { return $(id).value.trim(); };

    campos.forEach(function (c) {
      $(c.id).addEventListener('input', function () { setError(c.id, ''); });
    });

    formulario.addEventListener('submit', function (event) {
      event.preventDefault();
      var primero = null;
      campos.forEach(function (c) {
        var v = valor(c.id), msg = '';
        if (v === '') msg = c.msg;
        else if (c.id === 'correo' && !emailOk(v)) msg = 'Ingresá un correo válido, por ejemplo nombre@dominio.com';
        setError(c.id, msg);
        if (msg && !primero) primero = c.id;
      });
      if (primero) { $(primero).focus(); return; }

      var n = valor('nombre'), a = valor('apellido'), e = valor('correo'), m = valor('comentarios');
      console.log(n + ' ' + a + ', ' + e + ', ' + m);
      var texto = 'Hola, soy ' + n + ' ' + a + ' (' + e + '). ' + m;
      $('mensaje-listo').textContent = texto;
      $('wa-link').href = 'https://api.whatsapp.com/send?phone=542613421418&text=' + encodeURIComponent(texto);
      $('resultado').hidden = false;
      campos.forEach(function (c) { $(c.id).value = ''; });
      aviso('Mensaje listo. Elegí cómo enviarlo.');
      $('resultado').scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    });

    var copiarMsg = $('copiar-mensaje');
    if (copiarMsg) copiarMsg.addEventListener('click', function () { copiar($('mensaje-listo'), 'Mensaje copiado'); });
  }
})();
