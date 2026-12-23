// Dua Keran atau Tiga? — SD Lanjut (10–12 tahun), simulasi antrean untuk mengambil keputusan.
// Every minute (die − 1) children arrive and each tap serves one child.

import { acak, button, dua, el, kabar, kepala, kolom, lukis, onTap, panel, ronde, tabel, tahap, tanya, uji } from './sdl-kit.js';

const DADU = [4, 5, 2, 3, 6, 1, 4, 5, 3, 3];
function hitung(dadu, keran) { let a = 0; return dadu.map((d) => { const datang = d - 1, tunggu = a + datang; a = Math.max(0, tunggu - keran); return { d, datang, tunggu, antre: a }; }); }
const DUA = hitung(DADU, 2), TIGA = hitung(DADU, 3), puncak = (h) => Math.max(...h.map((x) => x.antre));
const JENIS = ['anak_p', 'anak_l', 'anak_hijab', 'anak_l', 'anak_p'], BAJU = ['#e15759', '#4f86c6', '#59a14f', '#f28e2b', '#8e6bbf'];
const anak = (i) => kepala(JENIS[i % 5], { baju: BAJU[(i * 3) % 5], warna: '#2a9d8f' });
const dadu = (n) => el('span', { class: 'krn-dadu' }, '⚀⚁⚂⚃⚄⚅'[n - 1]);
// The washing place with the children who wait in front of it.
function tempat(keran) {
  const antre = el('div', { class: 'krn-antre' }), ket = el('small', null, 'antrean kosong');
  const k = Array.from({ length: keran }, () => el('div', { class: 'krn-keran' }, el('span', null, '🚰'), el('div')));
  const node = el('div', { class: 'krn-tempat' }, el('div', { class: 'krn-bak' }, k), el('div', { class: 'krn-garis' }, antre, ket));
  let nomor = 0;
  return { node, isi(tunggu, layani) {
    const n = Math.min(keran, layani ? tunggu : 0);
    k.forEach((x, i) => x.lastChild.replaceChildren(...(i < n ? [anak(nomor + i)] : [])));
    antre.replaceChildren(...Array.from({ length: tunggu - n }, (_, i) => anak(nomor + n + i)));
    ket.textContent = tunggu - n ? `${tunggu - n} anak mengantre` : 'antrean kosong';
    if (layani) nomor += n;
  } };
}
const tabelSim = (h, isi) => tabel(['Menit', ...h.map((_, i) => i + 1)], [['Mata dadu', ...h.map((x) => dadu(x.d))], ['Anak datang', ...h.map((x, i) => (i < isi ? x.datang : ''))], ['Menunggu', ...h.map((x, i) => (i < isi ? x.tunggu : ''))], ['Masih mengantre', ...h.map((x, i) => (i < isi ? x.antre : ''))]], 'kecil krn-tabel');

// Minute by minute: who arrives, who is served, how many still wait?
const jalankan = (keran, h, mulai, pembuka) => (wrap, ctx, next) => {
  const p = tanya(''), t = tabelSim(h, mulai), s = tempat(keran), pesan = kabar(), opsi = el('div', { class: 'sd-opsi' });
  let i = mulai, sibuk = false;
  const minta = () => {
    const x = h[i], a = i ? h[i - 1].antre : 0;
    s.isi(x.tunggu, false);
    t.isi(1, i + 1, x.datang); t.isi(2, i + 1, x.tunggu);
    p.textContent = `${i === mulai ? `${pembuka} ` : ''}Menit ${i + 1}: ${a} anak dari antrean tadi ditambah ${x.datang} anak yang datang menjadi ${x.tunggu} anak. Berapa anak yang masih mengantre setelah ${keran} keran dipakai?`;
  };
  opsi.append(...[0, 1, 2, 3, 4, 5, 6].map((n) => button(n, () => {
    if (sibuk || i === h.length) return;
    if (n !== h[i].antre) { ctx.mistake(); pesan.salah(h[i].tunggu < keran ? 'Anak yang menunggu lebih sedikit daripada kerannya. Jadi, semua anak dilayani.' : `Setiap keran melayani 1 anak. Kurangi ${h[i].tunggu} dengan ${keran}.`); return; }
    sibuk = true;
    s.isi(h[i].tunggu, true); t.isi(3, i + 1, n); ctx.sound.hop();
    pesan.info(`Benar. ${Math.min(keran, h[i].tunggu)} anak dilayani, dan ${n} anak masih mengantre.`);
    i++;
    if (i === h.length) { opsi.remove(); pesan.ok('Simulasi selesai. Bel masuk berbunyi.'); next(2600); return; }
    setTimeout(() => { if (p.isConnected) { sibuk = false; pesan.hapus(); minta(); } }, 1300);
  })));
  minta();
  wrap.append(p, s.node, t.node, opsi, pesan.node);
};

