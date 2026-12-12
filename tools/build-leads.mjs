// Idempotent: generates lessons/*.html, cheat-sheet.html, inserts sign-up + SEO into existing pages.
import fs from 'fs'; import path from 'path'; import vm from 'vm';
const R = process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const P = f => path.join(R, f);
const SITE = 'https://sopavo.com/';
const EMAIL = 'yonatanzlit@stayinnovation.com';
const js = fs.readFileSync(P('app.js'), 'utf8');
const grab = name => { const i = js.indexOf(`const ${name}`); const s = js.indexOf('[', i); let d = 0, j = s;
  for (; j < js.length; j++) { if (js[j] === '[') d++; else if (js[j] === ']') { d--; if (!d) break; } }
  return vm.runInNewContext('(' + js.slice(s, j + 1) + ')'); };
const lessons = grab('lessons'), rankings = grab('rankings');
const slug = t => t.toLowerCase().replace(/’/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
lessons.forEach(l => l.slug = slug(l.title));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// ---------- shared chrome taken from about.html ----------
const about = fs.readFileSync(P('about.html'), 'utf8');
const header = about.slice(about.indexOf('<a class="skip"'), about.indexOf('<main'));
const footer = about.slice(about.indexOf('<footer'), about.indexOf('</footer>') + 9);
const rebase = (html, b) => b ? html.replace(/(href|src)="(?!https?:|mailto:|tel:|#)([^"]*)"/g, `$1="${b}$2"`) : html;

const CONSENT_TEXT = 'Yes, email me Sopavo lesson updates. I can unsubscribe at any time.';
const signup = (source, opts = {}) => `<section class="signup${opts.compact ? ' compact' : ''}" aria-labelledby="su-${source}"><div class="signup-copy"><div class="eyebrow">FREE CHEAT SHEET</div><h2 id="su-${source}">${opts.title || 'Keep the essentials <em>in your pocket.</em>'}</h2><p>${opts.text || 'Our one-page Hold’em cheat sheet: hand rankings, pot odds at a glance and a key takeaway from every lesson. Open it, print it or download it. No email needed.'}</p><div class="cheat-links"><a class="button primary" href="cheat-sheet.html">Open the cheat sheet <span>→</span></a><a class="button outline" href="sopavo-cheat-sheet.pdf" download>Download PDF</a></div></div><form class="signup-form" data-signup="${source}" novalidate aria-labelledby="su-${source}-updates"><h3 class="signup-form-title" id="su-${source}-updates">Optional: lesson updates by email</h3><p class="signup-form-intro">We’ll email you when a new lesson goes up, at most twice a month. Educational only: no operator offers, bonus codes or affiliate links.</p><label class="signup-label" for="email-${source}">Your email</label><div class="signup-row"><input id="email-${source}" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" required></div><label class="check"><input type="checkbox" name="adult"> <span>I am 18 or over.</span></label><label class="check"><input type="checkbox" name="consent"> <span>${CONSENT_TEXT} See our <a href="privacy.html#lesson-emails">privacy notice</a>.</span></label><button class="button primary signup-submit" type="submit">Sign me up for updates <span>→</span></button><input class="hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="signup-status" role="status" hidden></p><p class="signup-fine">You don’t need to sign up for the cheat sheet. To stop emails, reply “stop” to any of them or use our <a href="unsubscribe.html">unsubscribe page</a>.</p></form></section>`;

