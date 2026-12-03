/* GT Ag Services - site behaviour. No dependencies. */
(function () {
  'use strict';

  var root = document.body;
  var track = document.querySelector('.track');
  var stage = document.querySelector('.stage');
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  /* ---------- Season journey ---------- */
  var journey = false, vh = 0, vw = 0, cur = 0, tgt = 0, running = false;

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  var STOPS = [0, 0.3, 0.62, 1];
  var PAL = {
    skyTop: ['#CBD5DD', '#A8CDE3', '#8EC3E6', '#E3C48E'],
    skyMid: ['#EEDDD2', '#CFE4EC', '#BFDFEE', '#F1D7A2'],
    skyLow: ['#F6C7A6', '#EAF1EC', '#E6F2F0', '#F9E6BC'],
    hillFar: ['#BDB6C4', '#9DB9B4', '#8CB1A6', '#C2A878'],
    hillNear: ['#A49CAD', '#7FA596', '#6B9A84', '#A98E5C'],
    tree: ['#5B5560', '#3F6B55', '#2F6148', '#6B5A32']
  };
  Object.keys(PAL).forEach(function (k) { PAL[k] = PAL[k].map(hex); });
  var FAR = hex('#8E3B22'), GRN = hex('#3A7A34');

  function mix(cols, p, alpha) {
    var i = 0;
    while (i < STOPS.length - 2 && p > STOPS[i + 1]) i++;
    var t = clamp01((p - STOPS[i]) / (STOPS[i + 1] - STOPS[i]));
    var a = cols[i], b = cols[i + 1];
    var c = [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * t); });
    return alpha == null ? 'rgb(' + c.join(',') + ')' : 'rgba(' + c.join(',') + ',' + alpha + ')';
  }

  function apply(p) {
    var s = root.style;
    var mid = ss(0.36, 0.5, p), full = ss(0.54, 0.7, p);
    s.setProperty('--p', p.toFixed(4));
    s.setProperty('--zoom', Math.pow(2.5, p).toFixed(4));
    s.setProperty('--seed', (ss(0.13, 0.25, p) * (1 - ss(0.42, 0.54, p))).toFixed(3));
    s.setProperty('--mid', mid.toFixed(3));
    s.setProperty('--full', full.toFixed(3));
    s.setProperty('--gold', ss(0.76, 0.95, p).toFixed(3));
    s.setProperty('--pivot', ss(0.46, 0.68, p).toFixed(4));
    s.setProperty('--a0', (1 - ss(0.06, 0.14, p)).toFixed(3));
    s.setProperty('--a1', (ss(0.19, 0.27, p) * (1 - ss(0.4, 0.46, p))).toFixed(3));
    s.setProperty('--a2', (ss(0.5, 0.58, p) * (1 - ss(0.7, 0.76, p))).toFixed(3));
    s.setProperty('--a3', ss(0.8, 0.88, p).toFixed(3));
    s.setProperty('--sunx', (44 + 42 * p).toFixed(2) + '%');
    s.setProperty('--suny', (55 - Math.sin(Math.PI * (0.03 + 0.92 * p)) * (vw < 640 ? 13 : 40)).toFixed(2) + '%');
    s.setProperty('--skyTop', mix(PAL.skyTop, p));
    s.setProperty('--skyMid', mix(PAL.skyMid, p));
    s.setProperty('--skyLow', mix(PAL.skyLow, p));
    s.setProperty('--haze', mix(PAL.skyLow, p, 0.92));
    s.setProperty('--hillFar', mix(PAL.hillFar, p));
    s.setProperty('--hillNear', mix(PAL.hillNear, p));
    s.setProperty('--tree', mix(PAL.tree, p));
    var g = Math.max(mid * 0.55, full);
    s.setProperty('--far', 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(FAR[k] + (GRN[k] - FAR[k]) * g); }).join(',') + ')');
    var ch = p < 0.165 ? 0 : p < 0.48 ? 1 : p < 0.78 ? 2 : 3;
    if (stage && stage.getAttribute('data-ch') !== String(ch)) stage.setAttribute('data-ch', String(ch));
  }

  function measure() {
    if (!track) return;
    var r = track.getBoundingClientRect();
    var total = r.height - stage.offsetHeight;
    tgt = journey && total > 0 ? clamp01(-r.top / total) : 0;
    var solid = r.bottom < 90 ? '1' : '0';
    if (root.getAttribute('data-solid') !== solid) root.setAttribute('data-solid', solid);
  }

  function tick() {
    var d = tgt - cur;
    if (Math.abs(d) < 0.0005) { cur = tgt; running = false; } else { cur += d * 0.14; }
    apply(cur);
    if (running) requestAnimationFrame(tick);
  }

  function onScroll() {
    measure();
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function setup() {
    vh = window.innerHeight;
    vw = document.documentElement.clientWidth;
    var reduce = reduceMQ && reduceMQ.matches;
    journey = !reduce && vh >= 420 && vh <= 1500;
    root.setAttribute('data-mode', journey ? 'journey' : 'static');
    root.style.setProperty('--mult', journey ? (vw < 640 ? 4 : 4.6) : 1);
    measure();
    cur = tgt;
    apply(cur);
  }

  function onResize() {
    var ih = window.innerHeight, iw = document.documentElement.clientWidth;
    /* ignore small height changes from mobile browser toolbars */
    if (iw !== vw || Math.abs(ih - vh) > 130) setup(); else onScroll();
  }

  if (track && stage) {
    setup();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    if (reduceMQ && reduceMQ.addEventListener) reduceMQ.addEventListener('change', setup);
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && root.getAttribute('data-mode') === 'journey') {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.setAttribute('data-in', '1'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.setAttribute('data-in', '1'); });
  }

  /* ---------- Menu ---------- */
  var btn = document.getElementById('menu-btn');
  var menu = document.getElementById('site-menu');
  function openMenu() {
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    var first = menu.querySelector('a');
    if (first) first.focus();
  }
  function closeMenu(returnFocus) {
    if (menu.hidden) return;
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (returnFocus) btn.focus();
  }
  if (btn && menu) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (menu.hidden) openMenu(); else closeMenu(false);
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(false); });
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) closeMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(true); });
    menu.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== btn) closeMenu(false);
    });
  }

  /* ---------- Enquiry form ---------- */
  var form = document.getElementById('enquiry');
  var sent = document.getElementById('form-sent');
  if (form && sent) {
    var errBox = document.getElementById('form-errors');
    var failBox = document.getElementById('form-failed');
    var submitBtn = document.getElementById('f-submit');
    var submitLabel = submitBtn.querySelector('span');
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function val(n) { return (form.elements[n].value || '').trim(); }
    function setErr(name, msg) {
      var input = form.elements[name], p = document.getElementById('f-' + name + '-e');
      if (msg) { input.setAttribute('aria-invalid', 'true'); p.textContent = msg; p.hidden = false; }
      else { input.removeAttribute('aria-invalid'); p.textContent = ''; p.hidden = true; }
    }
    function validate() {
      var errs = {};
      if (val('name').length < 2) errs.name = 'Please enter your name.';
      if (!val('email')) errs.email = 'Please enter your email address.';
      else if (!EMAIL.test(val('email'))) errs.email = 'That email address does not look right.';
      if (val('phone') && val('phone').replace(/\D/g, '').length < 8) errs.phone = 'Please check the phone number.';
      if (val('message').length < 10) errs.message = 'Please tell us a little about what you need.';
      ['name', 'email', 'phone', 'message'].forEach(function (n) { setErr(n, errs[n]); });
      return errs;
    }
    function busy(on) {
      submitBtn.disabled = on;
      submitLabel.textContent = on ? 'Sending' : 'Send enquiry';
    }
    function showSent(viaEmailApp) {
      if (viaEmailApp) {
        document.getElementById('sent-title').textContent = 'Your email app should now be open.';
        document.getElementById('sent-body').innerHTML = 'Press send there to reach the GT Ag team. If nothing opened, email <a href="mailto:grahame@gtag.com.au" style="font-weight:600">grahame@gtag.com.au</a> or call <a href="tel:+61740955570" style="font-weight:600">07 4095 5570</a>.';
      }
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    }

    form.addEventListener('input', function (e) {
      var n = e.target.name;
      if (n && e.target.getAttribute('aria-invalid') === 'true') {
        setErr(n, null);
        if (!form.querySelector('[aria-invalid="true"]')) errBox.hidden = true;
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      failBox.hidden = true;
      var errs = validate(), keys = Object.keys(errs);
      if (keys.length) {
        errBox.hidden = false;
        form.elements[keys[0]].focus();
        return;
      }
      errBox.hidden = true;
      if (val('website')) { showSent(false); return; } /* honeypot: quietly drop bots */

      var endpoint = form.getAttribute('data-endpoint');
      if (endpoint) {
        busy(true);
        fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); busy(false); form.reset(); showSent(false); })
          .catch(function () { busy(false); failBox.hidden = false; failBox.focus && failBox.setAttribute('tabindex', '-1'); failBox.focus(); });
        return;
      }
      /* No endpoint configured: hand the enquiry to the visitor's email app */
      var to = form.getAttribute('data-mailto');
      var body = 'Name: ' + val('name') +
        (val('farm') ? '\nFarm or business: ' + val('farm') : '') +
        '\nEmail: ' + val('email') +
        (val('phone') ? '\nPhone: ' + val('phone') : '') +
        '\nTopic: ' + val('topic') + '\n\n' + val('message');
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Website enquiry: ' + val('topic')) + '&body=' + encodeURIComponent(body);
      showSent(true);
    });

    document.getElementById('form-reset').addEventListener('click', function () {
      form.reset();
      sent.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  }

  /* ---------- Footer year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
