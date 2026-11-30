import { api, badge, bindForm, dateLabel, esc, input, openDialog, options, statuses } from './ui.js';

const names = { kamar: 'kamar', fasilitas: 'fasilitas', laporan: 'laporan' };
const textInput = (name, value, max) => `<input class="form-control" name="${name}" value="${esc(value)}" maxlength="${max}" required>`;
const select = (name, choices) => `<select class="form-select" name="${name}" required>${choices}</select>`;
const actions = label => `<div class="form-error" role="alert"></div><div class="dialog-actions">
  <button class="btn btn-light" data-close type="button">Batal</button><button class="btn btn-primary" type="submit">${label}</button></div>`;
export async function editForm(key, id, done) {
  const [row, rooms, facilities] = await Promise.all([id ? api(key + '/' + id) : {},
    key !== 'kamar' ? api('kamar') : [], key === 'laporan' ? api('fasilitas') : []]);
  const room = row.kamar?.id || row.kamarId || '';
  const roomOptions = options(rooms, room, r => r.id, r => 'Kamar ' + r.nomor, 'Pilih kamar');
  const facilityOptions = kamarId => options(facilities.filter(f => f.kamarId === kamarId),
    row.fasilitasId, f => f.id, f => f.nama, 'Pilih fasilitas');
  let fields;
  if (key === 'kamar') {
    fields = input('Nomor kamar', textInput('nomor', row.nomor, 20)) + input('Lantai',
      `<input class="form-control" type="number" min="1" max="999" name="lantai" value="${esc(row.lantai)}" required>`);
  } else if (key === 'fasilitas') {
    fields = input('Kamar', select('kamarId', roomOptions)) + input('Nama fasilitas', textInput('nama', row.nama, 80));
  } else {
    const today = new Date();
    const localDate = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    fields = `<div class="field-pair">${input('Kamar', select('kamarId', roomOptions))}
      ${input('Fasilitas', select('fasilitasId', facilityOptions(room)))}</div>`
      + input('Deskripsi kerusakan', `<textarea name="deskripsi" class="form-control" rows="3" maxlength="1500" required>${esc(row.deskripsi)}</textarea>`)
      + input('Tanggal laporan', `<input type="date" class="form-control" name="tanggalLapor" value="${esc(row.tanggalLapor || localDate)}" required>`)
      + input('Status', select('status', options(statuses, row.status || statuses[0], s => s, s => s, 'Pilih status')));
  }
  const dialog = openDialog((id ? 'Ubah ' : key === 'laporan' ? 'Buat ' : 'Tambah ') + names[key],
    `<form>${fields}${actions('Simpan')}</form>`);
  if (key === 'laporan') {
    const facility = dialog.querySelector('[name=fasilitasId]');
    facility.disabled = !room;
    dialog.querySelector('[name=kamarId]').onchange = event => {
      const roomId = event.target.value;
      facility.innerHTML = facilityOptions(roomId);
      facility.disabled = !roomId;
    };
  }
  bindForm(dialog.querySelector('form'), async data => {
    if (key === 'kamar') data.lantai = Number(data.lantai);
    await api(key + (id ? '/' + id : ''), id ? 'PUT' : 'POST', data);
    dialog.close();
    await done('Data ' + key + ' berhasil disimpan.');
  });
}
export function deleteForm(key, id, label, done) {
  const dialog = openDialog('Hapus ' + names[key] + '?', `<p>Data <strong>${esc(label)}</strong> akan dihapus.</p>
    <form>${actions('Hapus')}</form>`);
  dialog.querySelector('[type=submit]').className = 'btn btn-danger';
  bindForm(dialog.querySelector('form'), async () => {
    await api(key + '/' + id, 'DELETE');
    dialog.close();
    await done('Data ' + key + ' berhasil dihapus.');
  });
}
export async function reportDetail(id, edit) {
  const row = await api('laporan/' + id);
  const dialog = openDialog('Detail laporan', `<div class="detail-top"><span class="code">${esc(row.id)}</span>${badge(row.status)}</div>
    <dl><dt>Kamar</dt><dd>Kamar ${esc(row.kamar.nomor)} · Lantai ${esc(row.kamar.lantai)}</dd>
    <dt>Fasilitas</dt><dd>${esc(row.fasilitas.nama)}</dd><dt>Tanggal laporan</dt><dd>${dateLabel(row.tanggalLapor)}</dd>
    <dt>Deskripsi kerusakan</dt><dd class="description">${esc(row.deskripsi)}</dd></dl>
    <div class="dialog-actions"><button data-close class="btn btn-light">Tutup</button><button id="detail-edit" class="btn btn-primary">Ubah laporan</button></div>`);
  dialog.querySelector('#detail-edit').onclick = edit;
}
