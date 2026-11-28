const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
if (!getApps().length) initializeApp();
const db = getFirestore();
(async () => {
  const s = await db.collection('users').get();
  const out = [];
  for (const d of s.docs) {
    const donghua = await db.collection('users').doc(d.id).collection('donghua').get();
    out.push({
      id: d.id,
      username: d.data().username || '',
      globalName: d.data().globalName || '',
      donghua: donghua.size
    });
  }
  console.log(JSON.stringify(out, null, 2));
})().catch(e => { console.error(e.message); process.exit(1); });
