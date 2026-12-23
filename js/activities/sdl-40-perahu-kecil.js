// Menyeberang dengan Perahu Kecil — SD Lanjut (10–12 tahun), keadaan dan langkah yang aman.
// Every crossing is written down as a state of both river banks.

import { adu, button, dnd, dua, el, kabar, kolom, lengkapi, onTap, orang, ronde, tabel, tahap, tanya, ucap, uji } from './sdl-kit.js';

const B = { K: ['👨‍🌾', 'Pak Karto'], M: ['🦝', 'musang'], A: ['🐔', 'ayam'], J: ['🌽', 'jagung'] }, SEMUA = ['K', 'M', 'A', 'J'];
const lain = (s) => SEMUA.filter((x) => !s.includes(x));
const bahaya = (t) => !t.includes('K') && ((t.includes('M') && t.includes('A')) || (t.includes('A') && t.includes('J')));
const aman = (kiri) => !bahaya(kiri) && !bahaya(lain(kiri));
const tulis = (s) => (s.length ? SEMUA.filter((x) => s.includes(x)).join(', ') : 'kosong');
const gbr = (k, seret) => el('span', { class: 'prk-gbr', 'data-drag': seret ? '' : null, 'data-k': k }, B[k][0], el('small', null, B[k][1]));
const sebab = (kiri) => { const t = bahaya(kiri) ? kiri : lain(kiri); return t.includes('M') && t.includes('A') ? (t.includes('J') ? 'Musang dapat memangsa ayam, dan ayam dapat memakan jagung.' : 'Musang dapat memangsa ayam.') : 'Ayam dapat memakan jagung.'; };

const kartuKeadaan = (kiri) => el('div', { class: 'prk-sungai diam' }, el('div', { class: 'prk-tepi' }, kiri.map((k) => gbr(k))), el('div', { class: 'prk-air' }, el('span', { class: `prk-perahu ${kiri.includes('K') ? '' : 'kanan'}` }, '🛶')), el('div', { class: 'prk-tepi' }, lain(kiri).map((k) => gbr(k))));

