/* ============================================================================
 * PIXEL STUDIOS · "discuss your profile" brief
 * ----------------------------------------------------------------------------
 * The profiles page has its own entry point: a visitor who wants a profile but
 * has not chosen a concept yet. This screen takes their details, asks how the
 * page should work, and posts the same /api/order shape the store uses — one
 * order desk, wherever the brief started.
 *
 * It also keeps the small phone preview on the right in step with the form, so
 * the visitor sees their own business name on a page before they send it.
 * ==========================================================================*/

(function () {
  'use strict';

  var form = document.getElementById('profileBrief');
  if (!form) return;

  /* Arriving from the library: "discuss a similar profile" carries the concept
     they were looking at, so the brief starts already half-filled. */
  var params = new URLSearchParams(window.location.search);
  var concept = params.get('concept') || '';
  var conceptBrand = params.get('brand') || concept || '';
  var conceptFamily = params.get('family') || [params.get('theme'), params.get('layout')].filter(Boolean).join(' · ');
  var conceptType = params.get('type') || '';
  if (conceptBrand) {
    var note = document.getElementById('conceptNote');
    if (note) {
      note.hidden = false;
      note.innerHTML = '<span class="sr-eyebrow">Starting from the library</span>' +
        '<p>You picked <b>' + esc(conceptBrand) + '</b>' + (conceptFamily ? ' · ' + esc(conceptFamily) : '') +
        '. Keep what you like about it and change the rest below — this brief is about your business, not the sample.</p>';
    }
    if (form.elements.describe && !form.elements.describe.value) {
      form.elements.describe.value = 'I liked the ' + conceptBrand + ' sample' +
        (conceptFamily ? ' (' + conceptFamily + ')' : '') + ' — I would like something in that spirit for my business. ';
    }
  }

  var API = window.PixelAPI;
  var errEl = document.getElementById('briefError');
  var WHATSAPP = '2349031528732';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  /* ------------------------------------------------------- live preview -- */
  var pvName = document.getElementById('pvName');
  var pvRole = document.getElementById('pvRole');
  var pvAvatar = document.getElementById('pvAvatar');
  var pvRows = document.getElementById('pvRows');

  function paintPreview() {
    var business = form.elements.business.value.trim();
    var role = form.elements.role.value.trim();
    var city = form.elements.city.value.trim();

    if (business) pvName.textContent = business;
    else pvName.textContent = 'Your business name';

    pvRole.textContent = [role || 'What you do', city].filter(Boolean).join(' · ') || 'What you do · where you are';

    var words = (business || 'Your Business').split(/\s+/).filter(Boolean);
    pvAvatar.textContent = (words.slice(0, 2).map(function (w) { return w[0]; }).join('') || 'AB').toUpperCase();

    var picks = [];
    form.querySelectorAll('input[name="sections"]:checked').forEach(function (c) { picks.push(c.value); });
    if (!picks.length) picks = ['About', 'Services', 'Gallery', 'Contact'];
    pvRows.innerHTML = picks.slice(0, 5).map(function (p, i) {
      return '<span><b>0' + (i + 1) + '</b>' + esc(p) + '</span>';
    }).join('');
  }

  ['business', 'role', 'city'].forEach(function (n) {
    if (form.elements[n]) form.elements[n].addEventListener('input', paintPreview);
  });
  form.addEventListener('change', function (e) {
    if (e.target && e.target.name === 'sections') paintPreview();
    if (e.target && e.target.name === 'profileType') paintType();
  });

  /* The two kinds ask for slightly different things, so the form says so. */
  function paintType() {
    var picked = form.querySelector('input[name="profileType"]:checked');
    var kind = picked ? picked.value : 'Personal profile';
    var personal = kind === 'Personal profile';
    var label = document.getElementById('businessLabel');
    if (label) label.innerHTML = personal ? 'Business name <em>required</em>' : 'Company name <em>required</em>';
    var note = document.getElementById('typeNote');
    if (note) {
      note.textContent = personal
        ? 'A personal profile leads with your picture, rank and business name, then your listings, hours and a contact card visitors can save to their phone.'
        : 'A business profile leads with a logo and a hero image, then home, about, gallery, team, contact and listings as tabs.';
    }
    var pvNote = document.getElementById('previewNote');
    if (pvNote) {
      pvNote.textContent = personal
        ? 'Personal profiles put the person first — picture, rank, business name, a save-contact button, listings, hours and office. Your words replace every grey area.'
        : 'Business profiles put the company first — logo and hero image, then six tabs. Your photos, logo and copy replace every grey area.';
    }
    if (pvRole) {
      pvRole.textContent = personal
        ? (form.elements.role.value.trim() || 'Your role · your business')
        : (form.elements.role.value.trim() || 'What you do · where you are');
    }
  }

  paintPreview();
  paintType();

  /* ------------------------------------------------------------ submit -- */
  function collect() {
    var values = {};
    Array.prototype.forEach.call(form.querySelectorAll('input, textarea'), function (el) {
      if (!el.name) return;
      if (el.type === 'checkbox') {
        if (el.checked) values[el.name] = values[el.name] ? values[el.name] + ', ' + el.value : el.value;
        return;
      }
      if (el.type === 'radio') { if (el.checked) values[el.name] = el.value; return; }
      if (String(el.value).trim() !== '') values[el.name] = el.value.trim();
    });
    return values;
  }

  function showError(msg) {
    errEl.textContent = msg;
    errEl.hidden = false;
    errEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function whatsappLink(values) {
    var lines = ['Hello Pixel Studios!', '', 'I would like a digital business profile.', '',
      'Name: ' + (values.name || ''), 'Business: ' + (values.business || ''),
      'Email: ' + (values.email || ''), 'Phone: ' + (values.phone || '')];
    if (values.role) lines.push('What I do: ' + values.role);
    if (values.sections) lines.push('Sections: ' + values.sections);
    if (values.look) lines.push('Feel: ' + values.look);
    if (values.city) lines.push('City: ' + values.city);
    if (values.domain) lines.push('Domain: ' + values.domain);
    if (values.describe) lines.push('', 'How it should work:', values.describe);
    if (values.assets) lines.push('', 'Photos/links:', values.assets);
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errEl.hidden = true;
    var v = collect();

    if (!v.name || v.name.length < 2) return showError('Please tell us your name.');
    if (!v.business) return showError('Please tell us your business name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email || '')) return showError('Please use an email address we can reply to.');
    if (String(v.phone || '').replace(/\D/g, '').length < 7) return showError('Please add a phone number we can reach you on.');
    if (!v.describe || v.describe.length < 12) return showError('A sentence or two about how you want the profile to work helps us reply properly.');

    var payload = {
      customer: {
        name: v.name, email: v.email, phone: v.phone,
        business: v.business, city: v.city || ''
      },
      items: [{
        service: 'digital-business-profile',
        sample: 'Custom direction',
        custom: true,
        quantity: '',
        notes: '',
        answers: {
          business: v.business,
          name: v.name,
          profileType: v.profileType || 'Personal profile',
          role: v.role || '',
          sections: v.sections || '',
          look: v.look || '',
          describe: v.describe,
          photos: v.assets || '',
          domain: v.domain || '',
          inspiredBy: conceptBrand ? conceptBrand + ' (' + concept + ')' : ''
        }
      }],
      note: 'Profile brief started on /profiles/discuss.html'
    };

    var btn = form.querySelector('[type="submit"]');
    var original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Sending your brief…';

    API.post('order', payload).then(function (res) {
      btn.disabled = false;
      btn.innerHTML = original;
      if (res && res.ok && res.orderNo) return thanks(res.orderNo, v);
      showError((res && res.error) || 'We could not send that just now.');
      fallback(v);
    }).catch(function () {
      btn.disabled = false;
      btn.innerHTML = original;
      showError('The connection dropped. Your answers are still here — you can send them on WhatsApp.');
      fallback(v);
    });
  });

  function fallback(v) {
    var card = document.getElementById('formCard');
    if (card.querySelector('.quick-wa')) return;
    var a = document.createElement('a');
    a.className = 'btn btn-primary quick-wa';
    a.href = whatsappLink(v);
    a.target = '_blank';
    a.rel = 'noopener';
    a.style.marginTop = '12px';
    a.innerHTML = 'Send this brief on WhatsApp <span aria-hidden="true">↗</span>';
    card.appendChild(a);
  }

  function thanks(orderNo, v) {
    var card = document.getElementById('formCard');
    card.innerHTML = '' +
      '<div class="thanks">' +
        '<div class="success-anim" aria-hidden="true">' +
          '<span class="success-ring success-ring--1"></span>' +
          '<span class="success-ring success-ring--2"></span>' +
          '<svg class="success-tick" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 27l7.5 7.5L38 19" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</div>' +
        '<span class="sr-eyebrow">Brief received</span>' +
        '<h2>Details sent successfully.</h2>' +
        '<p>Your profile brief is with the studio and a copy is on its way to your inbox. <strong>Our team will contact you soon</strong> — usually within one working day.</p>' +
        '<div class="success-order"><span>Your order number</span><b>' + esc(orderNo) + '</b><small>Keep this. Quote it if you call or message us.</small></div>' +
        '<div class="thanks-actions">' +
          '<a class="btn btn-primary" target="_blank" rel="noopener" href="https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Hello Pixel Studios! I have just sent profile brief ' + orderNo + ' on your website.') + '">Complete your order on WhatsApp <span aria-hidden="true">↗</span></a>' +
          '<a class="btn btn-ghost" href="index.html">Back to the profile library</a>' +
        '</div>' +
      '</div>';
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
})();