const head = ({ title, desc, url, base = '', extra = '', noindex = false, scripts = ['site.js', 'signup.js'] }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#132d29">${noindex ? '\n  <meta name="robots" content="noindex">' : ''}
  <meta name="rw-base" content="${base}">
  <title>${esc(title)}</title>
  <link rel="canonical" href="${SITE}${url}">
  <meta property="og:type" content="website"><meta property="og:site_name" content="Sopavo"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${url}"><meta property="og:image" content="${SITE}og.png"><meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${base}favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${base}styles.css">
${scripts.map(s => `  <script defer src="${base}${s}"></script>`).join('\n')}${extra}
</head>
<body>
`;

// ---------- lesson pages ----------
fs.mkdirSync(P('lessons'), { recursive: true });
lessons.forEach((l, i) => {
  const prev = lessons[i - 1], next = lessons[i + 1], b = '../';
  const ld = { '@context': 'https://schema.org', '@type': 'LearningResource', name: l.title, description: l.description, educationalLevel: 'Beginner', inLanguage: 'en', isAccessibleForFree: true, timeRequired: `PT${parseInt(l.time)}M`, url: `${SITE}lessons/${l.slug}.html`, provider: { '@type': 'Organization', name: 'Sopavo', url: SITE } };
  const html = head({ title: `${l.title} | Free poker lesson ${i + 1} of ${lessons.length} | Sopavo`, desc: `${l.description} A free ${parseInt(l.time)}-minute Texas Hold’em lesson with a quick quiz. No sign-up needed.`, url: `lessons/${l.slug}.html`, base: b, extra: `\n  <script type="application/ld+json">${JSON.stringify(ld)}</script>` })
  + rebase(header, b)
  + `<main id="main" class="page section-wrap lesson-page"><nav class="crumbs" aria-label="Breadcrumb"><a href="${b}index.html#learn">Lessons</a> <span aria-hidden="true">/</span> Lesson ${i + 1} of ${lessons.length}</nav><div class="eyebrow">LESSON 0${i + 1} · ${l.topic} · ${l.time}</div><h1 class="page-title">${l.title}</h1><div class="page-body">
<p class="lead">${l.description}</p>
${l.sections.map(([t, body]) => `<h2>${t}</h2><p>${body}</p>`).join('\n')}
<div class="lesson-takeaway"><strong>TAKE THIS WITH YOU</strong>${l.takeaway}</div>
<div class="quiz static-quiz" data-correct="${l.correct}"><div class="dialog-eyebrow">A QUICK CHECK</div><h4>${l.question}</h4><div class="quiz-options">${l.answers.map((a, k) => `<button type="button" data-answer="${k}">${a}</button>`).join('')}</div><p class="quiz-feedback" aria-live="polite" hidden data-explain="${esc(l.explanation)}"></p></div>
<nav class="lesson-pager" aria-label="More lessons">${prev ? `<a href="${prev.slug}.html"><small>Previous</small>${prev.title}</a>` : '<span></span>'}${next ? `<a class="next" href="${next.slug}.html"><small>Next lesson</small>${next.title}</a>` : `<a class="next" href="${b}index.html#tools"><small>Up next</small>Try the pot-odds calculator</a>`}</nav>
</div>${rebase(signup('lesson-' + (i + 1), { compact: true, title: 'Liked this lesson? <em>Keep the cheat sheet.</em>' }), b)}</main>`
  + rebase(footer, b) + `\n<script>document.querySelectorAll('.static-quiz').forEach(q=>{const c=+q.dataset.correct,f=q.querySelector('.quiz-feedback');q.querySelectorAll('[data-answer]').forEach(btn=>btn.addEventListener('click',()=>{q.querySelectorAll('[data-answer]').forEach(o=>{o.disabled=true;if(+o.dataset.answer===c)o.classList.add('correct')});const ok=+btn.dataset.answer===c;if(!ok)btn.classList.add('incorrect');f.textContent=(ok?'That’s right. ':'Here’s the key idea. ')+f.dataset.explain;f.hidden=false;try{const k='riverwise-learning-v1',s=JSON.parse(localStorage.getItem(k))||{lessons:[],scenarios:{}};if(!s.lessons.includes(${i})){s.lessons.push(${i});localStorage.setItem(k,JSON.stringify(s))}}catch(_){}}))});</script>\n</body>\n</html>\n`;
  fs.writeFileSync(P(`lessons/${l.slug}.html`), html);
});

// ---------- cheat sheet (open to everyone, no sign-up) ----------
const odds = [[25, 100], [50, 100], [75, 100], [100, 100], [50, 200], [100, 300]];
fs.writeFileSync(P('cheat-sheet.html'), head({ title: 'Hold’em cheat sheet | Sopavo', desc: 'A one-page Texas Hold’em cheat sheet: hand rankings, pot odds and key takeaways.', url: 'cheat-sheet.html', scripts: ['site.js'] })
  + header + `<main id="main" class="page section-wrap cheat"><div class="eyebrow">FREE CHEAT SHEET · NO SIGN-UP</div><h1 class="page-title">The Hold’em <em>cheat sheet.</em></h1><p class="print-only">sopavo.com · Free poker education for adults 18+ · No real-money play</p><p class="cheat-actions"><a class="button primary" href="sopavo-cheat-sheet.pdf" download>Download PDF <span>→</span></a><button class="button outline" type="button" onclick="window.print()">Print</button></p>
<div class="cheat-grid"><section><h2>Hand rankings, strongest first</h2><ol class="cheat-ranks">${rankings.map(([n, ex]) => `<li><strong>${n}</strong><span>${ex}</span></li>`).join('')}</ol></section>
<section><h2>Pot odds at a glance</h2><p>Break-even equity = call ÷ (pot after your call).</p><table class="cheat-table"><thead><tr><th>Pot before their bet</th><th>Their bet / your call</th><th>You need</th></tr></thead><tbody>${odds.map(([c, p]) => `<tr><td>${p}</td><td>${c}</td><td>${(c / (p + 2 * c) * 100).toFixed(1).replace('.0', '')}%</td></tr>`).join('')}</tbody></table><p class="small-note">Same method as the calculator on the site. Example: the pot is 100, they bet 50 and you call 50. The final pot is 200, so you need 50 ÷ 200 = 25%. Simple examples only, with no further betting.</p></section>
<section class="wide"><h2>Key things to remember</h2><ol class="cheat-takeaways">${lessons.map(l => `<li><strong>${l.title}.</strong> ${l.takeaway}</li>`).join('')}</ol></section></div>
<p class="small-note">Free poker education for adults 18+. No strategy guarantees a win. If play stops being fun, see <a href="responsible-play.html">responsible play</a>.</p></main>` + footer + '\n</body>\n</html>\n');

// ---------- inject into existing pages ----------
const between = (s, a, z, ins) => { const i = s.indexOf(a), j = s.indexOf(z); return i >= 0 && j > i ? s.slice(0, i) + ins + s.slice(j + z.length) : null; };
const mark = (s, anchor, block, id) => { const a = `<!--rw:${id}-->`, z = `<!--/rw:${id}-->`; const r = between(s, a, z, a + block + z); if (r) return r; if (!s.includes(anchor)) throw new Error('anchor missing: ' + anchor.slice(0, 60)); return s.replace(anchor, a + block + z + anchor); };
const ldSite = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', name: 'Sopavo', url: SITE }, { '@type': 'Organization', name: 'Sopavo', url: SITE, email: EMAIL, parentOrganization: { '@type': 'Organization', name: 'Stay Innovation' } }, { '@type': 'Course', name: 'Texas Hold’em fundamentals', description: 'Seven free beginner lessons with quizzes.', isAccessibleForFree: true, provider: { '@type': 'Organization', name: 'Sopavo', url: SITE }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT32M' } }] })}</script>`;
const pages = { 'index.html': ['', 'Sopavo | Free Texas Hold’em lessons for beginners', 'Free Texas Hold’em lessons for adults: rules, hand rankings, position, pot odds and healthy habits. No sign-up, no real-money play.'], 'about.html': ['about.html'], 'contact.html': ['contact.html'], 'privacy.html': ['privacy.html'], 'responsible-play.html': ['responsible-play.html'] };
for (const [f, [url, newTitle, newDesc]] of Object.entries(pages)) {
  let s = fs.readFileSync(P(f), 'utf8');
  s = s.replace(/href="#learn"/g, 'href="index.html#learn"');
  if (newTitle) s = s.replace(/<title>[^<]*<\/title>/, `<title>${newTitle}</title>`);
  const title = s.match(/<title>([^<]*)<\/title>/)[1], desc = s.match(/name="description" content="([^"]*)"/)[1];
  const meta = `\n  <link rel="canonical" href="${SITE}${url}">\n  <meta property="og:type" content="website"><meta property="og:site_name" content="Sopavo"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${SITE}${url}"><meta property="og:image" content="${SITE}og.png"><meta name="twitter:card" content="summary_large_image">\n  ${f === 'index.html' ? ldSite + '\n  ' : ''}`;
  s = mark(s, '<link rel="icon"', meta, 'meta');
  s = mark(s, '</head>', `  <script defer src="signup.js"></script>\n`, 'signupjs');
  fs.writeFileSync(P(f), s);
}
// ---------- unsubscribe page (noindex) ----------
fs.writeFileSync(P('unsubscribe.html'), head({ title: 'Unsubscribe from lesson updates | Sopavo', desc: 'Stop Sopavo lesson-update emails. Enter the address you signed up with and we will remove it from our list within two working days.', url: 'unsubscribe.html', noindex: true })
  + header + `<main id="main" class="page section-wrap page-body"><div class="eyebrow">LESSON UPDATES</div><h1 class="page-title">Unsubscribe.</h1><p class="lead">Enter the email address you signed up with and we’ll stop sending you lesson updates. We remove addresses within two working days.</p><form class="signup-form unsub-form" data-unsubscribe novalidate><label class="signup-label" for="unsub-email">Your email</label><div class="signup-row"><input id="unsub-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" required></div><button class="button primary signup-submit" type="submit">Unsubscribe me <span>→</span></button><input class="hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="signup-status" role="status" hidden></p></form><p class="small-note">You can also reply “stop” to any of our emails, or write to <a href="mailto:${EMAIL}?subject=Unsubscribe">${EMAIL}</a>. See our <a href="privacy.html#lesson-emails">privacy notice</a>.</p></main>\n` + footer + '\n</body>\n</html>\n');

