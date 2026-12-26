/* Attorney Connect prelaunch pre-verification (approved glass design, Dec 26 2026).
   1 Details → 2 Didit ID check → 3 $145.99 USD fee (Stripe) → 4 Review → 5 Approved waiting list.
   Works with the website server at api.libertyguardapp.com/api/attorney/. */
(function () {
  var API = 'https://api.libertyguardapp.com/api/attorney/';
  var wrap = document.querySelector('.pva'); if (!wrap) return;
  var sec = document.getElementById('view-invite-law');
  var startBtn = document.querySelector('.att-start');
  var KEY = 'lg_att', S = {}, view = null, poll = null, paidReturn = false;
  try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function $(s, r) { return (r || wrap).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || wrap).querySelectorAll(s)); }

  var NAMES = [['Details', 'Professional information'], ['Verify ID', 'Photo ID and selfie'], ['Fee', '$145.99 USD, one-time'], ['Review', 'Licence and standing']];
  var IC = ['<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>', '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2.5"/><path d="M13 10h5M13 14h4"/>', '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'];
  var CHK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';

  function show(n) {
    var free = !!(view && view.feeFree);
    document.getElementById('pv-steps').innerHTML = NAMES.map(function (x, i) {
      if (i === 2 && free) x = ['Fee', 'Free in England'];
      var st = (i + 1 < n || n === 5) ? 'done' : i + 1 === n ? 'on' : '';
      return '<div class="pv-st ' + st + '"><span class="pv-dot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (st === 'done' ? 2.6 : 1.8) + '">' + (st === 'done' ? CHK : IC[i]) + '</svg></span><div class="t">' + x[0] + '<small>' + x[1] + '</small></div></div>';
    }).join('');
    $$('.pv-v').forEach(function (v) { v.hidden = v.getAttribute('data-v') !== String(n); });
  }
  function err(where, m) { var e = $('.pv-err', where); if (e) { e.textContent = m || ''; e.hidden = !m; } }
  function msg(where, m) { var e = $('.pv-msg', where); if (e) { e.textContent = m || ''; e.hidden = !m; } }
  function busy(b, on, label) { if (!b) return; if (on) { b._h = b.innerHTML; b.disabled = true; b.firstChild.nodeValue = label; } else { if (b._h) b.innerHTML = b._h; b.disabled = false; } }
  function post(a, data) {
    return fetch(API + a, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.error || 'Something went wrong. Please try again.'); e.status = r.status; throw e; } return j; }); },
        function () { throw new Error("We couldn't connect. Please check your internet and try again."); });
  }

  function render(v) {
    view = v;
    var n = v.step;
    show(n);
    var s2 = $('.pv-v[data-v="2"]'), s3 = $('.pv-v[data-v="3"]');
    if (n === 2) {
      err(s2, ''); msg(s2, '');
      if (v.id === 'declined') err(s2, "Your ID check didn't go through. Please try again.");
      else if (v.id === 'review') msg(s2, 'Didit is reviewing your ID. This can take a little while. We will update this page when it is done.');
      else if (v.id === 'started') msg(s2, 'If you have finished your ID check, the result can take a few minutes to arrive.');
    }
    if (n === 3) {
      err(s3, ''); msg(s3, paidReturn ? 'Confirming your payment…' : '');
    }
    if (n === 4) {
      $('#pv-paid-t').textContent = v.feeFree ? 'No fee in England' : 'Payment received';
      $('#pv-paid-e').textContent = v.feeFree ? 'Free' : '$145.99 USD';
      var declined = v.review === 'declined';
      $('#pv-h4').textContent = declined ? 'Verification not completed' : 'Verification in progress';
      $('#pv-l4').textContent = declined ? ('We were not able to complete your professional verification.' + (v.reason ? ' Reason: ' + v.reason : '')) : 'You will receive notification once your verification status has been determined.';
      $('.pv-ring').hidden = declined; $('.pv-tl').hidden = declined;
    }
    // Keep checking while something is happening elsewhere (ID review, payment, licence review).
    clearTimeout(poll);
    var wait = (n === 2 && (v.id === 'started' || v.id === 'review')) ? 15000 : (n === 3 && paidReturn) ? 3000 : (n === 4 && v.review === 'pending') ? 30000 : 0;
    if (wait) poll = setTimeout(refresh, wait);
  }
  function refresh() {
    if (!S.pass || !S.email) return;
    post('status', { email: S.email, pass: S.pass }).then(function (v) {
      if (v.paid) paidReturn = false;
      render(v);
    }, function (e) {
      if (e.status === 401) { S = {}; save(); show(1); err($('.pv-v[data-v="1"]'), e.message); }
    });
  }

  // The Start Pre-Verification button fades away once the application opens (Dec 26 2026).
  function hideStart() {
    if (!startBtn || startBtn.hidden) return;
    startBtn.classList.add('is-gone');
    setTimeout(function () { startBtn.hidden = true; }, 300);
  }
  function open(scroll) {
    if (wrap.hidden) wrap.hidden = false;
    hideStart();
    if (S.pass && S.email) refresh();
    else {
      show(1);
      var email = '', t = '';
      try { email = sessionStorage.getItem('lg_inv_email') || ''; t = sessionStorage.getItem('lg_inv') || ''; } catch (e) {}
      $('#pv-email').textContent = email;
      err($('.pv-v[data-v="1"]'), '');
      if (!email || !t) err($('.pv-v[data-v="1"]'), 'Please open the link or QR code in your invitation email to start your pre-verification.');
    }
    if (scroll) setTimeout(function () { wrap.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  }
  if (startBtn) startBtn.addEventListener('click', function (e) { e.preventDefault(); open(true); });
  // The application is shown open on the page (no button), with the plan cards under it (Dec 26 2026).
  if (startBtn) startBtn.hidden = true;
  wrap.hidden = false;
  window.addEventListener('lg-law-open', function () { if (!S.pass) open(false); });
  setTimeout(function () { if (!S.pass && !/[?&]att=/.test(location.search)) open(false); }, 0);

  // Attorney / Law firm
  var f1 = document.getElementById('pv-f1');
  function asChange() {
    var firm = f1.as.value === 'firm';
    $('.pv-firm', f1).hidden = !firm;
    document.getElementById('pv-bar-l').textContent = firm ? 'Firm registration or licence number' : 'Bar or licence number';
  }
  $$('input[name="as"]', f1).forEach(function (r) { r.addEventListener('change', asChange); });
  if (window.LGRegions) window.LGRegions(document.getElementById('pv-country'), document.getElementById('pv-region'), document.getElementById('pv-region-l'));

  f1.addEventListener('submit', function (e) {
    e.preventDefault();
    var s1 = $('.pv-v[data-v="1"]'); err(s1, '');
    var t = '';
    try { t = sessionStorage.getItem('lg_inv') || ''; } catch (x) {}
    var F = {
      as: f1.as.value, firm: f1.firm.value.trim(), firstName: f1.firstName.value.trim(), lastName: f1.lastName.value.trim(),
      country: f1.country.value, region: f1.region.value, bar: f1.bar.value.trim(), year: f1.year.value.trim(), regulator: f1.regulator.value.trim()
    };
    if (!F.firstName || !F.lastName) return err(s1, 'Please enter your first and last name.');
    if (F.as === 'firm' && !F.firm) return err(s1, "Please enter your firm's name.");
    if (!F.country || !F.region) return err(s1, F.country === 'United Kingdom' ? 'Please choose your region in England.' : 'Please choose your country and state.');
    if (!F.bar) return err(s1, F.as === 'firm' ? "Please enter your firm's registration or licence number." : 'Please enter your bar or licence number.');
    if (!/^\d{4}$/.test(F.year)) return err(s1, 'Please enter the year you were admitted.');
    if (!F.regulator) return err(s1, 'Please enter your bar association or regulator.');
    if (!f1.declaration.checked || !f1.agreement.checked) return err(s1, 'Please tick both boxes to continue.');
    var b = $('.pv-go', f1); busy(b, true, 'Saving…');
    post('start', { t: t, fields: F, declaration: true, agreement: true }).then(function (v) {
      busy(b, false);
      S = { email: v.email, pass: v.pass }; save();
      render(v); wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, function (x) { busy(b, false); err(s1, x.message); });
  });

  var f2 = document.getElementById('pv-f2');
  f2.addEventListener('submit', function (e) {
    e.preventDefault();
    var s2 = $('.pv-v[data-v="2"]'); err(s2, '');
    if (!f2.face.checked) return err(s2, 'Please agree to the face check first.');
    var b = $('.pv-go', f2); busy(b, true, 'Opening…');
    post('identity', { email: S.email, pass: S.pass, faceConsent: true, documentType: f2.doc.value }).then(function (j) { location.href = j.url; },
      function (x) { busy(b, false); err(s2, x.message); });
  });

  document.getElementById('pv-pay').addEventListener('click', function () {
    var s3 = $('.pv-v[data-v="3"]'), b = this; err(s3, ''); msg(s3, '');
    busy(b, true, 'Opening…');
    post('pay', { email: S.email, pass: S.pass }).then(function (j) { location.href = j.url; },
      function (x) { busy(b, false); err(s3, x.message); });
  });

  // Coming back from the email link, Didit or Stripe: ?att=<pass>&e=<email>[&id=returned|&paid=1]#invite-law
  try {
    var q = new URLSearchParams(location.search), p = q.get('att'), em = q.get('e');
    if (p && /^[0-9a-f]{64}$/.test(p) && em) {
      S = { email: em.toLowerCase(), pass: p }; save();
      paidReturn = q.get('paid') === '1';
      ['att', 'e', 'id', 'paid'].forEach(function (k) { q.delete(k); });
      var rest = q.toString();
      history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + '#invite-law');
      if (location.hash !== '#invite-law') location.hash = 'invite-law';
      setTimeout(function () {
        [].forEach.call(sec.querySelectorAll('.inv-step'), function (s) { s.hidden = s.getAttribute('data-step') !== '3'; });
        open(true);
      }, 80);
    }
  } catch (e) {}
})();
