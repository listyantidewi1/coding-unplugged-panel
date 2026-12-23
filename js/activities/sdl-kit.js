// Shared pieces for the SD Lanjut activities 33 to 64. Builds on sda-kit.js and
// adds command programs, tables, blanks to fill, faces, and a two-team contest.

import { beruntun, button, duaTim as duaTimDasar, el, kabar, onTap, ronde as rondeDasar, shake, tanya } from './sda-kit.js';

export * from './sda-kit.js';
import { makeRng, newSeed } from '../core/util.js';

// Random numbers for draws and for the two-team modes.
export const acak = makeRng(newSeed());

// ---------- boards that fill the pane ----------
// Sets --z on the screen, the scale of everything on the board, to the largest
// value that fits. A new question gets a new fit; within one question the board
// only shrinks, so it does not jump while children work on it. In a small
// pane the text stays at least 12 px and a long board scrolls instead.
const SKALA = Array.from({ length: 19 }, (_, i) => (30 - i) / 20);
export function pas(wrap) {
  let soal = null, z = 1, ukuran = '';
  const muat = (v) => {
    wrap.style.setProperty('--z', v);
    if (wrap.scrollWidth > wrap.clientWidth + 1 || wrap.scrollHeight > wrap.clientHeight + 1) return false;
    const isi = [...wrap.children].reduce((n, x) => n + x.offsetHeight, 0);
    return isi < wrap.clientHeight * (v > 1 ? 0.84 : 0.97);
  };
  const lebarPas = (v) => { wrap.style.setProperty('--z', v); return wrap.scrollWidth <= wrap.clientWidth + 1; };
  const cari = (mulai) => {
    wrap.classList.remove('gulir');
    wrap.style.setProperty('--z', 1);
    wrap.style.fontSize = 'var(--f)';
    const huruf = parseFloat(getComputedStyle(wrap).fontSize), batas = SKALA.findLast((v) => v * huruf >= 12) ?? 1.5;
    wrap.style.fontSize = '';
    // The same marks as session.js, set early so that the prompt has its real size.
    wrap.querySelectorAll('.prompt').forEach((p) => { const n = p.textContent.length; p.classList.toggle('panjang', n > 70 && n <= 150); p.classList.toggle('sangat-panjang', n > 150); });
    wrap.parentElement?.classList.remove('rapat', 'rapat-2');
    z = SKALA.slice(mulai).find((v) => v >= batas && muat(v));
    if (!z) { wrap.classList.add('gulir'); z = SKALA.slice(SKALA.indexOf(batas)).find(lebarPas) ?? SKALA.at(-1); }
    wrap.style.setProperty('--z', z);
  };
  const atur = () => {
    if (!wrap.isConnected || !wrap.clientHeight) return;
    const p = wrap.querySelector('.prompt'), u = `${wrap.clientWidth}x${wrap.clientHeight}`;
    if (p !== soal || u !== ukuran) { if (p !== soal) wrap.scrollTop = 0; soal = p; ukuran = u; cari(0); }
    else if (wrap.scrollWidth > wrap.clientWidth + 1 || (wrap.scrollHeight > wrap.clientHeight + 1 && !wrap.classList.contains('gulir'))) cari(SKALA.indexOf(z) + 1);
  };
  new MutationObserver(atur).observe(wrap, { childList: true, subtree: true, characterData: true });
  new ResizeObserver(atur).observe(wrap);
  atur();
  return atur;
}
export const duaTim = (cls, isi) => (root, ctx) => { const r = duaTimDasar(`sl ${cls}`, isi)(root, ctx); pas(root.lastElementChild); return r; };
export const ronde = (cls, plan, jeda) => {
  const siap = new WeakMap();
  return rondeDasar(cls, plan.map((f) => (wrap, ctx, next) => { if (!siap.has(wrap)) siap.set(wrap, pas(wrap)); f(wrap, ctx, next); siap.get(wrap)(); }), jeda);
};

