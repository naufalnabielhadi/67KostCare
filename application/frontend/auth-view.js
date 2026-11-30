import { api, bindForm, brand, icon, input, notify } from './ui.js';

function building() {
  const windows = '<i></i>'.repeat(4);
  const floor = `<div class="floor">${windows}</div>`;
  return `<div class="elevation" aria-hidden="true"><div class="wing">${floor.repeat(2)}</div><div class="tower">${floor.repeat(3)}</div><div class="annex">${floor}</div></div>`;
}
export function authView(root, register, signedIn) {
  const title = register ? 'Daftar akun pengelola' : 'Masuk ke KostCare67';
  document.title = title + ' · KostCare67';
  root.innerHTML = `<main class="auth-page">
    <section class="auth-cover">${brand()}
      <div class="auth-intro"><h2>Kelola laporan<br>kerusakan <em>fasilitas kos.</em></h2>
      <ul><li>${icon('door-open')}Catat kamar dan fasilitas.</li><li>${icon('clipboard2-check')}Pantau status penanganan.</li>
      <li>${icon('clock-history')}Telusuri riwayat laporan.</li></ul></div>
      ${building()}<div class="cover-footer">${icon('shield-lock')} Akses untuk pengelola kos</div></section>
    <section class="auth-side"><div class="auth-card"><div class="form-mark">${icon(register ? 'person-plus' : 'box-arrow-in-right')}</div>
    <h1>${title}</h1><p>${register ? 'Lengkapi data untuk membuat akun.' : 'Gunakan akun pengelola yang sudah terdaftar.'}</p>
    <form>${register ? input('Nama pengelola','<input class="form-control" name="nama" autocomplete="name" placeholder="Nama lengkap" required maxlength="80">') : ''}
    ${input('Email','<input class="form-control" type="email" name="email" placeholder="nama@contoh.id" autocomplete="email" required maxlength="254">')}
    ${input('Kata sandi',`<span class="password-wrap"><input class="form-control" type="password" name="password" placeholder="${register ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}" autocomplete="${register ? 'new-password' : 'current-password'}" maxlength="128" ${register ? 'minlength="8"' : ''} required><button class="password-toggle" type="button" aria-label="Tampilkan kata sandi">${icon('eye')}</button></span>`)}
    <div class="form-error" role="alert"></div><button type="submit" class="btn btn-primary w-100">${register ? 'Daftar' : 'Masuk'}</button></form>
    <div class="auth-switch">${register ? 'Sudah punya akun? <a href="#login">Masuk</a>' : 'Belum punya akun? <a href="#register">Daftar</a>'}</div>
    </div></section></main>`;
  root.querySelector('.password-toggle').onclick = event => {
    const button = event.currentTarget;
    const field = root.querySelector('[name=password]');
    const show = field.type === 'password';
    field.type = show ? 'text' : 'password';
    button.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    button.innerHTML = icon(show ? 'eye-slash' : 'eye');
  };
  bindForm(root.querySelector('form'), async data => {
    const account = await api(register ? 'auth/register' : 'auth/login', 'POST', data);
    if (register) {
      location.hash = 'login';
      notify('Akun berhasil dibuat. Silakan masuk.');
    } else signedIn(account);
  });
}
