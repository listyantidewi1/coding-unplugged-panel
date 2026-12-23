// Besok Es Laris? — SD Lanjut (10–12 tahun), memperkirakan dari data dan akibat data keliru.
// Points on a grid, a line whose two ends can be moved, and a wrong record.

import { acak, adu, button, dua, el, kabar, kolom, lengkapi, lukis, onTap, panel, ronde, simpanan, stepper, tabel, tahap, tanya, uji } from './sdl-kit.js';

const HARI = [[30, 35], [27, 25], [32, 50], [28, 35], [26, 20], [33, 55], [29, 35], [31, 50]];
const CATATAN = (sorot) => { const t = tabel(['Hari ke-', ...HARI.map((_, i) => i + 1)], [['🌡️ Suhu siang (°C)', ...HARI.map((h) => h[0])], ['🍡 Es terjual (batang)', ...HARI.map((h) => h[1])]]); if (sorot !== undefined) t.sel.forEach((b) => b[sorot + 1].classList.add('sorot')); return t; };
const X = (s) => 70 + (s - 25) * 56, Y = (n) => 330 - n * 4.4;
const nilai = ([a, b], s) => a + ((b - a) * (s - 25)) / 10;
// The height of the line at a temperature; g holds its values at 25 and 35.
const jauh = (titik, g) => titik.reduce((t, [s, n]) => t + Math.abs(nilai(g, s) - n), 0) / titik.length;

function grafik({ titik = [], nama, onPetak, garis, onGaris, tinggi = 50, lebar = 58 } = {}) {
  const d = lukis(660, 390, `<rect x="70" y="22" width="560" height="308" fill="#fffdf0"/>${Array.from({ length: 15 }, (_, i) => `<path d="M70,${Y(i * 5)}H630" stroke="${i % 2 ? '#eee6c4' : '#d8c98a'}" stroke-width="1.5"/>${i % 2 ? '' : `<text x="50" y="${Y(i * 5)}" font-size="16">${i * 5}</text>`}`).join('')}${Array.from({ length: 11 }, (_, i) => `<path d="M${X(25 + i)},22V330" stroke="#d8c98a" stroke-width="1.5"/><text x="${X(25 + i)}" y="348" font-size="16">${25 + i}</text>`).join('')}<path d="M70,18V330H636" stroke="#334155" stroke-width="3" fill="none"/><text x="350" y="374" font-size="17">Suhu siang (°C)</text><text transform="translate(18,176) rotate(-90)" font-size="17">Es terjual (batang)</text><g class="esl-garis"></g><g class="esl-titik"></g>${onPetak ? Array.from({ length: 11 }, (_, i) => Array.from({ length: 15 }, (_, j) => `<rect class="esl-sel" data-s="${25 + i}" data-n="${j * 5}" x="${X(25 + i) - 28}" y="${Y(j * 5) - 11}" width="56" height="22" fill="transparent"/>`).join('')).join('') : ''}`, { tinggi, lebar });
  const g = d.querySelector('.esl-garis'), tt = d.querySelector('.esl-titik');
  const svg = (html) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = html; return e; };
  d.titik = (s, n, label, w = '#1e3a5f') => tt.append(svg(`<circle cx="${X(s)}" cy="${Y(n)}" r="7.5" fill="${w}" stroke="#fff" stroke-width="1.5"/>${label ? `<text x="${X(s)}" y="${Y(n) - 17}" font-size="16">${label}</text>` : ''}`));
  // extra: a second, dashed line for comparison.
  d.garis = ([a, b], w = '#c62828', putus = false, ganti = true) => { if (ganti) g.replaceChildren(); g.append(svg(`<path d="M${X(25)},${Y(a)}L${X(35)},${Y(b)}" stroke="${w}" stroke-width="4.5" ${putus ? 'stroke-dasharray="10 8"' : ''} fill="none"/>`)); };
  d.tegak = (s, n) => g.append(svg(`<path d="M${X(s)},330V${Y(n)}H70" stroke="#15803d" stroke-width="3" stroke-dasharray="6 6" fill="none"/>`));
  titik.forEach(([s, n], i) => d.titik(s, n, nama?.(i)));
  if (garis) d.garis(garis);
  if (onPetak) d.querySelectorAll('.esl-sel').forEach((r) => onTap(r, () => onPetak(Number(r.dataset.s), Number(r.dataset.n))));
  if (onGaris) {
    const kini = garis.slice(), pegang = [25, 35].map((s, i) => { const h = svg(`<circle class="esl-pegang" r="17" fill="#c62828" stroke="#fff" stroke-width="3"/><path d="M-5,-4L0,-9L5,-4M-5,4L0,9L5,4" stroke="#fff" stroke-width="2.5" fill="none"/>`); h.setAttribute('class', 'esl-ujung'); d.firstElementChild.append(h); h.addEventListener('pointerdown', (e) => { if (d.mati) return; e.preventDefault(); h.setPointerCapture(e.pointerId); h.geser = true; }); h.addEventListener('pointermove', (e) => { if (!h.geser || d.mati) return; const r = d.firstElementChild.getBoundingClientRect(); d.atur(i, (330 - ((e.clientY - r.top) / r.height) * 390) / 4.4); }); ['pointerup', 'pointercancel'].forEach((n) => h.addEventListener(n, () => { h.geser = false; })); return h; });
    const gambar = () => { d.garis(kini); pegang.forEach((h, i) => { h.setAttribute('transform', `translate(${X(i ? 35 : 25)},${Y(kini[i])})`); }); };
    d.atur = (i, v) => { const b = Math.min(70, Math.max(0, Math.round(v))); if (b === kini[i]) return; kini[i] = b; gambar(); onGaris(kini, i); };
    d.kini = kini;
    d.lepas = () => { d.mati = true; pegang.forEach((h) => h.remove()); };
    gambar();
  }
  return d;
}
// The chart with a movable line and two steppers for the ends.
function penggaris(titik, awal, onUbah, ukuran) {
  let g;
  const st = [0, 1].map((i) => stepper({ nilai: awal[i], min: 0, max: 70, langkah: 5, label: i ? 'ujung kanan' : 'ujung kiri', onUbah: (v) => g.atur(i, v) }));
  g = grafik({ titik, garis: awal, ...ukuran, onGaris: (k, i) => { st[i].nilai = k[i]; onUbah?.(); } });
  return { g, st, node: kolom(g, el('div', { class: 'esl-atur' }, st[0].node, st[1].node)) };
}

