// Peta Jalur Bus — SD Lanjut (10–12 tahun), menyederhanakan peta (abstraksi).
// A crowded city map becomes a tidy line map that is good for finding routes.

import { acak, adu, button, dua, el, kabar, kolom, lengkapi, lukis, onTap, panel, ronde, tabel, tahap, tanya, uji } from './sdl-kit.js';
import { makeRng } from '../core/util.js';

const HALTE = { Terminal: [110, 130], Pasar: [300, 330], 'Alun-Alun': [520, 250], Museum: [700, 180], Stasiun: [900, 110], Pelabuhan: [90, 490], Sekolah: [470, 470], 'Rumah Sakit': [700, 560], 'Kebun Raya': [300, 590], Perpustakaan: [720, 360], Stadion: [900, 430] };
const LABEL = { Terminal: [110, 104], Pasar: [336, 308], 'Alun-Alun': [520, 226], Museum: [700, 156], Stasiun: [900, 84], Pelabuhan: [144, 491], Sekolah: [424, 472], 'Rumah Sakit': [700, 536], 'Kebun Raya': [240, 591], Perpustakaan: [720, 386], Stadion: [900, 456] };
const RUTE = { 1: [[110, 130], [300, 130], [300, 330], [520, 330], [520, 250], [620, 250], [620, 180], [700, 180], [820, 180], [820, 110], [900, 110]], 2: [[90, 490], [90, 390], [230, 390], [230, 330], [300, 330], [300, 420], [470, 420], [470, 470], [600, 470], [600, 560], [700, 560]], 3: [[300, 590], [470, 590], [470, 470], [520, 470], [520, 250], [620, 250], [620, 360], [720, 360], [820, 360], [820, 430], [900, 430]] };
const URUT = { 1: ['Terminal', 'Pasar', 'Alun-Alun', 'Museum', 'Stasiun'], 2: ['Pelabuhan', 'Pasar', 'Sekolah', 'Rumah Sakit'], 3: ['Kebun Raya', 'Sekolah', 'Alun-Alun', 'Perpustakaan', 'Stadion'] };
const GAYA = { 1: ['#c0392b', '', 0], 2: ['#2b5797', '12 7', 5], 3: ['#2e7d32', '2 9', -5], 4: ['#7c3aed', '', 0], 5: ['#b45309', '12 7', 0] };
const LEBAR = [[[0, 60], [1000, 60]], [[820, 180], [820, 360]], [[600, 560], [600, 660]], [[600, 500], [1000, 500]], [[0, 250], [300, 250]], [[160, 130], [160, 390]], [[700, 560], [1000, 560]], [[520, 470], [520, 660]]];
const KECIL = [[40, 60, 40, 380], [200, 130, 200, 250], [260, 60, 260, 130], [350, 60, 350, 330], [560, 60, 560, 250], [660, 60, 660, 180], [760, 60, 760, 180], [870, 180, 870, 360], [40, 200, 160, 200], [160, 300, 230, 300], [520, 150, 620, 150], [620, 300, 820, 300], [660, 360, 660, 500], [760, 360, 760, 500], [600, 420, 760, 420], [820, 430, 820, 500], [900, 430, 900, 500], [700, 610, 1000, 610], [860, 500, 860, 660], [760, 560, 760, 660], [230, 390, 230, 470], [120, 440, 230, 440], [940, 180, 940, 430], [870, 250, 1000, 250], [470, 60, 470, 200], [350, 200, 400, 200]].map(([a, b, c, d]) => [[a, b], [c, d]]);
const SUNGAI = [[430, -10], [415, 90], [440, 180], [410, 280], [425, 380], [380, 450], [300, 505], [210, 545], [120, 585], [50, 602]];
const TEMPAT = { '🚌': [66, 132], '🛒': [264, 292], '⛲': [566, 216], '🏛️': [700, 126], '🚉': [952, 108], '⚓': [46, 498], '🏫': [428, 512], '🏥': [746, 588], '📚': [790, 392], '🏟️': [954, 432], '🏢': [110, 218], '🏤': [396, 162], '🏪': [190, 436], '🏬': [690, 452], '🏭': [910, 588], '🏦': [566, 404], '🏠': [250, 196] };
const TEKS = [['Kantor Pos', 396, 186], ['Warung', 190, 460], ['Toko Kain', 690, 476], ['Pabrik Tahu', 910, 614], ['Bank', 566, 428]], JALAN = [['Jl. Melati', 190, 40], ['Jl. Kenanga', 610, 40], ['Jl. Cempaka', 72, 240], ['Jl. Mawar', 940, 486]];
const jalur = (p, g = 0) => `M${p.map(([x, y]) => `${x + g},${y + g}`).join('L')}`;
const ruas = (px, py, p) => Math.min(...p.slice(1).map(([bx, by], i) => { const [ax, ay] = p[i], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(px - ax - t * vx, py - ay - t * vy); }));
const lengkung = SUNGAI.map(([x, y], i) => { if (!i) return `M${x},${y}`; const a = SUNGAI[i - 1], z = SUNGAI[i - 2] ?? a, n = SUNGAI[i + 1] ?? [x, y]; return `C${a[0] + (x - z[0]) / 6},${a[1] + (y - z[1]) / 6} ${x - (n[0] - a[0]) / 6},${y - (n[1] - a[1]) / 6} ${x},${y}`; }).join('');
let rumah = null;
function bangunan() {
  if (rumah) return rumah;
  const r = makeRng(59), u = () => r.next(), warna = ['#e8d9c0', '#d9e3f0', '#f5d6c8', '#e6dcef', '#f3e3b3', '#d8d2c4'], bus = Object.values(RUTE), h = [];
  for (let gx = 14; gx < 985; gx += 27) for (let gy = 16; gy < 640; gy += 25) {
    const x = gx + u() * 9 - 4, y = gy + u() * 7 - 3, w = 11 + u() * 6, t = 10 + u() * 4, c = warna[Math.floor(u() * 6)];
    if (u() > 0.88 || bus.some((p) => ruas(x + 7, y + 6, p) < 21) || LEBAR.some((p) => ruas(x + 7, y + 6, p) < 19) || KECIL.some((p) => ruas(x + 7, y + 6, p) < 12) || ruas(x, y, SUNGAI) < 28 || (x < 236 && y > 515) || (x > 296 && x < 472 && y > 585) || (x > 25 && x < 160 && y > 250 && y < 352) || (x > 662 && x < 774 && y > 240 && y < 294) || (x > 775 && y > 520 && y < 640) || Object.values(TEMPAT).some(([a, b]) => Math.hypot(x - a, y - b) < 31) || Object.values(LABEL).some(([a, b]) => Math.abs(x + 7 - a) < 62 && Math.abs(y + 6 - b) < 16) || [...TEKS, ...JALAN].some(([, a, b]) => Math.abs(x + 7 - a) < 48 && Math.abs(y + 6 - b) < 13)) continue;
    h.push(`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${t.toFixed(0)}" fill="${c}" stroke="#a8977a" rx="1.5"/>`);
  }
  rumah = h.join('');
  return rumah;
}
const LAPIS = [['rumah', 'rumah'], ['kecil', 'jalan kecil'], ['air', 'sungai, danau, dan laut'], ['taman', 'taman'], ['rel', 'rel kereta'], ['tempat', 'gedung dan toko']];
function peta({ buang = [], onLapis, tinggi = 62, lebar = 78 } = {}) {
  const L = (n, html) => `<g class="ptb-lapis" data-l="${n}">${html}</g>`;
  const d = lukis(1000, 660, `<rect width="1000" height="660" fill="#f4efe3"/>
    ${L('taman', `<rect x="304" y="598" width="160" height="58" fill="#cfe6c2" rx="12"/><rect x="40" y="262" width="110" height="82" fill="#dcedd2" rx="10"/><g font-size="28">${[[336, 628], [384, 624], [434, 630], [68, 290], [112, 312], [86, 326]].map(([x, y]) => `<text x="${x}" y="${y}">🌳</text>`).join('')}</g>`)}
    ${L('rumah', bangunan())}
    ${L('kecil', KECIL.map((p) => `<path d="${jalur(p)}" stroke="#cfc9b8" stroke-width="8"/><path d="${jalur(p)}" stroke="#fff" stroke-width="5"/>`).join('') + `<g font-size="13" font-style="italic" style="font-weight:600">${JALAN.map(([t, x, y]) => `<text x="${x}" y="${y}">${t}</text>`).join('')}</g>`)}
    ${L('air', `<path d="M0,540Q60,528 110,566T200,636L214,660H0Z" fill="#bfe0f5"/><ellipse cx="720" cy="268" rx="46" ry="17" fill="#bfe0f5" stroke="#8cc6ec" stroke-width="2"/><path d="${lengkung}" stroke="#8cc6ec" stroke-width="27" fill="none"/><path d="${lengkung}" stroke="#bfe0f5" stroke-width="21" fill="none"/><text x="70" y="622" font-size="30">🚢</text>`)}
    ${[...LEBAR, ...Object.values(RUTE)].map((p) => `<path d="${jalur(p)}" stroke="#b0a996" stroke-width="19" fill="none" stroke-linejoin="round"/>`).join('')}${[...LEBAR, ...Object.values(RUTE)].map((p) => `<path d="${jalur(p)}" stroke="#fff" stroke-width="15.5" fill="none" stroke-linejoin="round"/>`).join('')}
    ${L('rel', '<path d="M1000,170L940,138L900,128L850,40L838,0" stroke="#55504a" stroke-width="6" fill="none"/><path d="M1000,170L940,138L900,128L850,40L838,0" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 7" fill="none"/>')}
    ${[1, 2, 3].map((j) => `<path d="${jalur(RUTE[j], GAYA[j][2])}" stroke="${GAYA[j][0]}" stroke-width="5" stroke-dasharray="${GAYA[j][1]}" stroke-linecap="${j === 3 ? 'round' : 'butt'}" fill="none" stroke-linejoin="round"/>`).join('')}
    ${L('tempat', `<g font-size="29">${Object.entries(TEMPAT).map(([e, [x, y]]) => `<text x="${x}" y="${y}">${e}</text>`).join('')}</g><g font-size="13" font-style="italic">${TEKS.map(([t, x, y]) => `<text x="${x}" y="${y}">${t}</text>`).join('')}</g>`)}
    ${[[1, 205, 130], [1, 760, 180], [2, 160, 395], [2, 545, 475], [3, 385, 585], [3, 770, 355]].map(([j, x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${GAYA[j][0]}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 1}" font-size="17" style="fill:#fff">${j}</text>`).join('')}
    ${Object.entries(HALTE).map(([n, [x, y]]) => `<circle cx="${x}" cy="${y}" r="10" fill="#fff" stroke="#1e3a5f" stroke-width="4"/><rect x="${LABEL[n][0] - n.length * 4.9 - 5}" y="${LABEL[n][1] - 12}" width="${n.length * 9.8 + 10}" height="23" rx="5" fill="#fff" opacity=".94"/><text x="${LABEL[n][0]}" y="${LABEL[n][1]}" font-size="17">${n}</text>`).join('')}`, { cls: 'ptb-peta', tinggi, lebar });
  d.buang = (n) => d.querySelector(`[data-l="${n}"]`).classList.add('hilang');
  buang.forEach(d.buang);
  if (onLapis) d.querySelectorAll('.ptb-lapis').forEach((g) => { g.classList.add('ketuk'); onTap(g, () => onLapis(g.dataset.l)); });
  return d;
}
const legenda = (daftar = [1, 2, 3]) => el('div', { class: 'ptb-legenda' }, daftar.map((j) => { const s = el('span'); s.innerHTML = `<svg viewBox="0 0 60 12" width="60"><path d="M2,6H58" stroke="${GAYA[j][0]}" stroke-width="5" stroke-dasharray="${GAYA[j][1]}" stroke-linecap="${j === 3 ? 'round' : 'butt'}"/></svg>`; return el('span', null, s, `jalur ${j}`); }));

// Tidy line map.
const LETAK = { Terminal: [90, 70], Pasar: [270, 70], 'Alun-Alun': [450, 70], Museum: [630, 70], Stasiun: [810, 70], Perpustakaan: [630, 170], Pelabuhan: [90, 270], 'Kebun Raya': [270, 270], Sekolah: [450, 270], 'Rumah Sakit': [630, 270], Stadion: [810, 270] };
const JALUR5 = { ...URUT, 4: ['Terminal', 'Pelabuhan', 'Kebun Raya'], 5: ['Rumah Sakit', 'Stadion', 'Stasiun'] };
function skema({ garis = [], onHalte, tinggi = 40, lebar = 74 } = {}) {
  const d = lukis(900, 330, `<rect width="900" height="330" rx="14" fill="#f8fbff" stroke="#cfdcee" stroke-width="2"/><g class="ptb-ruas"></g>${Object.entries(LETAK).map(([n, [x, y]]) => `<g class="ptb-halte" data-n="${n}"><circle class="ganda" cx="${x}" cy="${y}" r="21"/><circle class="inti" cx="${x}" cy="${y}" r="13"/><text x="${n === 'Perpustakaan' ? x + 88 : x}" y="${n === 'Perpustakaan' ? y : y < 100 ? y - 38 : y + 38}" font-size="20">${n}</text><rect x="${x - 60}" y="${y - 42}" width="120" height="84" fill="transparent"/></g>`).join('')}`, { cls: 'ptb-skema', tinggi, lebar });
  const g = d.querySelector('.ptb-ruas'), halte = (n) => d.querySelector(`.ptb-halte[data-n="${n}"]`);
  d.ruas = (a, b, j, tebal = 6) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', `M${LETAK[a]}L${LETAK[b]}`); e.setAttribute('stroke', GAYA[j][0]); e.setAttribute('stroke-width', tebal); if (GAYA[j][1]) e.setAttribute('stroke-dasharray', GAYA[j][1]); if (j === 3) e.setAttribute('stroke-linecap', 'round'); g.append(e); return e; };
  d.halte = halte;
  garis.forEach((j) => JALUR5[j].slice(1).forEach((n, i) => d.ruas(JALUR5[j][i], n, j)));
  if (onHalte) Object.keys(LETAK).forEach((n) => { halte(n).classList.add('ketuk'); onTap(halte(n), () => onHalte(n)); });
  return d;
}
const jalurRuas = (a, b, J) => Object.keys(J).find((j) => J[j].some((n, i) => (n === a && J[j][i + 1] === b) || (n === b && J[j][i + 1] === a)));
const ganti = (r, J) => { let n = 0, k = null; for (let i = 1; i < r.length; i++) { const j = jalurRuas(r[i - 1], r[i], J); if (k && j !== k) n++; k = j; } return n; };

function sederhanakan(wrap, ctx, next) {
  const pesan = kabar(), sudah = new Set(), chip = {};
  const buang = (n) => { if (sudah.has(n)) return; sudah.add(n); p.buang(n); chip[n].classList.add('hilang'); ctx.sound.hop(); pesan.info(`Bagian ini sudah dibuang: ${LAPIS.find((l) => l[0] === n)[1]}.`); if (sudah.size === LAPIS.length) { pesan.ok('Benar. Sekarang, jalur bus dan haltenya mudah dilihat.'); next(2800); } };
  const p = peta({ onLapis: buang, tinggi: 58 });
  const daftar = el('div', { class: 'ptb-chip' }, LAPIS.map(([n, t]) => { chip[n] = button(`✕ ${t}`, () => buang(n)); return chip[n]; }));
  wrap.append(tanya('Buanglah semua hal yang tidak diperlukan penumpang bus. Ketuk bagian itu pada peta, atau ketuk tombolnya.'), p, daftar, pesan.node);
}
function gambarJalur(wrap, ctx, next) {
  const pesan = kabar(), p = tanya('');
  let j = 1, i = 0;
  const tulis = () => { p.textContent = `Gambarlah jalur ${j}. ${i ? `Ketuk halte sesudah ${URUT[j][i - 1]}.` : `Ketuk haltenya secara berurutan, mulai dari ${URUT[j][0]}.`}`; };
  const s = skema({ onHalte: (n) => {
    if (j > 3) return;
    if (n !== URUT[j][i]) { ctx.mistake(); pesan.salah(`Lihat baris jalur ${j} pada tabel. Halte itu bukan urutan ke-${i + 1}.`); return; }
    if (i) s.ruas(URUT[j][i - 1], n, j);
    ctx.sound.tap(); pesan.hapus();
    if (++i === URUT[j].length) { i = 0; j++; }
    if (j > 3) { pesan.ok('Benar. Ketiga jalur sudah tergambar.'); next(2200); } else tulis();
  } });
  tulis();
  wrap.append(p, s, urutan(true).node, pesan.node);
}
const urutan = (isi) => tabel(['Jalur', 'Urutan halte', '', '', '', ''], [1, 2, 3].map((j) => [`jalur ${j}`, ...Array.from({ length: 5 }, (_, i) => { const n = URUT[j][i]; return !n ? '' : isi || !i || i === URUT[j].length - 1 ? n : `?${j}${i}`; })]), 'kecil');
function temuGanda(wrap, ctx, next) {
  const pesan = kabar(), ada = new Set(), mau = ['Pasar', 'Sekolah', 'Alun-Alun'];
  const s = skema({ garis: [1, 2, 3], onHalte: (n) => {
    if (ada.size === 3 || ada.has(n)) return;
    if (!mau.includes(n)) { ctx.mistake(); pesan.salah(`Halte ${n} hanya dilewati satu jalur.`); return; }
    ada.add(n); s.halte(n).classList.add('ganda-on'); ctx.sound.hop();
    if (ada.size === 3) { pesan.ok('Benar. Penumpang dapat berganti bus di Pasar, Sekolah, dan Alun-Alun.'); next(2800); } else pesan.info(`Benar, ${n} dilewati dua jalur. Cari halte berikutnya.`);
  } });
  wrap.append(tanya('Di halte yang dilewati dua jalur, penumpang dapat berganti bus. Ketuk ketiga halte itu.'), s, legenda(), pesan.node);
}
const PETAKU = (garis = [1, 2, 3]) => { const s = skema({ garis }); ['Pasar', 'Sekolah', 'Alun-Alun'].forEach((n) => s.halte(n).classList.add('ganda-on')); return s; };

// Tap the stops one by one to build a route.
function pembuatRute(dari, ke, J, ctx, onUbah) {
  const r = [dari];
  const ruas = [], ket = el('p', { class: 'ptb-rute' });
  let mati = false;
  const s = skema({ garis: Object.keys(J), onHalte: (n) => {
    if (mati) return;
    const k = r.at(-1);
    if (n === k && r.length > 1) { r.pop(); ruas.pop().remove(); s.halte(n).classList.remove('lewat'); ctx.sound.tap(); tulis(); return; }
    if (r.includes(n) || k === ke) return;
    const j = jalurRuas(k, n, J);
    if (!j) { onUbah(`Tidak ada bus yang langsung dari ${k} ke ${n}. Ketuk halte yang bersebelahan.`); return; }
    const e = s.ruas(k, n, j, 15); e.classList.add('pilih'); e.removeAttribute('stroke-dasharray'); ruas.push(e); r.push(n); s.halte(n).classList.add('lewat'); ctx.sound.tap(); tulis();
  } });
  const tulis = () => { ket.textContent = r.join(' – '); onUbah?.(''); };
  s.halte(dari).classList.add('lewat'); s.halte(ke).classList.add('tuju');
  ket.textContent = dari;
  return { s, ket, r, selesai: () => r.at(-1) === ke, kunci() { mati = true; } };
}
const rute = ({ teks, syarat, salah, ok }) => (wrap, ctx, next) => {
  const pesan = kabar(), p = pembuatRute('Pelabuhan', 'Stadion', URUT, ctx, (m) => (m ? pesan.info(m) : pesan.hapus()));
  const b = button('Periksa rute', () => {
    if (b.disabled) return;
    if (!p.selesai()) { pesan.info('Rutenya belum sampai di Stadion. Lanjutkan dengan mengetuk halte berikutnya.'); return; }
    const g = ganti(p.r, URUT);
    if (!syarat(p.r.length, g)) { ctx.mistake(); pesan.salah(`Rute ini melewati ${p.r.length} halte dan berganti bus ${g} kali. ${salah}`); return; }
    b.disabled = true; b.remove(); p.kunci(); pesan.ok(`${ok} Rute itu melewati ${p.r.length} halte dan berganti bus ${g} kali.`); next(3000);
  }, 'primary');
  wrap.append(tanya(teks), p.s, legenda(), p.ket, b, pesan.node);
};
const KARTU = [['Nama setiap halte', 1], ['Kelokan sungai', 0], ['Urutan halte pada setiap jalur', 1], ['Nama jalan kecil', 0], ['Halte tempat berganti bus', 1], ['Letak setiap rumah', 0], ['Nomor setiap jalur bus', 1], ['Banyak pohon di taman', 0]];
const DUARUTE = () => dua(...[['Rute A', 'Pelabuhan – Pasar – Sekolah – Alun-Alun – Perpustakaan – Stadion', 6, 1], ['Rute B', 'Pelabuhan – Pasar – Alun-Alun – Perpustakaan – Stadion', 5, 2]].map(([n, r, h, g]) => panel(n, el('p', { class: 'ptb-rute' }, r), tabel(null, [['Banyak halte', h], ['Banyak pergantian', g]]).node)));

const PASANG = [['Terminal', 'Stadion'], ['Kebun Raya', 'Museum'], ['Pelabuhan', 'Stasiun'], ['Rumah Sakit', 'Museum'], ['Terminal', 'Rumah Sakit'], ['Kebun Raya', 'Stasiun'], ['Pelabuhan', 'Perpustakaan'], ['Rumah Sakit', 'Perpustakaan'], ['Terminal', 'Perpustakaan'], ['Museum', 'Pelabuhan'], ['Stasiun', 'Sekolah'], ['Stadion', 'Pasar']];
let antre = [];
const aduRute = adu('petabus', {
  teks: ({ dari, ke }) => `Carilah rute dari Halte ${dari} ke Halte ${ke}. Ketuk haltenya satu per satu. Tim dengan pergantian bus paling sedikit menang. Jika sama, halte yang lebih sedikit menang.`,
  baru: () => { if (!antre.length) antre = acak.shuffle(PASANG.slice()); const [dari, ke] = antre.pop(); return { dari, ke }; },
  sisi({ dari, ke }, i, siap, ctx) {
    const pesan = el('small', { class: 'ptb-pesan' }, 'Ketuk halte terakhir sekali lagi untuk membatalkannya.');
    const p = pembuatRute(dari, ke, JALUR5, ctx, (m) => { pesan.textContent = m || 'Ketuk halte terakhir sekali lagi untuk membatalkannya.'; });
    const b = button('Rute kami siap', () => { if (!p.selesai()) { pesan.textContent = `Rutenya belum sampai di ${ke}.`; return; } b.remove(); p.kunci(); siap(p.r.slice()); }, 'primary');
    return kolom(p.s, p.ket, pesan, b);
  },
  banding(a, b) {
    const n = [a, b].map((r) => [ganti(r, JALUR5), r.length]), c = n[0][0] - n[1][0] || n[0][1] - n[1][1];
    return { poin: [c <= 0 ? 1 : 0, c >= 0 ? 1 : 0], pesan: `Tim 1 berganti bus ${n[0][0]} kali dan melewati ${n[0][1]} halte. Tim 2 berganti bus ${n[1][0]} kali dan melewati ${n[1][1]} halte.` };
  },
  ulang: '🔁 Perjalanan baru',
});

export default {
  id: 'sdl-59-peta-bus',
  title: 'Peta Jalur Bus',
  topic: 'Menyederhanakan peta',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🚌',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Membuang hal yang tidak penting dari peta kota, lalu mencari rute pada peta jalur.',
  extraModes: [{ id: 'adu-rute', icon: '🗺️', label: 'Adu Rute Bus', desc: 'Dua tim mencari rute antara dua halte yang sama. Tim dengan pergantian bus paling sedikit mendapat poin.', create: aduRute }],
  create: ronde('sl petabus', [
    tahap(uji(() => peta(), [
      { teks: 'Inilah peta Kota Arunika yang dilihat Yola di halte. Temukan Halte Perpustakaan. Jalur bus nomor berapa yang melewatinya?', opsi: [1, 2, 3], benar: 3, salah: 'Ikuti garis yang melewati Halte Perpustakaan sampai bertemu nomornya.', ok: 'Benar. Garis titik-titik adalah jalur bus 3.' },
      { teks: 'Yola ingin pergi dari Halte Pelabuhan ke Halte Museum. Mengapa peta ini sulit dipakai untuk mencari rutenya?', opsi: ['Petanya memuat terlalu banyak hal', 'Petanya tidak memuat halte', 'Petanya terlalu kecil untuk satu kota'], benar: 'Petanya memuat terlalu banyak hal', salah: 'Lihat semua gambar di sekitar jalur bus.', ok: 'Benar. Jalur bus tertutup oleh banyak gambar lain.' }]), sederhanakan),
    tahap(lengkapi({ teks: 'Kak Agnes menulis delapan hal yang ada pada peta kota. Mana yang perlu bagi penumpang bus?', adegan: () => dua(tabel(null, KARTU.slice(0, 4).map(([t], i) => [t, `?${i}`])).node, tabel(null, KARTU.slice(4).map(([t], i) => [t, `?${i + 4}`])).node), opsi: ['perlu', 'tidak perlu'], jawab: Object.fromEntries(KARTU.map((k, i) => [i, k[1] ? 'perlu' : 'tidak perlu'])), salah: 'Bayangkan kamu sedang mencari bus. Apakah hal itu membantumu memilih bus atau halte?', ok: 'Benar. Ada 4 hal yang perlu dan 4 hal yang tidak perlu.' }),
      uji(() => dua(peta({ tinggi: 36, lebar: 40 }), peta({ buang: LAPIS.map((l) => l[0]), tinggi: 36, lebar: 40 })), [{ teks: 'Mengapa hal yang tidak perlu sebaiknya dibuang dari peta jalur?', opsi: ['Peta menjadi lebih mudah dibaca', 'Hal itu sebenarnya tidak ada di kota', 'Kertasnya menjadi lebih ringan'], benar: 'Peta menjadi lebih mudah dibaca', salah: 'Bandingkan kedua peta itu. Pada peta mana jalur bus lebih cepat ditemukan?', ok: 'Benar. Memilih hal yang penting dan mengabaikan hal lain disebut abstraksi.' }], 2800)),
    tahap(lengkapi({ teks: 'Lihat peta kota, lalu lengkapi urutan halte setiap jalur.', adegan: () => kolom(peta({ buang: LAPIS.map((l) => l[0]), tinggi: 44, lebar: 60 }), urutan().node), opsi: ['Pasar', 'Alun-Alun', 'Museum', 'Sekolah', 'Perpustakaan'], jawab: { 11: 'Pasar', 12: 'Alun-Alun', 13: 'Museum', 21: 'Pasar', 22: 'Sekolah', 31: 'Sekolah', 32: 'Alun-Alun', 33: 'Perpustakaan' }, salah: 'Ikuti garisnya dari halte pertama. Tulis setiap halte yang dilewati.', ok: 'Benar. Urutan halte inilah yang diperlukan untuk peta jalur.' }),
      gambarJalur, temuGanda),
    tahap(lengkapi({ teks: 'Pakailah peta jalur buatanmu untuk mengisi kartu perjalanan. Pilih tanda – jika tidak perlu berganti bus.', adegan: () => kolom(PETAKU(), legenda(), tabel(['Perjalanan', 'Naik jalur', 'Berganti bus di', 'Lalu naik jalur', 'Banyak pergantian'], [['Terminal ke Stasiun', '?a0', '?a1', '?a2', '?a3'], ['Pelabuhan ke Museum', '?b0', '?b1', '?b2', '?b3'], ['Rumah Sakit ke Stadion', '?c0', '?c1', '?c2', '?c3']], 'kecil').node), opsi: (i) => ({ 0: [1, 2, 3], 1: ['–', 'Pasar', 'Sekolah', 'Alun-Alun'], 2: ['–', 1, 2, 3], 3: [0, 1, 2] })[i[1]], jawab: { a0: 1, a1: '–', a2: '–', a3: 0, b0: 2, b1: 'Pasar', b2: 1, b3: 1, c0: 2, c1: 'Sekolah', c2: 3, c3: 1 }, salah: 'Cari jalur di halte awal dan halte tujuan. Jika jalurnya berbeda, cari halte yang dilewati keduanya.', ok: 'Benar. Ketiga perjalanan sudah memiliki rute.' }),
      uji(() => kolom(PETAKU(), legenda()), [
        { teks: 'Mengapa penumpang dari Rumah Sakit ke Museum harus berganti bus di Halte Pasar?', opsi: ['Hanya halte itu yang dilewati jalur 1 dan jalur 2', 'Halte Pasar paling besar', 'Jalur 2 berakhir di Halte Pasar'], benar: 'Hanya halte itu yang dilewati jalur 1 dan jalur 2', salah: 'Rumah Sakit berada di jalur 2, dan Museum berada di jalur 1.', ok: 'Benar. Halte Pasar menghubungkan kedua jalur itu.' },
        { teks: 'Mengapa peta jalur lebih cepat dipakai daripada peta kota?', opsi: ['Peta itu hanya memuat halte dan jalur', 'Jaraknya sama dengan jarak sebenarnya', 'Warnanya lebih banyak'], benar: 'Peta itu hanya memuat halte dan jalur', salah: 'Pikirkan hal yang sudah dibuang dari peta kota.', ok: 'Benar. Yola langsung menemukan hal yang dicarinya.' }], 2800)),
    tahap(
      rute({ teks: 'Yola pergi dari Halte Pelabuhan ke Halte Stadion. Buatlah rute A yang hanya berganti bus satu kali. Ketuk haltenya satu per satu.', syarat: (h, g) => g === 1, salah: 'Cari rute yang hanya berganti bus satu kali. Jalur 2 dan jalur 3 bertemu di halte mana?', ok: 'Benar.' }),
      rute({ teks: 'Sekarang, buatlah rute B yang melewati paling sedikit halte.', syarat: (h) => h === 5, salah: 'Ada rute yang hanya melewati 5 halte. Cobalah berganti ke jalur lain di Halte Pasar.', ok: 'Benar.' }),
      uji(DUARUTE, [
        { teks: 'Yola membawa tas yang berat. Rute mana yang lebih nyaman, dan mengapa?', opsi: ['Rute A, karena Yola hanya berganti bus satu kali', 'Rute B, karena Yola berganti bus dua kali'], benar: 'Rute A, karena Yola hanya berganti bus satu kali', salah: 'Setiap kali berganti bus, Yola harus mengangkat tasnya.', ok: 'Benar. Untuk orang yang terburu-buru tanpa tas berat, pilihannya mungkin berbeda.' },
        { teks: 'Peta jalur tidak menunjukkan jarak yang sebenarnya. Keperluan mana yang tetap membutuhkan peta kota?', opsi: ['Mencari jalan kaki dari halte ke rumah teman', 'Mengetahui urutan halte', 'Mencari halte untuk berganti bus'], benar: 'Mencari jalan kaki dari halte ke rumah teman', salah: 'Hal itu sudah terlihat pada peta jalur.', ok: 'Benar. Peta yang baik bergantung pada keperluannya.' }], 2800)),
  ]),
};