// index: sign-up section before "Our approach", lesson links for search engines, signup also on about
let idx = fs.readFileSync(P('index.html'), 'utf8');
idx = mark(idx, '<section class="approach-section', `<div class="section-wrap section-space-sm" id="signup">${signup('home')}</div>`, 'signup');
const grid = idx.indexOf('id="lesson-grid"'); if (grid < 0) throw new Error('lesson grid missing');
const gridEnd = idx.indexOf('</div>', grid) + 6;
idx = mark(idx, idx.slice(gridEnd, gridEnd + 40), `<p class="lesson-links">Prefer to read a lesson as a page? ${lessons.map((l, i) => `<a href="lessons/${l.slug}.html">${i + 1}. ${l.title}</a>`).join(' · ')}</p>`, 'lessonlinks');
idx = idx.replace('Lesson completions and practice results are saved in this browser’s local storage. There are no user accounts, email sign-ups, cookies or analytics.', 'Lesson completions are saved in this browser’s local storage. There are no user accounts or cookies, and visits are counted without identifying you. Email lesson updates are optional and separate: you never need to sign up to use a lesson, the toolkit or the cheat sheet.');
idx = idx.replace('Free, no sign-up</div>', 'Free, no sign-up needed</div>');
fs.writeFileSync(P('index.html'), idx);
let ab = fs.readFileSync(P('about.html'), 'utf8');
ab = mark(ab, '</main>', signup('about', { compact: true }), 'signup'); fs.writeFileSync(P('about.html'), ab);

