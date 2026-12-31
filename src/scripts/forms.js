// Multi-step forms: validation, error summary, and an honest ending.
// No endpoint is set, so nothing is ever sent from this build. Set `endpoint` in the page module to enable POST.
const RULES = {
  email: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), 'Enter an email address like name@company.com.'],
  phone: [(v) => { const d = v.replace(/\D/g, ''); return d.length === 10 || (d.length === 11 && d[0] === '1'); }, 'Enter a 10-digit US phone number.'],
  future: [(v) => v >= new Date().toLocaleDateString('en-CA'), 'Choose today or a later date.'],
  count: [(v) => Number.isInteger(+v) && +v > 0, 'Enter a whole number above zero.'],
};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const labelOf = (el) => ($(`label[for="${el.id}"]`)?.firstChild ?? el.closest('label')?.querySelector('span'))?.textContent.trim() ?? el.name;

function problem(el) {
  if (el.type === 'checkbox') return el.required && !el.checked ? el.dataset.message : '';
  const v = el.value.trim();
  if (el.validity.badInput) return 'Enter a number.';
  if (!v) return el.required ? (el.tagName === 'SELECT' ? `Choose a ${labelOf(el).toLowerCase()}.` : `Enter your ${labelOf(el).toLowerCase()}.`.replace('your pickup', 'a pickup').replace('your delivery', 'a delivery').replace('your message', 'a message')) : '';
  const rule = RULES[el.dataset.rule];
  return rule && !rule[0](v) ? rule[1] : '';
}
function mark(el) {
  const msg = problem(el), out = document.getElementById(`${el.id}-error`);
  if (!out) return msg;
  out.textContent = msg; out.hidden = !msg;
  if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  return msg;
}

for (const form of $$('[data-form]')) {
  const steps = $$('[data-step]', form), summary = $('[data-summary]', form), result = $(`[data-outcome="${form.id}"]`);
  const checkable = (step) => $$('input:not([type=radio]),select,textarea', step);
  let at = 0;

  const go = (i) => {
    at = i;
    steps.forEach((s, k) => (s.hidden = k !== i));
    summary.hidden = true;
    const title = $('.step-title', steps[i]);
    title.focus({ preventScroll: true });
    if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ block: 'start' });
  };

  form.addEventListener('focusout', (e) => { if (e.target.matches?.('[id^=f-]') && (e.target.value || e.target.getAttribute('aria-invalid')) && e.target.type !== 'checkbox') mark(e.target); });
  form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid')) mark(e.target); });
  $$('[data-back]', form).forEach((b) => b.addEventListener('click', () => go(at - 1)));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = checkable(steps[at]).map((el) => [el, mark(el)]).filter(([, m]) => m);
    if (bad.length) {
      summary.innerHTML = `<p>${bad.length === 1 ? 'One thing needs fixing' : `${bad.length} things need fixing`}</p><ul></ul>`;
      for (const [el, m] of bad) {
        const a = document.createElement('a');
        a.href = `#${el.id}`; a.textContent = m;
        a.addEventListener('click', (ev) => { ev.preventDefault(); el.focus(); });
        const li = document.createElement('li'); li.append(a); $('ul', summary).append(li);
      }
      summary.hidden = false; summary.focus();
      return;
    }
    if (at < steps.length - 1) return go(at + 1);
    await finish();
  });

  function slip() {
    const lines = [];
    for (const el of $$('input,select,textarea', form)) {
      if (el.type === 'radio') { if (el.checked) lines.push(`${el.closest('fieldset').querySelector('legend').firstChild.textContent.trim()}: ${el.value}`); continue; }
      if (el.type === 'checkbox') { if (el.checked) lines.push(`Yes: ${el.nextElementSibling.textContent.trim()}`); continue; }
      if (el.value.trim()) lines.push(`${labelOf(el)}: ${el.value.trim()}`);
    }
    return lines.join('\n');
  }

  async function finish() {
    const text = slip(), subject = form.dataset.subject, endpoint = form.dataset.endpoint;
    const say = (title, body, actions) => {
      $('[data-outcome-title]', result).textContent = title;
      $('[data-outcome-text]', result).textContent = body;
      $('[data-outcome-slip]', result).textContent = text;
      $('[data-outcome-actions]', result).hidden = !actions;
      $('[data-mailto]', result).href = `mailto:ops@gairefreight.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      form.hidden = true; result.hidden = false;
      result.focus({ preventScroll: true });
      result.scrollIntoView({ block: 'center' });
    };
    if (!endpoint) return say('Ready, but not sent', 'This form is not connected to our inbox yet, so nothing has left your browser. Email the details below, or call us at (336) 442-1139.', true);
    const btn = $('button[type=submit]', steps[at]), label = $('span', btn), was = label.textContent;
    btn.disabled = true; label.textContent = 'Sending';
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ subject, ...Object.fromEntries(new FormData(form)) }) });
      if (!res.ok) throw new Error(res.status);
      say('Sent', 'Thank you. We reply within 24 hours.', false);
    } catch {
      say('That did not send', 'We could not reach our server. Your details are below. Email them, or call us at (336) 442-1139.', true);
    } finally { btn.disabled = false; label.textContent = was; }
  }

  $('[data-edit]', result).addEventListener('click', () => { result.hidden = true; form.hidden = false; go(0); });
  $('[data-copy]', result).addEventListener('click', async () => {
    const status = $('[data-status]', result), btn = $('[data-copy]', result);
    try { await navigator.clipboard.writeText($('[data-outcome-slip]', result).textContent); btn.textContent = 'Copied'; status.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren($('[data-outcome-slip]', result)); btn.textContent = 'Selected, now copy'; status.textContent = 'Text selected. Press copy on your keyboard.'; }
    setTimeout(() => (btn.textContent = 'Copy the text'), 2500);
  });
}

/* Quote page: the guide sign repeats the lane as it is typed. */
const sign = $('[data-lane-sign]');
if (sign) {
  const val = (k) => $(`[data-lane-in="${k}"]`)?.value.trim();
  const sync = () => {
    for (const [k, empty] of [['from', 'Pickup'], ['to', 'Delivery']]) {
      const out = $(`[data-lane="${k}"]`, sign), v = val(k);
      out.textContent = v || empty;
      out.classList.toggle('filled', !!v);
      out.style.setProperty('--len', Math.max(9, (v || empty).length));
    }
    const n = val('pallets');
    $('[data-lane="load"]', sign).textContent = [val('type'), n && `${n} ${n === '1' ? 'pallet' : 'pallets'}`].filter(Boolean).join(', ') || 'Your load';
  };
  try {
    const load = JSON.parse(sessionStorage.getItem('gfl-load') ?? 'null');
    if (load) { for (const [k, key] of [['pallets', 'pallets'], ['type', 'type'], ['from', 'pickup'], ['to', 'delivery']]) if (load[key]) $(`[data-lane-in="${k}"]`).value = load[key]; sessionStorage.removeItem('gfl-load'); }
  } catch {}
  document.addEventListener('input', sync);
  sync();
}

/* Links such as /contact-us?topic=dispatch preselect the subject. */
const topic = { dispatch: 'Dispatch for my truck', partnership: 'Regular lane or partnership' }[new URLSearchParams(location.search).get('topic')];
if (topic && $('#f-subject')) $('#f-subject').value = topic;
