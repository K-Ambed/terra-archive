/**
 * 泰拉万象详情页 —— 交互脚本
 * 复用 particle-text.js：为每个词条详情页生成粒子标题与源石符号
 */
(function () {
  'use strict';

  /* 源石结晶符号绘制（与主站一致） */
  function drawOriginium(c, w, h) {
    var cx = w / 2, cy = h / 2;
    var R = Math.min(w, h) * 0.42;
    c.save();
    c.translate(cx, cy);
    c.strokeStyle = '#fff';
    c.fillStyle = 'rgba(255,255,255,0.32)';
    c.lineWidth = Math.max(3, R * 0.075);
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(0, -R); c.lineTo(R * 0.72, 0);
    c.lineTo(0, R); c.lineTo(-R * 0.72, 0);
    c.closePath(); c.stroke(); c.fill();
    c.lineWidth = Math.max(2, R * 0.055);
    c.beginPath();
    c.moveTo(0, -R); c.lineTo(0, R);
    c.moveTo(-R * 0.72, 0); c.lineTo(R * 0.72, 0);
    c.moveTo(0, -R); c.lineTo(-R * 0.36, 0); c.lineTo(0, R);
    c.moveTo(0, -R); c.lineTo(R * 0.36, 0); c.lineTo(0, R);
    c.stroke();
    c.lineWidth = Math.max(2, R * 0.04);
    c.beginPath();
    c.arc(0, 0, R * 1.16, -0.35, 1.15);
    c.arc(0, 0, R * 1.16, 1.95, 3.45);
    c.stroke();
    c.restore();
  }

  var instances = [];

  function buildParticles() {
    /* 词条粒子标题 */
    var titleCanvas = document.getElementById('d-particle-title');
    var titleText = document.body.getAttribute('data-title') || '泰拉';
    if (titleCanvas && window.ParticleText) {
      var cw = titleCanvas.clientWidth;
      var mobile = window.innerWidth <= 560;
      var pt = new ParticleText(titleCanvas, {
        gap: mobile ? 4 : 4,
        particleSize: mobile ? 1.35 : 1.7,
        fontSize: mobile ? 52 : Math.min(96, Math.round(cw / (titleText.length * 1.15))),
        fontWeight: 900,
        letterSpacing: mobile ? 4 : 12,
        ease: 0.07,
        mouseRadius: 130,
        origin: 'random',
        wobble: 0.35,
        color: function (x, y, tx) {
          var t = tx / titleCanvas.clientWidth;
          var d = Math.abs(t - 0.5) * 2;
          var mix = 1 - Math.pow(d, 2);
          var r = Math.round(232);
          var g = Math.round(229 - 128 * mix * 0.85);
          var b = Math.round(223 - 163 * mix * 0.9);
          return 'rgb(' + r + ',' + g + ',' + b + ')';
        }
      });
      pt.setText(titleText);
      pt.start();
      instances.push({ obj: pt, type: 'title', text: titleText });
      var fb = document.querySelector('.d-hero-title-fallback');
      if (fb) setTimeout(function () { fb.style.display = 'none'; }, 850);
    }

    /* 页首源石符号 */
    var sym = document.getElementById('d-particle-symbol');
    if (sym && window.ParticleText) {
      var sp = new ParticleText(sym, {
        gap: 3, particleSize: 1.4,
        color: function () { return Math.random() > 0.82 ? '#e8613c' : '#d8d5cf'; },
        ease: 0.09, mouseRadius: 80, origin: 'center', wobble: 0.6
      });
      sp.setSymbol(drawOriginium);
      sp.start();
      instances.push({ obj: sp, type: 'symbol' });
    }
  }

  function rebuild() {
    var cw = document.getElementById('d-particle-title');
    var titleText = document.body.getAttribute('data-title') || '泰拉';
    instances.forEach(function (ins) {
      ins.obj.resize();
      if (ins.type === 'title') {
        var mobile = window.innerWidth <= 560;
        ins.obj.options.fontSize = mobile ? 52 : Math.min(96, Math.round((cw ? cw.clientWidth : 900) / (titleText.length * 1.15)));
        ins.obj.setText(titleText);
      } else if (ins.type === 'symbol') {
        ins.obj.setSymbol(drawOriginium);
      }
    });
  }

  function initReveal() {
    var els = document.querySelectorAll('.d-reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function initParallax() {
    var bg = document.querySelector('.d-hero-bg');
    if (!bg) return;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y < window.innerHeight * 1.1) {
        bg.style.transform = 'translate3d(0,' + (y * 0.3) + 'px,0) scale(1.06)';
      }
    }, { passive: true });
  }

  function boot() {
    buildParticles();
    initReveal();
    initParallax();
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(rebuild, 250);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { setTimeout(rebuild, 100); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