// The line chart; children tap the points for two taps.
const W = 640, X = (m) => 60 + (m - 0.5) * 57, Y = (n) => 250 - n * 32;
const garis = (h, w) => `<polyline points="${h.map((x, i) => `${X(i + 1)},${Y(x.antre)}`).join(' ')}" fill="none" stroke="${w}" stroke-width="4"/>`;
const titikDua = (m, n) => `<circle cx="${X(m)}" cy="${Y(n)}" r="8" fill="#2b5797"/>`, titikTiga = (m, n) => `<path d="M${X(m) - 7},${Y(n) - 7}l14,14m0,-14l-14,14" stroke="#c4600c" stroke-width="5"/>`;
function grafik({ duaKeran, tigaKeran, onTitik } = {}) {
  const d = lukis(W, 300, `${[0, 1, 2, 3, 4, 5, 6, 7].map((n) => `<path d="M60,${Y(n)}H630" stroke="#cbd5e1" stroke-width="1.5"/><text x="44" y="${Y(n)}" font-size="16">${n}</text>`).join('')}${DUA.map((_, i) => `<path d="M${X(i + 1)},26V250" stroke="#e2e8f0" stroke-width="1.5"/><text x="${X(i + 1)}" y="270" font-size="16">${i + 1}</text>`).join('')}<path d="M60,250H630M60,26V250" stroke="#334155" stroke-width="3"/><text x="345" y="292" font-size="16">menit</text><text transform="translate(16,140) rotate(-90)" font-size="16">anak yang mengantre</text>
    <g class="krn-isi">${duaKeran ? garis(DUA, '#2b5797') + DUA.map((x, i) => titikDua(i + 1, x.antre)).join('') : ''}${tigaKeran ? garis(TIGA, '#c4600c') + TIGA.map((x, i) => titikTiga(i + 1, x.antre)).join('') : ''}</g>${onTitik ? DUA.map((_, i) => [0, 1, 2, 3, 4, 5, 6, 7].map((n) => `<rect class="krn-sel" data-m="${i + 1}" data-n="${n}" x="${X(i + 1) - 28}" y="${Y(n) - 16}" width="56" height="32" fill="transparent"/>`).join('')).join('') : ''}`, { tinggi: 50, lebar: 56 });
  if (onTitik) d.querySelectorAll('.krn-sel').forEach((r) => onTap(r, () => onTitik(Number(r.dataset.m), Number(r.dataset.n))));
  d.tambah = (html) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; d.querySelector('.krn-isi').append(g); };
  return d;
}
const tanda = () => panel('Tanda', el('span', { class: 'krn-tanda' }, '🔵 dua keran'), el('span', { class: 'krn-tanda oranye' }, '✖ tiga keran'));
function gambarTitik(wrap, ctx, next) {
  const pesan = kabar();
  let m = 1;
  const g = grafik({ onTitik: (a, n) => {
    if (m > 10) return;
    if (a !== m) { pesan.info(`Sekarang menit ${m}. Ketuk pada garis menit ${m}.`); return; }
    if (n !== DUA[m - 1].antre) { ctx.mistake(); pesan.salah(`Pada menit ${m}, tabel menunjukkan ${DUA[m - 1].antre} anak yang masih mengantre. Titik itu menunjukkan ${n} anak.`); return; }
    g.tambah((m > 1 ? `<path d="M${X(m - 1)},${Y(DUA[m - 2].antre)}L${X(m)},${Y(n)}" stroke="#2b5797" stroke-width="4"/>` : '') + titikDua(m, n));
    ctx.sound.tap(); pesan.hapus();
    t.sel[0][m].classList.remove('sorot'); t.sel[0][m + 1]?.classList.add('sorot');
    if (++m > 10) { g.tambah(garis(TIGA, '#c4600c') + TIGA.map((x, i) => titikTiga(i + 1, x.antre)).join('')); pesan.ok('Benar. Grafik untuk tiga keran sudah ditambahkan supaya keduanya dapat dibandingkan.'); next(3200); }
  } });
  const t = tabel(['Menit', ...DUA.map((_, i) => i + 1)], [['Dua keran', ...DUA.map((x) => x.antre)]], 'kecil');
  t.sel[0][1].classList.add('sorot');
  wrap.append(tanya('Gambarlah hasil simulasi dua keran pada grafik. Ketuk titik untuk setiap menit, mulai dari menit 1.'), dua(g, tanda()), t.node, pesan.node);
}

