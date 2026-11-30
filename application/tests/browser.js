const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { once } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const createApp = require('../backend/app');

async function run() {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  let browser;
  try {
    const exe = process.env.CHROME_PATH || [
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      '/usr/bin/google-chrome', '/usr/bin/chromium',
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    ].find(p => fs.existsSync(p));
    if (!exe) throw new Error('Atur CHROME_PATH ke executable Chrome atau Chromium.');
    browser = await chromium.launch({ executablePath: exe, headless:true });
    const page = await browser.newPage({ viewport:{ width:1440,height:1024 }, deviceScaleFactor:1, locale:'id-ID' });
    page.setDefaultTimeout(9000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('response', res => { if (res.status() >= 500) errors.push(res.url() + ' ' + res.status()); });
    const output = process.argv[2] && path.resolve(process.argv[2]);
    async function shot(name, folder = 'wireframes') {
      if (!output) return;
      fs.mkdirSync(path.join(output,folder),{ recursive:true });
      await page.locator('#notice.visible').waitFor({ state:'hidden' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path:path.join(output,folder,name+'.png'),animations:'disabled' });
    }
    const button = (name, scope=page) => scope.getByRole('button',{ name,exact:true });
    const form = page.locator('dialog[open]');
    const field = (key, scope=page) => scope.locator('[name="'+key+'"]');
    const login = async () => {
      await button('Masuk').waitFor();
      await field('email').fill('pengelola@example.test');
      await field('password').fill(password);
      await button('Masuk').click();
      await page.getByRole('heading',{ name:'Dashboard',exact:true }).waitFor();
      await page.locator('.stat-value').first().waitFor();
    };
    const nav = name => page.getByRole('link',{ name,exact:true }).click();
    const save = async () => {
      await button('Simpan',form).click();
      await form.waitFor({state:'hidden'});
    };
    const password = randomBytes(18).toString('hex');
    await page.goto('http://127.0.0.1:'+server.address().port);
    await button('Masuk').waitFor();
    await shot('01-login');
    await nav('Daftar');
    await field('nama').waitFor();
    await shot('02-register');
    await field('nama').fill('Rani Putri');
    await field('email').fill('pengelola@example.test');
    await field('password').fill(password);
    await button('Daftar').click();
    await login();
    await shot('03-dashboard');
    assert.equal(await page.locator('.stat-value').count(),3);
    await nav('Data Kamar');
    await button('Tambah kamar').waitFor();
    await shot('04-kamar');
    await button('Tambah kamar').click();
    await field('nomor',form).fill('401');
    await field('lantai',form).fill('4');
    await save();
    await button('Ubah Kamar 401').click();
    await field('nomor',form).fill('402');
    await save();
    await nav('Data Fasilitas');
    await button('Tambah fasilitas').waitFor();
    await shot('05-fasilitas');
    await button('Tambah fasilitas').click();
    await field('kamarId',form).selectOption({label:'Kamar 402'});
    await field('nama',form).fill('Rak');
    await save();
    await button('Ubah Rak').click();
    await field('nama',form).fill('Rak buku');
    await save();
    await nav('Laporan Kerusakan');
    await page.locator('#filters').waitFor();
    await shot('06-laporan');
    await button('Buat laporan',page.locator('.panel')).click();
    await field('kamarId',form).selectOption({label:'Kamar 101'});
    await field('fasilitasId',form).selectOption({label:'Kipas angin'});
    await shot('07-form-laporan');
    await field('kamarId',form).selectOption({label:'Kamar 402'});
    assert.deepEqual(await field('fasilitasId',form).locator('option').allTextContents(),['Pilih fasilitas','Rak buku']);
    await field('fasilitasId',form).selectOption({label:'Rak buku'});
    await field('deskripsi',form).fill('Papan rak lepas');
    await save();
    await field('q').fill('Rak buku');
    await field('status',page.locator('#filters')).selectOption('Belum Ditangani');
    await button('Terapkan').click();
    await page.getByText('1 laporan ditemukan',{exact:true}).waitFor();
    assert.equal(await page.locator('tbody tr').count(),1);
    await page.getByRole('button',{name:/^Detail L/}).click();
    await form.getByText('Papan rak lepas',{exact:true}).waitFor();
    await button('Ubah laporan',form).click();
    await field('status',form).selectOption('Selesai');
    await save();
    await page.getByText('Tidak ada laporan yang cocok.').waitFor();
    await button('Hapus filter').click();
    const row = page.getByRole('row').filter({hasText:'Rak buku'});
    await row.getByText('Selesai',{exact:true}).waitFor();
    await row.getByRole('button',{name:/^Hapus/}).click();
    await button('Batal',form).click();
    await row.getByRole('button',{name:/^Hapus/}).click();
    await button('Hapus',form).click();
    await row.waitFor({state:'hidden'});
    await nav('Data Fasilitas');
    await button('Hapus Rak buku').click();
    await button('Hapus',form).click();
    await button('Hapus Rak buku').waitFor({state:'hidden'});
    await nav('Data Kamar');
    await button('Hapus Kamar 402').click();
    await button('Hapus',form).click();
    await button('Hapus Kamar 402').waitFor({state:'hidden'});
    await nav('Dashboard');
    await page.locator('.stat-value').first().waitFor();
    const filters = page.locator('#filters');
    await button('Filter kamar dan fasilitas').click();
    await field('kamarId',filters).selectOption('K01');
    await field('fasilitasId',filters).selectOption('F01');
    await button('Terapkan').click();
    await page.getByText('1 laporan ditemukan',{exact:true}).waitFor();
    assert.deepEqual(await page.locator('.stat-value').allTextContents(),['0 laporan','1 laporan','0 laporan']);
    await button('Hapus filter').click();
    await page.getByText('6 laporan ditemukan',{exact:true}).waitFor();
    await button('Detail L01').click();
    await form.getByText('Kipas angin',{exact:true}).waitFor();
    await shot('08-detail-laporan');
    await button('Tutup',form).last().click();
    for (const width of [768,390,320]) {
      await page.setViewportSize({width,height:844});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),'Lebar halaman '+width);
      await button('Buka menu').click();
      await nav('Data Kamar');
      await button('Tambah kamar').waitFor();
      await button('Buka menu').click();
      await nav('Dashboard');
      await page.locator('.stat-value').first().waitFor();
      if (width === 390) await shot('dashboard-ponsel','screenshots');
    }
    await button('Buka menu').click();
    await button('Keluar').click();
    await button('Masuk').waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.reload();
    await button('Masuk').waitFor();
    assert.deepEqual(errors,[]);
    console.log('Lulus: register, login, CRUD tiga entitas, detail, filter, batal/hapus, logout, dan navigasi responsif. Browser '+browser.version()+'. Error browser/HTTP 5xx: 0.');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
