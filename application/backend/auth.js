const { Router } = require('express');
const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { field, requireValue } = require('./validation');
const hash = promisify(scrypt);
const duration = 8 * 60 * 60 * 1000;
const cookieName = 'kc_session';

function authentication() {
  const router = Router();
  const accounts = new Map();
  const sessions = new Map();
  const cookie = { httpOnly: true, sameSite: 'strict', path: '/', secure: process.env.COOKIE_SECURE === '1' };
  const tokenOf = req => (req.headers.cookie || '').split(';').map(part => part.trim())
    .find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  const profile = ({ nama, email }) => ({ nama, email });

  router.post('/register', async (req, res) => {
    const nama = field(req.body, 'nama', 80);
    const email = field(req.body, 'email', 254).toLowerCase();
    const password = req.body?.password;
    requireValue(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Alamat email tidak valid.');
    requireValue(typeof password === 'string' && password.trim().length >= 8 && password.length <= 128,
      'Kata sandi harus berisi 8–128 karakter.');
    const salt = randomBytes(16);
    const digest = await hash(password, salt, 64);
    requireValue(!accounts.has(email), 'Email sudah terdaftar.', 409);
    accounts.set(email, { nama, email, salt, digest });
    res.status(201).json({ nama, email });
  });

  router.post('/login', async (req, res) => {
    const email = field(req.body, 'email', 254).toLowerCase();
    const password = req.body?.password;
    requireValue(typeof password === 'string' && password.length <= 128, 'Kata sandi tidak valid.');
    const account = accounts.get(email);
    const digest = await hash(password, account?.salt ?? Buffer.alloc(16), 64);
    requireValue(account && timingSafeEqual(account.digest, digest), 'Email atau kata sandi keliru.', 401);
    const token = randomBytes(32).toString('hex');
    for (const [key, session] of sessions) if (session.expires <= Date.now()) sessions.delete(key);
    sessions.delete(tokenOf(req));
    sessions.set(token, { account, expires: Date.now() + duration });
    res.cookie(cookieName, token, { ...cookie, maxAge: duration }).json(profile(account));
  });

  function guard(req, res, next) {
    const token = tokenOf(req);
    const session = sessions.get(token);
    if (!session || session.expires <= Date.now()) {
      sessions.delete(token);
      return res.status(401).json({ error: 'Silakan masuk untuk melanjutkan.' });
    }
    req.account = profile(session.account);
    next();
  }
  router.get('/me', (req, res) => {
    const session = sessions.get(tokenOf(req));
    res.json(session && session.expires > Date.now() ? profile(session.account) : null);
  });
  router.post('/logout', (req, res) => {
    sessions.delete(tokenOf(req));
    res.clearCookie(cookieName, cookie).status(204).end();
  });
  return { router, guard };
}
module.exports = authentication;