const ULANGAN = [['Simulasi tadi', 6, 2]];
function ulangi(wrap, ctx, next) {
  const pesan = kabar(), t = tabel(['Simulasi', 'Mata dadu', 'Antrean terpanjang, dua keran', 'Antrean terpanjang, tiga keran'], [['Simulasi tadi', el('span', { class: 'krn-dadus' }, DADU.map(dadu)), ...ULANGAN[0].slice(1)], ...[2, 3, 4].map((n) => [`Ulangan ${n}`, '', '', ''])], 'kecil');
  let n = 1;
  const b = button('🎲 Ulangi dengan dadu baru', () => {
    if (n > 3) return;
    let d;
    do d = Array.from({ length: 10 }, () => acak.int(1, 6)); while (puncak(hitung(d, 2)) <= puncak(hitung(d, 3)));
    t.isi(n, 1, el('span', { class: 'krn-dadus' }, d.map(dadu))); t.isi(n, 2, puncak(hitung(d, 2))); t.isi(n, 3, puncak(hitung(d, 3)));
    ctx.sound.hop(); n++;
    if (n > 3) { b.remove(); pesan.ok('Bandingkan keempat hasil itu.'); setTimeout(() => { if (!wrap.isConnected) return; wrap.replaceChildren(); uji(t.node, SOAL5, 3000)(wrap, ctx, next); }, 2200); }
  }, 'primary');
  wrap.append(tanya('Dadu bisa kebetulan menunjukkan banyak angka kecil atau banyak angka besar. Ulangi simulasinya tiga kali dengan dadu yang baru.'), t.node, b, pesan.node);
}
const SOAL5 = [
  { teks: 'Mengapa hasil setiap ulangan berbeda?', opsi: ['Dadu menghasilkan angka acak, jadi banyak anak yang datang berbeda', 'Kerannya rusak', 'Aturan simulasinya berubah'], benar: 'Dadu menghasilkan angka acak, jadi banyak anak yang datang berbeda', salah: 'Bandingkan mata dadu pada setiap baris.', ok: 'Benar. Karena itu, satu simulasi saja belum cukup.' },
  { teks: 'Pada semua ulangan, antrean dengan tiga keran lebih pendek. Apa artinya bagi saranmu?', opsi: ['Saranku berubah menjadi dua keran', 'Aku lebih yakin menyarankan tiga keran'], benar: 'Aku lebih yakin menyarankan tiga keran', salah: 'Lihat kolom tiga keran pada setiap ulangan.', ok: 'Benar. Hasil yang sama pada beberapa ulangan bukan lagi kebetulan.' },
  { teks: 'Hal apa di tempat cuci tangan sungguhan yang tidak ada dalam aturan simulasi?', opsi: ['Ada anak yang mencuci tangan lebih lama', 'Anak datang setiap menit', 'Setiap keran melayani anak'], benar: 'Ada anak yang mencuci tangan lebih lama', salah: 'Hal itu sudah ada dalam aturan simulasi.', ok: 'Benar. Simulasi adalah tiruan yang lebih sederhana daripada kejadian sungguhan.' }];

const ATURAN = () => panel('Aturan untuk setiap menit', el('ol', { class: 'smb-buku' }, el('li', null, 'Lempar dadu. Anak yang datang adalah mata dadu dikurangi 1.'), el('li', null, 'Setiap keran melayani 1 anak.'), el('li', null, 'Catat anak yang masih mengantre.')));