// The playable river. muat = how many loads fit in the boat.
function sungai({ ctx, muat = 1, onLangkah, onSelesai, catat = 8 }) {
  let kiri = SEMUA.slice(), perahu = [], n = 0, mati = false;
  const L = el('div', { class: 'prk-tepi', 'data-drop': 'tepi' }), R = el('div', { class: 'prk-tepi', 'data-drop': 'tepi' });
  const P = el('div', { class: 'prk-kapal', 'data-drop': 'perahu' }), air = el('div', { class: 'prk-air' }, P);
  const papan = el('div', { class: 'prk-sungai' }, L, air, R), pesan = kabar();
  const t = tabel(['Langkah', 'Muatan', 'Tepi kiri', 'Tepi kanan'], [['awal', '', tulis(kiri), 'kosong'], ...Array.from({ length: catat }, (_, i) => [i + 1, '', '', ''])], 'kecil prk-catat');
  const sini = () => (kiri.includes('K') ? kiri : lain(kiri));
  function gambar() {
    const dariKiri = kiri.includes('K');
    const isi = (s) => s.filter((k) => k !== 'K' && !perahu.includes(k)).map((k) => { const g = gbr(k, sini().includes(k) && !mati); return g; });
    L.replaceChildren(...isi(kiri)); R.replaceChildren(...isi(lain(kiri)));
    P.replaceChildren(gbr('K'), ...perahu.map((k) => gbr(k, !mati)), ...Array.from({ length: muat - perahu.length }, () => el('span', { class: 'prk-kosong' })), el('i', { class: 'prk-badan' }));
    air.classList.toggle('kanan', !dariKiri);
    tombol.disabled = mati;
    tombol.textContent = dariKiri ? 'Menyeberang ke kanan ➜' : '⬅ Menyeberang ke kiri';
  }
  dnd(papan, (item, target) => {
    if (mati) return;
    const k = item.dataset.k, ke = target.dataset.drop;
    if (ke === 'perahu') { if (perahu.includes(k)) return; if (perahu.length >= muat) { pesan.info(`Perahu hanya memuat ${muat} muatan selain Pak Karto.`); return; } perahu.push(k); } else perahu = perahu.filter((x) => x !== k);
    pesan.hapus();
    ctx.sound.tap();
    gambar();
  });
  const tombol = button('', () => {
    if (mati) return;
    const bawa = perahu.slice(), pindah = ['K', ...bawa], baru = kiri.includes('K') ? kiri.filter((x) => !pindah.includes(x)) : [...kiri, ...pindah];
    ctx.sound.hop();
    if (!aman(baru)) { onLangkah?.(false); pesan.salah(`${sebab(baru)} Keadaan itu berbahaya, jadi Pak Karto kembali ke tepi semula.`); perahu = []; gambar(); return; }
    kiri = baru; perahu = []; n++;
    if (n <= catat) { t.isi(n, 1, bawa.length ? bawa.map((k) => B[k][1]).join(' dan ') : '–'); t.isi(n, 2, tulis(kiri)); t.isi(n, 3, tulis(lain(kiri))); }
    pesan.info(`Penyeberangan ke-${n} aman.`);
    onLangkah?.(true, n);
    if (!kiri.length) { mati = true; onSelesai(n, pesan); }
    gambar();
  }, 'primary');
  const ulang = button('↺ Ulangi dari awal', () => { if (mati) return; kiri = SEMUA.slice(); perahu = []; n = 0; for (let i = 1; i <= catat; i++) [1, 2, 3].forEach((c) => t.isi(i, c, '', '')); pesan.hapus(); gambar(); });
  gambar();
  return { papan, t, tombol, ulang, pesan, baris: el('div', { class: 'row' }, tombol, ulang), selesai() { tombol.remove(); ulang.remove(); } };
}

const KARTU = { A: ['K', 'M', 'J'], B: ['M', 'A'], C: ['M', 'J'], D: ['K', 'M'], E: ['A'], F: ['K'] };
function amanBahaya(wrap, ctx, next) {
  const pesan = kabar();
  let sisa = 6;
  const kisi = el('div', { class: 'prk-kartu' }, Object.entries(KARTU).map(([h, kiri]) => {
    const k = el('div', { class: 'prk-satu' }, el('b', null, `Kartu ${h}`), kartuKeadaan(kiri));
    const b = ['aman', 'berbahaya'].map((j) => onTap(el('button', { class: 'sl-opsi', type: 'button' }, j), (e) => {
      if (k.classList.contains('beres')) return;
      if ((j === 'aman') !== aman(kiri)) { ctx.mistake(); e.currentTarget.classList.add('salah'); pesan.salah(aman(kiri) ? `Periksa lagi kartu ${h}. Apakah musang bersama ayam, atau ayam bersama jagung, tanpa Pak Karto?` : `Periksa lagi kartu ${h}. Lihat tepi yang tidak dijaga oleh Pak Karto.`); return; }
      k.classList.add('beres', j);
      b.forEach((x) => { x.disabled = true; x.classList.remove('salah'); });
      e.currentTarget.classList.add('dgr-pilih');
      pesan.ok(aman(kiri) ? `Benar. Keadaan pada kartu ${h} aman.` : `Benar. ${sebab(kiri)}`);
      if (--sisa) ctx.sound.tap(); else next(2600);
    }));
    k.append(el('div', { class: 'row' }, b));
    return k;
  }));
  wrap.append(tanya('Tanpa Pak Karto, musang memangsa ayam dan ayam memakan jagung. Musang tidak memakan jagung. Tentukan apakah keadaan pada setiap kartu aman atau berbahaya.'), kisi, pesan.node);
}

