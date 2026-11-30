const seed = require('./seed.json');
const { field, requireValue } = require('./validation');
const statuses = ['Belum Ditangani', 'Dalam Penanganan', 'Selesai'];

function createStore() {
  const data = structuredClone(seed);
  const prefixes = { kamar: 'K', fasilitas: 'F', laporan: 'L' };
  const counters = Object.fromEntries(Object.keys(data).map(key =>
    [key, Math.max(0, ...data[key].map(item => Number(item.id.slice(1))))]));
  const find = (key, id) => data[key].find(row => row.id === id);
  function get(key, id) {
    const row = find(key, id);
    requireValue(row, 'Data tidak ditemukan.', 404);
    return row;
  }
  function validated(key, body, id) {
    if (key === 'kamar') {
      const nomor = field(body, 'nomor', 20);
      const lantai = body.lantai;
      requireValue(Number.isSafeInteger(lantai) && lantai >= 1 && lantai <= 999, 'Lantai harus bilangan bulat 1–999.');
      requireValue(!data.kamar.some(row => row.id !== id && row.nomor.toLowerCase() === nomor.toLowerCase()),
        'Nomor kamar sudah digunakan.', 409);
      return { nomor, lantai };
    }
    const kamarId = field(body, 'kamarId', 64);
    requireValue(find('kamar', kamarId), 'Kamar tidak ditemukan.');
    if (key === 'fasilitas') {
      const nama = field(body, 'nama', 80);
      if (id && get(key, id).kamarId !== kamarId) {
        requireValue(!data.laporan.some(row => row.fasilitasId === id),
          'Fasilitas dengan riwayat laporan tidak dapat dipindah kamar.', 409);
      }
      return { kamarId, nama };
    }
    const fasilitasId = field(body, 'fasilitasId', 64);
    requireValue(find('fasilitas', fasilitasId)?.kamarId === kamarId, 'Fasilitas harus berada di kamar yang dipilih.');
    const deskripsi = field(body, 'deskripsi', 1500);
    const tanggalLapor = field(body, 'tanggalLapor', 10);
    const date = new Date(tanggalLapor + 'T00:00:00Z');
    requireValue(/^\d{4}-\d{2}-\d{2}$/.test(tanggalLapor) && !Number.isNaN(date.valueOf())
      && date.toISOString().slice(0, 10) === tanggalLapor, 'Tanggal laporan tidak valid.');
    requireValue(statuses.includes(body.status), 'Status laporan tidak valid.');
    return { fasilitasId, deskripsi, tanggalLapor, status: body.status };
  }
  function save(key, body, id) {
    const existing = id && get(key, id);
    const fields = validated(key, body, id);
    if (existing) return Object.assign(existing, fields);
    const row = { id: prefixes[key] + String(++counters[key]).padStart(2, '0'), ...fields };
    data[key].push(row);
    return row;
  }
  function remove(key, id) {
    get(key, id);
    if (key === 'kamar') requireValue(!data.fasilitas.some(f => f.kamarId === id), 'Kamar masih memiliki fasilitas.', 409);
    if (key === 'fasilitas') requireValue(!data.laporan.some(r => r.fasilitasId === id), 'Fasilitas masih memiliki laporan.', 409);
    data[key] = data[key].filter(row => row.id !== id);
  }
  function joined(row) {
    const fasilitas = find('fasilitas', row.fasilitasId);
    return { ...row, fasilitas, kamar: find('kamar', fasilitas.kamarId) };
  }
  function reports({ kamarId, fasilitasId, status, q = '' }) {
    requireValue([kamarId, fasilitasId, status, q].every(v => v === undefined || typeof v === 'string'),
      'Parameter filter tidak valid.');
    requireValue(!status || statuses.includes(status), 'Filter status tidak valid.');
    const query = q.trim().toLowerCase();
    return data.laporan.map(joined).filter(r => (!kamarId || r.kamar.id === kamarId)
      && (!fasilitasId || r.fasilitasId === fasilitasId) && (!status || status === r.status)
      && [r.kamar.nomor, r.fasilitas.nama, r.deskripsi, r.id].some(text => text.toLowerCase().includes(query)))
      .sort((a,b) => b.tanggalLapor.localeCompare(a.tanggalLapor) || b.id.localeCompare(a.id, 'id', { numeric: true }));
  }
  function summary(query) {
    const rows = reports(query);
    return { total: rows.length, perStatus: Object.fromEntries(statuses.map(s => [s, rows.filter(r => r.status === s).length])) };
  }
  return { data, get, save, remove, joined, reports, summary };
}
module.exports = createStore;
