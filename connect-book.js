/* Sensei Sushi - sends table bookings to the admin dashboard */
(function () {
  var API = 'https://sensei-sushi-api.sherifebrahim662.workers.dev';
  var WA = '201094996401';
  var form = document.getElementById('bookform');
  if (!form) return;
  var sending = false;

  function fallbackWhatsApp() {
    var name = form.elements.name.value.trim();
    var party = form.elements.party.value;
    var date = form.elements.date.value;
    var time = form.elements.time.value;
    var note = form.elements.note.value.trim();
    var phone = form.elements.phone ? form.elements.phone.value.trim() : '';
    var msg = 'Table request - Sensei Sushi\nName: ' + name + '\n' + (phone ? ('Phone: ' + phone + '\n') : '') + 'Party: ' + party + '\nDate: ' + date + '\nTime: ' + time + (note ? ('\nNote: ' + note) : '');
    window.location.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
  }

  function show(html) {
    var box = document.getElementById('bookSentBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'bookSentBox';
      box.style.cssText = 'margin-top:12px;padding:14px;border-radius:12px;border:1px solid #2a2a2e;background:#141416;color:#f4f2ee;font-size:.95rem;line-height:1.6';
      form.appendChild(box);
    }
    box.innerHTML = html;
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }


  var MSG = {
    name: 'Please enter your name.',
    phone: 'That mobile number does not look right. Use 11 digits, e.g. 01012345678.',
    address: 'Please write your full address so the delivery reaches you.',
    items: 'Pick at least one item.',
    item: 'One of the items is not available right now. Refresh the page and try again.',
    variant: 'One of the sizes is not available right now. Refresh the page and try again.',
    date: 'Please pick a valid date.',
    past: 'That date has already passed. Pick today or a later date.',
    time: 'That time is not valid. Pick a time between 12:00 and 23:59.',
    party: 'That party size is not valid. From 1 to 40 guests.',
    rate: 'We received too many requests from this number. Wait 10 minutes and try again.',
    timeout: 'The connection is slow and your request was not sent.',
    network: 'We could not reach the server just now.'
  };
  function fail(r) {
    var code = (r && r.error) || 'network';
    var msg = MSG[code] || 'We could not save your request just now.';
    var head = (code === 'network' || code === 'timeout') ? 'Your request was not sent' : 'Please check the form';
    show('<div style="font-weight:800;color:#ff9d9d;margin-bottom:6px">' + head + '</div>' +
      '<div>' + msg + '</div>' +
      '<div style="margin-top:12px;font-size:.85rem;color:#9c9a96">If it keeps happening, or you cannot fix it, message us on WhatsApp:</div>' +
      '<a href="https://wa.me/' + WA + '" style="display:inline-block;margin-top:8px;background:#1f9d55;color:#fff;text-decoration:none;font-weight:800;padding:12px 18px;border-radius:10px">Call us on WhatsApp</a>');
  }

  document.addEventListener('submit', function (e) {
    if (e.target !== form) return;
    e.preventDefault();
    e.stopPropagation();
    if (sending) return;
    if (!form.reportValidity()) return;

    var payload = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone ? form.elements.phone.value.trim() : '',
      party: form.elements.party.value,
      date: form.elements.date.value,
      time: form.elements.time.value,
      note: form.elements.note.value.trim()
    };

    sending = true;
    var btn = form.querySelector('button[type=submit], .send');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }

    var done = false;
    var timer = setTimeout(function () {
      if (done) return;
      done = true; sending = false;
      fail({error:'timeout'});
    }, 12000);

    fetch(API + '/api/booking', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (done) return;
      done = true; clearTimeout(timer);
            if (r && r.ok && r.duplicate) {
        var dlink2 = r.track ? ('<a href="' + r.track + '" style="display:block;text-align:center;background:#da0f10;color:#fff;text-decoration:none;font-weight:800;font-size:1rem;padding:14px;border-radius:12px;margin-top:14px">Track your booking</a>') : '';
        show('<div style="font-size:1.02rem;font-weight:800;margin-bottom:8px">Booking already received</div>' +
          '<div>We already have this booking from you, so it was not saved twice. Booking number <b>#' + r.code + '</b>.</div>' + dlink2 +
          '<div style="margin-top:10px;font-size:.85rem;color:#9c9a96">We will confirm your table shortly.</div>');
        if (btn) { btn.disabled = false; btn.textContent = 'Sent'; }
      } else if (r && r.ok) {
        var blink = r.track ? ('<div style="margin-top:12px"><a href="' + r.track + '" style="display:inline-block;background:#da0f10;color:#fff;text-decoration:none;font-weight:800;padding:11px 18px;border-radius:10px">Track your booking</a></div>') : '';
        show('Table request received <b>#' + r.code + '</b><br>' + payload.party + ' guests - ' + payload.date + ' at ' + payload.time +
          '<br>We will confirm your table shortly, no need to call. This page updates itself the moment your table is confirmed.' + blink);
        if (btn) { btn.disabled = false; btn.textContent = 'Sent'; }
      } else {
        sending = false;
        fail(r);
        if (btn) { btn.disabled = false; btn.textContent = 'Request a table'; }
      }
    }).catch(function () {
      if (done) return;
      done = true; clearTimeout(timer);
      sending = false;
      fail({error:'network'});
    });
  }, true);
})();