const gambarTitik = ({ teks, daftar, mulai, sesudah }) => (wrap, ctx, next) => {
  const pesan = kabar();
  let i = mulai;
  const kini = () => daftar[i], t = CATATAN(mulai < 8 ? mulai : undefined), p = tanya('');
  const tulis = () => { p.textContent = `${i === mulai ? `${teks} ` : ''}Ketuk titik untuk hari ke-${i + 1}, yaitu suhu ${kini()[0]} °C dan ${kini()[1]} batang.`; };
  const g = grafik({ titik: daftar.slice(0, mulai), nama: (x) => (mulai < 8 ? `ke-${x + 1}` : ''), onPetak: (s, n) => {
    if (i === daftar.length) return;
    if (s !== kini()[0] || n !== kini()[1]) { ctx.mistake(); pesan.salah(`Titik itu menunjukkan suhu ${s} °C dan ${n} batang. Cari suhunya pada garis mendatar, lalu banyak esnya pada garis tegak.`); return; }
    g.titik(s, n, `ke-${i + 1}`, mulai < 8 ? undefined : '#c62828'); ctx.sound.tap(); pesan.hapus();
    t.sel.forEach((b) => { b[i + 1]?.classList.remove('sorot'); b[i + 2]?.classList.add('sorot'); });
    if (++i === daftar.length) { pesan.ok(sesudah); next(2400); } else tulis();
  } });
  tulis();
  wrap.append(p, g, mulai < 8 ? t.node : panel('Catatan hari ke-9, ditulis oleh adik Rahma', el('b', null, 'Suhu siang 34 °C, es terjual 15 batang')), pesan.node);
};

