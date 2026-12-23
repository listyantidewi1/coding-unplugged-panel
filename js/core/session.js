// Runs one activity on the panel in one of these modes:
//   solo    – 1 pane, one child or the whole class with the teacher
//   race    – 2–4 panes side by side, children race on the same puzzles
//   turns   – 1 pane, 2–4 teams take turns, points per puzzle
//   extra   – 1 pane running one of the activity's own extraModes
//             (open-ended creation, pair play, …), without rounds or timer
//
// Rounds wait until the teacher presses Mulai, so children can read the first
// question before the clock runs; Jeda stops the clock and the boards. With
// timed = false there is no clock at all and a race is ranked by mistakes.

import { el, button, makeRng, formatTime } from './util.js';
import { sound } from './sound.js';

export const PLAYER_COLORS = ['#2563eb', '#ea580c', '#16a34a', '#9333ea'];
const MEDALS = ['🥇', '🥈', '🥉', '🏅'];

// Long instructions get a smaller type size so the board below them still fits
// in the pane. Prompts are re-checked whenever an activity rewrites them.
function fitPrompts(body) {
  const mark = () => body.querySelectorAll('.prompt').forEach((p) => {
    const n = p.textContent.length;
    p.classList.toggle('panjang', n > 70 && n <= 150);
    p.classList.toggle('sangat-panjang', n > 150);
  });
  // If the round still needs scrolling, shrink prompts (and gaps) a step or two.
  const fit = () => {
    mark();
    const act = body.firstElementChild;
    body.classList.remove('rapat', 'rapat-2');
    if (!act || !act.querySelector('.prompt') || act.classList.contains('gulir')) return;
    for (const c of ['rapat', 'rapat-2']) {
      if (act.scrollHeight <= act.clientHeight + 4) break;
      body.classList.add(c);
    }
  };
  fit();
  let queued = false;
  const obs = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; fit(); });
  });
  obs.observe(body, { childList: true, subtree: true, characterData: true });
  return () => obs.disconnect();
}

