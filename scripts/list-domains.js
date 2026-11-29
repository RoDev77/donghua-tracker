const fs = require('fs');
const j = JSON.parse(fs.readFileSync('C:/Users/Hype/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
(async () => {
  const r = await fetch('https://api.vercel.com/v9/projects/prj_TwMJjy6ivENoXym9t8ooGW64vKSn/domains?teamId=team_FKPPmGJBh287Om3GLiIhAWri', {
    headers: { Authorization: 'Bearer ' + j.token }
  });
  const d = await r.json();
  console.log('status', r.status);
  (d.domains || []).forEach(x => console.log(x.name, '| verified=' + x.verified, '| primary=' + x.isPrimary));
})().catch(e => console.error(e.message));
