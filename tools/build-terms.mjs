// Idempotent: writes terms.html from about.html's header/footer and adds it to the sitemap + QA page list.
// Run after build-leads.mjs and build-guides.mjs (build-leads rewrites the sitemap).
import fs from 'fs'; import path from 'path';
const R = process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const P = f => path.join(R, f);
const SITE = 'https://sopavo.com/', EMAIL = 'yonatanzlit@stayinnovation.com';
const about = fs.readFileSync(P('about.html'), 'utf8');
const header = about.slice(about.indexOf('<a class="skip"'), about.indexOf('<main'));
const footer = about.slice(about.indexOf('<footer'), about.indexOf('</footer>') + 9);
const title = 'Terms of use | Sopavo', desc = 'The terms for using Sopavo, a free poker education site for adults 18+. Education only, no real-money play.';
const S = [
  ['Who we are', `Sopavo (sopavo.com) is a free poker education website run by Stay Innovation. You can reach us at <a href="mailto:${EMAIL}">${EMAIL}</a>. By using the site you agree to these terms.`],
  ['Adults only', 'Sopavo is for adults aged 18 or over. If you are under 18, please do not use the site. See <a href="responsible-play.html">responsible play</a>.'],
  ['Education only', 'Sopavo teaches the rules and fundamentals of Texas Hold’em. There is no real-money play on the site: no deposits, withdrawals, wagers, prizes or paid entries. Nothing on the site is an invitation to gamble.'],
  ['No advice and no guarantees', 'The lessons, guides and tools simplify real situations. They are general education, not financial, legal or personal advice, and no strategy guarantees a win or a profit. If you choose to play poker for money anywhere, you do so at your own risk and must follow the laws and minimum age where you live.'],
  ['Links to other websites', 'We link to independent support services and other useful sites. We do not control them and are not responsible for their content or practices. Sopavo is not affiliated with, endorsed by or approved by any poker or gambling operator. If we ever enter a commercial relationship, we will disclose it clearly beside the content it affects, before it starts.'],
  ['Using our content', 'The text, design, tools and cheat sheet on Sopavo belong to us. You are welcome to read, print and share links to them for personal, non-commercial use. Please do not copy or republish them elsewhere without asking us first.'],
  ['Your privacy', 'How we handle the little information we collect is explained in our <a href="privacy.html">privacy notice</a>.'],
  ['Availability and changes', 'We work to keep the site accurate and available, but we cannot promise it will always be error-free or online. We may update lessons, tools and these terms; the date below shows the latest version.'],
  ['Liability', 'Sopavo is provided free of charge and as is. To the extent the law allows, we are not liable for any loss arising from your use of the site or from decisions you make based on it. Nothing in these terms limits any rights you have by law that cannot be excluded.'],
  ['Questions', `If you have a question about these terms or spot a mistake in a lesson, email <a href="mailto:${EMAIL}">${EMAIL}</a>.`]
];
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${desc}">
  <meta name="theme-color" content="#132d29">
  <meta name="rw-base" content="">
  <title>${title}</title>
  <link rel="canonical" href="${SITE}terms.html">
  <meta property="og:type" content="website"><meta property="og:site_name" content="Sopavo"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${SITE}terms.html"><meta property="og:image" content="${SITE}og.png"><meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="styles.css">
  <script defer src="site.js"></script>
</head>
<body>
${header}<main id="main" class="page section-wrap"><div class="eyebrow">TERMS OF USE</div><h1 class="page-title">Terms, <em>in plain English.</em></h1><div class="page-body">
${S.map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join('\n')}
<p>Last updated 12 December 2026.</p></div></main>${footer}
</body>
</html>
`;
fs.writeFileSync(P('terms.html'), html);
let sm = fs.readFileSync(P('sitemap.xml'), 'utf8');
if (!sm.includes(`${SITE}terms.html<`)) sm = sm.replace('</urlset>', `  <url><loc>${SITE}terms.html</loc><lastmod>2026-12-12</lastmod></url>\n</urlset>`);
fs.writeFileSync(P('sitemap.xml'), sm);
const qa = P('qa/guides.json'); const list = JSON.parse(fs.readFileSync(qa, 'utf8'));
if (!list.includes('terms.html')) { list.push('terms.html'); fs.writeFileSync(qa, JSON.stringify(list)); }
console.log('ok terms.html');
