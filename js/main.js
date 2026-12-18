/**
 * 明日方舟爱好者兴趣网页 —— 交互脚本
 */
(function () {
  'use strict';

  /* ============ 主题符号绘制（供粒子采样） ============ */
  // 源石结晶符号：菱形晶体 + 切面 + 外环
  function drawOriginium(c, w, h) {
    var cx = w / 2, cy = h / 2;
    var R = Math.min(w, h) * 0.42;
    c.save();
    c.translate(cx, cy);
    c.strokeStyle = '#fff';
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.lineWidth = Math.max(3, R * 0.075);
    c.lineJoin = 'round';

    // 外菱形
    c.beginPath();
    c.moveTo(0, -R); c.lineTo(R * 0.72, 0);
    c.lineTo(0, R); c.lineTo(-R * 0.72, 0);
    c.closePath(); c.stroke(); c.fill();

    // 内部切面
    c.lineWidth = Math.max(2, R * 0.055);
    c.beginPath();
    c.moveTo(0, -R); c.lineTo(0, R);
    c.moveTo(-R * 0.72, 0); c.lineTo(R * 0.72, 0);
    c.moveTo(0, -R); c.lineTo(-R * 0.36, 0); c.lineTo(0, R);
    c.moveTo(0, -R); c.lineTo(R * 0.36, 0); c.lineTo(0, R);
    c.stroke();

    // 外部光环弧
    c.lineWidth = Math.max(2, R * 0.04);
    c.beginPath();
    c.arc(0, 0, R * 1.16, -0.35, 1.15);
    c.arc(0, 0, R * 1.16, 1.95, 3.45);
    c.stroke();
    c.restore();
  }

  // 罗德岛风格圆形徽记（分隔区大符号）
  function drawRhodesEmblem(c, w, h) {
    var cx = w / 2, cy = h / 2;
    var R = Math.min(w, h) * 0.4;
    c.save();
    c.translate(cx, cy);
    c.strokeStyle = '#fff';
    c.lineWidth = Math.max(2, R * 0.018);

    c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(0, 0, R * 0.86, 0, Math.PI * 2); c.stroke();

    // 中央菱形
    c.lineWidth = Math.max(2, R * 0.03);
    c.beginPath();
    c.moveTo(0, -R * 0.55); c.lineTo(R * 0.42, 0);
    c.lineTo(0, R * 0.55); c.lineTo(-R * 0.42, 0);
    c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(0, -R * 0.55); c.lineTo(0, R * 0.55); c.stroke();

    // 放射刻度
    c.lineWidth = Math.max(1.5, R * 0.014);
    for (var i = 0; i < 24; i++) {
      var a = (i / 24) * Math.PI * 2;
      var r1 = R * 0.9, r2 = R * (i % 6 === 0 ? 0.99 : 0.95);
      c.beginPath();
      c.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      c.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      c.stroke();
    }
    c.restore();
  }

  /* ============ 粒子实例管理 ============ */
  var instances = [];
  function createParticles() {
    // 主题字：明日方舟
    var titleCanvas = document.getElementById('particle-title');
    if (titleCanvas) {
      var titleW = titleCanvas.clientWidth;
      var isMobile = window.innerWidth <= 560;
      var title = new ParticleText(titleCanvas, {
        gap: isMobile ? 4 : 4,
        particleSize: isMobile ? 1.3 : 1.6,
        fontSize: isMobile ? 66 : Math.min(128, Math.round(titleW / 7.4)),
        fontWeight: 900,
        letterSpacing: isMobile ? 2 : 8,
        ease: 0.07,
        mouseRadius: 120,
        origin: 'random',
        wobble: 0.3,
        color: function (x, y, tx) {
          var t = tx / titleCanvas.clientWidth;
          // 两端冷白，中间过渡到源石橙
          var d = Math.abs(t - 0.5) * 2;
          var mix = 1 - Math.pow(d, 2);
          var r = Math.round(232 + (232 - 232) * mix);
          var g = Math.round(229 - (229 - 101) * mix * 0.85);
          var b = Math.round(223 - (223 - 60) * mix * 0.9);
          return 'rgb(' + r + ',' + g + ',' + b + ')';
        }
      });
      title.setText('明日方舟');
      title.start();
      // 粒子汇聚后移除占位文字
      var fallback = document.querySelector('.hero-title-fallback');
      if (fallback) setTimeout(function () { fallback.style.display = 'none'; }, 900);
      instances.push({ el: titleCanvas, obj: title, type: 'title' });
    }

    // 主题符号：源石结晶
    var symCanvas = document.getElementById('particle-symbol');
    if (symCanvas) {
      var sym = new ParticleText(symCanvas, {
        gap: 3,
        particleSize: 1.5,
        color: function (x, y, tx, ty) {
          return Math.random() > 0.82 ? '#e8613c' : '#d8d5cf';
        },
        ease: 0.09, mouseRadius: 90, origin: 'center', wobble: 0.5
      });
      sym.setSymbol(drawOriginium);
      sym.start();
      instances.push({ el: symCanvas, obj: sym, type: 'originium' });
    }

    // 罗德岛徽记（分隔区）
    var emblemCanvas = document.getElementById('particle-emblem');
    if (emblemCanvas) {
      var emblem = new ParticleText(emblemCanvas, {
        gap: 4, particleSize: 1.5,
        color: 'rgba(224,222,216,0.75)',
        ease: 0.06, mouseRadius: 130, origin: 'center', wobble: 0.7
      });
      emblem.setSymbol(drawRhodesEmblem);
      emblem.start();
      instances.push({ el: emblemCanvas, obj: emblem, type: 'emblem' });
    }

    // 片尾粒子字
    var endCanvas = document.getElementById('particle-end');
    if (endCanvas) {
      var endp = new ParticleText(endCanvas, {
        gap: 5, particleSize: 1.6, fontSize: 92, fontWeight: 900,
        letterSpacing: 6, color: '#e4e1db',
        ease: 0.06, mouseRadius: 140, origin: 'bottom', wobble: 0.4
      });
      endp.setText('RHODES ISLAND');
      endp.start();
      instances.push({ el: endCanvas, obj: endp, type: 'end' });
    }
  }

  function rebuildParticles() {
    instances.forEach(function (ins) {
      ins.obj.resize();
      if (ins.type === 'title') ins.obj.setText('明日方舟');
      else if (ins.type === 'originium') ins.obj.setSymbol(drawOriginium);
      else if (ins.type === 'emblem') ins.obj.setSymbol(drawRhodesEmblem);
      else if (ins.type === 'end') ins.obj.setText('RHODES ISLAND');
    });
  }

  /* ============ 滚动进场动画 ============ */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 90) + 'ms';
      io.observe(el);
    });
  }

  /* ============ 导航交互 ============ */
  function initNav() {
    var header = document.getElementById('site-header');
    var links = document.querySelectorAll('.nav-link');
    var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

    function onScroll() {
      if (header) header.classList.toggle('scrolled', window.scrollY > 40);
      var cur = '';
      sections.forEach(function (s) {
        if (window.scrollY >= s.offsetTop - 160) cur = s.id;
      });
      links.forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('href') === '#' + cur);
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 平滑滚动
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href');
        if (href && href.charAt(0) === '#') {
          var target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            window.scrollTo({ top: target.offsetTop - 70, behavior: 'smooth' });
          }
        }
      });
    });

    var menuBtn = document.getElementById('menu-toggle');
    var nav = document.getElementById('main-nav');
    if (menuBtn && nav) {
      menuBtn.addEventListener('click', function () {
        nav.classList.toggle('open');
        menuBtn.classList.toggle('active');
      });
    }
  }

  /* ============ Hero 视差 ============ */
  function initParallax() {
    var bg = document.querySelector('.hero-bg');
    if (!bg) return;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y < window.innerHeight * 1.2) bg.style.transform = 'translate3d(0,' + (y * 0.35) + 'px,0) scale(1.08)';
    }, { passive: true });
  }

  /* ============ 世界观卡片切换（可选大图预览） ============ */
  function initWorldCards() {
    var cards = document.querySelectorAll('.world-card');
    cards.forEach(function (card) {
      card.addEventListener('mouseenter', function () { card.classList.add('hover'); });
      card.addEventListener('mouseleave', function () { card.classList.remove('hover'); });
    });
  }

  /* ============ 启动 ============ */
  function boot() {
    createParticles();
    initReveal();
    initNav();
    initParallax();
    initWorldCards();

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(rebuildParticles, 250);
    });
    // 字体就绪后重建，保证中文采样准确
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { setTimeout(rebuildParticles, 100); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
