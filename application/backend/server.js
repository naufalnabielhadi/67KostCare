const app = require('./app')();
const port = Number(process.env.PORT ?? 3000);
const server = app.listen(port, process.env.HOST || '127.0.0.1', () => console.log('KostCare67 aktif di http://localhost:' + server.address().port));
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'Port sudah digunakan. Tutup aplikasi sebelumnya atau atur PORT.' : error.message);
  process.exitCode = 1;
});