const main = ({ teks, muat, target, ok, lebih, catat }) => (wrap, ctx, next) => {
  const s = sungai({ ctx, muat, catat, onLangkah: (a) => { if (!a) ctx.mistake(); }, onSelesai: (n, pesan) => {
    s.selesai();
    if (n > target) { ctx.sound.good(); pesan.info(`${lebih} Kamu memakai ${n} penyeberangan.`); } else pesan.ok(ok);
    next(3600);
  } });
  wrap.append(tanya(teks), dua(s.papan, s.t.node), s.baris, s.pesan.node);
};

// State map: ten safe states as boxes joined by crossings.
const PETA = { a: [0, 1, 'KMAJ', ''], b: [1, 1, 'MJ', 'KA'], c: [2, 1, '1', ''], d: [3, 0, 'J', 'KMA'], e: [4, 0, '2', ''], f: [3, 2, 'M', 'KAJ'], g: [4, 2, 'KMA', 'J'], h: [5, 1, 'A', 'KMJ'], i: [6, 1, '3', ''], j: [7, 1, '', 'KMAJ'] };
const GARIS = ['ab', 'bc', 'cd', 'de', 'eh', 'cf', 'fg', 'gh', 'hi', 'ij'];
const HURUF = (s) => (s ? s.split('').join(' ') : '–');
function petaKeadaan(isi = {}) {
  const X = (c) => (c + 0.5) / 8 * 100, Y = (r) => (r + 0.5) / 3 * 100;
  const node = el('div', { class: 'prk-peta' });
  node.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${GARIS.map(([p, q]) => `<line x1="${X(PETA[p][0])}" y1="${Y(PETA[p][1])}" x2="${X(PETA[q][0])}" y2="${Y(PETA[q][1])}"/>`).join('')}</svg>`;
  for (const [c, r, a, b] of Object.values(PETA)) {
    const no = /\d/.test(a), k = no ? isi[a] : [a, b];
    node.append(el('div', { class: `prk-kotak ${no ? 'cari' : ''}`, style: { left: `${X(c)}%`, top: `${Y(r)}%` } }, k ? [el('b', null, HURUF(k[0])), el('i'), el('b', null, HURUF(k[1]))] : el('span', { class: 'pk-nomor' }, a)));
  }
  node.append(el('small', { class: 'prk-ujung', style: { left: `${X(0)}%` } }, 'MULAI'), el('small', { class: 'prk-ujung', style: { left: `${X(7)}%` } }, 'SELESAI'));
  return node;
}
const JAWAB = { 1: 'kiri K M J, kanan A', 2: 'kiri K A J, kanan M', 3: 'kiri K A, kanan M J' };

const aduSeberang = adu('perahu-kecil', {
  teks: (d) => (d.muat === 1 ? 'Kedua tim menyeberangkan semua muatan. Perahu memuat satu muatan selain Pak Karto. Tim dengan penyeberangan paling sedikit menang.' : 'Sekarang, perahunya memuat dua muatan selain Pak Karto. Tim dengan penyeberangan paling sedikit menang.'),
  baru: (ctx, babak) => ({ muat: 1 + babak % 2 }),
  sisi: ({ muat }, i, siap, ctx) => { let bahayanya = 0; const s = sungai({ ctx, muat, catat: 0, onLangkah: (a) => { if (!a) bahayanya++; }, onSelesai: (n) => { s.selesai(); siap({ n, bahayanya }); } }); return kolom(s.papan, s.baris, s.pesan.node); },
  banding: (a, b) => { const [x, y] = [a, b].map((h) => h.n + h.bahayanya); return { poin: [x <= y ? 1 : 0, y <= x ? 1 : 0], pesan: `Tim 1 memakai ${a.n} penyeberangan dan ${a.bahayanya} kali memilih keadaan berbahaya. Tim 2 memakai ${b.n} penyeberangan dan ${b.bahayanya} kali memilih keadaan berbahaya.` }; },
  ulang: '🔁 Perahu yang lain',
});

const AWAL = [['sendirian', []], ['dengan musang', ['M']], ['dengan ayam', ['A']], ['dengan jagung', ['J']]];
const tepi = (b, sisi) => { const kiri = SEMUA.filter((x) => x !== 'K' && !b.includes(x)); return tulis(sisi ? lain(kiri) : kiri); };

export default {
  id: 'sdl-40-perahu-kecil',
  title: 'Menyeberang dengan Perahu Kecil',
  topic: 'Keadaan dan langkah aman',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '🛶',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Murid mencatat keadaan di kedua tepi sungai, menghindari keadaan yang berbahaya, lalu mencari penyeberangan yang paling singkat.',
  extraModes: [{ id: 'adu', icon: '🚣', label: 'Adu Penyeberangan', desc: 'Kedua tim menyelesaikan teka-teki yang sama. Tim dengan penyeberangan paling sedikit memperoleh poin.', create: aduSeberang }],
  create: ronde('sl perahu-kecil', [
    amanBahaya,
    tahap(
      lengkapi({ teks: 'Pak Karto (K) memiliki empat pilihan untuk langkah pertama. Lengkapi keadaan di kedua tepi sesudah ia menyeberang ke kanan.', adegan: () => dua(kolom(el('b', null, 'Keadaan awal'), kartuKeadaan(SEMUA)), tabel(['Pak Karto menyeberang', 'Tepi kiri', 'Tepi kanan', 'Keadaan'], AWAL.map(([n, b], i) => [n, ...(i ? [`?l${i}`, `?r${i}`, `?s${i}`] : ['M, A, J', 'K', 'berbahaya'])])).node), opsi: (i) => (i[0] === 'l' ? ['M, A', 'M, J', 'A, J'] : i[0] === 'r' ? ['K, M', 'K, A', 'K, J'] : ['aman', 'berbahaya']), jawab: Object.fromEntries([1, 2, 3].flatMap((i) => [[`l${i}`, tepi(AWAL[i][1], 0)], [`r${i}`, tepi(AWAL[i][1], 1)], [`s${i}`, i === 2 ? 'aman' : 'berbahaya']])), salah: 'Kotak merah belum tepat. Pak Karto dan muatannya pindah ke tepi kanan, sedangkan yang lain tinggal di tepi kiri.', ok: 'Benar. Hanya satu langkah pertama yang aman, yaitu menyeberang dengan ayam.' }),
      uji(() => ucap(orang('Pak Karto', 'bapak', { baju: '#59a14f' }), 'Bolehkah aku menyeberang sendirian lebih dulu?'), [{ teks: 'Mengapa Pak Karto tidak boleh menyeberang sendirian lebih dulu?', opsi: ['Ketiga muatan tertinggal tanpa penjaga, dan ayam ada di antara mereka', 'Perahunya terlalu ringan', 'Musang akan memakan jagung'], benar: 'Ketiga muatan tertinggal tanpa penjaga, dan ayam ada di antara mereka', salah: 'Bayangkan musang, ayam, dan jagung berada di tepi kiri tanpa Pak Karto.', ok: 'Benar. Musang dapat memangsa ayam, dan ayam dapat memakan jagung.' }]),
    ),
    tahap(
      main({ teks: 'Seberangkan semua muatan ke tepi kanan. Seret satu muatan ke perahu, lalu tekan tombol menyeberang. Pak Karto boleh menyeberang tanpa muatan.', muat: 1, target: 7, catat: 9, ok: 'Hebat! Semua muatan tiba dalam tujuh penyeberangan.', lebih: 'Semua muatan sudah tiba. Cara yang paling singkat memerlukan 7 penyeberangan.' }),
      uji(() => ucap(orang('Pak Karto', 'bapak', { baju: '#59a14f' }), 'Semua muatanku sudah tiba di tepi kanan!'), [
        { teks: 'Muatan mana yang paling sering menyeberang?', opsi: ['musang', 'ayam', 'jagung'], benar: 'ayam', salah: 'Muatan itu tidak boleh ditinggal bersama musang atau jagung.', ok: 'Benar. Ayam menyeberang sebanyak 3 kali.' },
        { teks: 'Pada langkah ke-4, Pak Karto membawa ayam kembali ke tepi kiri. Mengapa langkah itu diperlukan?', opsi: ['Supaya ayam tidak tertinggal bersama musang atau jagung', 'Supaya perahu lebih berat', 'Supaya ayam dapat beristirahat'], benar: 'Supaya ayam tidak tertinggal bersama musang atau jagung', salah: 'Siapa yang ada di tepi kanan saat Pak Karto menjemput muatan terakhir?', ok: 'Benar. Kadang-kadang, satu langkah mundur diperlukan untuk maju.' },
      ]),
    ),
    tahap(
      lengkapi({ teks: 'Peta ini memuat semua keadaan yang aman. Setiap garis berarti satu kali menyeberang. Isi keadaan untuk kotak 1, 2, dan 3.', adegan: () => kolom(petaKeadaan(), tabel(['Kotak 1', 'Kotak 2', 'Kotak 3'], [['?1', '?2', '?3']], 'polos').node), opsi: ['kiri K A J, kanan M', 'kiri K A, kanan M J', 'kiri K M, kanan A J', 'kiri K M J, kanan A'], jawab: JAWAB, salah: 'Lihat kotak sebelum dan sesudahnya. Di antara dua kotak, hanya Pak Karto dan paling banyak satu muatan yang berpindah.', ok: 'Benar. Peta keadaannya sudah lengkap.' }),
      uji(() => petaKeadaan({ 1: ['KMJ', 'A'], 2: ['KAJ', 'M'], 3: ['KA', 'MJ'] }), [
        { teks: 'Ikuti satu jalur dari MULAI sampai SELESAI. Berapa garis yang dilewati?', opsi: [5, 6, 7, 8], benar: 7, salah: 'Pilih jalur atas atau jalur bawah, lalu hitung garisnya.', ok: 'Benar. Jalur itu melewati tujuh garis.' },
        { teks: 'Ada berapa jalur yang sama singkatnya?', opsi: [1, 2, 3], benar: 2, salah: 'Lihat bagian peta yang bercabang.', ok: 'Benar. Ada jalur atas dan jalur bawah.' },
        { teks: 'Dapatkah Pak Karto selesai dalam lima langkah?', opsi: ['Dapat, jika mendayung lebih cepat', 'Tidak dapat, karena setiap jalur melewati paling sedikit tujuh garis'], benar: 'Tidak dapat, karena setiap jalur melewati paling sedikit tujuh garis', salah: 'Peta ini memuat semua keadaan yang aman. Adakah jalan pintas?', ok: 'Benar. Peta membuktikan bahwa tidak ada cara yang lebih singkat.' },
      ]),
    ),
    tahap(
      main({ teks: 'Sekarang, perahunya memuat dua muatan selain Pak Karto. Seberangkan semua muatan dengan penyeberangan sesedikit mungkin.', muat: 2, target: 3, catat: 5, ok: 'Hebat! Dengan perahu yang lebih besar, tiga penyeberangan sudah cukup.', lebih: 'Semua muatan sudah tiba. Cara yang paling singkat memerlukan 3 penyeberangan.' }),
      uji(() => ucap(orang('Pak Karto', 'bapak', { baju: '#59a14f' }), 'Perahu ini dapat membawa dua muatan sekaligus.'), [{ teks: 'Mengapa Pak Karto tetap tidak dapat selesai dalam satu langkah?', opsi: ['Muatannya tiga, sedangkan perahu hanya memuat dua muatan', 'Sungainya terlalu lebar', 'Musang tidak mau naik perahu'], benar: 'Muatannya tiga, sedangkan perahu hanya memuat dua muatan', salah: 'Bandingkan banyak muatan dengan daya muat perahu.', ok: 'Benar. Pak Karto harus kembali untuk menjemput muatan yang tertinggal.' }]),
    ),
  ]),
};
