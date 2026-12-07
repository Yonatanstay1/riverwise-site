// Idempotent: generates guides/*.html, guides.html, hand-checker.html, adds them to sitemap + QA list + home page.
// Edit the GUIDES data here, then run: node tools/build-guides.mjs   (run tools/build-leads.mjs first)
import fs from 'fs'; import path from 'path';
const R = process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const P = f => path.join(R, f);
const SITE = 'https://sopavo.com/';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const about = fs.readFileSync(P('about.html'), 'utf8');
const header = about.slice(about.indexOf('<a class="skip"'), about.indexOf('<main'));
const footer = about.slice(about.indexOf('<footer'), about.indexOf('</footer>') + 9);
const rebase = (html, b) => b ? html.replace(/(href|src)="(?!https?:|mailto:|tel:|#)([^"]*)"/g, `$1="${b}$2"`) : html;
const LESSON = Object.fromEntries(JSON.parse(fs.readFileSync(P('qa/lessons.json'))).map((l, i) => [i + 1, l]));
const lessonLink = (n, b) => `<a href="${b}lessons/${LESSON[n].slug}.html">Lesson ${n}: ${LESSON[n].title}</a>`;
const cards = s => s.split(' ').map(c => `<span class="pc${/[♥♦]/.test(c) ? ' red' : ''}">${c}</span>`).join('');

