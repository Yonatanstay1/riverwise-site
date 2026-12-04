'use strict';
// "Which hand wins?" checker: best five of seven for two players, with a plain-English reason.
(() => {
  const RANKS = [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
  const SUITS = ['♠', '♥', '♦', '♣'];
  const RN = { 14: 'A', 13: 'K', 12: 'Q', 11: 'J', 10: '10' };
  const rname = r => RN[r] || String(r);
  const WORD = { 14: 'ace', 13: 'king', 12: 'queen', 11: 'jack', 10: 'ten', 9: 'nine', 8: 'eight', 7: 'seven', 6: 'six', 5: 'five', 4: 'four', 3: 'three', 2: 'two' };
  const plural = r => r === 6 ? 'sixes' : WORD[r] + 's';
  const CATS = ['High card', 'One pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];
  const ART = ['high card', 'one pair', 'two pair', 'three of a kind', 'a straight', 'a flush', 'a full house', 'four of a kind', 'a straight flush'];
  const art = sc => sc[0] === 8 && sc[1] === 14 ? 'a royal flush' : ART[sc[0]];
  const label = c => `${rname(c.r)}${SUITS[c.s]}`;
  const DECK = RANKS.flatMap(r => SUITS.map((_, s) => ({ r, s, id: `${r}-${s}` })));

  // score: [category, ...tiebreak ranks]; higher array (lexicographic) wins
  function score5(cards) {
    const counts = {};
    cards.forEach(c => { counts[c.r] = (counts[c.r] || 0) + 1; });
    const groups = Object.entries(counts).map(([r, n]) => ({ r: +r, n })).sort((a, b) => b.n - a.n || b.r - a.r);
    const flush = cards.every(c => c.s === cards[0].s);
    const uniq = groups.map(g => g.r).sort((a, b) => b - a);
    let high = 0;
    if (uniq.length === 5) {
      if (uniq[0] - uniq[4] === 4) high = uniq[0];
      else if (uniq.join() === '14,5,4,3,2') high = 5;
    }
    if (high && flush) return [8, high];
    if (groups[0].n === 4) return [7, groups[0].r, groups[1].r];
    if (groups[0].n === 3 && groups[1].n === 2) return [6, groups[0].r, groups[1].r];
    if (flush) return [5, ...uniq];
    if (high) return [4, high];
    if (groups[0].n === 3) return [3, ...groups.map(g => g.r)];
    if (groups[0].n === 2 && groups[1].n === 2) return [2, ...groups.map(g => g.r)];
    if (groups[0].n === 2) return [1, ...groups.map(g => g.r)];
    return [0, ...uniq];
  }
  const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
  function best7(seven) {
    let best = null;
    for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) {
      const five = seven.filter((_, i) => i !== a && i !== b);
      const s = score5(five);
      if (!best || cmp(s, best.score) > 0) best = { score: s, five };
    }
    // order the five for display: grouped ranks first, then kickers; ace low in a wheel
    const s = best.score, wheel = (s[0] === 4 || s[0] === 8) && s[1] === 5;
    const order = c => wheel && c.r === 14 ? 1 : c.r;
    const cnt = {}; best.five.forEach(c => { cnt[c.r] = (cnt[c.r] || 0) + 1; });
    best.five.sort((x, y) => cnt[y.r] - cnt[x.r] || order(y) - order(x) || x.s - y.s);
    return best;
  }
  function describe(s) {
    const [c, a, b] = s;
    if (c === 8) return a === 14 ? 'Royal flush' : `Straight flush, ${WORD[a]} high`;
    if (c === 7) return `Four ${plural(a)}`;
    if (c === 6) return `Full house, ${plural(a)} full of ${plural(b)}`;
    if (c === 5) return `Flush, ${WORD[a]} high`;
    if (c === 4) return `Straight, ${WORD[a]} high`;
    if (c === 3) return `Three ${plural(a)}`;
    if (c === 2) return `Two pair, ${plural(a)} and ${plural(b)}`;
    if (c === 1) return `Pair of ${plural(a)}`;
    return `High card, ${WORD[a]}`;
  }
  function partName(cat, i) {
    if (cat === 0 || cat === 5) return i === 0 ? 'highest card' : 'next highest card (kicker)';
    if (cat === 1) return i === 0 ? 'pair' : 'kicker';
    if (cat === 2) return ['top pair', 'second pair', 'kicker'][i];
    if (cat === 3) return i === 0 ? 'three of a kind' : 'kicker';
    if (cat === 4 || cat === 8) return 'top card of the straight';
    if (cat === 6) return i === 0 ? 'three of a kind' : 'pair';
    return i === 0 ? 'four of a kind' : 'kicker';
  }
  function compare(p1, p2, board) {
    const h1 = best7([...p1, ...board]), h2 = best7([...p2, ...board]);
    const d = cmp(h1.score, h2.score);
    let reason;
    if (d === 0) reason = 'Both players have the same best five-card hand, so the pot is split. Suits never break a tie in Texas Hold’em.';
    else {
      const [w, l, wn] = d > 0 ? [h1, h2, 'Player 1'] : [h2, h1, 'Player 2'];
      if (w.score[0] !== l.score[0]) reason = `${wn} wins: ${art(w.score)} beats ${art(l.score)}.`;
      else {
        let i = 1; while (w.score[i] === l.score[i]) i++;
        reason = `Both have ${ART[w.score[0]]}. ${wn} wins on the ${partName(w.score[0], i - 1)}: ${WORD[w.score[i]]} beats ${WORD[l.score[i]]}.`;
      }
    }
    return { h1, h2, winner: d > 0 ? 1 : d < 0 ? 2 : 0, reason };
  }
  window.SopavoHands = { score5, best7, compare, describe, DECK };

  const form = document.getElementById('hand-checker');
  if (!form) return;
  const slots = [...form.querySelectorAll('select[data-slot]')];
  const opts = '<option value="">Choose…</option>' + SUITS.map((sym, s) => `<optgroup label="${['Spades', 'Hearts', 'Diamonds', 'Clubs'][s]} ${sym}">${RANKS.map(r => `<option value="${r}-${s}">${rname(r)}${sym}</option>`).join('')}</optgroup>`).join('');
  slots.forEach(sel => { sel.innerHTML = opts; });
  const out = document.getElementById('checker-result');
  const card = id => DECK.find(c => c.id === id);
  function set(ids) { slots.forEach((sel, i) => { sel.value = ids[i] || ''; }); render(); }
  function render() {
    const ids = slots.map(s => s.value);
    const dup = ids.filter((v, i) => v && ids.indexOf(v) !== i);
    slots.forEach(s => s.classList.toggle('dup', !!s.value && dup.includes(s.value)));
    if (ids.some(v => !v)) { out.innerHTML = '<p class="checker-msg">Choose all nine cards: two for each player and five on the board.</p>'; return; }
    if (dup.length) { out.innerHTML = `<p class="checker-msg error-text">The same card is chosen twice (${label(card(dup[0]))}). A deck has only one of each card.</p>`; return; }
    const cs = ids.map(card), r = compare(cs.slice(0, 2), cs.slice(2, 4), cs.slice(4));
    const row = (n, h) => `<div class="checker-hand${r.winner === n ? ' win' : ''}"><div class="checker-who">Player ${n}${r.winner === n ? ' <strong>wins</strong>' : r.winner === 0 ? ' <strong>splits</strong>' : ''}</div><div class="checker-name">${describe(h.score)}</div><div class="checker-five" aria-label="Best five cards">${h.five.map(c => `<span class="pc${c.s === 1 || c.s === 2 ? ' red' : ''}">${label(c)}</span>`).join('')}</div></div>`;
    out.innerHTML = `<div class="checker-hands">${row(1, r.h1)}${row(2, r.h2)}</div><p class="checker-reason">${r.reason}</p>`;
  }
  slots.forEach(s => s.addEventListener('change', render));
  document.getElementById('deal-random').addEventListener('click', () => {
    const d = DECK.map(c => c.id);
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    set(d.slice(0, 9));
  });
  // starting example: kings vs queens, a queen on the turn
  set(['14-0', '13-0', '12-1', '12-3', '13-1', '7-0', '2-2', '12-2', '9-3']);
})();
