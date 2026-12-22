// Mission frame for the SMA games: every round is a "misi" in a small world
// (a courier with a fuel tank, a route-finder machine, a cashier computer).
// The pieces here are shared: a mission header, a fuel/budget gauge, stars,
// and a tray of value cards that can be dropped into named boxes.

import { el, onTap } from '../core/util.js';

// "Misi 2 · Rute Hemat Bensin" plus one line saying what counts as done.
export function misiHead(no, judul, tujuan, ikon = '🎯') {
  return el('div', { class: 'misi-kepala' },
    el('span', { class: 'misi-no' }, `${ikon} Misi ${no}`),
    el('b', { class: 'misi-judul' }, judul),
    tujuan ? onTap(el('span', { class: 'misi-tujuan', title: 'Ketuk untuk membaca seluruh tujuan' }, tujuan), (e) => e.currentTarget.classList.toggle('buka')) : null);
}

// A vertical gauge (fuel tank, budget). set(left) redraws; unit is shown after the number.
export function gauge(max, { label = '⛽ Bensin', unit = 'km' } = {}) {
  const fill = el('i', { class: 'misi-isi' });
  const num = el('b');
  const node = el('div', { class: 'misi-tangki' }, el('small', null, label), el('div', { class: 'misi-tabung' }, fill), num);
  const g = {
    node,
    set(left) {
      const p = Math.max(0, Math.min(1, left / max));
      fill.style.height = `${p * 100}%`;
      node.classList.toggle('tipis', p <= 0.2);
      node.classList.toggle('habis', left <= 0);
      num.textContent = `${Math.max(0, left)} / ${max} ${unit}`;
    },
  };
  g.set(max);
  return g;
}

export const stars = (n, of = 3) => el('span', { class: 'misi-bintang', 'aria-label': `${n} dari ${of} bintang` }, '★'.repeat(n), el('span', null, '★'.repeat(of - n)));

// Value cards coloured by Python type. kind: int | float | str | bool | err
export function valueCard(text, kind, extra = {}) {
  return el('button', { type: 'button', class: `misi-kartu t-${kind}`, ...extra }, text);
}
export const TYPE_NAME = { int: 'int', float: 'float', str: 'str', bool: 'bool', err: 'galat' };

// replaceChildren that skips null/false (Element.replaceChildren(null) would print "null").
export const fill = (node, ...kids) => node.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));

// ---- Hands-on boards shared by the SMA games (sma-36 onwards) ----
// Colours come from --mk (accent), --mk-muda (light fill) and --mk-tua (text) on the activity root.
import { dnd } from '../core/kit.js';
import { shake } from '../core/util.js';
import { say } from './sma-kit.js';

// Code listing: after(i) appends a node to line i, line(i) replaces its text, onLine makes lines tappable.
// labels replaces the line numbers (K1, R2, …).
export function codeView(lines, { hl = [], warn = [], after = null, line = null, onLine = null, cls = '', labels = null } = {}) {
  return el('div', { class: `mk-kode ${cls}` }, lines.map((t, i) => {
    const custom = line ? line(i) : null;
    const row = el('div', { class: `mk-baris ${hl.includes(i) ? 'hl' : ''} ${warn.includes(i) ? 'warn' : ''}`, 'data-i': i }, el('span', { class: 'mk-no' }, labels ? labels[i] : String(i + 1)), custom || el('code', null, t), after ? after(i) : null);
    return onLine ? onTap(row, () => onLine(i, row)) : row;
  }));
}

// Lines of text with blanks: ['Kamis ', '_'] → "Kamis [?]". Use as fillBoard's view.
export const rowsView = (rows) => (mk) => el('div', { class: 'mk-rumus' }, rows.map((parts) => el('div', null, parts.map((p) => (p === '_' ? mk() : p)))));

// Code with blanks for fillBoard: a line is a string, or an array of parts where '_' is a blank.
export const codeFill = (lines, o = {}) => (mk) => codeView(lines.map((l) => (typeof l === 'string' ? l : '')), { ...o, line: (i) => (Array.isArray(lines[i]) ? el('code', null, lines[i].map((p) => (p === '_' ? mk() : p))) : null) });

