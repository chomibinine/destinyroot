/* 운명뿌리 Destiny Root — 공통 내비게이션 동작
   · 데스크톱: 드롭다운(클릭·키보드, 호버는 CSS)
   · 모바일: 햄버거 드로어 + 아코디언
   · 현재 페이지 표시, 스크롤 시 헤더 상태, 연도 표기
   의존성 없음. 모든 페이지에서 <script src=".../assets/js/nav.js" defer></script>로 불러온다. */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;

  /* ---------- 현재 경로 ---------- */
  function normalize(path) {
    var p = path.replace(/index\.html$/, '');
    if (p.length > 1 && p.charAt(p.length - 1) !== '/') {
      p = p.replace(/\.html$/, '');
    }
    return p;
  }
  var here = normalize(location.pathname);

  function linkPath(a) {
    try {
      var u = new URL(a.getAttribute('href'), location.href);
      if (u.origin !== location.origin) return null;
      return normalize(u.pathname);
    } catch (e) {
      return null;
    }
  }

  function isCurrent(a) {
    var p = linkPath(a);
    if (p === null) return false;
    if (p === '/' || p === '') return here === '/' || here === '';
    if (p === '/column') return here === '/column';
    return here === p || here.indexOf(p + '/') === 0;
  }

  /* ---------- 헤더 스크롤 상태 ---------- */
  var header = doc.querySelector('.dr-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 데스크톱 드롭다운 ---------- */
  var items = Array.prototype.slice.call(doc.querySelectorAll('.dr-gnb-item'));

  function closeAll(except) {
    items.forEach(function (item) {
      if (item === except) return;
      item.classList.remove('is-open');
      var btn = item.querySelector('.dr-gnb-btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  items.forEach(function (item) {
    var btn = item.querySelector('.dr-gnb-btn');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = item.classList.contains('is-open');
      closeAll(item);
      item.classList.toggle('is-open', !open);
      btn.setAttribute('aria-expanded', String(!open));
    });
    item.addEventListener('mouseenter', function () {
      if (window.matchMedia('(hover: hover)').matches) {
        btn.setAttribute('aria-expanded', 'true');
      }
    });
    item.addEventListener('mouseleave', function () {
      if (!item.classList.contains('is-open')) btn.setAttribute('aria-expanded', 'false');
    });
    item.addEventListener('focusout', function (e) {
      if (!item.contains(e.relatedTarget)) {
        item.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  doc.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.dr-gnb-item')) closeAll(null);
  });

  /* ---------- 모바일 드로어 ---------- */
  var drawer = doc.getElementById('dr-drawer');
  var burger = doc.querySelector('.dr-burger');
  var closeBtn = doc.querySelector('.dr-drawer-close');

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (burger) burger.setAttribute('aria-expanded', String(open));
    body.classList.toggle('dr-nav-lock', open);
    if (open) {
      var first = drawer.querySelector('button, a, summary');
      if (first && first.focus) setTimeout(function () { first.focus(); }, 120);
    } else if (burger && burger.focus) {
      burger.focus();
    }
  }

  if (burger) {
    burger.addEventListener('click', function () {
      setDrawer(!drawer.classList.contains('is-open'));
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false); });
  if (drawer) {
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) setDrawer(false);
    });
    drawer.querySelectorAll('a[href]').forEach(function (a) {
      a.addEventListener('click', function () { setDrawer(false); });
    });
  }

  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (drawer && drawer.classList.contains('is-open')) { setDrawer(false); return; }
    closeAll(null);
    if (header) {
      header.classList.add('is-hover-off');
      var clear = function () {
        header.classList.remove('is-hover-off');
        doc.removeEventListener('pointermove', clear);
      };
      setTimeout(function () { doc.addEventListener('pointermove', clear); }, 0);
    }
  });

  /* ---------- 현재 페이지 표시 ---------- */
  var activeGroup = null;

  doc.querySelectorAll('.dr-gnb-link, .dr-gnb-btn').forEach(function (el) {
    if (!el.classList.contains('dr-gnb-link')) return;
    if (isCurrent(el)) {
      el.classList.add('is-active');
      el.setAttribute('aria-current', 'page');
    }
  });

  doc.querySelectorAll('.dr-sub-link, .dr-m-link').forEach(function (a) {
    if (!isCurrent(a)) return;
    a.classList.add('is-active');
    a.setAttribute('aria-current', 'page');
    var group = a.closest('.dr-gnb-item') || a.closest('.dr-m-acc');
    if (group) {
      activeGroup = group;
      var btn = group.querySelector('.dr-gnb-btn') || group.querySelector('summary');
      if (btn && btn.classList.contains('dr-gnb-btn')) btn.classList.add('is-active');
      if (btn && btn.tagName === 'SUMMARY') group.setAttribute('open', '');
    }
  });

  /* 모바일에서 칼럼·도구 아코디언 기본 열림: 현재 위치가 속한 그룹만 */
  doc.querySelectorAll('.dr-m-acc').forEach(function (acc) {
    if (acc === activeGroup) acc.setAttribute('open', '');
  });

  /* ---------- 푸터 연도 ---------- */
  doc.querySelectorAll('[data-dr-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();

/* ---------- v3: 테마 전환 · 읽기 진행 막대 · 칼럼 탐색 ---------- */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, body = doc.body;
  var isTool = body.classList.contains('dr-tool');

  /* 테마 전환 (도구 화면 제외) */
  var act = doc.querySelector('.dr-header-act');
  if (act && !isTool) {
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'dr-theme-btn';
    btn.innerHTML =
      '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>' +
      '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    var sync = function () {
      var light = root.getAttribute('data-theme') === 'light';
      btn.setAttribute('aria-label', light ? '어두운 화면으로 보기' : '밝은 화면으로 보기');
      btn.setAttribute('aria-pressed', String(light));
      var meta = doc.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', light ? '#f6f2e9' : '#05070c');
    };
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('dr-theme', next); } catch (e) {}
      sync();
    });
    sync();
    var burger = act.querySelector('.dr-burger');
    act.insertBefore(btn, burger || null);
  }

  /* 읽기 진행 막대 (칼럼 본문) */
  var article = doc.querySelector('.dr-article');
  if (article) {
    var bar = doc.createElement('div');
    bar.className = 'dr-progress';
    bar.setAttribute('aria-hidden', 'true');
    body.appendChild(bar);
    var ticking = false;
    var update = function () {
      ticking = false;
      var r = article.getBoundingClientRect();
      var total = r.height - window.innerHeight * 0.6;
      var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* 칼럼 목록: 분류 칩 + 검색 */
  var explore = doc.querySelector('.dr-explore');
  if (explore) {
    var chips = explore.querySelectorAll('.dr-chip');
    var input = explore.querySelector('input');
    var groups = doc.querySelectorAll('.dr-colgroup');
    var empty = doc.querySelector('.dr-empty');
    var current = 'all';
    var apply = function () {
      var q = (input && input.value || '').trim().toLowerCase();
      var shown = 0;
      groups.forEach(function (g) {
        var cat = g.getAttribute('data-group');
        var inCat = current === 'all' || current === cat;
        var n = 0;
        g.querySelectorAll('.dr-card').forEach(function (c) {
          var ok = inCat && (!q || c.textContent.toLowerCase().indexOf(q) !== -1);
          c.hidden = !ok;
          if (ok) n++;
        });
        g.hidden = n === 0;
        shown += n;
      });
      if (empty) empty.classList.toggle('is-on', shown === 0);
    };
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        current = chip.getAttribute('data-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        apply();
        if (history.replaceState) history.replaceState(null, '', current === 'all' ? location.pathname : '#' + current);
      });
    });
    if (input) input.addEventListener('input', apply);
    var h = (location.hash || '').slice(1);
    if (h) {
      var target = explore.querySelector('.dr-chip[data-filter="' + h + '"]');
      if (target) target.click();
    }
  }
})();
