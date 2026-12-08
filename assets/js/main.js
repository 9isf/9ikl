(function () {
  'use strict';

  var header = document.getElementById('siteHeader');
  var nav = document.getElementById('siteNav');
  var toggle = document.getElementById('navToggle');

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.innerHTML = open
        ? '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>'
        : '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 复制微信号
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 2200);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-copy]');
    if (!el) return;
    var text = el.getAttribute('data-copy');
    var done = function () { showToast('微信号已复制：' + text); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  });
  function fallbackCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); cb(); } catch (err) { showToast('请手动复制微信号：' + text); }
    document.body.removeChild(ta);
  }

  // 相册筛选
  var photoFilter = document.getElementById('photoFilter');
  if (photoFilter) {
    var galleryItems = Array.prototype.slice.call(document.querySelectorAll('#galleryGrid .gallery-item'));
    var empty = document.getElementById('galleryEmpty');
    photoFilter.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;
      Array.prototype.forEach.call(photoFilter.querySelectorAll('.filter-btn'), function (b) {
        b.classList.toggle('is-active', b === btn);
      });
      var f = btn.getAttribute('data-filter');
      var shown = 0;
      galleryItems.forEach(function (item) {
        var ok = f === 'all' || item.getAttribute('data-cat') === f;
        item.hidden = !ok;
        if (ok) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    });
  }

  // 动态筛选
  var newsFilter = document.getElementById('newsFilter');
  if (newsFilter) {
    var newsItems = Array.prototype.slice.call(document.querySelectorAll('#newsList .news-list-item'));
    var newsEmpty = document.getElementById('newsEmpty');
    newsFilter.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;
      Array.prototype.forEach.call(newsFilter.querySelectorAll('.filter-btn'), function (b) {
        b.classList.toggle('is-active', b === btn);
      });
      var f = btn.getAttribute('data-filter');
      var shown = 0;
      newsItems.forEach(function (item) {
        var ok = f === 'all' || item.getAttribute('data-type') === f;
        item.hidden = !ok;
        if (ok) shown++;
      });
      if (newsEmpty) newsEmpty.hidden = shown !== 0;
    });
  }

  // 图片灯箱
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img');
    var lbTitle = lb.querySelector('figcaption strong');
    var lbDesc = lb.querySelector('figcaption small');
    var current = [];
    var index = 0;

    function visibleItems() {
      return Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]')).filter(function (el) {
        return !el.hidden && el.offsetParent !== null;
      });
    }
    function open(el) {
      current = visibleItems();
      index = current.indexOf(el);
      if (index < 0) index = 0;
      render();
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
    }
    function render() {
      var el = current[index];
      if (!el) return;
      lbImg.src = el.getAttribute('href');
      lbImg.alt = el.getAttribute('data-title') || '';
      lbTitle.textContent = el.getAttribute('data-title') || '';
      lbDesc.textContent = el.getAttribute('data-desc') || '';
    }
    function close() {
      lb.hidden = true;
      lbImg.src = '';
      document.body.style.overflow = '';
    }
    function move(step) {
      if (!current.length) return;
      index = (index + step + current.length) % current.length;
      render();
    }
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-lightbox]');
      if (el) { e.preventDefault(); open(el); }
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { move(-1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { move(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    });
  }

  // 视频
  document.addEventListener('click', function (e) {
    var card = e.target.closest('[data-video]');
    if (!card) return;
    var url = card.getAttribute('data-video');
    if (/\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
      var mask = document.createElement('div');
      mask.className = 'lightbox';
      mask.innerHTML = '<button class="lb-close" aria-label="关闭"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button><video src="' + url + '" controls autoplay playsinline style="max-width:min(1000px,90vw);max-height:80vh;background:#000"></video>';
      document.body.appendChild(mask);
      document.body.style.overflow = 'hidden';
      var closeVideo = function () {
        document.body.removeChild(mask);
        document.body.style.overflow = '';
      };
      mask.querySelector('.lb-close').addEventListener('click', closeVideo);
      mask.addEventListener('click', function (ev) { if (ev.target === mask) closeVideo(); });
    } else {
      window.open(url, '_blank', 'noopener');
    }
  });

  // 滚动出现
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var targets = document.querySelectorAll('.section-head, .facility-card, .news-card, .photo-card, .gallery-item, .traffic-card');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    Array.prototype.forEach.call(targets, function (t) {
      t.classList.add('reveal');
      io.observe(t);
    });
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (t) {
        if (t.getBoundingClientRect().top < window.innerHeight) t.classList.add('is-in');
      });
    }, 60);
  }
})();