// Three small charts with the same points.
const ENAM = [[25, 14], [26.6, 20], [28.4, 34], [30, 36], [31.8, 52], [33.6, 56]];
const KECIL = [['A', [24, 74]], ['B', [10, 66]], ['C', [15, 36]]];
const tigaGaris = () => el('div', { class: 'sl-dua' }, KECIL.map(([h, [a, b]]) => panel(`Garis ${h}`, lukis(240, 190, `<rect width="240" height="190" fill="#fff"/><path d="M24,10V170H230" stroke="#334155" stroke-width="3" fill="none"/><path d="M34,${165 - a * 2}L224,${165 - b * 2}" stroke="#c62828" stroke-width="4"/>${ENAM.map(([s, n]) => `<circle cx="${44 + (s - 25) * 19}" cy="${165 - n * 2}" r="6" fill="#1e3a5f"/>`).join('')}`, { tinggi: 26, lebar: 24 }))));

const garisku = simpanan([15, 65]);
function tarik(wrap, ctx, next) {
  const pesan = kabar(), r = penggaris(HARI, [45, 45], () => pesan.hapus());
  const b = button('Ini garis perkiraanku', () => {
    if (b.disabled) return;
    const g = r.g.kini, m = jauh(HARI, g), atas = HARI.filter(([s, n]) => n > nilai(g, s)).length;
    if (m > 5) { ctx.mistake(); pesan.salah(g[1] <= g[0] ? 'Titik-titiknya makin naik ke kanan. Garismu juga harus naik ke kanan.' : atas >= 6 ? 'Sebagian besar titik masih berada di atas garismu. Naikkan garisnya.' : atas <= 2 ? 'Sebagian besar titik masih berada di bawah garismu. Turunkan garisnya.' : 'Garismu belum mengikuti arah titik-titik. Ubah tinggi kedua ujungnya.'); return; }
    b.disabled = true; b.remove(); garisku.taruh(ctx, g.slice()); r.g.lepas(); r.st.forEach((s) => { s.mati = true; });
    ctx.sound.good();
    const h = Math.round(nilai(g, 34));
    r.g.tegak(34, h);
    pesan.ok(`Garismu dekat dengan semua titik. Jika besok suhunya 34 °C, garismu memperkirakan sekitar ${h} batang.`); next(4200);
  }, 'primary');
  wrap.append(tanya('Buat garis perkiraan untuk data Rahma. Geser kedua ujung garis sampai garis itu melewati bagian tengah titik-titik. Usahakan titik di atas dan di bawahnya kira-kira sama banyak.'), r.node, b, pesan.node);
}
const LAMA = [15, 65], BARU = [25, 45], SEMBILAN = [...HARI, [34, 15]];
const duaGaris = () => { const g = grafik({ titik: SEMBILAN, nama: (i) => (i === 8 ? 'hari ke-9' : ''), garis: LAMA }); g.garis(BARU, '#7c3aed', true, false); return dua(g, panel('Tanda', el('b', { style: { color: '#c62828' } }, '━ garis lama'), el('b', { style: { color: '#7c3aed' } }, '╍ garis baru'))); };
function geser(wrap, ctx, next) {
  const pesan = kabar(), g = grafik({ titik: SEMBILAN, nama: (i) => (i === 8 ? 'hari ke-9' : ''), garis: LAMA }), ket = el('p', { class: 'esl-ket' }, 'Pada 35 °C, garis itu menunjukkan 65 batang.');
  const b = button('▶ Hitung garis baru', () => {
    if (b.disabled) return;
    b.disabled = true; b.remove();
    let i = 0;
    (function maju() { if (!g.isConnected) return; i++; const k = LAMA.map((v, x) => v + ((BARU[x] - v) * i) / 20); g.garis(k); ket.textContent = `Pada 35 °C, garis itu menunjukkan ${Math.round(k[1])} batang.`; if (i < 20) { setTimeout(maju, 70); return; } ctx.sound.hop(); pesan.info('Satu titik yang keliru menarik garisnya ke bawah.'); next(3200); }());
  }, 'primary');
  wrap.append(tanya('Komputer menghitung lagi garis yang paling dekat dengan sembilan titik. Lihat akibat satu titik yang janggal itu.'), g, ket, b, pesan.node);
}
const KARTU = [['Kartu A, hari ke-10', '🌧️', 'Hujan deras saat jam pulang sekolah', '33 °C', '20 batang'], ['Kartu B, hari ke-11', '🏐', 'Ada lomba voli di lapangan', '31 °C', '90 batang'], ['Kartu C, hari ke-12', '☁️', 'Mendung sepanjang hari', '22 °C', 'belum tahu']];
const kartu = (...i) => el('div', { class: 'sl-dua' }, i.map((x) => { const [j, g, k, s, n] = KARTU[x]; return panel(j, el('span', { class: 'sl-emoji' }, g), el('b', { class: 'esl-kejadian' }, k), tabel(null, [['Suhu siang', s], ['Es terjual', n]]).node); }));

