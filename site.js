document.querySelector('.lang').addEventListener('click', function () {
  var next = document.documentElement.dataset.l === 'fr' ? 'en' : 'fr';
  document.documentElement.dataset.l = next;
  document.documentElement.lang = next;
  try { localStorage.setItem('l', next); } catch (e) {}
});

document.addEventListener('click', function (e) {
  var open = document.querySelector('.viewer');
  if (open) { open.remove(); return; }
  if (e.target.tagName === 'IMG' && e.target.closest('.zoom')) {
    var v = document.createElement('div');
    v.className = 'viewer';
    var i = document.createElement('img');
    i.src = e.target.src;
    i.alt = e.target.alt;
    v.appendChild(i);
    document.body.appendChild(v);
  }
});
document.addEventListener('keydown', function (e) {
  var open = document.querySelector('.viewer');
  if (open && e.key === 'Escape') open.remove();
});

// Wide films are small on a phone held upright, so playing one opens it full screen.
document.addEventListener('play', function (e) {
  var v = e.target;
  if (!v.closest('.wide') || window.innerWidth > 760 || document.fullscreenElement || !v.requestFullscreen) return;
  v.requestFullscreen().then(function () {
    if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape');
  }).catch(function () {});
}, true);

// A big number on the home page links to marketing.html#<client>: open that story and scroll to it.
(function () {
  var id = location.hash.slice(1); if (!id) return;
  var d = document.getElementById(id);
  if (d && d.tagName === 'DETAILS') { d.open = true; setTimeout(function () { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); }
})();

// Results: totals count up when they come into view (once).
(function () {
  var els = document.querySelectorAll('.count[data-to]'); if (!els.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fmt = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      var el = e.target, to = +el.dataset.to, t0 = performance.now(), d = 1400;
      (function step(now) { var k = Math.min(1, (now - t0) / d); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }, { threshold: .4 });
  els.forEach(function (el) { el.textContent = '0'; io.observe(el); });
})();

// Scroll-in motion: sections and cards fade up once, in sequence (cheap: one IntersectionObserver, CSS does the rest).
(function () {
  if (!('IntersectionObserver' in window)) return;
  var groups = ['.rcard', '.totals li', '.steps li', '.reels a', '.blocks .block', '.story-me .cols p', '.faq details', '.brandcard', '.case', '.wall figure', '.filmgroup figure'];
  var sel = ['.results h2', '.story-me h2', '.story-me blockquote', '.about h2', '.decode h2', '.faq h2', '.final h2'];
  var all = [];
  groups.forEach(function (g) { document.querySelectorAll(g).forEach(function (el, i) { el.style.setProperty('--i', i % 6); all.push(el); }); });
  sel.forEach(function (g) { document.querySelectorAll(g).forEach(function (el) { all.push(el); }); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  all.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) { el.classList.add('fx', 'seen'); return; }   // already on screen: no flash
    el.classList.add('fx'); io.observe(el);
  });
})();

// Showcase film: a light poster until the visitor taps, then the YouTube player (privacy-enhanced domain, autoplay).
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.yt'); if (!b) return;
  var f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0&playsinline=1';
  f.title = 'YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  b.replaceWith(f);
});
// Behind-the-scenes loops: only play while on screen (saves battery and data).
(function () {
  var vids = document.querySelectorAll('.fgrid video'); if (!vids.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.play().catch(function () {}); } else { e.target.pause(); } }); }, { threshold: .25 });
  vids.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); io.observe(v); });
})();
