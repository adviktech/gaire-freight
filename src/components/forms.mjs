import { esc, submit, corner } from './ui.mjs';

/** One labelled field. `rule` picks the message and pattern in scripts/forms.js. */
export function field({ name, label, type = 'text', required = false, hint = '', rule = '', options, attrs = '', half = false }) {
  const id = `f-${name}`;
  const described = [hint && `${id}-hint`, `${id}-error`].filter(Boolean).join(' ');
  const common = `id="${id}" name="${name}" aria-describedby="${described}" ${required ? 'required' : ''} ${rule ? `data-rule="${rule}"` : ''} ${attrs}`;
  const control =
    type === 'select'
      ? `<div class="select"><select ${common}><option value="">Choose one</option>${options.map((o) => `<option>${esc(o)}</option>`).join('')}</select></div>`
      : type === 'textarea'
        ? `<textarea rows="5" ${common}></textarea>`
        : `<input type="${type}" ${common}>`;
  return `<div class="field${half ? ' half' : ''}"><label for="${id}">${label}${required ? '' : ' <span class="opt">optional</span>'}</label>${hint ? `<p class="hint" id="${id}-hint">${hint}</p>` : ''}${control}<p class="error" id="${id}-error" hidden></p></div>`;
}

export const checkbox = ({ name, label, required = false, message = '' }) =>
  `<div class="field"><label class="check"><input type="checkbox" id="f-${name}" name="${name}" value="Yes" ${required ? 'required' : ''} ${message ? `data-message="${esc(message)}"` : ''} aria-describedby="f-${name}-error"><span>${label}</span></label><p class="error" id="f-${name}-error" hidden></p></div>`;

export const radios = ({ name, legend, options }) =>
  `<fieldset class="field"><legend>${legend} <span class="opt">optional</span></legend><div class="chips">${options
    .map((o) => `<label class="chip"><input type="radio" name="${name}" value="${esc(o)}"><span>${o}</span></label>`)
    .join('')}</div></fieldset>`;

/**
 * Form shell. `steps` is [{ title, body }]; one step renders as a plain form.
 * No endpoint is configured, so a valid form ends on a "ready, not sent" panel. See README, "Connecting the forms".
 */
export const form = ({ id, subject, steps, action, endpoint = '' }) => `
<form class="form" id="${id}" novalidate data-form data-subject="${esc(subject)}" data-endpoint="${endpoint}">
  <div class="error-summary" data-summary tabindex="-1" role="alert" hidden></div>
  <noscript><p class="notice">This form needs JavaScript. You can call or email us instead, using the details at the bottom of the page.</p></noscript>
  ${steps
    .map(
      (s, i) => `<fieldset class="step" data-step="${i}" ${i ? 'hidden' : ''}>
      <legend class="step-title" tabindex="-1">${steps.length > 1 ? `<span class="step-count">Step ${i + 1} of ${steps.length}</span>` : ''}${s.title}</legend>
      <div class="fields">${s.body}</div>
      <div class="form-actions">${i < steps.length - 1 ? `<button class="btn btn-plate" type="submit"><span>${s.next}</span>${corner}</button>` : submit(action)}${i ? '<button class="btn btn-line" type="button" data-back>Back</button>' : ''}</div>
    </fieldset>`,
    )
    .join('')}
</form>
<section class="outcome" data-outcome="${id}" tabindex="-1" hidden aria-live="polite">
  <h2 data-outcome-title></h2>
  <p data-outcome-text></p>
  <pre class="slip" data-outcome-slip tabindex="0" aria-label="Your details"></pre>
  <div class="form-actions" data-outcome-actions>
    <a class="btn btn-plate" data-mailto href="#"><span>Open in my email app</span>${corner}</a>
    <button class="btn btn-line" type="button" data-copy>Copy the text</button>
    <button class="btn btn-line" type="button" data-edit>Edit</button>
  </div>
  <p class="sr" role="status" data-status></p>
</section>`;