const TEMA = [['Es kelapa', 1], ['Es teh', 1], ['Es buah', 1]];
const aduGaris = adu('laris', {
  teks: ({ nama }) => `Titik-titik ini adalah data penjualan ${nama}. Setiap tim menggeser kedua ujung garisnya. Garis yang paling dekat dengan semua titik menang.`,
  baru: (ctx, babak) => { const a = acak.int(5, 25), b = acak.int(45, 65), t = []; for (const s of acak.shuffle([25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35]).slice(0, 8)) t.push([s, Math.min(70, Math.max(0, Math.round((nilai([a, b], s) + acak.int(-9, 9)) / 5) * 5))]); return { nama: TEMA[babak % 3][0].toLowerCase(), titik: t }; },
  sisi({ titik }, i, siap) {
    const r = penggaris(titik, [35, 35], null, { tinggi: 44, lebar: 42 });
    const b = button('Garis kami siap', () => { b.remove(); r.g.lepas(); r.st.forEach((s) => { s.mati = true; }); siap(r.g.kini.slice()); }, 'primary');
    return kolom(r.node, b);
  },
  banding(a, b, { titik }) {
    const m = [a, b].map((g) => Math.round(jauh(titik, g) * 10) / 10), t = m.map((x) => String(x).replace('.', ','));
    return { poin: [m[0] <= m[1] ? 1 : 0, m[1] <= m[0] ? 1 : 0], pesan: `Jarak rata-rata titik ke garis Tim 1 adalah ${t[0]} batang, sedangkan Tim 2 ${t[1]} batang. ${m[0] === m[1] ? 'Kedua garis sama baiknya.' : `Garis Tim ${m[0] < m[1] ? 1 : 2} lebih dekat.`}` };
  },
  ulang: '🔁 Data baru',
});

