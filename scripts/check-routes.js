const fs = require('fs');
const j = JSON.parse(fs.readFileSync('C:/Users/Hype/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
(async () => {
  const r = await fetch('https://api.vercel.com/v13/deployments/dpl_5vy6viqX5diagM2xdwxemqz2LuhM', {
    headers: { Authorization: 'Bearer ' + j.token }
  });
  const d = await r.json();
  console.log('routes:', JSON.stringify(d.routes));
  console.log('config:', JSON.stringify(d.config));
})().catch(e => console.error(e.message));