// Blanks filled in order from a chip tray; view(mk) builds the body and calls mk() once per blank.
export function fillBoard(ctx, { oops, msg, view, chips, want, hints, done, cls = '' }) {
  let k = 0; const blanks = [];
  const mk = () => { const b = el('span', { class: 'mk-celah', 'data-drop': String(blanks.length) }, '?'); blanks.push(b); return b; };
  const body = view(mk);
  const tray = el('div', { class: 'mk-chip-chip' }, ctx.rand.shuffle(chips.slice()).map((c) => el('div', { class: 'mk-chip', 'data-drag': c }, c)));
  tray.append(el('p', { class: 'mk-cara' }, 'Seret kartu ke kotak ? yang pertama, atau ketuk kartu lalu ketuk kotaknya.'));
  const host = el('div', { class: `mk-papan ${cls}` }, body, tray);
  dnd(host, (chip, blank) => {
    if (k >= want.length || !blank.classList.contains('mk-celah')) return;
    if (+blank.dataset.drop !== k) { say(msg, 'info', 'Isi kotaknya dari atas ke bawah dan dari kiri ke kanan.'); return; }
    if (chip.dataset.drag !== want[k]) { oops(); shake(chip); say(msg, 'bad', hints[Math.min(k, hints.length - 1)]); return; }
    blank.textContent = want[k]; blank.classList.add('isi'); chip.remove(); ctx.sound.tap(); k++;
    if (k < want.length) { say(msg, 'info', 'Tepat.'); return; }
    tray.remove(); done();
  });
  return host;
}

// Ordered code slots: build holds fixed strings or [wantId, indentLevel]; tiles are [id, text, hintIfWrong].
export function tileSlots(ctx, { oops, msg, build, tiles, onFull, order = 'Belum tepat. Kartu ini untuk baris yang lain. Baca programnya dari atas.' }) {
  const slots = []; let got = 0;
  const rows = build.map((b) => {
    if (typeof b === 'string') return el('div', { class: 'mk-baris' }, el('code', null, b));
    const s = el('div', { class: 'mk-slot', 'data-drop': String(slots.length), 'data-want': b[0], style: { marginLeft: `${(b[1] || 0) * 2}em` } }, el('span', { class: 'mk-ph' }, '?'));
    slots.push(s); return s;
  });
  const tray = el('div', { class: 'mk-ubin-baki' }, ctx.rand.shuffle(tiles.slice()).map(([id, t]) => el('div', { class: 'mk-ubin', 'data-drag': id }, t)));
  tray.append(el('p', { class: 'mk-cara' }, 'Seret ubin ke baris ? paling atas, atau ketuk ubin lalu ketuk barisnya.'));
  const host = el('div', { class: 'mk-susun' }, el('div', { class: 'mk-kode' }, rows), tray);
  dnd(host, (tile, slot) => {
    if (!slot.classList.contains('mk-slot') || slot.classList.contains('isi')) return;
    if (+slot.dataset.drop !== got) { say(msg, 'info', 'Isi barisnya dari atas ke bawah.'); return; }
    const id = tile.dataset.drag;
    if (id !== slot.dataset.want) { oops(); shake(tile); const t = tiles.find((x) => x[0] === id); say(msg, 'bad', t[2] || order); return; }
    tile.classList.add('locked'); slot.replaceChildren(tile); slot.classList.add('isi'); got++; ctx.sound.tap();
    if (got < slots.length) { say(msg, 'info', 'Tepat.'); return; }
    tray.remove(); onFull();
  });
  return host;
}

// Output screen, and a player that prints lines one by one.
export const layar = () => el('pre', { class: 'mk-layar' }, ' ');
export function play(screen, lines, { gap = 260, end = null, err = null } = {}) {
  let i = 0; screen.textContent = '';
  const tick = () => {
    if (!screen.isConnected) return;
    if (i < lines.length) { screen.textContent += `${i ? '\n' : ''}${lines[i++]}`; screen.scrollTop = screen.scrollHeight; setTimeout(tick, gap); return; }
    if (err) { screen.append(el('b', { class: 'mk-galat' }, `\n${err}`)); screen.scrollTop = screen.scrollHeight; }
    end?.();
  };
  tick();
}

