// Usage: node src/build.js   ->  writes dist/index.html and the PDF
const fs = require('fs');
const path = require('path');
const r = JSON.parse(fs.readFileSync(path.join(__dirname, 'resume.json'), 'utf8'));
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const ul = items => `<ul>${items.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`;
const links = r.links.map(l => `<a href="${l.url}">${esc(l.label)}</a>`).join('');
const slug = r.name.replace(/\s+/g, '-') + '-Resume';
const dl = f => `<a class="dl" href="${f}" download>Download PDF</a>`;
const head = (title, css) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>${css}</style></head><body>`;

// ---------- MODERN / DESIGNED ----------
const modernCss = fs.readFileSync(path.join(__dirname, 'modern.css'), 'utf8');
const initials = r.name.split(' ').map(w => w[0]).join('');
const index = head(`${r.name}: Resume`, modernCss) + `
<div class="wrap">
  <aside>
    <div class="mark">${initials}</div>
    <h1>${esc(r.name)}</h1>
    <p class="role">${esc(r.title)}</p>
    <div class="links">${links}</div>
    ${dl(slug + '.pdf')}
    ${Object.entries(r.skills).slice(0, 3).map(([k, v]) => `
    <h3>${esc(k)}</h3>
    <div class="chips">${v.map(s => `<span>${esc(s)}</span>`).join('')}</div>`).join('')}
    <h3>Education</h3>
    <p class="edu"><strong>${esc(r.education.school)}</strong><br>${r.education.lines.map(esc).join('<br>')}<br><span class="muted">${esc(r.education.graduated)}</span></p>
    <h3>Interests</h3>
    <div class="chips">${r.hobbies.map(s => `<span>${esc(s)}</span>`).join('')}</div>
  </aside>
  <main>
    <p class="summary">${esc(r.summary)}</p>
    <section><h2>Experience</h2>
      ${r.experience.map(e => `
      <article>
        <div class="meta"><span class="dates">${esc(e.dates)}</span></div>
        <div class="body"><h4>${esc(e.role)}</h4><p class="org">${esc(e.org)} · ${esc(e.place)}</p>${ul(e.bullets)}</div>
      </article>`).join('')}
    </section>
    <section><h2>Projects</h2>
      ${r.projects.map(p => `
      <article>
        <div class="meta"><span class="dates">${esc(p.dates)}</span></div>
        <div class="body"><h4>${esc(p.name)}</h4><p class="org">${esc(p.context)}</p>${ul(p.bullets)}</div>
      </article>`).join('')}
    </section>
    <section><h2>Strengths</h2>${ul(r.skills['Soft Skills'])}</section>
  </main>
</div></body></html>`;

fs.mkdirSync(path.join(__dirname, '..', 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'dist', 'index.html'), index);
console.log('built dist/index.html');

// ---------- PDFs (headless Chrome) ----------
const { execFileSync } = require('child_process');
const chrome = [process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
].find(p => p && fs.existsSync(p));
if (!chrome) {
  console.warn('Chrome not found (set CHROME_PATH); skipped PDF generation.');
} else {
  const dist = path.join(__dirname, '..', 'dist');
  for (const [html, pdf] of [['index.html', slug + '.pdf']]) {
    execFileSync(chrome, ['--headless', '--disable-gpu', '--no-pdf-header-footer',
      `--print-to-pdf=${path.join(dist, pdf)}`, 'file://' + path.join(dist, html)], { stdio: 'ignore' });
    console.log('built dist/' + pdf);
  }
}