// ---------- steps inside one round ----------
// Joins steps of the form (wrap, ctx, next) into one round.
export const tahap = (...bagian) => (wrap, ctx, next) => {
  let i = 0;
  const lanjut = (t = 2200) => {
    if (++i === bagian.length) { next(t); return; }
    ctx.sound.good();
    setTimeout(() => { if (wrap.isConnected) { wrap.replaceChildren(); bagian[i](wrap, ctx, lanjut); } }, t);
  };
  bagian[0](wrap, ctx, lanjut);
};

const bikin = (x, ctx) => (typeof x === 'function' ? x(ctx) : x);

// Work that a later round uses again. Every pane keeps its own.
export const simpanan = (awal) => { const m = new WeakMap(); return { ambil: (ctx) => m.get(ctx) ?? awal, taruh: (ctx, v) => m.set(ctx, v) }; };

// A step with a series of questions under one scene.
export const uji = (adegan, soal, jeda = 2600, cls = '') => (wrap, ctx, next) => {
  const a = bikin(adegan, ctx);
  beruntun(wrap, ctx, a, bikin(soal, a), () => next(jeda), cls);
};

// ---------- blanks ----------
export const lubang = (i, cls = '') => el('button', { class: `sl-lubang ${cls}`, type: 'button', 'data-i': i, 'aria-label': 'kotak kosong' }, '');

// Fills the blanks of `node` from a strip of options. `opsi` is one list for
// all blanks or a function per blank; `rupa(v)` may draw an option.
export function isian(node, opsi, { onUbah, rupa = (v) => String(v), sound } = {}) {
  const semua = [...node.querySelectorAll('.sl-lubang')];
  const nilai = {};
  let aktif = null, kunci = false;
  const strip = el('div', { class: 'sl-strip' });
  const daftar = (i) => (typeof opsi === 'function' ? opsi(i, nilai) : Array.isArray(opsi) ? opsi : opsi[i]);
  const cari = (i) => semua.find((x) => x.dataset.i === String(i));
  function ambil(i) {
    if (kunci) return;
    aktif = i;
    semua.forEach((x) => x.classList.toggle('aktif', x.dataset.i === String(i)));
    strip.replaceChildren(...(i === null ? [] : daftar(i).map((v) => onTap(el('button', { class: 'sl-opsi', type: 'button' }, rupa(v)), () => atur(aktif, v)))));
  }
  function atur(i, v) {
    if (kunci || i === null) return;
    nilai[i] = v;
    const b = cari(i);
    b.replaceChildren(typeof rupa(v) === 'string' ? document.createTextNode(rupa(v)) : rupa(v));
    b.classList.add('isi');
    b.classList.remove('salah');
    sound?.tap();
    const kosong = semua.find((x) => !(x.dataset.i in nilai));
    ambil(kosong ? kosong.dataset.i : i);
    const gulir = kosong?.closest('.gulir');
    if (gulir) { const k = kosong.getBoundingClientRect(), g = gulir.getBoundingClientRect(); if (k.bottom > g.bottom - g.height * 0.25 || k.top < g.top) gulir.scrollBy({ top: k.top - g.top - g.height / 2, behavior: 'smooth' }); }
    onUbah?.(nilai, api);
  }
  semua.forEach((b) => onTap(b, () => ambil(b.dataset.i)));
  const api = {
    strip, nilai, atur, ambil, cari,
    penuh: () => semua.every((x) => x.dataset.i in nilai),
    kunci() { kunci = true; semua.forEach((x) => x.classList.remove('aktif')); strip.replaceChildren(); },
    tandai(salah) { semua.forEach((x) => x.classList.toggle('salah', salah.map(String).includes(x.dataset.i))); },
  };
  ambil(semua[0]?.dataset.i ?? null);
  return api;
}

