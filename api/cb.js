const { parseCookies, sign, setCookie, clearCookie } = require('../lib/auth');

const CLIENT_ID = '1575860393132171344';

function respond(res, url) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Mengalihkan…</title></head><body><p>Mengalihkan…</p><script>location.replace(' + JSON.stringify(url) + ');</script></body></html>');
}

module.exports = async function handler(req, res) {
  const host = String(req.headers.host || 'dh.rstudiolab.tech');
  const REDIRECT_URI = 'https://' + host + '/api/cb';
  const url = new URL(req.url, 'https://' + host);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookies = parseCookies(req.headers.cookie);

  const fail = (msg) => {
    clearCookie(res, 'discord_oauth_state');
    respond(res, '/?login_error=' + encodeURIComponent(msg));
  };

  if (!code || !state || state !== cookies.discord_oauth_state) return fail('invalid_state');
  if (!process.env.DISCORD_CLIENT_SECRET) return fail('missing_client_secret');

  try {
    const body = new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: process.env.DISCORD_CLIENT_SECRET,
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI
    });
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    });
    if (!tokenRes.ok) return fail('token_exchange_failed');
    const token = await tokenRes.json();

    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${token.access_token}` }
    });
    if (!userRes.ok) return fail('user_fetch_failed');
    const user = await userRes.json();

    const payload = {
      id: user.id,
      username: user.username,
      globalName: user.global_name || user.username,
      discriminator: user.discriminator || null,
      avatar: user.avatar || null,
      banner: user.banner || null,
      loginAt: Date.now(),
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000
    };

    try {
      const admin = require('firebase-admin/app');
      const firestore = require('firebase-admin/firestore');
      if (!admin.getApps().length) {
        const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
        if (sa) admin.initializeApp({ credential: admin.cert(JSON.parse(sa)) });
        else admin.initializeApp();
      }
      await firestore.getFirestore().collection('users').doc(String(user.id)).set({
        username: user.username || '',
        globalName: user.global_name || user.username || '',
        avatar: user.avatar || '',
        updatedAt: firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    } catch (e) {
      console.error('Gagal simpan profil publik:', e && e.message ? e.message : e);
    }

    setCookie(res, 'dh_session', sign(payload), 7 * 24 * 60 * 60);
    clearCookie(res, 'discord_oauth_state');
    respond(res, '/');
  } catch (e) {
    fail('server_error');
  }
};
