const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { parseCookies, verify } = require('../lib/auth');

if (!getApps().length) {
  const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (sa) initializeApp({ credential: cert(JSON.parse(sa)) });
  else initializeApp();
}
const db = getFirestore();

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const session = verify(parseCookies(req.headers.cookie).dh_session);
  if (!session || !session.id) return res.status(401).json({ error: 'Login diperlukan' });

  try {
    await db.collection('users').doc(String(session.id)).set({
      username: session.username || '',
      globalName: session.globalName || session.username || '',
      avatar: session.avatar || '',
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: String(err && err.message ? err.message : err) });
  }
};
