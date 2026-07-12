const { chromium } = require('playwright');
const CLINIC = 'Skyline Family Clinic (Test)';
const tab = process.argv[2] || 'dashboard';
const label = { dashboard: 'Dashboard', appointments: 'Appointments', patients: 'Patients', profile: 'Profile' }[tab];
const out = process.argv[3] || `/tmp/dash-${tab}.png`;
const w = parseInt(process.argv[4] || '1440', 10);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: 900, deviceScaleFactor: 1.5 } });
  const p = await ctx.newPage();
  try { await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded', timeout: 30000 }); } catch(e){}
  await p.waitForTimeout(2600);
  await p.selectOption('select', { label: CLINIC });
  await p.fill('input[type="email"]', 'test.doctor@skylineclinic.com');
  await p.fill('input[type="password"]', 'doctor12345');
  await p.click('button[type="submit"]');
  await p.waitForTimeout(6000);
  if (label && label !== 'Dashboard') {
    try { await p.click(`text=${label}`); await p.waitForTimeout(2500); } catch(e){ console.log('tab click failed', e.message.split('\n')[0]); }
  }
  await p.evaluate(() => window.scrollTo(0,0));
  await p.waitForTimeout(400);
  await p.screenshot({ path: out, fullPage: true });
  await b.close(); console.log('saved', out);
})().catch(e => { console.error(e.message); process.exit(1); });
