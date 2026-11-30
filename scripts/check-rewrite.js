const fs = require('fs');
const j = JSON.parse(fs.readFileSync('C:/Users/Hype/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
(async () => {
  const r = await fetch('https://api.vercel.com/v13/deployments/dpl_AZbtx31fwTrBGohcz3b6iPe8AusA', {
    headers: { Authorization: 'Bearer ' + j.token }
  });
  const d = await r.json();
  console.log('status', r.status);
  console.log('alias', (d.alias || []).join(', '));
  console.log('routes', JSON.stringify(d.routes || []).slice(0, 600));
})().catch(e => console.error(e.message));