export default {
  id: 'sdl-52-dua-keran',
  title: 'Dua Keran atau Tiga?',
  topic: 'Simulasi untuk mengambil keputusan',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🚰',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menjalankan simulasi antrean, lalu memberi saran kepada kepala sekolah.',
  create: ronde('sl keran', [
    uji(() => { const s = tempat(2), n = kolom(ATURAN(), s.node); n.s = s; s.isi(3, false); return n; }, (a) => [
      { teks: 'Irfan menirukan anak yang datang ke tempat cuci tangan dengan dadu. Mata dadu 6 berarti berapa anak datang?', opsi: [5, 6, 7], benar: 5, salah: 'Baca aturan nomor 1. Mata dadu dikurangi 1.', ok: 'Benar. 6 − 1 = 5 anak datang.' },
      { teks: 'Mata dadu 1 berarti berapa anak datang?', opsi: [0, 1, 2], benar: 0, salah: 'Kurangi mata dadu itu dengan 1.', ok: 'Benar. Pada menit itu, tidak ada anak yang datang.' },
      { teks: 'Ada 3 anak yang mengantre, lalu 4 anak datang. Dengan dua keran, berapa anak yang masih mengantre?', opsi: [4, 5, 7], benar: 5, salah: 'Sebanyak 7 anak menunggu, dan 2 anak dilayani.', ok: 'Benar. 3 + 4 − 2 = 5 anak.', mulai: () => a.s.isi(7, false), sesudah: () => a.s.isi(7, true) },
      { teks: 'Ada 1 anak yang mengantre, dan tidak ada anak yang datang. Apa yang terjadi dengan dua keran?', opsi: ['0 anak mengantre dan 1 keran menganggur', '1 anak mengantre dan 0 keran menganggur', '0 anak mengantre dan 2 keran menganggur'], benar: '0 anak mengantre dan 1 keran menganggur', salah: 'Anak itu dilayani oleh satu keran. Bagaimana dengan keran yang lain?', ok: 'Benar. Banyak anak yang mengantre tidak pernah kurang dari 0.', mulai: () => a.s.isi(1, false), sesudah: () => a.s.isi(1, true) }], 2600),
    tahap(jalankan(2, DUA, 2, 'Lanjutkan simulasi dengan dua keran.'), uji(() => tabelSim(DUA, 10).node, [
      { teks: 'Berapa anak pada antrean yang terpanjang?', opsi: [5, 6, 8], benar: 6, salah: 'Cari angka terbesar pada baris "Masih mengantre".', ok: 'Benar. Antrean terpanjang berisi 6 anak.' },
      { teks: 'Bel masuk berbunyi sesudah menit 10. Berapa anak yang belum sempat mencuci tangan?', opsi: [0, 2, 6], benar: 6, salah: 'Lihat baris "Masih mengantre" pada menit 10.', ok: 'Benar. Sebanyak 6 anak belum sempat mencuci tangan.' }])),
    tahap(jalankan(3, TIGA, 0, 'Sekarang, ada tiga keran. Anak yang datang tetap sama.'), uji(() => tabelSim(TIGA, 10).node, [
      { teks: 'Dengan tiga keran, berapa anak pada antrean yang terpanjang?', opsi: [1, 2, 5], benar: 2, salah: 'Cari angka terbesar pada baris "Masih mengantre".', ok: 'Benar. Sesudah menit 10, tidak ada anak yang masih mengantre.' },
      { teks: 'Mengapa Irfan memakai angka dadu yang sama untuk kedua simulasi?', opsi: ['Supaya satu-satunya perbedaan adalah banyak keran', 'Supaya dadunya tidak rusak', 'Supaya antreannya selalu sama'], benar: 'Supaya satu-satunya perbedaan adalah banyak keran', salah: 'Apa yang ingin dibandingkan oleh Irfan?', ok: 'Benar. Dengan begitu, perbandingannya adil.' }], 2800)),
    tahap(gambarTitik, uji(() => dua(grafik({ duaKeran: true, tigaKeran: true }), tanda()), [
      { teks: 'Dengan dua keran, berapa menit antreannya berisi lebih dari 3 anak?', opsi: [0, 3, 5], benar: 5, salah: 'Hitung titik biru yang berada di atas garis 3.', ok: 'Benar. Dengan tiga keran, hal itu tidak pernah terjadi.' },
      { teks: 'Saran mana yang memakai angka dari simulasi?', opsi: ['Tiga keran, karena antrean terpanjangnya hanya 2 anak', 'Tiga keran, karena terlihat lebih bagus', 'Dua keran, karena lebih murah dan antreannya kosong'], benar: 'Tiga keran, karena antrean terpanjangnya hanya 2 anak', salah: 'Saran yang baik memakai bukti yang benar dari grafik.', ok: 'Benar. Bu Laila dapat memeriksa alasan itu pada grafik.' }], 2800)),
    ulangi,
  ]),
};