// A step where every blank must be filled correctly. `jawab` maps blank → value
// (or a list of accepted values), or is a function that returns the wrong ones.
export const lengkapi = ({ teks, adegan, opsi, jawab, salah, ok, sesudah, jeda = 2600, tombol = 'Periksa', rupa, onUbah, cls = '' }) => (wrap, ctx, next) => {
  const a = bikin(adegan, ctx), pesan = kabar();
  const node = a.node ?? a;
  const x = isian(node, opsi, { rupa, sound: ctx.sound, onUbah: (n) => { cek.disabled = !x.penuh(); pesan.hapus(); onUbah?.(n, a, x); } });
  const cek = button(tombol, () => {
    if (cek.disabled) return;
    const keliru = typeof jawab === 'function' ? jawab(x.nilai, ctx) : Object.keys(jawab).filter((i) => ![jawab[i]].flat().map(String).includes(String(x.nilai[i])));
    if (keliru.length) {
      ctx.mistake();
      x.tandai(keliru);
      keliru.forEach((i) => shake(x.cari(i)));
      pesan.salah(typeof salah === 'function' ? salah(keliru, x.nilai) : salah);
      return;
    }
    x.kunci();
    cek.remove();
    pesan.ok(typeof ok === 'function' ? ok(x.nilai) : ok);
    if (sesudah) sesudah(a, () => next(jeda), ctx, pesan); else next(jeda);
  }, 'primary');
  cek.disabled = true;
  wrap.append(tanya(teks), el('div', { class: `sl-rumpang ${cls}` }, node, x.strip), cek, pesan.node);
};

// ---------- programs ----------
export const ulangi = (kepala, ...isi) => ({ w: 'ulangi', kepala, isi });
export const ketika = (kepala, ...isi) => ({ w: 'ketika', kepala, isi });
export const fungsi = (kepala, ...isi) => ({ w: 'fungsi', kepala, isi });
export const jika = (kepala, isi, lain) => ({ w: 'jika', kepala, isi: [isi].flat(), lain: lain && [lain].flat() });

// Command text: {A} is a white pill and {?2} is blank number 2.
export function perintah(teks) {
  return teks.split(/(\{[^}]*\})/).filter(Boolean).map((b) => (b[0] !== '{' ? el('span', null, b.trim())
    : b[1] === '?' ? lubang(b.slice(2, -1)) : el('i', { class: 'sl-pil' }, b.slice(1, -1))));
}
const W = { b: 'biru', h: 'hijau', u: 'ungu', o: 'oranye', t: 'toska', m: 'merah', k: 'kuning', a: 'abu', p: 'merahmuda' };
// One command card: 'h|ATUR {A} MENJADI {3}' is green, without a prefix it is blue.
export function kartuCmd(teks, onKetuk, cls = '') {
  const [, w, isi] = teks.match(/^(?:(\w)\|)?(.*)$/s);
  const b = el(onKetuk ? 'button' : 'div', { class: `sl-cmd ${W[w ?? 'b']} ${cls}`, type: onKetuk ? 'button' : null }, perintah(isi));
  return onKetuk ? onTap(b, () => { if (!b.disabled) onKetuk(b); }) : b;
}

// A program with numbered lines. nyala(i) lights line i (counted from 0).
// onBaris(i, node) makes every line a button.
export function program(isi, { judul, nomor = true, onBaris, cls = '' } = {}) {
  const baris = [];
  function satu(x) {
    const no = () => (nomor ? el('small', { class: 'sl-no' }, baris.length) : null);
    const daftar = (b) => { baris.push(b); const i = baris.length - 1; if (onBaris) { b.classList.add('ketuk'); onTap(b, () => onBaris(i, b)); } return b; };
    if (x instanceof Node) { const b = daftar(x); return el('div', { class: 'sl-brs' }, no(), b); }
    if (typeof x === 'string') { const b = daftar(kartuCmd(x)); return el('div', { class: 'sl-brs' }, no(), b); }
    const kepala = daftar(el('div', { class: 'sl-kepala' }, perintah(x.kepala)));
    const node = el('div', { class: `sl-wadah ${x.w}` }, el('div', { class: 'sl-brs' }, no(), kepala), el('div', { class: 'sl-dalam' }, x.isi.map(satu)));
    if (x.lain) {
      const l = daftar(el('div', { class: 'sl-kepala' }, el('span', null, 'JIKA TIDAK')));
      node.append(el('div', { class: 'sl-brs' }, no(), l), el('div', { class: 'sl-dalam' }, x.lain.map(satu)));
    }
    return node;
  }
  const node = el('div', { class: `sl-program ${nomor ? '' : 'polos'} ${cls}` }, judul ? el('b', { class: 'sl-judul' }, judul) : null, isi.map(satu));
  return {
    node, baris,
    nyala(i) { baris.forEach((b, x) => b.classList.toggle('nyala', x === i)); },
    tandai(i, c = 'galat') { baris[i]?.classList.add(c); },
    bersih() { baris.forEach((b) => b.classList.remove('nyala', 'galat', 'betul')); },
  };
}