const GUIDES = [
  { slug: 'does-a-flush-beat-a-straight', teaser: 'Yes, and here is why rarer hands rank higher.', cluster: 'HAND RANKINGS', title: 'Does a flush beat a straight?', desc: 'Yes. In Texas Hold’em a flush beats a straight because it is harder to make. See why, with examples and what happens when two players have a flush.',
    answer: 'Yes. A flush beats a straight. A flush (five cards of one suit) is rarer than a straight (five cards in a row), so it ranks higher.',
    sections: [
      ['Why the flush ranks higher', `<p>Poker hands are ranked by how hard they are to make. Of all possible five-card hands, 10,200 are straights and 5,108 are flushes (not counting straight flushes). A flush is about half as common, so it sits one place above the straight.</p><p>In Hold’em, where you use the best five of seven cards, you will make a straight in about 4.6% of hands that go to the river and a flush in about 3.0%.</p>`],
      ['An example', `<p>The board is ${cards('9♥ 8♥ 7♣ 2♥ K♠')}.</p><ul><li>Player 1 holds ${cards('J♠ 10♦')}: the straight 7-8-9-10-J.</li><li>Player 2 holds ${cards('A♥ 4♥')}: the flush A♥ 9♥ 8♥ 4♥ 2♥.</li></ul><p>Player 2 wins. The flush beats the straight, even though the straight is “jack high” and contains more connected cards.</p>`],
      ['When both players have a flush', `<p>Compare the highest card of each flush. If those match, compare the next highest, and so on through all five cards. The suit never breaks a tie. If all five cards match in rank, for example when the five flush cards are all on the board, the pot is split.</p>`],
      ['What beats a flush?', `<p>A full house, four of a kind, a straight flush and a royal flush. A straight flush is both: five cards in a row, all of one suit.</p>`]],
    takeaway: 'Straight, then flush, then full house. Rarer hands rank higher.',
    q: 'The board shows four hearts. You hold one heart and your opponent holds a straight. Who wins?', a: ['You, with a flush', 'Your opponent, with the straight', 'It is a split pot'], correct: 0, explain: 'Four hearts on the board plus your heart make a flush, and a flush beats a straight.',
    lessons: [2], tool: true },
  { slug: 'what-beats-a-full-house', teaser: 'Only three hands do. Plus how two full houses compare.', cluster: 'HAND RANKINGS', title: 'What beats a full house?', desc: 'Only four of a kind, a straight flush and a royal flush beat a full house. Learn how to compare two full houses, with examples.',
    answer: 'Three hands beat a full house: four of a kind, a straight flush and a royal flush. Everything else, including a flush, loses to it.',
    sections: [
      ['Where the full house sits', `<p>A full house is three cards of one rank plus two of another, such as ${cards('J♣ J♦ J♥ 8♠ 8♦')}, said as “jacks full of eights”. It is the fourth-best hand in poker, below four of a kind, a straight flush and a royal flush.</p>`],
      ['Two full houses: compare the three first', `<p>When two players both have a full house, the one with the higher three of a kind wins. Only if the threes are the same rank (possible when they come from the board) do you compare the pairs.</p><p>Example: the board is ${cards('K♠ 7♥ 7♦ 8♠ A♥')}.</p><ul><li>Player 1 holds ${cards('K♣ K♦')}: kings full of sevens.</li><li>Player 2 holds ${cards('8♣ 8♦')}: eights full of sevens.</li></ul><p>Player 1 wins, because three kings beat three eights.</p>`],
      ['A common surprise', `<p>When the board has a pair, check for full houses and four of a kind before you count on a flush or a straight. A paired board is the only kind of board where a full house is possible.</p>`]],
    takeaway: 'Only quads, a straight flush or a royal flush beat a full house. Between two full houses, the bigger three of a kind wins.',
    q: 'Player 1 has queens full of twos. Player 2 has nines full of aces. Who wins?', a: ['Player 1', 'Player 2', 'Split pot'], correct: 0, explain: 'Compare the three of a kind first: three queens beat three nines. The pairs only matter when the threes are equal.',
    lessons: [2], tool: true },
  { slug: 'blinds-explained', teaser: 'Who posts them, why they exist and how they name the stakes.', cluster: 'RULES', title: 'Poker blinds explained', desc: 'What the small blind and big blind are, who posts them, why they exist and how they name the stakes. A plain guide for Texas Hold’em beginners.',
    answer: 'Blinds are two forced bets posted before the cards are dealt: the small blind by the player to the left of the dealer button, and the big blind, usually twice as much, by the next player. They make sure every hand has something to play for.',
    sections: [
      ['Who posts the blinds', `<p>The dealer button marks the nominal dealer. The player directly to its left posts the small blind, and the player to their left posts the big blind. The button moves one seat to the left after every hand, so everyone pays the blinds in turn.</p><p>With only two players (heads-up), the button posts the small blind and acts first before the flop.</p>`],
      ['Why blinds exist', `<p>Without blinds, everyone could wait for the very best hands and fold everything else. The blinds put money in the middle so that there is always a pot worth contesting, which keeps the game moving.</p>`],
      ['How the blinds change the action', `<p>Before the flop, the first player to act is the one to the left of the big blind. The big blind counts as a bet, so others must at least call it to stay in. If nobody raises, the big blind may check or raise when the action comes back. After the flop, the first active player to the left of the button acts first.</p>`],
      ['Blinds and stakes', `<p>Games are named by their blinds. A game written 1/2 has a small blind of 1 and a big blind of 2. In tournaments the blinds rise at set times, so stacks become smaller compared with the blinds as the event goes on. Some games also use antes: a small amount every player puts in before the deal.</p>`]],
    takeaway: 'Small blind left of the button, big blind left of that. Before the flop, action starts left of the big blind.',
    q: 'In a game written 1/2, how much is the big blind?', a: ['1', '2', '3'], correct: 1, explain: 'Stakes are written small blind / big blind, so 1/2 means a small blind of 1 and a big blind of 2.',
    lessons: [1, 3] },
  { slug: 'rule-of-2-and-4', teaser: 'Estimate your chance to hit a draw in seconds.', cluster: 'POKER MATHS', title: 'The rule of 2 and 4: count your outs', desc: 'Estimate your chance to hit a draw in seconds: outs × 4 on the flop, outs × 2 on the turn. With a table of common draws and how to use it with pot odds.',
    answer: 'Count your outs, the cards that complete your hand. On the flop, with two cards to come, multiply by 4. On the turn, with one card to come, multiply by 2. The result is a close estimate of your chance in percent.',
    sections: [
      ['What an out is', `<p>An out is a card still in the deck that turns your hand into one you expect to win. With four hearts after the flop, nine hearts remain among the 47 unseen cards, so you have nine outs to a flush.</p><p>Only count outs that really help. A card that also gives your opponent a better hand is not a clean out.</p>`],
      ['How close is the estimate?', `<table class="cheat-table"><thead><tr><th>Draw</th><th>Outs</th><th>Flop: rule (exact)</th><th>Turn: rule (exact)</th></tr></thead><tbody><tr><td>Inside straight</td><td>4</td><td>16% (16.5%)</td><td>8% (8.7%)</td></tr><tr><td>Open-ended straight</td><td>8</td><td>32% (31.5%)</td><td>16% (17.4%)</td></tr><tr><td>Flush</td><td>9</td><td>36% (35.0%)</td><td>18% (19.6%)</td></tr><tr><td>Flush + open-ended</td><td>15</td><td>60% (54.1%)</td><td>30% (32.6%)</td></tr></tbody></table><p class="small-note">Exact figures assume all your outs are live and, on the flop, that you will see both the turn and the river. With more than about eight outs, the ×4 rule overstates your chance; subtract a few points.</p>`],
      ['Use it with pot odds', `<p>Compare your chance with the price of the call. If the pot is 100 and your opponent bets 50 on the turn, you need 25% to break even (see Lesson 4). A flush draw on the turn is about 18 to 20%, which is less than 25%, so the call loses money in the simple case with no further betting.</p><p>The ×4 rule assumes you will see two more cards. If you might face another bet on the turn, use ×2 for the decision you are making now.</p>`]],
    takeaway: 'Outs × 4 on the flop, outs × 2 on the turn. Then compare with the price of the call.',
    q: 'On the turn you have an open-ended straight draw (8 outs). Roughly what is your chance to make it on the river?', a: ['About 8%', 'About 16%', 'About 32%'], correct: 1, explain: 'One card to come, so outs × 2: 8 × 2 = 16%. The exact figure is 8 ÷ 46, about 17.4%.',
    lessons: [4] }
];

