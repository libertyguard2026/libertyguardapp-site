/* Nonprofit Community Partnership registration (approved design, Dec 27 2026).
   1 Organization → 2 $10.00 USD fee (Stripe) → 3 Didit: organization (KYB) then the representative's ID, confirmed automatically → 4 Invite packet.
   Works with the website server at api.libertyguardapp.com/api/nonprofit/. */
(function () {
  var API = 'https://api.libertyguardapp.com/api/nonprofit/';
  var sec = document.getElementById('view-invite-nonprofit'); if (!sec) return;
  var wrap = sec.querySelector('.npa'); if (!wrap) return;
  var KEY = 'lg_np', S = {}, poll = null, paidReturn = false;
  try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function $(s, r) { return (r || wrap).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || wrap).querySelectorAll(s)); }
  var NAMES = [['Organization', 'Your details'], ['Fee', '$10.00 USD, one-time'], ['Verification', 'Didit KYB and ID'], ['Invite packet', 'Flyers and QR codes']];
  var IC = ['<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5"/>', '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>'];
  var CHK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
  function show(n) {
    $('#np-steps').innerHTML = NAMES.map(function (x, i) {
      var st = (i + 1 < n) ? 'done' : i + 1 === n ? 'on' : '';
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
    clearTimeout(poll);
    if (v.step === 4 && v.packet) return packet(v);
    if (v.step === 2) {
      show(2); var sf = $('.pv-v[data-v="2"]'); err(sf, ''); msg(sf, paidReturn ? 'Confirming your payment…' : '');
      if (paidReturn) poll = setTimeout(refresh, 3000);
      return;
    }
    paidReturn = false;
    show(3);
    var s2 = $('.pv-v[data-v="3"]'), btn = $('#np-verify');
    err(s2, ''); msg(s2, '');
    var kyb = v.kyb, id = v.id;
    $$('.np-how div', s2).forEach(function (d) { d.classList.remove('on', 'done'); });
    var dk = $('.np-how [data-c="kyb"]', s2), di = $('.np-how [data-c="id"]', s2);
    if (kyb === 'verified') dk.classList.add('done'); else dk.classList.add('on');
    if (id === 'verified') di.classList.add('done'); else if (kyb === 'verified' || kyb === 'review') di.classList.add('on');
    btn.hidden = false; btn.firstChild.nodeValue = (kyb === 'verified' || kyb === 'review') ? 'Verify my ID with Didit' : 'Start verification with Didit';
    if (v.status === 'declined' || kyb === 'declined' || id === 'declined') { err(s2, "Your verification didn't go through. Please contact Liberty Guard Support."); btn.hidden = true; }
    else if (kyb === 'started') msg(s2, 'If you have finished your organization check, the result can take a few minutes to arrive.');
    else if (kyb === 'review' && id === 'verified') msg(s2, 'Didit is reviewing your organization. This can take a little while. We will update this page when it is done.');
    else if (kyb === 'review') msg(s2, 'Didit is reviewing your organization. You can verify your ID now.');
    else if (id === 'started') msg(s2, 'If you have finished your ID check, the result can take a few minutes to arrive.');
    else if (id === 'review') msg(s2, 'Didit is reviewing your ID. We will update this page when it is done.');
    if (id === 'review' || (kyb === 'review' && id === 'verified')) btn.hidden = true;
    var wait = (kyb === 'started' || kyb === 'review' || id === 'started' || id === 'review') ? 15000 : 0;
    if (wait) poll = setTimeout(refresh, wait);
  }
  function packet(v) {
    show(4);
    var p = v.packet;
    $('#np-org').textContent = v.org || 'Your organization';
    $('#np-q-personal').src = p.qr.personal; $('#np-q-family').src = p.qr.family; $('#np-q-org').src = p.qr.personal;
    $('#np-fp').href = p.flyers.personal; $('#np-fp4').href = p.flyers.personalA4; $('#np-ff').href = p.flyers.family; $('#np-ff4').href = p.flyers.familyA4;
    $('#np-qdl').href = p.qr.personal; $('#np-link').textContent = p.personal;
    // The rail shows every step done.
    $$('#np-steps .pv-st').forEach(function (s, i) { if (i < 3) { s.className = 'pv-st done'; s.querySelector('svg').innerHTML = CHK; } });
  }
  function refresh() {
    if (!S.pass || !S.email) return;
    post('status', { email: S.email, pass: S.pass }).then(render, function (e) {
      if (e.status === 401) { S = {}; save(); open(); err($('.pv-v[data-v="1"]'), e.message); }
    });
  }
  function open() {
    if (S.pass && S.email) return refresh();
    show(1);
    var email = '', t = '';
    try { email = sessionStorage.getItem('lg_inv_email') || ''; t = sessionStorage.getItem('lg_inv') || ''; } catch (e) {}
    $('#np-email').textContent = email;
    err($('.pv-v[data-v="1"]'), '');
    if (!email || !t) err($('.pv-v[data-v="1"]'), 'Please open the link or QR code in your invitation email to start your registration.');
  }
  // Resume link from the email: ?np=<pass>&e=<email>#invite-nonprofit
  try {
    var q = new URLSearchParams(location.search), rp = q.get('np'), re = q.get('e');
    if (rp && /^[0-9a-f]{64}$/.test(rp) && re) { S = { pass: rp, email: re.toLowerCase() }; save(); paidReturn = q.get('paid') === '1'; ['np', 'e', 'v', 'paid'].forEach(function (k) { q.delete(k); }); var rest = q.toString(); history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash); }
  } catch (e) {}
  window.addEventListener('lg-np-open', function () { if (!S.pass) open(); });
  open();

  if (window.LGRegions) window.LGRegions(document.getElementById('np-country'), document.getElementById('np-region'), document.getElementById('np-region-l'));
  var f1 = document.getElementById('np-f1');
  f1.addEventListener('submit', function (e) {
    e.preventDefault();
    var s1 = $('.pv-v[data-v="1"]'), btn = $('.pv-go', f1), t = '';
    try { t = sessionStorage.getItem('lg_inv') || ''; } catch (x) {}
    if (!t) return err(s1, 'Please open the link or QR code in your invitation email to start your registration.');
    var F = {}; ['org', 'ein', 'website', 'country', 'region', 'firstName', 'lastName', 'role'].forEach(function (k) { F[k] = (f1[k].value || '').trim(); });
    if (!F.org) return err(s1, "Please enter your organization's name.");
    if (!F.ein) return err(s1, 'Please enter your EIN or charity number.');
    if (!F.country || !F.region) return err(s1, F.country === 'United Kingdom' ? 'Please choose your region in England.' : 'Please choose your country and state.');
    if (!F.firstName || !F.lastName) return err(s1, 'Please enter your first and last name.');
    if (!F.role) return err(s1, 'Please enter your role.');
    if (!f1.declaration.checked) return err(s1, 'Please tick the box to continue.');
    err(s1, ''); busy(btn, true, 'Saving… ');
    post('start', { t: t, fields: F, declaration: true }).then(function (v) {
      busy(btn, false); S = { pass: v.pass, email: v.email }; save(); render(v);
      setTimeout(function () { wrap.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
    }, function (x) { busy(btn, false); err(s1, x.message); });
  });
  var f2 = document.getElementById('np-f2');
  f2.addEventListener('submit', function (e) {
    e.preventDefault();
    var s2 = $('.pv-v[data-v="3"]'), btn = $('#np-verify');
    if (!f2.consent.checked) return err(s2, 'Please agree to the Didit checks first.');
    err(s2, ''); busy(btn, true, 'Opening Didit… ');
    post('verify', { email: S.email, pass: S.pass, consent: true }).then(function (j) { location.href = j.url; }, function (x) { busy(btn, false); err(s2, x.message); });
  });
  $('#np-pay').addEventListener('click', function () {
    var sf = $('.pv-v[data-v="2"]'), btn = $('#np-pay');
    err(sf, ''); busy(btn, true, 'Opening secure payment… ');
    post('pay', { email: S.email, pass: S.pass }).then(function (j) { location.href = j.url; }, function (x) { busy(btn, false); err(sf, x.message); });
  });
  $('#np-copy').addEventListener('click', function () {
    var t = $('#np-link').textContent, m = $('#np-copied');
    function done() { m.textContent = 'Link copied.'; m.hidden = false; setTimeout(function () { m.hidden = true; }, 2200); }
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () {}); else done();
  });
})();
