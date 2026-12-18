/**
 * ParticleText —— 轻量粒子文字 / 粒子符号引擎
 * 把任意文字或 Canvas 绘制内容采样成粒子，支持入场汇聚、鼠标交互、呼吸浮动。
 * 纯原生实现，无第三方依赖。
 */
(function (global) {
  'use strict';

  var DEFAULTS = {
    gap: 4,                 // 采样间隔（像素），越小粒子越密
    particleSize: 1.5,      // 粒子半径
    color: '#e8e5df',       // 粒子颜色：字符串 或 (x,y,tx,ty)=>颜色
    ease: 0.075,            // 回弹系数
    friction: 0.82,         // 摩擦力
    mouseRadius: 110,       // 鼠标影响半径
    mouseForce: 0.9,        // 鼠标斥力
    origin: 'random',       // 入场起点：random | center | bottom | top
    wobble: 0.35,           // 静止时的呼吸浮动幅度
    alpha: 1,
    dpr: 1
  };

  function ParticleText(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.options = Object.assign({}, DEFAULTS, options || {});
    this.particles = [];
    this.mouse = { x: -9999, y: -9999, active: false };
    this.running = false;
    this.time = 0;
    this._onMove = this._onMove.bind(this);
    this._onLeave = this._onLeave.bind(this);
    this._loop = this._loop.bind(this);
    this._bindEvents();
    this.resize();
  }

  ParticleText.prototype._bindEvents = function () {
    this.canvas.addEventListener('mousemove', this._onMove, { passive: true });
    this.canvas.addEventListener('mouseleave', this._onLeave, { passive: true });
    this.canvas.addEventListener('touchmove', function (e) {
      if (e.touches[0]) this._setMouse(e.touches[0].clientX, e.touches[0].clientY);
    }.bind(this), { passive: true });
    this.canvas.addEventListener('touchend', this._onLeave, { passive: true });
  };

  ParticleText.prototype._onMove = function (e) { this._setMouse(e.clientX, e.clientY); };
  ParticleText.prototype._onLeave = function () { this.mouse.active = false; };

  ParticleText.prototype._setMouse = function (cx, cy) {
    var r = this.canvas.getBoundingClientRect();
    this.mouse.x = cx - r.left;
    this.mouse.y = cy - r.top;
    this.mouse.active = true;
  };

  /** 按 CSS 尺寸设置画布，并处理高清屏 */
  ParticleText.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    this.w = Math.max(1, Math.round(rect.width));
    this.h = Math.max(1, Math.round(rect.height));
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.options.dpr = dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  /**
   * 通用采样：把绘制内容转成粒子
   * @param drawFn  function(ctx, w, h) 在离屏画布上绘制要粒子化的内容
   */
  ParticleText.prototype._sample = function (drawFn) {
    var o = this.options;
    var off = document.createElement('canvas');
    off.width = this.w;
    off.height = this.h;
    var c = off.getContext('2d', { willReadFrequently: true });
    c.clearRect(0, 0, this.w, this.h);
    drawFn(c, this.w, this.h);

    var data = c.getImageData(0, 0, this.w, this.h).data;
    var particles = [];
    var gap = Math.max(2, o.gap);
    for (var y = 0; y < this.h; y += gap) {
      for (var x = 0; x < this.w; x += gap) {
        var idx = (y * this.w + x) * 4;
        if (data[idx + 3] > 120) {
          particles.push(this._createParticle(x, y));
        }
      }
    }
    this.particles = particles;
    return particles;
  };

  ParticleText.prototype._createParticle = function (tx, ty) {
    var o = this.options;
    var px, py;
    switch (o.origin) {
      case 'center': px = this.w / 2 + (Math.random() - 0.5) * 40; py = this.h / 2 + (Math.random() - 0.5) * 40; break;
      case 'bottom':  px = tx + (Math.random() - 0.5) * 60; py = this.h + 30 + Math.random() * 120; break;
      case 'top':     px = tx + (Math.random() - 0.5) * 60; py = -30 - Math.random() * 120; break;
      default:        px = Math.random() * this.w; py = Math.random() * this.h;
    }
    var color = typeof o.color === 'function' ? o.color(px, py, tx, ty) : o.color;
    return {
      x: px, y: py, tx: tx, ty: ty,
      vx: 0, vy: 0,
      size: o.particleSize * (0.7 + Math.random() * 0.6),
      color: color,
      phase: Math.random() * Math.PI * 2,
      delay: Math.random() * 18
    };
  };

  /** 用文字生成粒子 */
  ParticleText.prototype.setText = function (text, opts) {
    var o = Object.assign({}, this.options, opts || {});
    var self = this;
    if (opts) Object.assign(this.options, opts);
    this._sample(function (c, w, h) {
      var fs = o.fontSize || Math.min(h * 0.9, 160);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = (o.fontWeight || 800) + ' ' + fs + 'px ' + (o.fontFamily || '"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif');
      if (o.letterSpacing) {
        // 简易字间距：逐字绘制
        var chars = String(text).split('');
        var widths = chars.map(function (ch) { return c.measureText(ch).width; });
        var total = widths.reduce(function (a, b) { return a + b; }, 0) + o.letterSpacing * (chars.length - 1);
        var cx = w / 2 - total / 2;
        chars.forEach(function (ch, i) {
          c.textAlign = 'left';
          c.fillText(ch, cx, h / 2);
          cx += widths[i] + o.letterSpacing;
        });
      } else {
        c.fillText(String(text), w / 2, h / 2);
      }
    });
    return this;
  };

  /** 用自定义绘制函数生成粒子（用于主题符号） */
  ParticleText.prototype.setSymbol = function (drawFn, opts) {
    if (opts) Object.assign(this.options, opts);
    this._sample(drawFn);
    return this;
  };

  ParticleText.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    this._loop();
  };

  ParticleText.prototype.stop = function () { this.running = false; };

  ParticleText.prototype._loop = function () {
    if (!this.running) return;
    this._render();
    this._raf = requestAnimationFrame(this._loop);
  };

  ParticleText.prototype._render = function () {
    var ctx = this.ctx, o = this.options, m = this.mouse;
    ctx.clearRect(0, 0, this.w, this.h);
    this.time += 0.016;

    for (var i = 0; i < this.particles.length; i++) {
      var p = this.particles[i];

      // 入场延迟
      if (p.delay > 0) { p.delay -= 1; continue; }

      // 鼠标斥力
      if (m.active) {
        var dx = p.x - m.x, dy = p.y - m.y;
        var dist2 = dx * dx + dy * dy;
        var r2 = o.mouseRadius * o.mouseRadius;
        if (dist2 < r2 && dist2 > 0.01) {
          var dist = Math.sqrt(dist2);
          var force = (1 - dist / o.mouseRadius) * o.mouseForce;
          p.vx += (dx / dist) * force * 3;
          p.vy += (dy / dist) * force * 3;
        }
      }

      // 向目标回弹 + 呼吸浮动
      var wob = Math.sin(this.time * 1.3 + p.phase) * o.wobble;
      p.vx += (p.tx - p.x) * o.ease;
      p.vy += (p.ty + wob - p.y) * o.ease;
      p.vx *= o.friction;
      p.vy *= o.friction;
      p.x += p.vx;
      p.y += p.vy;

      ctx.globalAlpha = o.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  ParticleText.prototype.destroy = function () {
    this.stop();
    this.canvas.removeEventListener('mousemove', this._onMove);
    this.canvas.removeEventListener('mouseleave', this._onLeave);
    this.particles = [];
  };

  global.ParticleText = ParticleText;
})(window);