const head = ({ title, desc, url, base = '', ld = null, scripts = ['site.js'] }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#132d29">
  <meta name="rw-base" content="${base}">
  <title>${esc(title)}</title>
  <link rel="canonical" href="${SITE}${url}">
  <meta property="og:type" content="website"><meta property="og:site_name" content="Sopavo"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${url}"><meta property="og:image" content="${SITE}og.png"><meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${base}favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${base}styles.css">
${scripts.map(s => `  <script defer src="${base}${s}"></script>`).join('\n')}${ld ? `\n  <script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
</head>
<body>
`;
const QUIZ_JS = `<script>document.querySelectorAll('.static-quiz').forEach(q=>{const c=+q.dataset.correct,f=q.querySelector('.quiz-feedback');q.querySelectorAll('[data-answer]').forEach(btn=>btn.addEventListener('click',()=>{q.querySelectorAll('[data-answer]').forEach(o=>{o.disabled=true;if(+o.dataset.answer===c)o.classList.add('correct')});const ok=+btn.dataset.answer===c;if(!ok)btn.classList.add('incorrect');f.textContent=(ok?'That’s right. ':'Here’s the key idea. ')+f.dataset.explain;f.hidden=false}))});</script>`;
const CHECKER_URL = 'hand-checker.html';

fs.mkdirSync(P('guides'), { recursive: true });
GUIDES.forEach((g, i) => {
  const b = '../', url = `guides/${g.slug}.html`;
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.desc, inLanguage: 'en', isAccessibleForFree: true, datePublished: '2026-12-03', url: SITE + url, author: { '@type': 'Organization', name: 'Sopavo', url: SITE }, publisher: { '@type': 'Organization', name: 'Sopavo', url: SITE } };
  const more = [...g.lessons.map(n => lessonLink(n, b)), ...(g.tool ? [`<a href="${b}${CHECKER_URL}">Try it: Which hand wins?</a>`] : []), `<a href="${b}guides.html">All beginner guides</a>`];
  const next = GUIDES[(i + 1) % GUIDES.length];
  const html = head({ title: `${g.title} | Sopavo`, desc: g.desc, url, base: b, ld })
    + rebase(header, b)
    + `<main id="main" class="page section-wrap lesson-page guide-page"><nav class="crumbs" aria-label="Breadcrumb"><a href="${b}guides.html">Guides</a> <span aria-hidden="true">/</span> ${g.cluster.charAt(0) + g.cluster.slice(1).toLowerCase()}</nav><div class="eyebrow">GUIDE · ${g.cluster}</div><h1 class="page-title">${g.title}</h1><div class="page-body">
<div class="lesson-takeaway guide-answer"><strong>THE SHORT ANSWER</strong>${g.answer}</div>
${g.sections.map(([t, body]) => `<h2>${t}</h2>${body}`).join('\n')}
<div class="lesson-takeaway"><strong>TAKE THIS WITH YOU</strong>${g.takeaway}</div>
<div class="quiz static-quiz" data-correct="${g.correct}"><div class="dialog-eyebrow">A QUICK CHECK</div><h4>${g.q}</h4><div class="quiz-options">${g.a.map((a, k) => `<button type="button" data-answer="${k}">${a}</button>`).join('')}</div><p class="quiz-feedback" aria-live="polite" hidden data-explain="${esc(g.explain)}"></p></div>
<h2>Keep learning</h2><ul class="guide-more">${more.map(m => `<li>${m}</li>`).join('')}</ul>
<nav class="lesson-pager" aria-label="More guides"><a href="${b}index.html#learn"><small>Start the course</small>Free lessons</a><a class="next" href="${next.slug}.html"><small>Next guide</small>${next.title}</a></nav>
<p class="small-note">Free poker education for adults 18+. No strategy guarantees a win. If play stops being fun, see <a href="${b}responsible-play.html">responsible play</a>.</p>
</div></main>` + rebase(footer, b) + `\n${QUIZ_JS}\n</body>\n</html>\n`;
  fs.writeFileSync(P(url), html);
});

// guides index
fs.writeFileSync(P('guides.html'), head({ title: 'Beginner poker guides | Sopavo', desc: 'Short, plain answers to the questions beginners ask about Texas Hold’em: hand rankings, blinds, outs and odds. Free, no sign-up.', url: 'guides.html' })
  + header + `<main id="main" class="page section-wrap"><div class="eyebrow">BEGINNER GUIDES</div><h1 class="page-title">Quick answers, <em>clearly explained.</em></h1><div class="page-body"><p class="lead">One question per page, answered at the top, with an example and a quick check. For the full path, start with the <a href="index.html#learn">free lessons</a>.</p></div>
<div class="guide-grid">${GUIDES.map(g => `<a class="guide-card" href="guides/${g.slug}.html"><span class="guide-cluster">${g.cluster}</span><strong>${g.title}</strong><span>${g.teaser}</span></a>`).join('')}<a class="guide-card tool" href="${CHECKER_URL}"><span class="guide-cluster">FREE TOOL</span><strong>Which hand wins?</strong><span>Pick two hands and a board. See the winner and why.</span></a></div></main>\n` + footer + '\n</body>\n</html>\n');

// hand checker page
const slot = (id, lab) => `<label class="checker-slot"><span>${lab}</span><select data-slot id="${id}" aria-label="${lab}"></select></label>`;
fs.writeFileSync(P(CHECKER_URL), head({ title: 'Which hand wins? Free Texas Hold’em hand checker | Sopavo', desc: 'Pick two Texas Hold’em hands and a five-card board. See which hand wins, each player’s best five cards and the reason, in plain English.', url: CHECKER_URL, scripts: ['site.js', 'hand-checker.js'], ld: { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Which hand wins?', applicationCategory: 'EducationalApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, url: SITE + CHECKER_URL } })
  + header + `<main id="main" class="page section-wrap checker-page"><nav class="crumbs" aria-label="Breadcrumb"><a href="guides.html">Guides</a> <span aria-hidden="true">/</span> Free tool</nav><div class="eyebrow">FREE TOOL · HAND RANKINGS</div><h1 class="page-title">Which hand <em>wins?</em></h1><div class="page-body"><p class="lead">Choose two cards for each player and five board cards. The checker finds each player’s best five cards and explains who wins.</p></div>
<form id="hand-checker" class="checker" onsubmit="return false"><fieldset><legend>Player 1</legend>${slot('p1a', 'Player 1, first card')}${slot('p1b', 'Player 1, second card')}</fieldset><fieldset><legend>Player 2</legend>${slot('p2a', 'Player 2, first card')}${slot('p2b', 'Player 2, second card')}</fieldset><fieldset class="checker-board"><legend>Board</legend>${['Flop 1', 'Flop 2', 'Flop 3', 'Turn', 'River'].map((l, i) => slot('b' + i, l)).join('')}</fieldset><button class="button outline" type="button" id="deal-random">Deal random hands</button></form>
<section class="checker-out" aria-live="polite" id="checker-result"></section>
<div class="page-body"><h2>How it decides</h2><p>Each player makes the best five-card hand from their two cards plus the five on the board. Hands are compared by category first (see <a href="lessons/${LESSON[2].slug}.html">Lesson 2: ${LESSON[2].title}</a>). If both are in the same category, the cards that make the hand are compared, then the kickers. Suits never break a tie.</p><p>Related guides: <a href="guides/does-a-flush-beat-a-straight.html">Does a flush beat a straight?</a> · <a href="guides/what-beats-a-full-house.html">What beats a full house?</a></p><p class="small-note">Free poker education for adults 18+. No real-money play.</p></div></main>\n` + footer + '\n</body>\n</html>\n');

// home page: guides strip after the toolkit; sitemap; QA page list
const mark = (s, anchor, block, id) => { const a = `<!--rw:${id}-->`, z = `<!--/rw:${id}-->`; const i = s.indexOf(a), j = s.indexOf(z); if (i >= 0 && j > i) return s.slice(0, i) + a + block + z + s.slice(j + z.length); if (!s.includes(anchor)) throw new Error('anchor missing: ' + anchor); return s.replace(anchor, a + block + z + anchor); };
let idx = fs.readFileSync(P('index.html'), 'utf8');
idx = mark(idx, '<!--rw:signup-->', `<section class="section-wrap section-space-sm guides-strip" aria-labelledby="guides-h"><div class="eyebrow">QUICK ANSWERS</div><h2 id="guides-h">Beginner <em>guides.</em></h2><div class="guide-grid">${GUIDES.map(g => `<a class="guide-card" href="guides/${g.slug}.html"><span class="guide-cluster">${g.cluster}</span><strong>${g.title}</strong></a>`).join('')}<a class="guide-card tool" href="${CHECKER_URL}"><span class="guide-cluster">FREE TOOL</span><strong>Which hand wins?</strong></a></div><p class="lesson-links"><a href="guides.html">All guides →</a></p></section>`, 'guides');
fs.writeFileSync(P('index.html'), idx);
const extra = ['guides.html', CHECKER_URL, ...GUIDES.map(g => `guides/${g.slug}.html`)];
let sm = fs.readFileSync(P('sitemap.xml'), 'utf8');
for (const u of extra) if (!sm.includes(`${SITE}${u}<`)) sm = sm.replace('</urlset>', `  <url><loc>${SITE}${u}</loc><lastmod>2026-12-03</lastmod></url>\n</urlset>`);
fs.writeFileSync(P('sitemap.xml'), sm);
fs.writeFileSync(P('qa/guides.json'), JSON.stringify(extra));
console.log('ok', extra.join(' '));
