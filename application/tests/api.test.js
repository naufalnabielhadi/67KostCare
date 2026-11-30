const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');
const createApp = require('../backend/app');
const seed = require('../backend/seed.json');

const account = { nama: 'Pengelola Uji', email: 'uji@example.test', password: randomBytes(18).toString('hex') };
const room = { nomor: '401', lantai: 4 };
const report = { kamarId: 'K01', fasilitasId: 'F01', tanggalLapor: '2028-02-29', deskripsi: 'Periksa kipas', status: 'Belum Ditangani' };
let server, base, cookie;

async function request(route, method = 'GET', body, expected = 200) {
  const res = await fetch(base + '/api/' + route, { method,
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: body === undefined ? undefined : JSON.stringify(body) });
  const result = res.status === 204 ? null : await res.json();
  assert.equal(res.status, expected, JSON.stringify(result));
  return { result, res };
}
async function signIn() {
  await request('auth/register', 'POST', account, 201);
  const { res } = await request('auth/login','POST',account);
  cookie = res.headers.get('set-cookie').split(';')[0];
  return res;
}
beforeEach(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
  cookie = '';
});
afterEach(async () => {
  await new Promise(resolve => server.close(resolve));
});
test('Aset frontend dan pustaka lokal dapat dimuat', async () => {
  for (const route of ['/', '/main.js', '/vendor/bootstrap/bootstrap.min.css', '/vendor/icons/bootstrap-icons.min.css',
    '/vendor/icons/fonts/bootstrap-icons.woff2']) assert.equal((await fetch(base + route)).status, 200, route);
});
test('Registrasi, login, profil terbatas, cookie, dan pencabutan sesi', async () => {
  await request('kamar','GET',undefined,401);
  const res = await signIn();
  assert.match(res.headers.get('set-cookie'), /HttpOnly/);
  assert.match(res.headers.get('set-cookie'), /SameSite=Strict/);
  assert.deepEqual((await request('auth/me')).result, { nama: account.nama, email: account.email });
  await request('auth/register','POST',{ ...account, email: account.email.toUpperCase() },409);
  await request('auth/login','POST',{ ...account, password: 'keliru' },401);
  await request('auth/logout','POST',{},204);
  await request('ringkasan','GET',undefined,401);
});
test('Email, nama, dan panjang kata sandi divalidasi', async () => {
  for (const patch of [{ email:'alamat' },{ nama:'  ' },{ password:'x' }]) {
    await request('auth/register','POST',{ ...account,...patch },400);
  }
});
test('CRUD kamar, nomor unik, dan lantai numerik', async () => {
  await signIn();
  const { result: r } = await request('kamar','POST',room,201);
  const route = 'kamar/' + r.id;
  assert.deepEqual((await request(route)).result,r);
  await request('kamar','POST',room,409);
  for (const lantai of [0,3.5,'3']) await request(route,'PUT',{ ...room,lantai },400);
  assert.equal((await request(route,'PUT',{ ...room,nomor:'402' })).result.nomor,'402');
  await request(route,'DELETE',undefined,204);
  await request(route,'GET',undefined,404);
});
test('CRUD fasilitas dan validasi rujukan kamar', async () => {
  await signIn();
  const f = { kamarId:'K02',nama:'Meja belajar' };
  const { result } = await request('fasilitas','POST',f,201);
  const route = 'fasilitas/' + result.id;
  assert.equal((await request(route)).result.nama,f.nama);
  await request(route,'PUT',{ ...f,kamarId:'K999' },400);
  assert.equal((await request(route,'PUT',{ ...f,kamarId:'K01' })).result.kamarId,'K01');
  await request(route,'DELETE',undefined,204);
  await request(route,'GET',undefined,404);
});
test('CRUD laporan dan detail gabungan mengacu pada kamar fasilitas', async () => {
  await signIn();
  const { result: r } = await request('laporan','POST',report,201);
  assert.equal(r.kamar.nomor,'101');
  assert.equal(r.fasilitas.nama,'Kipas angin');
  assert.equal(Object.hasOwn(r,'kamarId'),false);
  const route = 'laporan/' + r.id;
  assert.deepEqual((await request(route)).result,r);
  const { result: done } = await request(route,'PUT',{ ...report,status:'Selesai' });
  assert.equal(done.status,'Selesai');
  await request(route,'DELETE',undefined,204);
  await request(route,'GET',undefined,404);
});
test('Tanggal kalender, status, deskripsi, dan pasangan kamar-fasilitas divalidasi', async () => {
  await signIn();
  for (const patch of [{ tanggalLapor:'2026-02-29' },{ tanggalLapor:'2026-13-04' },{ status:'Baru' },
    { deskripsi:' ' },{ fasilitasId:'F888' },{ kamarId:'K02' },{ kamarId:'' }]) {
    await request('laporan','POST',{ ...report,...patch },400);
  }
  assert.equal((await request('laporan')).result.length,seed.laporan.length);
});
test('Data induk yang dirujuk dan riwayat kamar terlindungi', async () => {
  await signIn();
  await request('kamar/K01','DELETE',undefined,409);
  await request('fasilitas/F01','DELETE',undefined,409);
  await request('fasilitas/F01','PUT',{ kamarId:'K02',nama:'Kipas' },409);
  assert.equal((await request('laporan/L01')).result.kamar.id,'K01');
});
test('Pencarian dan kombinasi filter juga berlaku pada rekap dashboard', async () => {
  await signIn();
  const suffix = '?kamarId=K01&fasilitasId=F01&q=KiPaS&status=Dalam%20Penanganan';
  assert.deepEqual((await request('laporan'+suffix)).result.map(r => r.id),['L01']);
  assert.deepEqual((await request('ringkasan'+suffix)).result,
    { total:1,perStatus:{ 'Belum Ditangani':0,'Dalam Penanganan':1,Selesai:0 } });
  assert.equal((await request('ringkasan?q=tidak-cocok')).result.total,0);
  const { result: r } = await request('ringkasan');
  assert.equal(r.total,seed.laporan.length);
  for (const [s,n] of Object.entries(r.perStatus)) assert.equal(n,seed.laporan.filter(row=>row.status===s).length);
});
test('Kesalahan endpoint, parameter filter, dan JSON rusak memberi respons JSON', async () => {
  await signIn();
  await request('hilang','GET',undefined,404);
  await request('laporan?status=Invalid','GET',undefined,400);
  await request('laporan?q=a&q=b','GET',undefined,400);
  const res = await fetch(base+'/api/kamar',{ method:'POST',headers:{ Cookie:cookie,'Content-Type':'application/json' },body:'{' });
  assert.equal(res.status,400);
  assert.equal((await res.json()).error,'Format JSON tidak valid.');
});
test('Restart proses memulihkan seed serta menghapus akun dan sesi', async t => {
  async function boot() {
    const child = spawn(process.execPath,[path.resolve(__dirname,'../backend/server.js')],{
      env:{ ...process.env,PORT:'0' },stdio:['ignore','pipe','pipe'],windowsHide:true });
    t.after(() => { if (child.exitCode === null && !child.killed) child.kill(); });
    const [line] = await once(child.stdout,'data');
    base = line.toString().match(/http:\/\/localhost:\d+/)[0];
    return child;
  }
  const child = await boot();
  await signIn();
  await request('kamar','POST',room,201);
  const exited = once(child,'exit');
  child.kill();
  await exited;
  await boot();
  await request('kamar','GET',undefined,401);
  await request('auth/login','POST',account,401);
  await signIn();
  assert.deepEqual((await request('kamar')).result,seed.kamar);
});