// A flat program written by tapping command cards; tapping a line deletes it.
export function tulisProgram({ palet, maks, judul = 'Programmu', sound, onUbah, awal = [] }) {
  const isi = awal.slice();
  let kunci = false, p = null;
  const wadah = el('div', { class: 'sl-tulis' });
  const kartu = el('div', { class: 'sl-palet' });
  function gambar() {
    p = program([...isi, ...Array.from({ length: maks - isi.length }, () => el('div', { class: 'sl-cmd kosong' }))], { judul });
    p.baris.forEach((b, i) => { if (i < isi.length && !kunci) { b.classList.add('hapus'); onTap(b, () => { if (kunci) return; isi.splice(i, 1); sound?.tap(); gambar(); onUbah?.(isi); }); } });
    wadah.replaceChildren(p.node);
  }
  const api = {
    node: wadah, kartu, isi,
    tambah(t, b) { if (kunci) return; if (isi.length >= maks) { if (b) shake(b); return; } isi.push(t); sound?.tap(); gambar(); onUbah?.(isi); },
    atur(x) { isi.splice(0, isi.length, ...x); gambar(); onUbah?.(isi); },
    kunci(v = true) { kunci = v; gambar(); kartu.classList.toggle('mati', v); },
    get p() { return p; },
  };
  kartu.append(...palet.map((t) => kartuCmd(t, (b) => api.tambah(t, b))));
  gambar();
  return api;
}

// ---------- tables, numbers, faces, scenes ----------
// A cell '?3' is blank number 3. sel[row][column] holds the cells.
export function tabel(kepala, baris, cls = '') {
  const isi = (v) => (typeof v === 'string' && v[0] === '?' && v.length > 1 ? lubang(v.slice(1)) : v);
  const sel = baris.map((b) => b.map((v, j) => el(j ? 'td' : 'th', null, isi(v))));
  const node = el('table', { class: `sl-tabel ${cls}` }, kepala ? el('thead', null, el('tr', null, kepala.map((h) => el('th', null, h)))) : null, el('tbody', null, sel.map((b) => el('tr', null, b))));
  return { node, sel, isi(r, c, v, k = 'baru') { sel[r][c].replaceChildren(v instanceof Node ? v : String(v)); if (k) sel[r][c].classList.add(k); } };
}

// Number with − and ＋.
export function stepper({ nilai = 0, min = 0, max = 99, langkah = 1, label, onUbah, tulis = String }) {
  const angka = el('b', null, tulis(nilai));
  const ubah = (d) => { const n = nilai + d * langkah; if (api.mati || n < min || n > max) return; nilai = n; angka.textContent = tulis(n); onUbah?.(n); };
  const api = {
    mati: false,
    get nilai() { return nilai; },
    set nilai(n) { nilai = n; angka.textContent = tulis(n); },
    node: el('span', { class: 'sl-angka' }, label ? el('small', null, label) : null,
      onTap(el('button', { type: 'button', 'aria-label': 'kurangi' }, '−'), () => ubah(-1)), angka, onTap(el('button', { type: 'button', 'aria-label': 'tambah' }, '＋'), () => ubah(1))),
  };
  return api;
}

