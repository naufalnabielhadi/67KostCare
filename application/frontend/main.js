import { api, notify, options } from './ui.js';
import { authView } from './auth-view.js';
import { editForm, deleteForm, reportDetail } from './forms.js';
import { isPage, pageData, shell } from './workspace.js';

const root = document.querySelector('#app');
let user, version = 0, filters = {}, lastPage;
const go = page => { location.hash = page; };
function expired() {
  user = null;
  document.querySelector('#modal').close();
  go('login');
}
window.addEventListener('session-ended', expired);
window.addEventListener('hashchange', render);
async function render() {
  const current = ++version;
  const page = location.hash.slice(1) || (user ? 'dashboard' : 'login');
  document.querySelector('#modal').close();
  if (!user) {
    root.onclick = null;
    if (!['register', 'login'].includes(page)) return go('login');
    authView(root, page === 'register', account => { user = account; go('dashboard'); });
    return;
  }
  if (!isPage(page)) return go('dashboard');
  if (page !== lastPage) filters = {};
  lastPage = page;
  root.innerHTML = shell(page, user);
  document.title = root.querySelector('h1').textContent + ' · KostCare67';
  function menu(open) {
    root.querySelector('.layout').classList.toggle('menu-open', open);
    root.querySelector('#menu').setAttribute('aria-expanded', String(open));
  }
  root.querySelector('#menu').onclick = () => menu(true);
  root.querySelector('.scrim').onclick = () => menu(false);
  root.querySelector('nav').addEventListener('click', event => {
    if (event.target.closest('a')) menu(false);
  });
  root.onkeydown = event => {
    if (event.key === 'Escape' && root.querySelector('.menu-open')) {
      menu(false);
      root.querySelector('#menu').focus();
    }
  };
  root.querySelector('#logout').onclick = async () => {
    try { await api('auth/logout','POST'); filters = {}; expired(); notify('Anda sudah keluar.'); }
    catch (error) { notify(error.message, true); }
  };
  const done = async message => { notify(message); await render(); };
  const key = ['dashboard','laporan'].includes(page) ? 'laporan' : page;
  root.onclick = async event => {
    const button = event.target.closest('[data-new],[data-act]');
    if (!button) return;
    const { id, act, label } = button.dataset;
    try {
      menu(false);
      if (button.dataset.new) await editForm(button.dataset.new, null, done);
      if (act === 'edit') await editForm(key, id, done);
      if (act === 'delete') deleteForm(key,id,label,done);
      if (act === 'detail') await reportDetail(id, () => editForm(key,id,done).catch(e => notify(e.message,true)));
    } catch (error) { notify(error.message, true); }
  };
  try {
    const { html, facilities } = await pageData(page, filters);
    if (current !== version) return;
    root.querySelector('#view').innerHTML = html;
    const form = root.querySelector('#filters');
    if (!form) return;
    const extra = form.querySelector('.filter-extra');
    form.querySelector('#more').onclick = event => {
      extra.hidden = !extra.hidden;
      event.currentTarget.setAttribute('aria-expanded', String(!extra.hidden));
    };
    form.elements.kamarId.onchange = () => {
      const room = form.elements.kamarId.value;
      form.elements.fasilitasId.innerHTML = options(facilities.filter(f => !room || f.kamarId === room),
        '', f=>f.id, f=>f.nama, 'Semua fasilitas');
    };
    form.onsubmit = event => { event.preventDefault(); filters = Object.fromEntries(new FormData(form)); render(); };
    if (form.querySelector('#reset')) form.querySelector('#reset').onclick = () => { filters = {}; render(); };
  } catch (error) {
    if (current !== version) return;
    root.querySelector('#view').textContent = error.message;
    notify(error.message,true);
  }
}
try { user = await api('auth/me'); }
catch (error) { if (error.status !== 401) notify(error.message,true); }
render();
