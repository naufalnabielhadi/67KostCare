export const statuses = ['Belum Ditangani', 'Dalam Penanganan', 'Selesai'];
export const icon = name => `<i aria-hidden="true" class="bi bi-${name}"></i>`;
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
export const brand = () => `<span class="brand"><span class="brand-icon">${icon('buildings')}</span>KostCare<span class="brand-number">67</span></span>`;
export const badge = value => `<span class="status s${statuses.indexOf(value)}"><b></b>${esc(value)}</span>`;
export const options = (rows, selected, value, label, placeholder) =>
  `<option value="">${esc(placeholder)}</option>` + rows.map(row => {
    const id = value(row);
    return `<option value="${esc(id)}" ${id === selected ? 'selected' : ''}>${esc(label(row))}</option>`;
  }).join('');
export const dateLabel = value => new Intl.DateTimeFormat('id-ID', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC'
}).format(new Date(value + 'T00:00:00Z'));
export async function api(path, method = 'GET', body) {
  const response = await fetch('/api/' + path, { method, credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || 'Permintaan gagal.');
    error.status = response.status;
    if (response.status === 401 && !path.startsWith('auth/')) window.dispatchEvent(new Event('session-ended'));
    throw error;
  }
  return data;
}
let noticeTimer;
export function notify(message, error = false) {
  const box = document.querySelector('#notice');
  box.textContent = message;
  box.className = error ? 'visible issue' : 'visible';
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => box.className = '', 4300);
}
export function openDialog(title, content) {
  const dialog = document.querySelector('#modal');
  dialog.innerHTML = `<div class="dialog-head"><h2 id="modal-title">${esc(title)}</h2>
    <button type="button" class="icon-btn" data-close aria-label="Tutup">${icon('x-lg')}</button></div>${content}`;
  if (!dialog.open) dialog.showModal();
  dialog.querySelectorAll('[data-close]').forEach(button => button.onclick = () => dialog.close());
  return dialog;
}
export const input = (title, html) => `<label class="field"><span>${title}</span>${html}</label>`;
export function bindForm(form, handler) {
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector('[type=submit]');
    if (button.disabled) return;
    button.disabled = true;
    const error = form.querySelector('.form-error');
    if (error) error.textContent = '';
    try { await handler(Object.fromEntries(new FormData(form))); }
    catch (e) {
      if (error) error.textContent = e.message;
      else notify(e.message, true);
    } finally { button.disabled = false; }
  };
}