// A picture of the data before its table. The mission's own pieces wait in a
// fragment until "Tampilkan tabel" is tapped, then return unchanged.
export function adeganDulu(ctx, area, { judul, isi, ket = '', tombol = '📋 Tampilkan tabel' }) {
  const simpan = document.createDocumentFragment(); simpan.append(...area.childNodes);
  const node = el('div', { class: 'mk-adegan' }, el('b', { class: 'mk-adegan-judul' }, `👀 ${judul}`), el('div', { class: 'mk-adegan-panggung' }, isi),
    el('p', { class: 'mk-adegan-ket' }, ket ? `${ket} ` : '', `Amati gambarnya, lalu tekan ${tombol.replace(/^\S+\s/, '')} untuk mulai.`),
    onTap(el('button', { class: 'btn primary mk-adegan-lanjut', type: 'button' }, tombol), () => { ctx.sound.tap(); node.remove(); area.append(simpan); }));
  area.append(node);
  return node;
}

// Bars that grow one by one. rows: { label, ikon, nilai, teks, warna }.
export function grafikBatang(rows, { maks = Math.max(...rows.map((r) => r.nilai)), tinggi = 8 } = {}) {
  return el('div', { class: 'mk-grafik', style: { '--tinggi': `${tinggi}em` } }, rows.map((r, i) => el('div', { class: 'mk-grafik-kolom' },
    el('div', { class: 'mk-grafik-rel tegak' }, el('small', { class: 'mk-grafik-nilai', style: { animationDelay: `${0.25 + i * 0.15}s` } }, r.teks ?? String(r.nilai)),
      el('i', { class: 'mk-grafik-batang', style: { height: `${Math.max(2, (80 * r.nilai) / maks)}%`, background: r.warna || 'var(--mk)', animationDelay: `${i * 0.15}s` } })),
    el('span', { class: 'mk-grafik-ikon' }, r.ikon || ''), el('small', { class: 'mk-grafik-label' }, r.label))));
}

// Grouped bars: one group per item, one bar per series, with a legend.
export function grafikKelompok(groups, series, { tinggi = 8 } = {}) {
  const maks = Math.max(...groups.flatMap((g) => g.nilai)); let k = 0;
  return el('div', { class: 'mk-grafik-wadah' },
    el('div', { class: 'mk-grafik', style: { '--tinggi': `${tinggi}em` } }, groups.map((g) => el('div', { class: 'mk-grafik-kolom' },
      el('div', { class: 'mk-grafik-rel kelompok' }, g.nilai.map((v, j) => el('i', { class: 'mk-grafik-batang', title: `${series[j].label}: ${v}`, style: { height: `${Math.max(2, (100 * v) / maks)}%`, background: series[j].warna, animationDelay: `${(k++) * 0.08}s` } }))),
      el('span', { class: 'mk-grafik-ikon' }, g.ikon || ''), el('small', { class: 'mk-grafik-label' }, g.label)))),
    el('div', { class: 'mk-legenda' }, series.map((s) => el('span', null, el('i', { style: { background: s.warna } }), s.label))));
}

// Stacked horizontal bars: each row splits into coloured parts (counts shown inside).
export function grafikTumpuk(rows, parts, { lebar = 22 } = {}) {
  const maks = Math.max(...rows.map((r) => r.nilai.reduce((a, b) => a + b, 0)));
  return el('div', { class: 'mk-tumpuk-wadah' },
    el('div', { class: 'mk-tumpuk' }, rows.map((r, i) => el('div', { class: 'mk-tumpuk-baris' }, el('small', { class: 'mk-tumpuk-label' }, r.label),
      el('div', { class: 'mk-tumpuk-rel', style: { width: `${lebar}em` } }, el('div', { class: 'mk-tumpuk-isi', style: { width: `${(100 * r.nilai.reduce((a, b) => a + b, 0)) / maks}%`, animationDelay: `${i * 0.12}s` } },
        r.nilai.map((v, j) => el('i', { style: { flex: String(v), background: parts[j].warna } }, String(v)))))))),
    el('div', { class: 'mk-legenda' }, parts.map((s) => el('span', null, el('i', { style: { background: s.warna } }), s.label))));
}