export default {
  id: 'sdl-57-es-laris',
  title: 'Besok Es Laris?',
  topic: 'Memperkirakan dari data',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🍡',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menggambar titik data, menarik garis perkiraan, dan memeriksa data yang keliru.',
  extraModes: [{ id: 'adu-garis', icon: '📈', label: 'Adu Garis Perkiraan', desc: 'Dua tim menarik garis untuk titik data yang sama. Tim yang garisnya paling dekat dengan semua titik mendapat poin.', create: aduGaris }],
  create: ronde('sl laris', [
    uji(() => CATATAN().node, [
      { teks: 'Rahma mencatat suhu siang dan banyak es lilin yang terjual selama delapan hari. Hari terpanas adalah hari ke berapa?', opsi: [3, 5, 6, 8], benar: 6, salah: 'Cari angka terbesar pada baris suhu siang.', ok: 'Benar. Suhunya 33 °C, dan es yang terjual 55 batang.' },
      { teks: 'Berapa batang es yang terjual pada hari yang paling sejuk?', opsi: [20, 25, 35], benar: 20, salah: 'Cari suhu yang paling rendah, lalu lihat angka di bawahnya.', ok: 'Benar. Pada hari ke-5, suhunya hanya 26 °C.' },
      { teks: 'Apa hubungan antara suhu siang dan banyak es yang terjual?', opsi: ['Makin panas, makin banyak es yang terjual', 'Makin panas, makin sedikit es yang terjual', 'Tidak ada hubungannya'], benar: 'Makin panas, makin banyak es yang terjual', salah: 'Bandingkan hari ke-5 dan hari ke-6.', ok: 'Benar. Pola inilah yang akan dipakai untuk memperkirakan.' },
      { teks: 'Pada hari ke-1, 4, dan 7, es yang terjual sama banyak. Apakah suhunya juga sama?', opsi: ['Ya, suhunya sama', 'Tidak, suhunya berbeda'], benar: 'Tidak, suhunya berbeda', salah: 'Lihat suhu pada ketiga hari itu.', ok: 'Benar. Data dari kejadian nyata memang tidak selalu rapi.' }], 2800),
    tahap(gambarTitik({ teks: 'Setiap catatan dapat digambar sebagai satu titik. Tiga titik sudah digambar sebagai contoh.', daftar: HARI, mulai: 3, sesudah: 'Benar. Kedelapan catatan sudah menjadi titik.' }),
      uji(() => grafik({ titik: HARI }), [{ teks: 'Dari kiri ke kanan, bagaimana letak titik-titik itu?', opsi: ['Makin naik', 'Makin turun', 'Tetap sama tinggi'], benar: 'Makin naik', salah: 'Bandingkan titik paling kiri dan titik paling kanan.', ok: 'Benar. Polanya sekarang terlihat lebih jelas daripada pada tabel.' }])),
    tahap(uji(tigaGaris, [{ teks: 'Komputer mencari satu garis lurus yang paling dekat dengan semua titik. Garis itu disebut garis perkiraan. Garis mana yang paling baik untuk enam titik ini?', opsi: ['A', 'B', 'C'], benar: 'B', salah: 'Pada garis itu, banyak titik berada jauh dari garisnya.', ok: 'Benar. Sebagian titik berada sedikit di atas garis B, dan sebagian sedikit di bawahnya.' }]),
      tarik,
      uji((ctx) => grafik({ titik: HARI, garis: garisku.ambil(ctx) }), [{ teks: 'Garismu mungkin sedikit berbeda dari garis temanmu. Mengapa hal itu wajar?', opsi: ['Letaknya diperkirakan dengan mata', 'Data setiap anak berbeda', 'Salah satu garis pasti keliru'], benar: 'Letaknya diperkirakan dengan mata', salah: 'Kalian memakai titik yang sama. Apa yang berbeda?', ok: 'Benar. Semua garis yang dekat dengan titik-titik itu memberi perkiraan yang mirip.' }], 2800)),
    tahap(gambarTitik({ teks: 'Pada hari ke-9, adik Rahma yang mencatat.', daftar: SEMBILAN, mulai: 8, sesudah: 'Titiknya sudah digambar. Perhatikan letaknya.' }),
      uji(() => grafik({ titik: SEMBILAN, nama: (i) => (i === 8 ? 'hari ke-9' : '') }), [{ teks: 'Apa yang janggal pada titik hari ke-9?', opsi: ['Harinya sangat panas, tetapi es yang terjual sangat sedikit', 'Suhunya paling rendah', 'Es yang terjual paling banyak'], benar: 'Harinya sangat panas, tetapi es yang terjual sangat sedikit', salah: 'Bandingkan titik itu dengan titik hari ke-6 yang suhunya hampir sama.', ok: 'Benar. Titik itu jauh di bawah titik lain.' }]),
      geser,
      lengkapi({ teks: 'Bandingkan kedua garis pada suhu 35 °C. Berapa batang es yang ditunjukkan setiap garis?', adegan: () => { const d = duaGaris(); d.lastElementChild.append(tabel(null, [['garis lama', '?0'], ['garis baru', '?1']]).node); return d; }, opsi: [15, 25, 45, 55, 65], jawab: { 0: 65, 1: 45 }, salah: 'Lihat tinggi ujung kanan setiap garis pada suhu 35 °C.', ok: 'Benar. Perkiraannya turun 20 batang.' }),
      uji(() => panel('Kata Pak Hamid', el('b', { class: 'esl-kejadian' }, 'Hari itu aku membawa 75 batang es. Saat pulang, masih tersisa 15 batang.')), [
        { teks: 'Apa akibatnya jika Pak Hamid mengikuti garis baru pada hari yang sangat panas?', opsi: ['Ia membawa es terlalu sedikit', 'Ia membawa es terlalu banyak', 'Tidak ada akibatnya'], benar: 'Ia membawa es terlalu sedikit', salah: 'Garis baru lebih rendah daripada garis lama pada suhu yang tinggi.', ok: 'Benar. Sekitar 20 pembeli tidak memperoleh es.' },
        { teks: 'Berapa batang es yang sebenarnya terjual pada hari ke-9?', opsi: [15, 60, 75], benar: 60, salah: 'Kurangi es yang dibawa dengan es yang tersisa.', ok: 'Benar. 75 − 15 = 60 batang.' },
        { teks: 'Kesalahan apa yang dibuat adik Rahma?', opsi: ['Ia menulis sisa es, bukan es yang terjual', 'Ia salah membaca suhu', 'Ia lupa menulis catatan'], benar: 'Ia menulis sisa es, bukan es yang terjual', salah: 'Bandingkan angka 15 pada catatan dengan kata-kata Pak Hamid.', ok: 'Benar. Karena itu, data harus diperiksa sebelum dipakai komputer.' }], 2800)),
    uji(() => { const n = el('div', { class: 'sl-dua' }); n.atur = (...i) => n.replaceChildren(grafik({ titik: HARI, garis: LAMA, tinggi: 36, lebar: 44 }), kartu(...i)); n.atur(0, 1); return n; }, (a) => [
      { teks: 'Catatan pada kedua kartu ini benar. Menurut garis perkiraan, berapa batang es yang seharusnya terjual pada kartu A?', opsi: [20, 55, 70], benar: 55, salah: 'Cari suhu 33 °C pada garis mendatar, lalu lihat tinggi garisnya.', ok: 'Benar. Namun, es yang terjual hanya 20 batang.' },
      { teks: 'Menurut garis perkiraan, berapa batang es yang seharusnya terjual pada kartu B?', opsi: [30, 45, 90], benar: 45, salah: 'Cari suhu 31 °C pada garis mendatar, lalu lihat tinggi garisnya.', ok: 'Benar. Namun, es yang terjual 90 batang.' },
      { teks: 'Mengapa penjualan pada kedua hari itu jauh berbeda dari perkiraan?', opsi: ['Ada penyebab lain selain suhu, yaitu hujan dan lomba', 'Rahma salah mencatat', 'Termometernya rusak'], benar: 'Ada penyebab lain selain suhu, yaitu hujan dan lomba', salah: 'Baca kejadian yang tertulis pada kedua kartu. Angkanya sudah diperiksa dan benar.', ok: 'Benar. Garis itu hanya memakai suhu.' },
      { teks: 'Bolehkah garis itu dipakai untuk kartu C?', opsi: ['Boleh, karena garisnya dapat dipanjangkan', 'Belum dapat dipercaya, karena tidak ada data pada suhu serendah itu'], benar: 'Belum dapat dipercaya, karena tidak ada data pada suhu serendah itu', salah: 'Suhu terendah pada data Rahma adalah 26 °C.', ok: 'Benar. Perkiraan hanya dapat dipercaya di sekitar data yang ada.', mulai: () => a.atur(2) },
      { teks: 'Hal apa yang sebaiknya juga dicatat Rahma supaya perkiraannya makin baik?', opsi: ['Hujan atau tidak dan ada acara atau tidak', 'Warna baju pembeli', 'Nama gerobak Pak Hamid'], benar: 'Hujan atau tidak dan ada acara atau tidak', salah: 'Pilih hal yang dapat mengubah banyak pembeli.', ok: 'Benar. Kedua hal itu terbukti mengubah banyak pembeli.', mulai: () => a.atur(0, 1) }], 2800),
  ]),
};
