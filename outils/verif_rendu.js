const puppeteer = require('puppeteer-core'); const fs = require('fs');
const pages = ['/', '/tarifs', '/realisations', '/contact', '/audit-site-gratuit', '/reels-reseaux-sociaux', '/creation-site-web', '/en/', '/en/pricing', '/en/contact', '/en/free-website-audit'];
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  fs.mkdirSync('verif-rendu', { recursive: true }); const out = [];
  for (const [w, h, tag] of [[390, 844, 'mobile'], [1440, 900, 'pc']]) {
    for (const u of pages) {
      const p = await b.newPage(); await p.setViewport({ width: w, height: h });
      const errs = [];
      p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      p.on('pageerror', e => errs.push(e.message));
      p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
      await p.evaluateOnNewDocument(() => { try { sessionStorage.setItem('intro', '1'); } catch (e) {} });
      await p.goto('https://jodevdigital.com' + u + (u.includes('?') ? '&' : '?') + 'v=' + Date.now(), { waitUntil: 'networkidle0', timeout: 60000 });
      await new Promise(r => setTimeout(r, 2500));
      const info = await p.evaluate(() => ({ fonts: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).join(','), human: !!document.querySelector('input[name=human]'), ov: document.documentElement.scrollWidth - innerWidth }));
      out.push(`${tag} ${u} erreurs=${errs.length} ${errs.join(' | ')} polices=${info.fonts} antirobot=${info.human} debord=${info.ov}`);
      if (['/', '/tarifs', '/audit-site-gratuit', '/en/'].includes(u)) await p.screenshot({ path: `verif-rendu/${tag}${u.replace(/\//g, '_')}.png` });
      await p.close();
    }
  }
  fs.writeFileSync('verif-rendu/rapport.txt', out.join('\n') + '\n'); console.log(out.join('\n')); await b.close();
})();
