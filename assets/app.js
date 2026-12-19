/* 신후선 팀장 — 모바일 명함
   서버 없는 정적 페이지: 상담 내용은 문자/클립보드로만 전달됩니다. */
(function () {
  'use strict';

  var PHONE = '01057657410';
  var PHONE_PRETTY = '010-5765-7410';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ── Toast ─────────────────────────────────────────── */
  var toastEl = $('#toast');
  var toastTimer;
  function toast(msg, ms) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, ms || 2200);
  }

  /* ── Service rail dots ─────────────────────────────── */
  (function serviceRail() {
    var rail = $('#serviceRail');
    var dots = $$('#serviceDots i');
    if (!rail || !dots.length) return;

    function sync() {
      var cards = $$('.svc', rail);
      if (!cards.length) return;
      var center = rail.scrollLeft + rail.clientWidth / 2;
      var idx = 0, best = Infinity;
      cards.forEach(function (card, i) {
        var mid = card.offsetLeft - rail.offsetLeft + card.offsetWidth / 2;
        var d = Math.abs(mid - center);
        if (d < best) { best = d; idx = i; }
      });
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === idx); });
    }

    rail.addEventListener('scroll', function () {
      window.clearTimeout(rail._t);
      rail._t = window.setTimeout(sync, 60);
    }, { passive: true });
    sync();
  })();

  /* ── Insurer search + tabs ─────────────────────────── */
  (function insurers() {
    var input = $('#insQ');
    var clearBtn = $('#insClear');
    var countEl = $('#insCount');
    var emptyEl = $('#insEmpty');
    var tabs = $$('.tabs button');
    var panels = { gen: $('#panel-gen'), life: $('#panel-life') };
    if (!input || !panels.gen) return;

    var allRows = $$('.ins', panels.gen).concat($$('.ins', panels.life));
    var active = 'gen';

    function norm(s) { return (s || '').replace(/\s+/g, '').toLowerCase(); }

    function apply() {
      var q = norm(input.value);
      var counts = { gen: 0, life: 0 };

      allRows.forEach(function (li) {
        var name = norm(li.querySelector('.ins__name').textContent);
        var hit = !q || name.indexOf(q) !== -1;
        li.hidden = !hit;
        if (hit) counts[li.closest('.ins__list').dataset.panel]++;
      });

      Object.keys(panels).forEach(function (key) {
        var visible = !panels[key].hidden;
        if (visible) panels[key].hidden = key !== active;
      });

      // 검색 결과가 현재 탭에 없고 다른 탭에 있으면 그쪽으로 이동
      if (q && counts[active] === 0) {
        var other = active === 'gen' ? 'life' : 'gen';
        if (counts[other] > 0) setTab(other);
      }

      tabs.forEach(function (t) {
        var key = t.dataset.tab;
        t.querySelector('span').textContent = counts[key];
      });

      var n = counts[active];
      countEl.textContent = q ? n + '개사 검색됨' : n + '개사';
      emptyEl.hidden = n !== 0;
      panels[active].hidden = n === 0;
      clearBtn.hidden = !q;
    }

    function setTab(key) {
      active = key;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.tab === key)); });
      Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== key; });
      apply();
    }

    input.addEventListener('input', apply);
    input.addEventListener('search', apply);
    clearBtn.addEventListener('click', function () {
      input.value = '';
      input.focus();
      apply();
    });
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { setTab(t.dataset.tab); });
    });

    apply();
  })();

  /* ── Consultation form ─────────────────────────────── */
  (function consult() {
    var form = $('#consultForm');
    if (!form) return;
    var result = $('#result');
    var body = $('#resultBody');
    var sms = $('#smsSend');
    var copyBtn = $('#copyAll');

    var fName = form.elements['name'];
    var fPhone = form.elements['phone'];
    var fTime = form.elements['time'];
    var fArea = form.elements['area'];
    var fMemo = form.elements['memo'];
    var fAgree = form.elements['f-agree'] || $('#f-agree');

    function buildMessage() {
      var name = fName.value.trim();
      var phone = fPhone.value.trim();
      var time = fTime.value;
      var area = fArea.value;
      var channel = (form.querySelector('input[name="channel"]:checked') || {}).value || '전화';
      var memo = fMemo.value.trim();

      var lines = ['[상담 신청]', '이름: ' + name, '연락처: ' + phone, '희망 채널: ' + channel];
      if (time) lines.push('희망 시간: ' + time);
      if (area) lines.push('상담 분야: ' + area);
      if (memo) lines.push('상담 내용: ' + memo);
      return lines.join('\n');
    }

    function smsHref(text) {
      var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      var sep = isIOS ? '&body=' : '?body=';
      return 'sms:' + PHONE + sep + encodeURIComponent(text);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = fName.value.trim();
      var phoneDigits = fPhone.value.replace(/[^0-9]/g, '');

      if (!name) { toast('이름을 적어 주세요.'); fName.focus(); return; }
      if (phoneDigits.length < 9 || phoneDigits.length > 11) {
        toast('연락처를 정확히 적어 주세요.'); fPhone.focus(); return;
      }
      if (!fAgree.checked) {
        toast('개인정보 수집·이용에 동의해 주세요.');
        fAgree.focus();
        return;
      }

      var text = buildMessage();
      body.textContent = text;
      sms.setAttribute('href', smsHref(text));
      sms.dataset.text = text;
      result.hidden = false;
      result.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    copyBtn.addEventListener('click', function () {
      var text = (sms.dataset.text || body.textContent || '').trim();
      if (!text) return;
      copy(text).then(function () {
        toast('복사되었습니다. 문자나 카카오톡에 붙여넣어 주세요.');
      }, function () {
        toast('복사가 되지 않았습니다. 내용을 길게 눌러 복사해 주세요.');
      });
    });
  })();

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject();
      } catch (err) { reject(err); }
    });
  }

  /* ── 카카오톡 ID 복사 ──────────────────────────────── */
  (function kakaoCopy() {
    var btns = $$('.js-copy-kakao');
    if (!btns.length) return;
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.kakao || 'iooo71';
        copy(id).then(function () {
          toast("카카오톡 ID '" + id + "' 복사됨 · 카톡 친구추가 → ID로 검색해 주세요", 3600);
        }, function () {
          toast('카카오톡 ID: ' + id + ' — 길게 눌러 복사해 주세요', 3600);
        });
      });
    });
  })();

  /* ── Share ─────────────────────────────────────────── */
  (function share() {
    var btns = $$('.js-share');
    if (!btns.length) return;
    function onShare() {
      var url = window.location.href;
      var payload = {
        title: '신후선 팀장 | 보험·AI 실무 모바일 명함',
        text: '신후선 팀장 · 보험 18년 · 생성형 AI 실무\n가입부터 보험금 청구까지, 끝까지 함께하는 보험·AI 파트너\n' + PHONE_PRETTY,
        url: url
      };
      if (navigator.share) {
        navigator.share(payload).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          copy(url).then(function () { toast('주소가 복사되었습니다.'); });
        });
      } else {
        copy(url).then(function () {
          toast('주소가 복사되었습니다. 붙여넣어 공유해 주세요.');
        }, function () {
          toast('주소: ' + url);
        });
      }
    }
    btns.forEach(function (b) { b.addEventListener('click', onShare); });
  })();

  /* ── Image viewer (zoom / pinch / pan) ─────────────── */
  (function viewer() {
    var dlg = $('#viewer');
    if (!dlg || typeof dlg.showModal !== 'function') {
      // 대화상자를 지원하지 않는 브라우저: 새 창으로 원본 열기
      $$('[data-view]').forEach(function (b) {
        b.addEventListener('click', function () { window.open(b.dataset.view, '_blank'); });
      });
      return;
    }
    var stage = $('#viewerStage');
    var img = $('#viewerImg');
    var title = $('#viewerTitle');

    var scale = 1, tx = 0, ty = 0;
    var pointers = new Map();
    var startDist = 0, startScale = 1;
    var lastTap = 0, lastTapX = 0, lastTapY = 0;
    var dragging = false;

    function clampScale(v) { return Math.min(5, Math.max(1, v)); }

    function limitPan() {
      if (scale <= 1) { tx = 0; ty = 0; return; }
      var r = stage.getBoundingClientRect();
      var maxX = (r.width * (scale - 1)) / 2;
      var maxY = (r.height * (scale - 1)) / 2;
      tx = Math.min(maxX, Math.max(-maxX, tx));
      ty = Math.min(maxY, Math.max(-maxY, ty));
    }

    function apply() {
      limitPan();
      img.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(' + scale + ')';
      stage.style.cursor = scale > 1 ? 'grab' : 'default';
    }

    function reset() { scale = 1; tx = 0; ty = 0; apply(); }

    function zoomAt(next, cx, cy) {
      next = clampScale(next);
      var r = stage.getBoundingClientRect();
      var px = (cx == null ? r.width / 2 : cx - r.left) - r.width / 2;
      var py = (cy == null ? r.height / 2 : cy - r.top) - r.height / 2;
      var ratio = next / scale;
      tx = px - (px - tx) * ratio;
      ty = py - (py - ty) * ratio;
      scale = next;
      apply();
    }

    function open(src, label) {
      img.src = src;
      img.alt = label || '';
      title.textContent = label || '이미지';
      reset();
      dlg.showModal();
    }

    $$('[data-view]').forEach(function (btn) {
      btn.addEventListener('click', function () { open(btn.dataset.view, btn.dataset.title); });
    });

    $$('[data-close]', dlg).forEach(function (btn) {
      btn.addEventListener('click', function () { dlg.close(); });
    });

    $$('[data-zoom]', dlg).forEach(function (btn) {
      btn.addEventListener('click', function () {
        zoomAt(scale + (btn.dataset.zoom === 'in' ? .75 : -.75), null, null);
      });
    });

    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) dlg.close();
    });
    dlg.addEventListener('close', function () { reset(); img.removeAttribute('src'); });

    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, tx: tx, ty: ty });
      stage.setPointerCapture(e.pointerId);
      dragging = true;

      if (pointers.size === 2) {
        var pts = Array.from(pointers.values());
        startDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        startScale = scale;
      }
    });

    stage.addEventListener('pointermove', function (e) {
      var p = pointers.get(e.pointerId);
      if (!p) return;
      p.x = e.clientX; p.y = e.clientY;

      if (pointers.size >= 2) {
        var pts = Array.from(pointers.values());
        var dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (startDist > 0) {
          var midX = (pts[0].x + pts[1].x) / 2;
          var midY = (pts[0].y + pts[1].y) / 2;
          zoomAt(startScale * (dist / startDist), midX, midY);
        }
        return;
      }

      if (scale > 1) {
        tx = p.tx + (e.clientX - p.sx);
        ty = p.ty + (e.clientY - p.sy);
        apply();
      }
    });

    function endPointer(e) {
      pointers.delete(e.pointerId);
      if (pointers.size === 2) {
        var pts = Array.from(pointers.values());
        startDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        startScale = scale;
      }
      if (pointers.size < 2) startDist = 0;
      if (pointers.size === 0) dragging = false;
    }
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);

    // 두 번 터치 확대/원복
    stage.addEventListener('pointerup', function (e) {
      var now = Date.now();
      if (now - lastTap < 320 && Math.abs(e.clientX - lastTapX) < 30 && Math.abs(e.clientY - lastTapY) < 30) {
        zoomAt(scale > 1.2 ? 1 : 2.4, e.clientX, e.clientY);
        lastTap = 0;
      } else {
        lastTap = now; lastTapX = e.clientX; lastTapY = e.clientY;
      }
    });

    stage.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && scale === 1) return;
      e.preventDefault();
      zoomAt(scale * (e.deltaY < 0 ? 1.12 : 0.9), e.clientX, e.clientY);
    }, { passive: false });

    document.addEventListener('gesturestart', function (e) {
      if (dlg.open) e.preventDefault();
    });

    window.addEventListener('resize', function () { if (dlg.open) { limitPan(); apply(); } });
  })();

  /* ── Privacy sheet ─────────────────────────────────── */
  (function privacy() {
    var dlg = $('#privacy');
    if (!dlg) return;
    $$('[data-open="privacy"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (typeof dlg.showModal === 'function') dlg.showModal();
        else dlg.setAttribute('open', '');
      });
    });
    $$('[data-close]', dlg).forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (typeof dlg.close === 'function') dlg.close();
        else dlg.removeAttribute('open');
      });
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) dlg.close();
    });
  })();

  /* ── Reveal on scroll ──────────────────────────────── */
  (function reveal() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var targets = $$('.s-tag, .s-title, .lede, .pullquote, .letter, .svc, .cert, .form, .steps, .search, .tabs, .askbox__card, .plate');
    targets.forEach(function (el) { el.classList.add('reveal'); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    targets.forEach(function (el) { io.observe(el); });
  })();
})();
