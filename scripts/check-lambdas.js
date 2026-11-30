const fs = require('fs');
const j = JSON.parse(fs.readFileSync('C:/Users/Hype/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
(async () => {
  const r = await fetch('https://api.vercel.com/v13/deployments/dpl_GnmY2PktZwAmFwXgJ8nmfuH11tuN', {
    headers: { Authorization: 'Bearer ' + j.token }
  });
  const d = await r.json();
  (d.lambdas || []).forEach(l => {
    console.log('LAMBDA', l.id, JSON.stringify(l.path), JSON.stringify(l.entrypoint));
  });
  const r2 = await fetch('https://api.vercel.com/v13/deployments/dpl_GnmY2PktZwAmFwXgJ8nmfuH11tuN/lambdas', {
    headers: { Authorization: 'Bearer ' + j.token }
  });
  const d2 = await r2.json();
  console.log('lambdas endpoint', r2.status, JSON.stringify(d2).slice(0,1000));
})().catch(e => console.error(e.message));
