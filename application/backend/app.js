const path = require('node:path');
const express = require('express');
const authentication = require('./auth');
const createStore = require('./store');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  const store = createStore();
  const auth = authentication();
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  }, express.json({ limit: '24kb' }));
  app.use('/api/auth', auth.router);
  app.use('/api', auth.guard);
  app.get('/api/ringkasan', (req, res) => res.json(store.summary(req.query)));
  for (const key of ['kamar', 'fasilitas', 'laporan']) {
    const url = '/api/' + key;
    const present = row => key === 'laporan' ? store.joined(row) : row;
    app.get(url, (req, res) => res.json(key === 'laporan' ? store.reports(req.query) : store.data[key]));
    app.post(url, (req, res) => res.status(201).json(present(store.save(key, req.body))));
    app.get(url + '/:id', (req, res) => res.json(present(store.get(key, req.params.id))));
    app.put(url + '/:id', (req, res) => res.json(present(store.save(key, req.body, req.params.id))));
    app.delete(url + '/:id', (req, res) => {
      store.remove(key, req.params.id);
      res.status(204).end();
    });
  }
  app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan.' }));
  app.use('/vendor/bootstrap', express.static(path.dirname(require.resolve('bootstrap/dist/css/bootstrap.min.css'))));
  app.use('/vendor/icons', express.static(path.dirname(require.resolve('bootstrap-icons/font/bootstrap-icons.css'))));
  app.use(express.static(path.join(__dirname, '../frontend')));
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    let message = err.message;
    if (err.type === 'entity.parse.failed') message = 'Format JSON tidak valid.';
    if (err.type === 'entity.too.large') message = 'Data terlalu besar.';
    if (status >= 500) {
      console.error(err);
      message = 'Terjadi kesalahan pada server.';
    }
    res.status(status).json({ error: message });
  });
  return app;
}
module.exports = createApp;
