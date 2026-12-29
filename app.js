/* =============================================================
   오디션 · 콘서트 통합 초대권 티켓 등록
   Vanilla JS, no dependencies. All settings live in config.js.

   Submits ONE form to TWO Google Apps Script endpoints in parallel:
     1) 오디션 시트 (BEGINS THE BAND : THE FINAL STAGE)
     2) 콘서트 시트 (2026 BILLBOARD KOREA × SEOULCON NIGHT COUNTDOWN)

   Both sheets carry their own duplicate guards, so a double submit is safe.
   After the concert deadline (2026-12-31T13:00:00+09:00 KST) the concert
   registration closes while audition registration keeps working.
   ============================================================= */
(function () {
  'use strict';

  var CFG = window.ALL_INVITE_CONFIG || {};
  var AUDITION_CFG = CFG.audition || {};
  var CONCERT_CFG = CFG.concert || {};

  var AUDITION_ENDPOINT = String(AUDITION_CFG.endpoint || '').trim();
  var CONCERT_ENDPOINT = String(CONCERT_CFG.endpoint || '').trim();
  var AUDITION_MODE = String(AUDITION_CFG.formMode || 'no-cors').toLowerCase();
  var CONCERT_MODE = String(CONCERT_CFG.formMode || 'no-cors').toLowerCase();
  var INVITE_PATH = String(AUDITION_CFG.invitePath || '통합초청');
  var AFFILIATION = String(AUDITION_CFG.affiliation || '');

  var EVENT_START = new Date(CFG.eventStart || '2026-12-31T15:30:00+09:00');
  var CONCERT_DEADLINE = new Date(CFG.concertDeadline || '2026-12-31T13:00:00+09:00');
  if (isNaN(CONCERT_DEADLINE.getTime())) CONCERT_DEADLINE = new Date('2026-12-31T13:00:00+09:00');

  var DEADLINE_TEXT = '콘서트 등록 마감: 2026년 12월 31일(목) 오후 1시';

  var EVENT = {
    audition: {
      tag: '오디션',
      cls: 'begins',
      name: 'BEGINS THE BAND : THE FINAL STAGE',
      time: '15:30 – 18:00',
      venue: 'DDP 아트홀 1관',
      closedMsg: '오디션 초청 등록이 마감되었습니다.'
    },
    concert: {
      tag: '콘서트',
      cls: 'countdown',
      name: '2026 BILLBOARD KOREA × SEOULCON NIGHT COUNTDOWN',
      time: '19:00 – 03:00',
      venue: 'DDP 아트홀 1관',
      age: '만 19세 이상 입장 가능 · 신분증 지참',
      closedMsg: '콘서트 초대권 티켓 등록이 마감되었습니다.'
    }
  };

  var $ = function (id) { return document.getElementById(id); };

  /* ── 0. state ─────────────────────────────────────────────── */
  var STATE = {
    concertClosed: false,
    auditionClosed: false,
    done: false
  };

  function timeUp() { return Date.now() >= CONCERT_DEADLINE.getTime(); }
  function concertClosedNow() { return STATE.concertClosed || timeUp(); }
  function bothClosed() { return concertClosedNow() && STATE.auditionClosed; }

  /* DOM refs */
  var heroCta = $('heroCta'), heroCtaLabel = $('heroCtaLabel');
  var deadlineBox = $('deadlineBox'), closedNotice = $('closedNotice');
  var closedNoticeTitle = $('closedNoticeTitle'), closedNoticeBody = $('closedNoticeBody');
  var cdDays = $('cdDays'), cdHours = $('cdHours'), cdMins = $('cdMins'), cdSecs = $('cdSecs');
  var registerSec = $('register');
  var regDesc = $('regDesc');

  var regViewForm = $('regViewForm'), regViewDone = $('regViewDone'), regViewClosed = $('regViewClosed');
  var regForm = $('regForm'), formNotice = $('formNotice');
  var regSubmit = $('regSubmit'), regSubmitLabel = $('regSubmitLabel');
  var regNotice = $('regNotice');
  var doneTitle = $('doneTitle'), doneDesc = $('doneDesc');
  var doneSummary = $('doneSummary'), doneEvents = $('doneEvents');
  var donePartial = $('donePartial'), doneReminder = $('doneReminder');
  var doneAnother = $('doneAnother');

  var regBar = $('regBar'), regBarNote = $('regBarNote');
  var regOpen = $('regOpen'), regOpenLabel = $('regOpenLabel');

  var concertClosedNote = $('concertClosedNote');
  var auditionClosedNote = $('auditionClosedNote');

  var INPUTS = {
    name: $('guestName'),
    birth: $('birth'),
    phone4: $('phone4'),
    consent: $('consent')
  };
  var FIELDS = ['name', 'birth', 'phone4', 'consent'];

  /* ── 1. status rendering (deadline · closed notices · labels) ─ */
  function applyStateUI() {
    if (timeUp()) STATE.concertClosed = true;

    var cClosed = STATE.concertClosed;
    var aClosed = STATE.auditionClosed;
    var allClosed = cClosed && aClosed;

    /* deadline strip vs closed notice */
    if (deadlineBox) deadlineBox.hidden = cClosed;
    if (closedNotice) closedNotice.hidden = !cClosed;
    if (cClosed) {
      if (closedNoticeTitle) {
        closedNoticeTitle.textContent = allClosed
          ? '오디션·콘서트 초대권 티켓 등록이 마감되었습니다'
          : '콘서트 초대권 티켓 등록이 마감되었습니다';
      }
      if (closedNoticeBody) {
        closedNoticeBody.innerHTML = allClosed
          ? DEADLINE_TEXT + '<br>함께해 주셔서 감사합니다.'
          : DEADLINE_TEXT + '<br>오디션(BEGINS THE BAND : THE FINAL STAGE) 초청 등록은 계속 접수됩니다.';
      }
    }

    if (concertClosedNote) concertClosedNote.hidden = !cClosed;
    if (auditionClosedNote) auditionClosedNote.hidden = !aClosed;

    /* form banner + submit label */
    if (formNotice) {
      if (cClosed && !aClosed) {
        formNotice.textContent = '콘서트 초대권 티켓 등록은 마감되었습니다. 지금은 오디션(BEGINS THE BAND : THE FINAL STAGE) 초청 등록만 접수됩니다.';
        formNotice.hidden = false;
      } else if (aClosed && !cClosed) {
        formNotice.textContent = '오디션 초청 등록은 마감되었습니다. 지금은 콘서트 초대권 티켓 등록만 접수됩니다.';
        formNotice.hidden = false;
      } else {
        formNotice.hidden = true;
        formNotice.textContent = '';
      }
    }
    if (regSubmitLabel) {
      regSubmitLabel.textContent = allClosed
        ? '초대권 티켓 등록'
        : (cClosed ? '오디션 초청 등록하기' : (aClosed ? '콘서트 초대권 티켓 등록하기' : '초대권 티켓 등록하기'));
    }

    if (regDesc) regDesc.hidden = allClosed;

    /* hero CTA */
    if (heroCta) {
      heroCta.disabled = allClosed;
      if (heroCtaLabel) {
        heroCtaLabel.textContent = allClosed
          ? '등록이 마감되었습니다'
          : (cClosed ? '오디션 초청 등록하기' : (aClosed ? '콘서트 초대권 티켓 등록하기' : '초대권 티켓 등록하기'));
      }
    }

    /* sticky bar */
    if (regOpen) {
      regOpen.setAttribute('data-closed', allClosed ? 'true' : 'false');
      regOpen.disabled = allClosed;
    }
    if (regOpenLabel) regOpenLabel.textContent = allClosed ? '등록 마감' : '초대권 티켓 등록';
    if (regBarNote) {
      regBarNote.textContent = allClosed
        ? '초대권 티켓 등록이 마감되었습니다'
        : (cClosed ? '콘서트 등록 마감 · 오디션 초청 등록 가능'
          : (aClosed ? '오디션 등록 마감 · 콘서트 등록 가능' : '한 번 입력으로 두 행사 등록'));
    }

    /* form / done / closed view */
    if (!STATE.done) {
      if (regViewClosed) regViewClosed.hidden = !allClosed;
      if (regViewForm) regViewForm.hidden = allClosed;
      if (regViewDone) regViewDone.hidden = true;
    } else if (regViewDone) {
      if (doneAnother) doneAnother.hidden = allClosed;
    }
  }

  /* ── 2. deadline countdown ────────────────────────────────── */
  var cdTimer = null;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  function renderCountdown() {
    var diff = CONCERT_DEADLINE.getTime() - Date.now();
    if (diff <= 0) {
      if (cdTimer) { window.clearInterval(cdTimer); cdTimer = null; }
      applyStateUI();
      return;
    }
    var s = Math.floor(diff / 1000);
    if (cdDays) cdDays.textContent = pad(Math.floor(s / 86400));
    if (cdHours) cdHours.textContent = pad(Math.floor((s % 86400) / 3600));
    if (cdMins) cdMins.textContent = pad(Math.floor((s % 3600) / 60));
    if (cdSecs) cdSecs.textContent = pad(s % 60);
  }

  function startCountdown() {
    if (!cdDays) return;
    renderCountdown();
    if (!STATE.concertClosed) cdTimer = window.setInterval(renderCountdown, 1000);
  }

  /* ── 3. scroll reveal ─────────────────────────────────────── */
  /* sticky bar appears once the hero CTA scrolls out of view (avoids two stacked CTAs) */
  (function barVisibility() {
    if (!heroCta || !('IntersectionObserver' in window)) {
      document.body.classList.add('show-bar');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        document.body.classList.toggle('show-bar', !entry.isIntersecting);
      });
    }, { threshold: 0.05 });
    io.observe(heroCta);
  })();

  (function reveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });

    /* safety net: never leave a section invisible if the observer misfires */
    window.setTimeout(function () {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
    }, 2600);
  })();

  /* ── 4. field helpers ─────────────────────────────────────── */
  function fieldWrap(key) {
    var form = $('regForm');
    return form ? form.querySelector('[data-field="' + key + '"]') : null;
  }

  function setInvalid(key, bad, message) {
    var wrap = fieldWrap(key);
    if (!wrap) return;
    wrap.setAttribute('data-invalid', bad ? 'true' : 'false');
    if (bad && message) {
      var p = wrap.querySelector('.field__err');
      if (p) p.textContent = message;
    }
  }

  function clearErrors() {
    FIELDS.forEach(function (k) { setInvalid(k, false); });
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function isRealDate(y, m, d) {
    if (!y || !m || !d) return false;
    if (y < 1900 || y > new Date().getFullYear()) return false;
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var probe = new Date(y, m - 1, d);
    return probe.getFullYear() === y && probe.getMonth() === m - 1 && probe.getDate() === d;
  }

  /* "19950504" / "1995-05-04" -> "1995-05-04" (or "" when invalid) */
  function parseBirth(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.length !== 8) return '';
    var y = Number(digits.slice(0, 4));
    var m = Number(digits.slice(4, 6));
    var d = Number(digits.slice(6, 8));
    if (!isRealDate(y, m, d)) return '';
    return y + '-' + pad2(m) + '-' + pad2(d);
  }

  function scrollToRegister(focusFirst) {
    if (!registerSec) return;
    registerSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (focusFirst && INPUTS.name && !STATE.done) {
      window.setTimeout(function () { INPUTS.name.focus({ preventScroll: true }); }, 420);
    }
  }

  /* ── 5. input behaviour ───────────────────────────────────── */
  if (INPUTS.phone4) {
    INPUTS.phone4.addEventListener('input', function () {
      this.value = this.value.replace(/\D/g, '').slice(0, 4);
      setInvalid('phone4', false);
    });
  }

  if (INPUTS.birth) {
    INPUTS.birth.addEventListener('input', function () {
      this.value = this.value.replace(/[^\d-]/g, '').slice(0, 10);
      setInvalid('birth', false);
    });
    INPUTS.birth.addEventListener('blur', function () {
      var iso = parseBirth(this.value);
      if (iso) this.value = iso;
    });
  }

  if (INPUTS.name) {
    INPUTS.name.addEventListener('input', function () { setInvalid('name', false); });
  }
  if (INPUTS.consent) {
    INPUTS.consent.addEventListener('change', function () { setInvalid('consent', false); });
  }

  /* ── 6. collect / validate ────────────────────────────────── */
  function collect() {
    return {
      name: (INPUTS.name ? INPUTS.name.value : '').trim().replace(/\s+/g, ' '),
      birth: parseBirth(INPUTS.birth ? INPUTS.birth.value : ''),
      phone4: ((INPUTS.phone4 ? INPUTS.phone4.value : '') || '').replace(/\D/g, ''),
      consent: !!(INPUTS.consent && INPUTS.consent.checked)
    };
  }

  function validate(payload) {
    clearErrors();
    var firstBad = null;
    function fail(key, message) {
      setInvalid(key, true, message);
      if (!firstBad) firstBad = key;
    }
    if (!payload.name) fail('name', '이름을 입력해 주세요.');
    else if (payload.name.length > 30) fail('name', '이름은 30자 이내로 입력해 주세요.');

    if (!payload.birth) fail('birth', '생년월일 8자리(YYYYMMDD)를 정확히 입력해 주세요.');

    if (!/^\d{4}$/.test(payload.phone4)) fail('phone4', '숫자 4자리를 입력해 주세요.');

    if (!payload.consent) fail('consent', '개인정보 수집·이용에 동의해 주세요.');

    return firstBad;
  }

  function showNotice(message, kind) {
    if (!regNotice) return;
    regNotice.textContent = message;
    regNotice.setAttribute('data-kind', kind || 'error');
    regNotice.hidden = false;
  }
  function hideNotice() {
    if (!regNotice) return;
    regNotice.hidden = true;
    regNotice.textContent = '';
  }

  function setLoading(on) {
    if (!regSubmit) return;
    regSubmit.disabled = on;
    regSubmit.classList.toggle('is-loading', on);
    if (regSubmitLabel && !on) {
      var cClosed = STATE.concertClosed, aClosed = STATE.auditionClosed;
      regSubmitLabel.textContent = (cClosed && aClosed)
        ? '초대권 티켓 등록'
        : (cClosed ? '오디션 초청 등록하기' : (aClosed ? '콘서트 초대권 티켓 등록하기' : '초대권 티켓 등록하기'));
    }
    if (regSubmitLabel && on) regSubmitLabel.textContent = '보내는 중…';
  }

  /* ── 7. payload builders + sender ─────────────────────────── */
  /* 오디션 시트 (BEGINS THE BAND) 필드 */
  function buildAuditionBody(p) {
    return {
      name: p.name,
      birthdate: p.birth,            // YYYY-MM-DD
      phone_last4: p.phone4,         // 4 digits
      privacy_agree: 'true',
      invite_path: INVITE_PATH,      // "통합초청"
      affiliation: AFFILIATION,      // ""
      _page: window.location.href,
      company_url: ''
    };
  }

  /* 콘서트 시트 (NIGHT COUNTDOWN) 필드 */
  function buildConcertBody(p) {
    return {
      name: p.name,
      birth: p.birth,                // YYYY-MM-DD
      birthdate: p.birth,            // YYYY-MM-DD
      phone4: p.phone4,              // 4 digits
      phone_last4: p.phone4,         // 4 digits
      consent: 'true',
      privacy_agree: 'true',
      company_url: ''
    };
  }

  /**
   * Send one registration to an Apps Script endpoint.
   * Resolves with the endpoint's response (or { opaque: true } for no-cors),
   * rejects with an Error carrying .code
   * ("ENDPOINT_NOT_CONFIGURED" | "TIMEOUT" | "HTTP_4xx" | "NETWORK").
   */
  function sendOne(endpoint, mode, payload) {
    if (!endpoint) {
      var cfgErr = new Error('registration endpoint is not configured');
      cfgErr.code = 'ENDPOINT_NOT_CONFIGURED';
      return Promise.reject(cfgErr);
    }

    var headers = { Accept: 'application/json' };
    var opts = { method: 'POST', headers: headers };

    if (mode === 'form' || mode === 'no-cors') {
      headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
      opts.body = new URLSearchParams(payload).toString();
    } else {
      headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(payload);
    }
    if (mode === 'no-cors') opts.mode = 'no-cors';

    var timer = null;
    if (typeof AbortController !== 'undefined') {
      var controller = new AbortController();
      opts.signal = controller.signal;
      timer = window.setTimeout(function () { controller.abort(); }, 15000);
    }

    return fetch(endpoint, opts).then(function (res) {
      if (timer) window.clearTimeout(timer);
      if (mode === 'no-cors') return { opaque: true };
      if (!res.ok) {
        var httpErr = new Error('Request failed with HTTP ' + res.status);
        httpErr.code = 'HTTP_' + res.status;
        throw httpErr;
      }
      return res.json().catch(function () { return {}; });
    }).catch(function (err) {
      if (timer) window.clearTimeout(timer);
      if (err && err.name === 'AbortError') {
        var timeoutErr = new Error('Request timed out');
        timeoutErr.code = 'TIMEOUT';
        throw timeoutErr;
      }
      if (!err.code) err.code = 'NETWORK';
      throw err;
    });
  }

  /* ── 8. done view ─────────────────────────────────────────── */
  var MARK_CHECK = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9.5 18 20 6.5"/></svg>';

  function buildEventCard(key, status) {
    // status: "ok" | "closed" | "failed"
    var ev = EVENT[key];
    var card = document.createElement('div');
    card.className = 'done-event done-event--' + ev.cls + (status === 'ok' ? '' : ' done-event--off');
    card.setAttribute('data-event', key);

    var tag = document.createElement('span');
    tag.className = 'done-event__tag';
    tag.textContent = ev.tag;
    card.appendChild(tag);

    var name = document.createElement('b');
    name.className = 'done-event__name';
    name.textContent = ev.name;
    card.appendChild(name);

    var line = document.createElement('span');
    line.className = 'done-event__line';
    if (status === 'ok') {
      line.innerHTML = '<strong>' + ev.time + '</strong> · ' + ev.venue;
      card.appendChild(line);
      if (ev.age) {
        var age = document.createElement('span');
        age.className = 'done-event__age';
        age.textContent = ev.age;
        card.appendChild(age);
      }
    } else if (status === 'closed') {
      line.textContent = ev.closedMsg;
      card.appendChild(line);
    } else {
      line.textContent = '전송이 지연되었습니다. 잠시 후 다시 한 번 등록해 주세요.';
      card.appendChild(line);
    }
    return card;
  }

  function showDone(payload, opts) {
    opts = opts || {};
    var registered = opts.registered || { audition: true, concert: true };
    var partial = !!opts.partial;

    STATE.done = true;
    hideNotice();
    clearErrors();

    /* summary */
    if (doneSummary) {
      doneSummary.innerHTML = '';
      var rows = [
        ['이름', payload.name],
        ['생년월일', payload.birth || '—'],
        ['휴대폰 번호 뒤 4자리', payload.phone4 ? '****-' + payload.phone4 : '—']
      ];
      rows.forEach(function (row) {
        var wrap = document.createElement('div');
        var dt = document.createElement('dt');
        var dd = document.createElement('dd');
        dt.textContent = row[0];
        dd.textContent = row[1];
        wrap.appendChild(dt);
        wrap.appendChild(dd);
        doneSummary.appendChild(wrap);
      });
    }

    /* both events */
    if (doneEvents) {
      doneEvents.innerHTML = '';
      ['audition', 'concert'].forEach(function (key) {
        var status;
        if (registered[key]) status = 'ok';
        else if (key === 'concert' ? concertClosedNow() : STATE.auditionClosed) status = 'closed';
        else status = 'failed';
        doneEvents.appendChild(buildEventCard(key, status));
      });
    }

    /* heading + description */
    var gotA = !!registered.audition, gotC = !!registered.concert;
    var title = '초대권 티켓 등록이 완료되었습니다';
    var desc;
    if (gotA && gotC) {
      desc = '오디션과 콘서트, 두 행사의 초대권 티켓 등록이 완료되었습니다.<br>2026년의 마지막 날, DDP에서 뵙겠습니다.';
    } else if (gotA && !gotC) {
      desc = '오디션 초청 등록이 완료되었습니다. 콘서트 초대권 티켓 등록은 마감되었습니다.';
    } else if (!gotA && gotC) {
      desc = '콘서트 초대권 티켓 등록이 완료되었습니다. 오디션 초청 등록은 마감되었습니다.';
    } else {
      title = '등록 정보를 확인해 주세요';
      desc = '등록 요청을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.';
    }
    if (doneTitle) doneTitle.textContent = title;
    if (doneDesc) doneDesc.innerHTML = desc;

    /* partial network failure */
    if (donePartial) {
      donePartial.hidden = !partial;
      if (partial) {
        donePartial.textContent = '네트워크 상태에 따라 일부 등록이 접수되지 않았을 수 있습니다. 잠시 후 같은 정보로 다시 한 번 등록해 주세요. 같은 정보는 중복으로 처리됩니다.';
      } else {
        donePartial.textContent = '';
      }
    }

    /* reminder */
    if (doneReminder) {
      doneReminder.innerHTML = gotC
        ? '콘서트 입장 시 만 19세 이상 확인을 위해 <strong>신분증</strong>을 꼭 지참해 주세요.<br>현장에서 등록하신 성함 · 생년월일 · 휴대폰 번호 뒤 4자리로 확인합니다.'
        : '현장에서 등록하신 성함 · 생년월일 · 휴대폰 번호 뒤 4자리로 확인합니다.';
    }

    /* mark */
    var mark = regViewDone ? regViewDone.querySelector('.done__mark') : null;
    if (mark) mark.innerHTML = MARK_CHECK;

    if (regViewForm) regViewForm.hidden = true;
    if (regViewClosed) regViewClosed.hidden = true;
    if (regViewDone) regViewDone.hidden = false;
    if (doneAnother) doneAnother.hidden = bothClosed();

    document.body.classList.add('is-done');

    if (regForm) regForm.reset();
    if (registerSec) registerSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ── 9. submit ────────────────────────────────────────────── */
  if (regForm) {
    regForm.addEventListener('submit', function (e) {
      e.preventDefault();
      hideNotice();

      if (timeUp()) STATE.concertClosed = true;

      var payload = collect();

      /* honeypot: a filled trap field means a bot — show the normal result, send nothing */
      var trap = $('companyUrl');
      if (trap && trap.value) {
        showDone(payload, { registered: { audition: !STATE.auditionClosed, concert: !concertClosedNow() } });
        return;
      }

      var firstBad = validate(payload);
      if (firstBad) {
        var input = INPUTS[firstBad];
        if (input && input.focus) input.focus();
        return;
      }

      var wantAudition = !STATE.auditionClosed;
      var wantConcert = !concertClosedNow();

      if (!wantAudition && !wantConcert) {
        applyStateUI();
        return;
      }

      var jobs = [];
      if (wantAudition) {
        jobs.push({ key: 'audition', promise: sendOne(AUDITION_ENDPOINT, AUDITION_MODE, buildAuditionBody(payload)) });
      }
      if (wantConcert) {
        jobs.push({ key: 'concert', promise: sendOne(CONCERT_ENDPOINT, CONCERT_MODE, buildConcertBody(payload)) });
      }

      setLoading(true);
      Promise.all(jobs.map(function (job) {
        return job.promise.then(function (res) {
          return { key: job.key, ok: true, res: res };
        }).catch(function (err) {
          return { key: job.key, ok: false, err: err };
        });
      })).then(function (results) {
        setLoading(false);

        var okCount = 0;
        var registered = { audition: false, concert: false };
        var firstErr = null;
        results.forEach(function (r) {
          if (r.ok) { okCount += 1; registered[r.key] = true; }
          else if (!firstErr) firstErr = r.err;
        });

        if (okCount === 0) {
          var code = firstErr && firstErr.code;
          if (code === 'ENDPOINT_NOT_CONFIGURED') {
            showNotice('지금은 등록 연결이 준비 중이어서 등록 정보를 보낼 수 없습니다. 잠시 후 다시 시도해 주세요.', 'info');
          } else if (code === 'TIMEOUT') {
            showNotice('응답이 지연되어 등록 정보를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.');
          } else if (code === 'NETWORK') {
            showNotice('네트워크 연결을 확인한 뒤 다시 시도해 주세요.');
          } else {
            showNotice('등록 정보를 보내지 못했습니다 (' + code + '). 잠시 후 다시 시도해 주세요.');
          }
          return;
        }

        var anyFailed = results.some(function (r) { return !r.ok; });
        showDone(payload, { registered: registered, partial: anyFailed });
      }).catch(function () {
        setLoading(false);
        showNotice('등록 정보를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.');
      });
    });
  }

  /* done view → register another person */
  if (doneAnother) {
    doneAnother.addEventListener('click', function () {
      STATE.done = false;
      document.body.classList.remove('is-done');
      if (regViewDone) regViewDone.hidden = true;
      hideNotice();
      clearErrors();
      applyStateUI();
      if (registerSec) registerSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (INPUTS.name) window.setTimeout(function () { INPUTS.name.focus({ preventScroll: true }); }, 380);
    });
  }

  /* CTA buttons scroll to the form */
  if (heroCta) heroCta.addEventListener('click', function () {
    if (bothClosed()) return;
    scrollToRegister(true);
  });
  if (regOpen) regOpen.addEventListener('click', function () {
    if (bothClosed()) return;
    scrollToRegister(!STATE.done);
  });

  /* ── 9b. information gallery lightbox ──────────────────────── */
  var lightbox = $('lightbox'), lightboxImg = $('lightboxImg');
  var lightboxClose = $('lightboxClose'), lightboxTitle = $('lightboxTitle');
  var infoCards = document.querySelectorAll('.info-card');
  var lastFocused = null;

  function openLightbox(card) {
    if (!lightbox || !lightboxImg) return;
    var img = card.querySelector('img');
    if (!img) return;
    lastFocused = card;
    lightboxImg.src = img.getAttribute('src');
    lightboxImg.alt = img.getAttribute('alt') || '';
    if (lightboxTitle) lightboxTitle.textContent = card.getAttribute('data-info-title') || '';
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.removeAttribute('src');
    document.body.classList.remove('lightbox-open');
    if (lastFocused && lastFocused.focus) lastFocused.focus();
    lastFocused = null;
  }

  Array.prototype.forEach.call(infoCards, function (card) {
    card.addEventListener('click', function () { openLightbox(card); });
  });
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.keyCode === 27) closeLightbox();
  });

  /* ── 10. optional server-side status checks (fail silently) ── */
  function fetchJson(url, timeoutMs) {
    var controller = null, timer = null;
    try { controller = new AbortController(); } catch (e) { /* old browser */ }
    if (controller) timer = window.setTimeout(function () { controller.abort(); }, timeoutMs || 6000);
    return fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (timer) window.clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).catch(function (err) {
      if (timer) window.clearTimeout(timer);
      throw err;
    });
  }

  function refreshConcertStatus() {
    if (!CONCERT_ENDPOINT) return;
    fetchJson(CONCERT_ENDPOINT, 6000).then(function (data) {
      if (data && data.ok !== false && data.closed === true) {
        STATE.concertClosed = true;
        applyStateUI();
      }
    }).catch(function () { /* optional: keep client-side state */ });
  }

  function refreshAuditionStatus() {
    if (!AUDITION_ENDPOINT) return;
    var url = AUDITION_ENDPOINT + (AUDITION_ENDPOINT.indexOf('?') === -1 ? '?action=status' : '&action=status');
    fetchJson(url, 6000).then(function (data) {
      if (data && data.ok !== false && data.full === true) {
        STATE.auditionClosed = true;
        applyStateUI();
      }
    }).catch(function () { /* optional: keep client-side state */ });
  }

  /* ── 11. boot ─────────────────────────────────────────────── */
  applyStateUI();
  startCountdown();
  refreshConcertStatus();
  refreshAuditionStatus();

  /* deep link: ?reg=1 scrolls straight to the registration card */
  if (/[?&]reg=1/.test(window.location.search)) {
    window.setTimeout(function () { scrollToRegister(true); }, 200);
  }

  /* expose for debugging / offline tests */
  window.ALL_INVITE = {
    config: {
      auditionEndpoint: AUDITION_ENDPOINT,
      concertEndpoint: CONCERT_ENDPOINT,
      auditionMode: AUDITION_MODE,
      concertMode: CONCERT_MODE,
      invitePath: INVITE_PATH,
      eventStart: EVENT_START.toISOString(),
      concertDeadline: CONCERT_DEADLINE.toISOString()
    },
    state: STATE,
    buildAuditionBody: buildAuditionBody,
    buildConcertBody: buildConcertBody,
    parseBirth: parseBirth,
    sendOne: sendOne,
    applyStateUI: applyStateUI,
    isConcertClosedNow: concertClosedNow
  };
})();
