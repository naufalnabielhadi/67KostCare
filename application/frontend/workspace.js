import { api, badge, brand, dateLabel, esc, icon, options, statuses } from './ui.js';

const pages = { dashboard: 'Dashboard', laporan: 'Laporan Kerusakan', kamar: 'Data Kamar', fasilitas: 'Data Fasilitas' };
export const isPage = value => Object.hasOwn(pages, value);
const pictograms = { dashboard: 'grid-1x2', laporan: 'clipboard2', kamar: 'door-open', fasilitas: 'tools' };
const captions = { dashboard: 'Pantau laporan kerusakan dan perkembangan penanganannya.',
  kamar: 'Kelola nomor kamar dan lokasi lantai di kos.', fasilitas: 'Kelola fasilitas yang tersedia di setiap kamar.',
  laporan: 'Telusuri riwayat kerusakan dan perbarui status penanganan.' };
const nav = (route, key) => `<a href="#${key}" class="nav-item ${route === key ? 'active' : ''}" ${route === key ? 'aria-current="page"' : ''}>${icon(pictograms[key])}${pages[key]}</a>`;
export function shell(page, user) {
  const initials = user.nama.trim().split(/\s+/).slice(0,2).map(s => Array.from(s)[0]).join('').toUpperCase();
  return `<div class="layout"><aside class="sidebar" id="sidebar">${brand()}<nav aria-label="Navigasi utama">
    <div class="nav-label">Ruang kerja</div>${nav(page, 'dashboard')}${nav(page,'laporan')}
    <button class="nav-item" data-new="laporan">${icon('plus-square')}Buat Laporan</button>
    <div class="nav-label">Data kos</div>${nav(page, 'kamar')}${nav(page, 'fasilitas')}</nav>
    <button class="nav-item logout" id="logout">${icon('box-arrow-left')}Keluar</button></aside>
    <button class="scrim" aria-label="Tutup menu"></button>
    <div class="workspace"><header class="topbar"><div class="crumb"><button id="menu" class="icon-btn" aria-label="Buka menu" aria-expanded="false" aria-controls="sidebar">${icon('list')}</button>
    ${icon('house-door')}<span class="crumb-root">Ruang kerja</span>${icon('chevron-right')}<strong>${pages[page]}</strong></div>
    <div class="account"><span class="avatar">${esc(initials)}</span><div><strong>${esc(user.nama)}</strong><small>Pengelola kos</small></div></div></header>
    <main class="content"><div class="heading"><div><h1>${pages[page]}</h1><p>${captions[page]}</p></div></div><div id="view" aria-live="polite">Memuat data…</div></main></div></div>`;
}
const btn = (action, id, title, glyph, label) =>
  `<button class="icon-btn" data-act="${action}" data-id="${esc(id)}" data-label="${esc(label)}" title="${title}" aria-label="${title} ${esc(label)}">${icon(glyph)}</button>`;