// An inline SVG that takes at most `lebar` cqw and `tinggi` cqh.
export function lukis(w, h, html, { cls = '', lebar = 90, tinggi = 40 } = {}) {
  const d = el('div', { class: `sl-lukis ${cls}`, style: { '--lw': lebar, '--lh': tinggi, '--r': w / h } });
  d.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${html}</svg>`;
  d.svg = d.firstChild;
  return d;
}

const RAMBUT = 'M-16,1Q-17,-19 0,-18Q17,-19 16,1Q9,-9 0,-8Q-9,-9 -16,1Z';
const UBAN = '<path d="M-16,1Q-17,-13 -8,-15Q-13,-6 -16,1ZM16,1Q17,-13 8,-15Q13,-6 16,1Z" fill="#d9dde3"/>';
// A face in the style of the book. jenis: anak_l, anak_p, bapak, ibu, ibu_hijab, anak_hijab, kakek, nenek.
export function kepala(jenis = 'anak_l', { baju = '#4f86c6', warna = '#8e6bbf', raut = 'senyum' } = {}) {
  const hijab = jenis.endsWith('hijab'), tua = jenis === 'kakek' || jenis === 'nenek', r = '#3a2a1a';
  const s = `<path d="M-21,38Q-21,19 0,19Q21,19 21,38Z" fill="${baju}"/>${hijab ? `<path d="M-19,18Q-24,-22 0,-22Q24,-22 19,18Q0,26 -19,18Z" fill="${warna}"/><ellipse cy="1" rx="12.5" ry="13.5" fill="#f1c8a0"/>` : `
    ${jenis === 'anak_p' ? `<circle cx="-17" cy="-4" r="6" fill="${r}"/><circle cx="17" cy="-4" r="6" fill="${r}"/>` : ''}<circle r="15.5" fill="#f1c8a0"/>
    ${jenis === 'nenek' ? '<circle cy="-19" r="7" fill="#d9dde3"/>' : jenis === 'ibu' ? `<circle cx="13" cy="-15" r="7" fill="${r}"/>` : ''}
    ${jenis === 'kakek' ? UBAN : `<path d="${RAMBUT}" fill="${tua ? '#d9dde3' : r}"/>`}`}
    <circle cx="-5.5" cy="1" r="1.9" fill="#3a3f4b"/><circle cx="5.5" cy="1" r="1.9" fill="#3a3f4b"/>
    ${tua ? '<g fill="none" stroke="#5a6478" stroke-width="1.1"><circle cx="-5.5" cy="1" r="4.6"/><circle cx="5.5" cy="1" r="4.6"/><path d="M-1,1h2"/></g>' : ''}
    ${jenis === 'bapak' ? '<path d="M-5,6q5,-3 10,0" stroke="#3a2a1a" stroke-width="2.2" fill="none"/>' : ''}
    <path d="${raut === 'sedih' ? 'M-5,11q5,-4 10,0' : raut === 'kaget' ? 'M-2,9a2,2.6 0 1 0 4,0a2,2.6 0 1 0 -4,0' : 'M-5,8q5,4 10,0'}" stroke="#a33a3a" stroke-width="1.6" fill="none"/>
    <g fill="#ff9da7" opacity="0.6"><circle cx="-9" cy="5" r="2.4"/><circle cx="9" cy="5" r="2.4"/></g>`;
  const d = el('span', { class: 'sl-kepala-orang' });
  d.innerHTML = `<svg viewBox="-24 -27 48 65" aria-hidden="true">${s}</svg>`;
  return d;
}
export const orang = (nama, jenis, gaya) => el('div', { class: 'sl-orang' }, kepala(jenis, gaya), el('b', null, nama));
// A person who says something.
export const ucap = (siapa, teks) => el('div', { class: 'sl-ucap' }, siapa, el('div', { class: 'sl-kata' }, teks));
export const dua = (...isi) => el('div', { class: 'sl-dua' }, isi);
export const kolom = (...isi) => el('div', { class: 'sl-kolom' }, isi);
export const panel = (judul, ...isi) => el('div', { class: 'sl-panel' }, judul ? el('b', { class: 'sl-judul' }, judul) : null, isi);
export const catatan = (...isi) => el('p', { class: 'sl-catatan' }, isi);
export const rp = (n) => Number(n).toLocaleString('id-ID');

// A board of w × h cells with (1, 1) at the bottom left. The cell size is 60 units.
export function kisi(w, h, { nomor = true, tirai = false, onPetak, tinggi = 46, lebar = 48, warna } = {}) {
  const X = (x) => 34 + (x - 0.5) * 60, Y = (y) => 24 + (h - y + 0.5) * 60;
  const sel = [];
  for (let y = 1; y <= h; y++) for (let x = 1; x <= w; x++) sel.push(`<rect class="ks-sel" data-x="${x}" data-y="${y}" x="${X(x) - 30}" y="${Y(y) - 30}" width="60" height="60" fill="${warna?.(x, y) ?? '#fffdf0'}" stroke="#d8c98a" stroke-width="2"/>`);
  const d = lukis(w * 60 + 54, h * 60 + 58, `${sel.join('')}<rect x="34" y="24" width="${w * 60}" height="${h * 60}" fill="none" stroke="#b9a24e" stroke-width="3"/>
    ${tirai ? `<path d="M26,4H${w * 60 + 42}V18${Array.from({ length: w * 2 }, () => 'q-15.5,14 -31,0').join('').replace(/31/g, String((w * 60 + 16) / (w * 2))).replace(/15\.5/g, String((w * 60 + 16) / (w * 4)))}Z" fill="#c43a2f" stroke="#8f241c" stroke-width="2"/>` : ''}
    ${nomor ? `${Array.from({ length: w }, (_, i) => `<text x="${X(i + 1)}" y="${h * 60 + 42}" font-size="20">${i + 1}</text>`).join('')}${Array.from({ length: h }, (_, i) => `<text x="16" y="${Y(i + 1)}" font-size="20">${i + 1}</text>`).join('')}<g font-size="20" font-style="italic"><text x="${w * 60 + 44}" y="${h * 60 + 42}" style="fill:#b91c1c">x</text><text x="16" y="8" style="fill:#b91c1c">y</text></g>` : ''}
    <g class="ks-jalur"></g><g class="ks-tokoh"></g>`, { cls: 'ks-papan', tinggi, lebar });
  const jalur = d.querySelector('.ks-jalur'), wadah = d.querySelector('.ks-tokoh'), tokoh = {};
  if (onPetak) d.querySelectorAll('.ks-sel').forEach((r) => { r.classList.add('ketuk'); onTap(r, () => onPetak(Number(r.dataset.x), Number(r.dataset.y))); });
  const svg = (html) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; return g; };
  d.X = X; d.Y = Y; d.svgBaru = svg;
  // Puts a figure on a cell. gambar is an emoji or SVG drawn around (0, 0).
  d.taruh = (id, gambar, x, y) => {
    tokoh[id]?.remove();
    const g = svg(gambar[0] === '<' ? gambar : `<text font-size="42" y="3">${gambar}</text>`);
    g.setAttribute('class', 'ks-satu'); g.style.transform = `translate(${X(x)}px,${Y(y)}px)`;
    tokoh[id] = g; wadah.append(g); return d;
  };
  d.pindah = (id, x, y) => { tokoh[id].style.transform = `translate(${X(x)}px,${Y(y)}px)`; };
  d.buang = (id) => { tokoh[id]?.remove(); delete tokoh[id]; };
  d.garis = (a, b, w = '#dc2626') => { jalur.append(svg(`<path d="M${X(a[0])},${Y(a[1])}L${X(b[0])},${Y(b[1])}" stroke="${w}" stroke-width="5" stroke-dasharray="2 11" fill="none"/>`)); };
  d.hapusGaris = () => jalur.replaceChildren();
  d.petak = (x, y) => d.querySelector(`.ks-sel[data-x="${x}"][data-y="${y}"]`);
  return d;
}

// ---------- two teams at the same time ----------
// Both teams work on the same data side by side. baru(ctx, babak) makes the
// data; sisi(data, i, siap, ctx) returns the board of one team, which calls
// siap(hasil) once; banding(a, b, data) gives {poin: [a, b], pesan, node}.
export function adu(cls, { teks, baru, sisi, banding, ulang = '🔁 Soal baru' }) {
  return (root, ctx) => {
    const wrap = el('div', { class: `act pk sl ${cls} dua-tim` });
    root.append(wrap);
    pas(wrap);
    const skor = [0, 0];
    let babak = 0;
    function mulai() {
      const data = baru(ctx, babak++), hasil = [], pesan = kabar();
      const papan = [0, 1].map((i) => {
        const kotak = el('div', { class: `sl-tim tim-${i + 1}` }, el('b', { class: 'sl-judul' }, `Tim ${i + 1}`));
        kotak.append(sisi(data, i, (h) => {
          if (hasil[i] !== undefined) return;
          hasil[i] = h;
          kotak.classList.add('siap');
          ctx.sound.good();
          if (hasil[1 - i] === undefined) { pesan.info(`Tim ${i + 1} sudah siap. Tunggu Tim ${2 - i}.`); return; }
          const r = banding(hasil[0], hasil[1], data, papan);
          Promise.resolve(r).then((r) => {
            if (!wrap.isConnected) return;
            r.poin.forEach((n, x) => { skor[x] += n; });
            ctx.sound.win();
            pesan.ok(r.pesan);
            if (r.node) wrap.insertBefore(r.node, pesan.node);
            wrap.append(el('p', { class: 'pk-skor' }, el('span', null, `Tim 1: ${skor[0]} poin`), el('span', null, `Tim 2: ${skor[1]} poin`)), button(ulang, mulai, 'primary'));
          });
        }, ctx));
        return kotak;
      });
      const t = bikin(teks, data);
      wrap.replaceChildren(tanya(t), el('div', { class: 'sl-adu' }, papan), pesan.node);
    }
    mulai();
  };
}

// Choose every option that fits: opsi are texts (or nodes with a value), benar is a list or a function of the chosen list that returns '' when it is right.
export const pilihSemua = ({ teks, adegan, opsi, rupa = String, benar, salah, ok, sesudah, jeda = 2600, tombol = 'Periksa', cls = '' }) => (wrap, ctx, next) => {
  const pilih = new Set(), pesan = kabar(), a = adegan ? (typeof adegan === 'function' ? adegan(ctx) : adegan) : null;
  let kunci = false;
  const daftar = (typeof opsi === 'function' ? opsi() : opsi);
  const node = el('div', { class: `sl-banyak ${cls}` }, daftar.map((o) => { const b = el('button', { class: 'sl-pilih', type: 'button', 'aria-pressed': 'false' }, rupa(o)); return onTap(b, () => { if (kunci) return; if (pilih.has(o)) pilih.delete(o); else pilih.add(o); b.classList.toggle('pilih', pilih.has(o)); b.setAttribute('aria-pressed', String(pilih.has(o))); ctx.sound.tap(); pesan.hapus(); }); }));
  const cek = button(tombol, () => {
    if (kunci) return;
    if (!pilih.size) { pesan.info('Belum ada yang dipilih. Ketuk pilihanmu dulu.'); return; }
    const p = [...pilih], m = typeof benar === 'function' ? benar(p, ctx) : p.length === benar.length && benar.every((x) => pilih.has(x)) ? '' : salah;
    if (m) { ctx.mistake(); pesan.salah(m); return; }
    kunci = true; cek.remove(); ctx.sound.good(); pesan.ok(typeof ok === 'function' ? ok(p) : ok); sesudah?.(p, a); next(jeda);
  }, 'primary');
  wrap.append(tanya(teks), a ?? '', node, cek, pesan.node);
};
