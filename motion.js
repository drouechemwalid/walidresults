// walidresults.com · scroll animations (GSAP, local files). Every start state is set here, so without JS the page is complete.
(function () {
  if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement, $ = function (s, c) { return gsap.utils.toArray(s, c); }, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  root.classList.add('anim');
  var CH = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789#%&?';
  // site.js fades these in with a CSS transition: take them over so the two never fight
  function own(els) { els.forEach(function (e) { e.classList.remove('fx'); }); return els; }

  /* 1 · titles decode themselves, word by word */
  var lines = $('.hero h1 > span, .head h1 > span').filter(function (l) { return l.offsetParent; }), low = 'abcdefghkmnoprsuvxyz0123456789';   // only the language on screen
  gsap.set('.hero h1, .head h1', { opacity: 0 });
  // word widths need the real font; a slow connection never waits more than 1.2 s
  Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1200); })]).then(function () { gsap.set('.hero h1, .head h1', { clearProps: 'opacity' }); lines.forEach(decode); });
  function decode(line) {
    var sp = SplitText.create(line, { type: 'words', wordsClass: 'w90', aria: 'none' }), left = sp.words.length;
    sp.words.forEach(function (w) { w.style.width = w.offsetWidth + 'px'; });   // measured first: lines never jump
    sp.words.forEach(function (w, i) {
      var txt = w.textContent;
      w.textContent = txt.replace(/[^\s.,]/g, function () { return low[Math.random() * low.length | 0]; });
      gsap.fromTo(w, { opacity: .3 }, { opacity: 1, duration: .55 + i * .13, ease: 'none', scrambleText: { text: txt, chars: low, speed: .7, revealDelay: .2 + i * .1 }, onComplete: function () { if (!--left) sp.revert(); } });
    });
  }

  /* 2 · hero: viewfinder closes, then each problem becomes a result */
  var chips = $('.hchip');
  if (chips.length) {
    chips.forEach(function (c) { c.classList.add('bad'); }); gsap.set(chips, { opacity: 0 }); gsap.set('.focus', { opacity: 0 });
    var tl = gsap.timeline({ delay: .5, scrollTrigger: { trigger: '.mefig', start: 'top 60%', once: true } })   // phone: the photo is below the title, so wait for it
      .fromTo('.focus', { scale: 1.35, opacity: 0 }, { scale: 1, opacity: 1, duration: .8, ease: 'expo.out' })
      .to('.focus', { opacity: .25, duration: .09, repeat: 3, yoyo: true })
      .fromTo(chips, { opacity: 0, scale: .8, rotation: function (i) { return [-9, 7, -6][i]; }, y: function (i) { return [-16, 14, 18][i]; } }, { opacity: 1, scale: 1, duration: .6, stagger: .12, ease: 'back.out(1.8)' }, '-=.2')
      .to(chips, { x: '+=5', rotation: '+=2', duration: .07, repeat: 11, yoyo: true, ease: 'none', stagger: .03 })
      .add('fix', '+=.7');
    chips.forEach(function (c, i) {
      tl.to(c, { x: 0, y: 0, rotation: 0, duration: .8, ease: 'expo.out', onStart: function () {
        c.classList.remove('bad');
        $('.ha > span', c).forEach(function (s) { gsap.to(s, { duration: .7, scrambleText: { text: s.textContent, chars: CH, speed: .7 } }); });
      } }, 'fix+=' + i * .45);
    });
    if (fine) {                                           // the chips float at different depths
      var fig = document.querySelector('.mefig'), mv = chips.map(function (c) { return [gsap.quickTo(c, 'xPercent', { duration: .8, ease: 'power3' }), gsap.quickTo(c, 'yPercent', { duration: .8, ease: 'power3' })]; });
      document.querySelector('.hero').addEventListener('pointermove', function (e) {
        var r = fig.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / innerWidth, y = (e.clientY - r.top - r.height / 2) / innerHeight;
        mv.forEach(function (m, i) { var k = [14, -20, 24][i]; m[0](x * k); m[1](y * k * 2); });
      });
    }
  }

  /* 3 · the 90 %: scroll takes the camera down through the rooms */
  var sec = document.querySelector('.s90');
  if (sec) {
    var steps = $('.s90-step'), num = document.getElementById('s90n'), img = sec.querySelector('img'), cv = sec.querySelector('canvas'), ctx = cv.getContext('2d');
    var KEY = [1, 12, 21, 30, 39, 48, 57, 66, 81], N = 81, frames = [], cur = 1, want = 1, now = 1, pos = 0, mid = [], shown = { v: 10 }, active = -1;
    var src = function (i) { return 's90/s' + String(i).padStart(3, '0') + '.webp'; };
    var ok = function (i) { var f = frames[i]; return f && f.complete && f.naturalWidth; };
    function draw() {
      var i = cur, d = 0;
      while (!ok(i) && d < N) { d++; i = ok(cur - d) ? cur - d : cur + d; }   // slow connection: nearest frame already here
      if (!ok(i)) return;
      if (cv.hidden) { cv.hidden = false; cv.width = 880; cv.height = 1100; img.style.visibility = 'hidden'; }
      ctx.clearRect(0, 0, 880, 1100); ctx.drawImage(frames[i], 0, 0, 880, 1100);
    }
    function load() {
      var order = KEY.slice(); for (var i = 1; i <= N; i++) if (order.indexOf(i) < 0) order.push(i);   // the rooms first, then the moves between them
      order.forEach(function (i) { var m = new Image(); m.decoding = 'async'; m.onload = draw; m.src = src(i); frames[i] = m; });
    }
    function measure() { mid = steps.map(function (s) { var r = s.getBoundingClientRect(); return r.top + scrollY + r.height / 2; }); }
    function update() {
      var y = scrollY + innerHeight * .5, k = 0;
      while (k < mid.length - 1 && y > mid[k + 1]) k++;
      var p = k < mid.length - 1 ? gsap.utils.clamp(0, 1, (y - mid[k]) / (mid[k + 1] - mid[k])) : 0;
      p = gsap.utils.clamp(0, 1, (p - .18) / .64); p = p * p * (3 - 2 * p);            // the camera rests in each room
      pos = k + p; want = k < mid.length - 1 ? KEY[k] + (KEY[k + 1] - KEY[k]) * p : N;
      var a = Math.round(pos);
      if (a !== active) {
        active = a; steps.forEach(function (s, i) { s.classList.toggle('on', i === a); });
        gsap.to(shown, { v: Math.min(100, 10 + a * 90 / (steps.length - 2)), duration: .7, overwrite: true, onUpdate: function () { num.textContent = Math.round(shown.v); } });
      }
    }
    num.textContent = 10; img.src = src(1);
    ScrollTrigger.create({ trigger: sec, start: 'top bottom+=900', once: true, onEnter: load });
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onUpdate: update, onRefresh: function () { measure(); update(); } });
    gsap.ticker.add(function () { now += (want - now) * .16; var i = Math.round(now); if (i !== cur) { cur = i; draw(); } });
  }

  /* 4 · sentences light up while you scroll */
  own($('.story-me blockquote, .about h2')).forEach(function (el) {
    var words = []; $(':scope > span', el).forEach(function (s) { words.push(SplitText.create(s, { type: 'words', aria: 'none' }).words); });
    words.forEach(function (w) { gsap.fromTo(w, { opacity: .13 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 50%', scrub: true } }); });
  });
  own($('.results h2, .story-me h2, .decode h2, .faq h2, .final h2')).forEach(function (h) {
    gsap.from(h, { y: 40, opacity: 0, filter: 'blur(8px)', duration: 1.1, ease: 'expo.out', clearProps: 'all', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* 5 · result cards stand up one after the other, then follow the mouse */
  own($('.rcard')).forEach(function (c, i) {
    c.classList.remove('seen');
    gsap.from(c, { rotationX: -42, y: 90, opacity: 0, transformOrigin: '50% 100%', duration: 1.1, delay: i % 3 * .12, ease: 'expo.out', scrollTrigger: { trigger: c.parentNode, start: 'top ' + (i < 3 ? 80 : 45) + '%', onEnter: function () { c.classList.add('seen'); } } });
  });
  function tilt(els, max) {
    if (fine) els.forEach(function (c) {
      var rx = gsap.quickTo(c, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(c, 'rotationY', { duration: .6, ease: 'power3' });
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * max); rx((.5 - (e.clientY - r.top) / r.height) * max); });
      c.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });
  }
  $('.rcard, .steps li, .faq details').forEach(function (c) {
    var l = document.createElement('span'); l.className = 'lit'; c.appendChild(l);
    c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); });
  });

  /* 6 · portfolio photos open like a shutter and slide behind their frame */
  own($('.block')).forEach(function (b, i) {
    var p = document.createElement('i'); p.className = 'par'; b.prepend(p); p.appendChild(b.querySelector('img'));
    gsap.fromTo(p, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo(b, { clipPath: i % 2 ? 'inset(0% 0% 0% 100% round 28px)' : 'inset(0% 100% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: b, start: 'top 85%' } });
  });

  /* 7 · the light runs through the four steps of the method */
  $('.steps li').forEach(function (li) {
    var r = document.createElement('span'); r.className = 'run'; li.appendChild(r);
    gsap.from(r, { scaleX: 0, ease: 'none', scrollTrigger: { trigger: li, start: 'top 80%', end: 'top 45%', scrub: true } });
  });

  /* 8 · video covers and films swing up into place */
  var cols = innerWidth > 900 ? 3 : 2, reels = own($('.reel'));
  reels.forEach(function (a, i) {
    var x = i % cols - (cols - 1) / 2;
    gsap.fromTo(a, { rotationX: 34, rotationY: x * -26, y: 110, opacity: 0 }, { rotationX: 0, rotationY: 0, y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: a.parentNode, start: 'top ' + (98 - (i / cols | 0) * 60) + '%', end: '+=' + innerHeight * .5, scrub: .6 } });
  });
  tilt($('.rcard'), 9); tilt($('.reel .rframe'), 12);
  own($('.filmgroup figure')).forEach(function (f) {
    gsap.fromTo(f.querySelector('video'), { rotationX: 24, scale: .9, transformPerspective: 1200 }, { rotationX: 0, scale: 1, ease: 'none', clearProps: 'transform', scrollTrigger: { trigger: f, start: 'top 98%', end: 'top 40%', scrub: true, once: true } });
  });

  // another language or an opened story changes heights
  document.querySelector('.lang').addEventListener('click', function () { ScrollTrigger.refresh(); });
  document.addEventListener('toggle', function () { ScrollTrigger.refresh(); }, true);
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