export function runSession(root, activity, { mode, players, extra, first = 0, seed, timed = true, teamOffset = 0, onExit, onReplay, onPhase }) {
  const paneCount = mode === 'race' ? players : 1;
  const teams = mode === 'turns' ? players : 0;
  const stage = el('div', { class: `stage players-${paneCount}` });
  root.append(stage);

  // The clock only runs while playing: not before Mulai and not during Jeda.
  let spent = 0;
  let runningSince = null;
  const elapsed = () => spent + (runningSince === null ? 0 : performance.now() - runningSince);
  let phase = extra ? 'main' : 'siap';
  if (phase === 'siap') stage.classList.add('siap');
  const panes = [];
  const finished = [];
  // Until Mulai (and during Jeda) taps and keys on the boards do nothing.
  // Scrolling still works, so a long question can be read in full.
  const block = (e) => {
    if (phase === 'main' || !e.target.closest?.('.pane-body')) return;
    e.stopPropagation();
    if (e.cancelable && e.type !== 'pointerdown') e.preventDefault();
    if (e.type === 'pointerdown') onPhase?.('colek');
  };
  const BLOCKED = ['pointerdown', 'pointerup', 'click', 'keydown', 'beforeinput', 'input', 'change'];
  BLOCKED.forEach((t) => stage.addEventListener(t, block, true));
  function setPhase(p) {
    if (p === phase || phase === 'selesai') return;
    if (p === 'main') runningSince = performance.now();
    else if (runningSince !== null) { spent += performance.now() - runningSince; runningSince = null; }
    phase = p;
    stage.classList.toggle('siap', p === 'siap');
    stage.classList.toggle('jeda', p === 'jeda');
    panes.forEach((x) => x.tick());
    onPhase?.(p);
  }

  for (let i = 0; i < paneCount; i++) panes.push(createPane(i));
  const ticker = setInterval(() => panes.forEach((p) => p.tick()), 1000);

  function nameOf(i) {
    return teams ? `Tim ${i + 1}` : `Pemain ${i + 1}`;
  }

  function createPane(index) {
    let color = PLAYER_COLORS[index];
    // In turn mode every team gets the same number of puzzles.
    const total = extra ? 0
      : teams ? Math.ceil(activity.rounds / teams) * teams
        : activity.rounds;
    const state = { solved: Math.min(first, Math.max(0, total - 1)), mistakes: 0, doneAt: null, points: new Array(teams).fill(0), puzzleMistakes: 0 };

    const progress = el('div', { class: 'pane-progress' });
    for (let r = 0; r < total; r++) progress.append(el('i', { class: r < state.solved ? 'on' : '' }));
    const nameEl = el('span', { class: 'pane-name' },
      mode === 'race' ? nameOf(index) : extra ? `${activity.title} · ${extra.label}` : activity.title);
    const timeEl = el('span', { class: 'pane-time' }, extra || !timed ? '' : '0:00');
    const waitEl = el('span', { class: 'pane-tunggu' });
    const mistakesEl = el('span', { class: 'pane-mistakes' });
    const scoreEl = el('div', { class: 'scoreboard' });
    const head = el('div', { class: 'pane-head' }, nameEl, progress, waitEl, mistakesEl, timeEl);
    const body = el('div', { class: 'pane-body' });
    const pane = el('section', { class: 'pane' }, head, teams ? scoreEl : null, body);
    stage.append(pane);

    function setColor(c) {
      color = c;
      pane.style.setProperty('--player', c);
      head.style.background = c;
    }
    function drawTurn() {
      const t = (state.solved + teamOffset) % teams;
      setColor(PLAYER_COLORS[t]);
      nameEl.textContent = `Giliran ${nameOf(t)}`;
      scoreEl.replaceChildren(...state.points.map((p, i) => el('span',
        { class: i === t ? 'chip on' : 'chip', style: { '--player': PLAYER_COLORS[i] } },
        `${nameOf(i)}: ${p}`)));
    }
    setColor(color);
    if (teams) drawTurn();

    const ctx = {
      rand: makeRng(seed),
      player: index,
      total,
      sound,
      mode: mode === 'race' ? 'race' : teams ? 'turns' : 'solo',
      get round() { return state.solved; },
      // Returns true while puzzles remain, so the activity knows whether to
      // render the next one.
      solved() {
        if (state.doneAt) return false;
        if (teams) {
          state.points[(state.solved + teamOffset) % teams] += Math.max(1, 3 - state.puzzleMistakes);
          state.puzzleMistakes = 0;
        }
        progress.children[state.solved]?.classList.add('on');
        state.solved++;
        if (state.solved >= total) {
          if (teams) drawTurn();
          finishPane();
          return false;
        }
        sound.good();
        if (teams) setTimeout(drawTurn, 700);
        return true;
      },
      mistake() {
        state.mistakes++;
        state.puzzleMistakes++;
        mistakesEl.textContent = `✗ ${state.mistakes}`;
        sound.bad();
      },
    };

    function finishPane() {
      state.doneAt = elapsed();
      finished.push(index);
      if (finished.length === paneCount) {
        if (runningSince !== null) { spent += performance.now() - runningSince; runningSince = null; }
        phase = 'selesai';
        onPhase?.('selesai');
      }
      sound.win();
      if (mode === 'race') {
        const place = timed ? finished.length : null;
        body.append(el('div', { class: 'pane-done' },
          el('div', { class: 'big' }, place ? MEDALS[place - 1] : '✅'),
          el('div', null, place ? `Juara ${place}!` : 'Selesai!'),
          el('div', { class: 'small' }, timed ? `Waktu ${formatTime(state.doneAt)}, salah ${state.mistakes} kali` : `Salah ${state.mistakes} kali`)));
      }
      if (finished.length === paneCount) setTimeout(showResults, mode === 'race' ? 900 : 300);
    }

    const handle = (extra ? extra.create : activity.create)(body, ctx);
    const stopFit = fitPrompts(body);

    return {
      state,
      tick() {
        waitEl.textContent = phase === 'siap' ? 'Baca soalnya dulu' : phase === 'jeda' ? '⏸ Dijeda' : '';
        if (!state.doneAt && !extra && timed) timeEl.textContent = formatTime(elapsed());
      },
      destroy() { stopFit(); handle?.destroy?.(); },
    };
  }

  function resultRows() {
    if (mode === 'race' && timed) {
      return finished.map((i, place) => row(i, `${MEDALS[place]} ${nameOf(i)}`,
        `Waktu ${formatTime(panes[i].state.doneAt)}, salah ${panes[i].state.mistakes} kali`));
    }
    if (mode === 'race') {
      // Without a clock the fewest mistakes win; equal mistakes share a place.
      const order = finished.slice().sort((a, b) => panes[a].state.mistakes - panes[b].state.mistakes);
      return order.map((i) => {
        const place = order.findIndex((j) => panes[j].state.mistakes === panes[i].state.mistakes);
        return row(i, `${MEDALS[place]} ${nameOf(i)}`, `Salah ${panes[i].state.mistakes} kali`);
      });
    }
    const s = panes[0].state;
    if (teams) {
      return s.points.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p)
        .map(({ p, i }) => row(i, nameOf(i), `${p} poin`));
    }
    return [row(0, '⭐ Hebat!', timed ? `Waktu ${formatTime(s.doneAt)}, salah ${s.mistakes} kali` : `Salah ${s.mistakes} kali`)];
  }

  function row(i, label, detail) {
    return el('li', { style: { '--player': PLAYER_COLORS[i] } }, el('b', null, label), el('span', null, detail));
  }

  function showResults() {
    const title = mode === 'race' ? 'Hasil Lomba' : teams ? 'Skor Akhir' : 'Aktivitas Selesai';
    stage.append(el('div', { class: 'results' },
      el('div', { class: 'results-card' },
        el('h2', null, title),
        teams ? el('p', { class: 'small-note' }, 'Jawaban yang benar tanpa salah mendapat 3 poin, benar setelah salah sekali mendapat 2 poin, dan selebihnya mendapat 1 poin.') : null,
        mode === 'race' && !timed ? el('p', { class: 'small-note' }, 'Lomba ini tanpa waktu, jadi pemain yang paling sedikit salah menjadi juara.') : null,
        el('ol', null, resultRows()),
        teams ? el('p', { class: 'small-note' }, `Jika main lagi, ${nameOf((teamOffset + 1) % teams)} akan mendapat giliran pertama.`) : null,
        el('div', { class: 'row' },
          button('Main lagi dengan soal baru', () => onReplay(false), 'primary'),
          button('Ulangi soal yang sama', () => onReplay(true)),
          button('Pilih mode lain', () => onExit())))));
  }

  panes.forEach((p) => p.tick());
  return {
    get phase() { return phase; },
    mulai() { setPhase('main'); },
    jeda() { if (phase === 'main') setPhase('jeda'); },
    lanjut() { if (phase === 'jeda') setPhase('main'); },
    destroy() {
      clearInterval(ticker);
      BLOCKED.forEach((t) => stage.removeEventListener(t, block, true));
      panes.forEach((p) => p.destroy());
    },
  };
}
