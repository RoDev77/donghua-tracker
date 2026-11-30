const fs = require('fs');
const j = JSON.parse(fs.readFileSync('C:/Users/Hype/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
(async () => {
  const r = await fetch('https://api.vercel.com/v13/deployments/dpl_HPPkDLzugbU6knjHJwbAbzfPnXAR', {
    headers: { Authorization: 'Bearer ' + j.token }
  });
  const d = await r.json();
  console.log('functions', JSON.stringify(d.functions));
  console.log('lambdas', (d.lambdas || []).map(x => x.path).join(', '));
})().catch(e => console.error(e.message));