function actionCell(row, key, label) {
  return `<div class="row-actions">${key === 'laporan' ? btn('detail',row.id,'Detail','eye',label) : ''}
    ${btn('edit',row.id,'Ubah','pencil',label)}${btn('delete',row.id,'Hapus','trash3',label)}</div>`;
}
function table(cols, rows, empty) {
  return `<div class="table-responsive"><table class="table"><thead><tr>${cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>
    <tbody>${rows.join('') || `<tr><td colspan="${cols.length}" class="empty">${empty}</td></tr>`}</tbody></table></div>`;
}
function panel(title, count, key, content) {
  const label = key === 'laporan' ? 'Buat laporan' : 'Tambah ' + key;
  return `<section class="panel"><div class="panel-head"><div><h2>${title}</h2><small>${count} ${key} ditemukan</small></div>
    <button class="btn btn-primary" data-new="${key}">${icon('plus-lg')}${label}</button></div>${content}</section>`;
}
function stats(counts) {
  const icons = ['hourglass-split', 'tools', 'check2-circle'];
  return `<div class="stats">${statuses.map((s,i) =>
    `<div class="stat"><span class="stat-icon s${i}">${icon(icons[i])}</span><div class="stat-label">${s}</div>
    <div class="stat-value">${counts[s]} <small>laporan</small></div></div>`).join('')}</div>`;
}
function filters(query, rooms, facilities) {
  const more = query.kamarId || query.fasilitasId;
  const byRoom = facilities.filter(f => !query.kamarId || f.kamarId === query.kamarId);
  return `<form id="filters"><div class="filter-row"><label class="search">${icon('search')}<input class="form-control" aria-label="Cari laporan" type="search" name="q" value="${esc(query.q)}" placeholder="Cari kamar, fasilitas, atau laporan…"></label>
    <select class="form-select status-filter" aria-label="Filter status" name="status">${options(statuses, query.status, s=>s,s=>s,'Semua status')}</select>
    <button type="button" id="more" class="btn btn-light" aria-label="Filter kamar dan fasilitas" aria-expanded="${Boolean(more)}" title="Filter kamar dan fasilitas">${icon('sliders')}</button>
    <button class="btn btn-light" type="submit">Terapkan</button></div>
    <div class="filter-extra" ${more ? '' : 'hidden'}><select class="form-select" aria-label="Filter kamar" name="kamarId">
    ${options(rooms, query.kamarId, r=>r.id,r=>'Kamar '+r.nomor,'Semua kamar')}</select>
    <select class="form-select" aria-label="Filter fasilitas" name="fasilitasId">${options(byRoom,query.fasilitasId,f=>f.id,f=>f.nama,'Semua fasilitas')}</select></div>
    ${Object.values(query).some(Boolean) ? '<button type="button" class="clear" id="reset">Hapus filter</button>' : ''}</form>`;
}
export async function pageData(page, query) {
  const rooms = await api('kamar');
  if (page === 'kamar') {
    const rows = rooms.map(r => `<tr><td class="code">${esc(r.id)}</td><td><strong>Kamar ${esc(r.nomor)}</strong></td>
      <td>Lantai ${r.lantai}</td><td>${actionCell(r,page,'Kamar '+r.nomor)}</td></tr>`);
    return { html: panel('Daftar kamar', rows.length, page, table(['ID','Nomor kamar','Lantai','Aksi'],rows,'Belum ada kamar.')) };
  }
  const facilities = await api('fasilitas');
  if (page === 'fasilitas') {
    const rows = facilities.map(f => `<tr><td class="code">${esc(f.id)}</td><td><strong>${esc(f.nama)}</strong></td>
      <td>Kamar ${esc(rooms.find(r => r.id === f.kamarId)?.nomor)}</td><td>${actionCell(f,page,f.nama)}</td></tr>`);
    return { html: panel('Daftar fasilitas', rows.length, page, table(['ID','Nama fasilitas','Kamar','Aksi'],rows,'Belum ada fasilitas.')) };
  }
  const suffix = '?' + new URLSearchParams(query);
  const [reports, summary] = await Promise.all([api('laporan'+suffix), page === 'dashboard' ? api('ringkasan'+suffix) : null]);
  const rows = reports.map(r => `<tr><td><span class="room-num">${icon('door-closed')}<span class="mobile-room">Kamar </span>${esc(r.kamar.nomor)}</span></td>
    <td><strong>${esc(r.fasilitas.nama)}</strong><small class="report-id">${esc(r.id)}</small></td><td>${dateLabel(r.tanggalLapor)}</td>
    <td>${badge(r.status)}</td><td>${actionCell(r,'laporan',r.id)}</td></tr>`);
  return { facilities, html: (summary ? stats(summary.perStatus) : '') + panel('Daftar laporan', rows.length, 'laporan',
    filters(query, rooms, facilities) + table(['Kamar','Fasilitas','Tanggal','Status','Aksi'], rows, 'Tidak ada laporan yang cocok.')) };
}