// ---------- privacy: mailing list section ----------
let pv = fs.readFileSync(P('privacy.html'), 'utf8');
pv = pv.replace('Sopavo does not ask for your name, email or payment details, has no accounts, and uses no cookies, analytics, advertising or tracking.', 'Sopavo has no accounts and uses no cookies, advertising or tracking. We count visits with Cloudflare Web Analytics, which does not use cookies or identify you (see <a href="#visit-counts">visit counts</a>). You can use every page, including the cheat sheet, without giving us any personal information. The only personal information we collect is an email address you choose to give us for optional lesson updates or when you email us.');
pv = mark(pv, '<h2>If you email us</h2>', `<h2 id="lesson-emails">Cheat sheet and lesson-update emails</h2><p><strong>The cheat sheet.</strong> Opening, printing or downloading the cheat sheet does not require an email address, and we collect nothing when you do.</p><p><strong>Lesson updates (optional).</strong> If you sign up for lesson updates, we collect your email address, your confirmation that you are 18 or over, the wording you agreed to, the page you signed up on and the time your email arrives. We use this only to email you when new lessons are added, at most twice a month, and to keep a record of your consent. The emails are educational only: they never contain gambling operator offers, bonus codes or affiliate links. We never sell or share your address.</p><p>Signing up does not send anything by itself: the form opens your own email app with a ready-made message to our business inbox, showing your address, your confirmation and the wording you agreed to. Nothing reaches us until you press send, and no other service handles it. Our legal basis is your consent.</p><p><strong>Unsubscribing.</strong> You can withdraw consent at any time: reply “stop” to any email, use our <a href="unsubscribe.html">unsubscribe page</a>, or write to <a href="mailto:${EMAIL}">${EMAIL}</a>. We remove your address from the list within two working days and keep no copy of it, apart from the unsubscribe request itself, which we keep so we do not email you again.</p>`, 'list');
pv = pv.replace('We do not add you to any mailing list.', 'We do not add you to the mailing list unless you sign up for it.');
pv = pv.replace('The only personal information we collect is an email address you choose to give us.', 'You can use every page, including the cheat sheet, without giving us any personal information. The only personal information we collect is an email address you choose to give us for optional lesson updates or when you email us.');
pv = pv.replace(/Last updated [0-9]+ [A-Za-z]+ 2026/, 'Last updated 12 December 2026');
pv = mark(pv, '<h2 id="lesson-emails">', `<h2 id="visit-counts">Visit counts</h2><p>To see which lessons and guides are useful, we count page visits with Cloudflare Web Analytics. It does not set cookies, does not use local storage for tracking and does not build a profile of you or follow you across other websites. Cloudflare processes the page address, the referring page, your browser type and country-level location, and gives us only totals. We never see your IP address. See <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare’s privacy policy</a>.</p>`, 'visits');
fs.writeFileSync(P('privacy.html'), pv);

// ---------- sitemap ----------
const urls = ['', 'about.html', 'contact.html', 'privacy.html', 'responsible-play.html', 'cheat-sheet.html', ...lessons.map(l => `lessons/${l.slug}.html`)];
fs.writeFileSync(P('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>2026-12-03</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(R, 'qa', 'lessons.json'), JSON.stringify(lessons.map(l => ({ slug: l.slug, title: l.title, correct: l.correct }))));
console.log('ok', lessons.map(l => l.slug).join(' '));
