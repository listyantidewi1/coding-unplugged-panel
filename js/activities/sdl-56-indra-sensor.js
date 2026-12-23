// Indraku dan Sensor Mesin — SD Lanjut (10–12 tahun), perbedaan manusia dan komputer dalam penginderaan.
// At every post the child senses first, then opens the sensor card.

import { button, dua, el, kabar, kepala, kolom, langkah, lengkapi, lukis, panel, ronde, stepper, tabel, tahap, tanya, uji } from './sdl-kit.js';

const angka = (t) => el('span', { class: 'snr-layar' }, t);
const BENDA = [['✏️', 'panjang pensilku', 15], ['📓', 'lebar buku tulisku', 15], ['🖐️', 'panjang jengkalku', 15]];
// Estimate first, then measure; the difference is worked out from both.
function jarak(wrap, ctx, next) {
  const kira = BENDA.map((b) => stepper({ nilai: b[2], min: 1, max: 60 })), pesan = kabar(), p = tanya('Pos pertama adalah pos jarak. Siapkan pensil dan buku tulismu, tetapi jangan mengukurnya dulu. Perkirakan panjangnya dalam sentimeter dengan matamu.');
  const t = tabel(['Benda', 'Perkiraanku (cm)', 'Hasil penggaris (cm)', 'Selisih (cm)'], BENDA.map((b, i) => [`${b[0]} ${b[1]}`, kira[i].node, '', '']));
  let ukur = null;
  const b = button('Perkiraanku sudah selesai', () => {
    if (!ukur) {
      kira.forEach((k, i) => { t.isi(i, 1, k.nilai); });
      ukur = BENDA.map((x, i) => stepper({ nilai: kira[i].nilai, min: 1, max: 60, onUbah: (n) => { t.isi(i, 3, Math.abs(n - kira[i].nilai)); } }));
      ukur.forEach((u, i) => { t.isi(i, 2, u.node); t.isi(i, 3, 0); });
      p.textContent = 'Sekarang, ukur ketiga benda itu dengan penggaris. Isi hasilnya, dan selisihnya akan dihitung.';
      b.textContent = 'Aku sudah mengukur'; ctx.sound.good();
      return;
    }
    if (b.disabled) return;
    b.disabled = true; b.remove();
    ukur.forEach((u, i) => t.isi(i, 2, u.nilai));
    const total = ukur.reduce((s, u, i) => s + Math.abs(u.nilai - kira[i].nilai), 0);
    ctx.sound.good(); pesan.ok(total ? 'Perkiraan mata berbeda dari hasil penggaris. Itu wajar karena mata tidak menghasilkan angka.' : 'Semua perkiraanmu tepat. Bandingkan juga dengan perkiraan temanmu.'); next(3200);
  }, 'primary');
  wrap.append(p, t.node, b, pesan.node);
}
const KIRA = [['Syifa', 'anak_p', 50], ['Teman 1', 'anak_l', 70], ['Teman 2', 'anak_hijab', 60], ['Teman 3', 'anak_l', 55], ['Teman 4', 'anak_p', 75]];
const POS1 = () => panel('Kartu sensor pos 1: lebar meja guru', el('div', { class: 'snr-anak' }, KIRA.map(([n, j, c]) => el('div', null, kepala(j), el('b', null, n), el('span', null, `${c} cm`)))), el('div', { class: 'snr-baris' }, '📏 Sensor jarak', angka('62 cm')));

// The grey bar has one colour; only its background changes.
function batang(tutup) {
  const d = lukis(760, 300, `<defs><linearGradient id="snr-g"><stop offset="0" stop-color="#1a1a1a"/><stop offset="1" stop-color="#f0f0f0"/></linearGradient></defs><rect class="snr-latar" width="760" height="260" fill="url(#snr-g)"/><rect x="50" y="98" width="660" height="64" fill="#808080"/><g class="snr-tutup"><rect x="0" y="0" width="760" height="98" fill="#fdf6e3"/><rect x="0" y="162" width="760" height="98" fill="#fdf6e3"/><rect x="0" y="98" width="50" height="64" fill="#fdf6e3"/><rect x="710" y="98" width="50" height="64" fill="#fdf6e3"/></g><g font-size="20"><text x="100" y="282">ujung kiri</text><text x="380" y="282">tengah</text><text x="660" y="282">ujung kanan</text></g>`, { tinggi: 42, lebar: 62 });
  d.tutup = (v) => d.classList.toggle('ditutup', v);
  d.tutup(Boolean(tutup));
  return d;
}
function cahaya(wrap, ctx, next) {
  const b = batang(), pesan = kabar(), p = tanya('Pos kedua adalah pos cahaya. Lihat batang abu-abu di tengah gambar. Ujung batang mana yang tampak lebih terang di matamu?');
  const opsi = el('div', { class: 'sd-opsi' }, ['ujung kiri', 'ujung kanan', 'sama saja'].map((o) => button(o, () => {
    if (opsi.mati) return;
    opsi.mati = true; opsi.remove(); ctx.sound.tap();
    p.textContent = `Menurut matamu, jawabannya adalah ${o}. Sekarang, tutup latarnya dengan dua lembar kertas. Apa yang kamu lihat?`;
    let v = false;
    const lihat = button('Tutup latar', () => {
      v = !v; b.tutup(v); lihat.textContent = v ? 'Buka latar' : 'Tutup latar'; ctx.sound.hop();
      if (v && !lanjut.isConnected) { pesan.info('Kamu boleh membuka dan menutup latarnya beberapa kali.'); wrap.insertBefore(lanjut, pesan.node); }
    }, 'primary');
    const lanjut = button('Lanjut', () => { if (lanjut.mati) return; lanjut.mati = true; next(200); });
    wrap.insertBefore(lihat, pesan.node);
  })));
  wrap.append(p, b, opsi, pesan.node);
}
const POS2 = () => panel('Kartu sensor pos 2', el('small', null, 'Terang batang dengan skala 0 sampai 100'), ...['ujung kiri', 'tengah', 'ujung kanan'].map((n) => el('div', { class: 'snr-baris' }, `💡 ${n}`, angka('50'))));

const LOGAM = ['🔑 kunci', '🥄 sendok', '🪑 kaki kursi besi', '🚪 gagang pintu'], KAYU = ['✏️ pensil kayu', '🪵 meja kayu', '🚪 daun pintu kayu', '📏 penggaris kayu'];
function suhu(wrap, ctx, next) {
  const pesan = kabar(), p = tanya('Pos ketiga adalah pos suhu. Carilah satu benda dari logam yang sudah lama berada di ruangan ini, lalu sentuh. Benda apa yang kamu pilih?'), opsi = el('div', { class: 'sd-opsi' });
  const tahapan = [LOGAM, KAYU, ['benda dari logam', 'benda dari kayu', 'sama saja']], pilih = [];
  const isi = () => opsi.replaceChildren(...tahapan[pilih.length].map((o) => button(o, () => {
    if (opsi.mati) return;
    pilih.push(o); ctx.sound.tap();
    if (pilih.length === 1) p.textContent = 'Sekarang, sentuh satu benda dari kayu. Benda apa yang kamu pilih?';
    if (pilih.length === 2) { gambar.append(...pilih.map((x) => panel('', el('div', { class: 'snr-besar' }, x)))); p.textContent = 'Sentuh kedua benda itu sekali lagi. Benda mana yang terasa lebih dingin?'; }
    if (pilih.length === 3) { opsi.mati = true; opsi.remove(); pesan.ok(`Kulitmu merasakan: ${o}. Sekarang, bandingkan dengan sensor suhu.`); next(2600); return; }
    isi();
  })));
  const gambar = el('div', { class: 'sl-dua' });
  isi();
  wrap.append(p, gambar, opsi, pesan.node);
}
const POS3 = () => panel('Kartu sensor pos 3', el('div', { class: 'sl-dua' }, [['🔑', 'kunci dari logam', 'terasa dingin'], ['🪵', 'meja dari kayu', 'terasa biasa saja']].map(([g, n, r]) => panel(n, el('span', { class: 'sl-emoji' }, g), el('div', { class: 'snr-baris' }, '🖐️ Syifa:', el('b', null, r)), el('div', { class: 'snr-baris' }, '🌡️ Sensor suhu', angka('29 °C'))))));

const BUNYI = ['🐦 burung', '🛵 kendaraan', '👣 langkah kaki', '🗣️ orang berbicara', '🌀 kipas angin', '🍃 angin', '🪑 kursi bergeser', '🚪 pintu', '🤧 batuk', '🎵 musik', '💧 air', '❓ bunyi lain'];
function bunyi(wrap, ctx, next) {
  const pesan = kabar(), p = tanya('Pos terakhir adalah pos bunyi. Duduklah dengan tenang dan dengarkan bunyi di sekitarmu selama 30 detik.'), jam = el('div', { class: 'snr-jam' }, '30'), pilih = new Set();
  const lanjut = () => {
    if (jam.beres) return;
    jam.beres = true; ctx.sound.bell(); cepat.remove(); p.textContent = 'Waktunya habis. Ketuk paling sedikit tiga bunyi yang tadi kamu dengar.';
    const b = button('Sudah', () => { if (b.disabled) return; if (pilih.size < 3) { pesan.info('Pilih paling sedikit tiga bunyi.'); return; } b.disabled = true; pesan.ok(`Kamu mengenali ${pilih.size} bunyi beserta sumbernya. Sekarang, bandingkan dengan sensor bunyi.`); next(2600); }, 'primary');
    jam.replaceWith(el('div', { class: 'snr-bunyi' }, BUNYI.map((n) => { const k = button(n, () => { if (pilih.has(n)) pilih.delete(n); else pilih.add(n); k.classList.toggle('pilih', pilih.has(n)); ctx.sound.tap(); }); return k; })));
    wrap.insertBefore(b, pesan.node);
  };
  const mulai = button('Mulai mendengarkan', () => { if (mulai.mati) return; mulai.mati = true; mulai.replaceWith(cepat); langkah(jam, 30, 1000, (i) => { jam.textContent = 30 - i; }, lanjut); }, 'primary');
  const cepat = button('Selesai lebih cepat', lanjut);
  wrap.append(p, jam, mulai, pesan.node);
}
const GRAFIK = [[5, 32], [10, 35], [15, 70], [20, 40], [25, 55], [30, 33]];
const POS4 = () => dua(panel('Yang didengar Syifa selama 30 detik', el('div', { class: 'snr-dengar' }, ['🐦 burung berkicau', '🛵 motor lewat', '🤧 teman batuk', '👣 langkah kaki'].map((x) => el('span', null, x)))), panel('Kartu sensor pos 4: keras bunyi, skala 0 sampai 100', lukis(520, 270, `${[0, 25, 50, 75, 100].map((n) => `<path d="M50,${225 - n * 2}H510" stroke="#d5deea" stroke-width="1.5"/><text x="26" y="${225 - n * 2}" font-size="15">${n}</text>`).join('')}${GRAFIK.map(([d, n], i) => `<rect x="${72 + i * 74}" y="${225 - n * 2}" width="46" height="${n * 2}" fill="#4f86c6" stroke="#2b5797" stroke-width="1.5"/><text x="${95 + i * 74}" y="${212 - n * 2}" font-size="17">${n}</text><text x="${95 + i * 74}" y="242" font-size="15">${d}</text>`).join('')}<path d="M50,225H510" stroke="#334155" stroke-width="2.5"/><text x="280" y="261" font-size="15">detik</text>`, { tinggi: 40, lebar: 42 })));

const KERJA = [['🌡️', 'Mencatat suhu kelas setiap menit sepanjang malam', 'mesin'], ['😢', 'Mengetahui bahwa teman sedang sedih dari suaranya', 'manusia'], ['🏟️', 'Mengukur panjang lapangan sampai sentimeter', 'mesin'], ['👩', 'Mengenali suara ibu di pasar yang ramai', 'manusia'], ['💡', 'Menyalakan lampu taman tepat saat hari mulai gelap', 'mesin'], ['🌧️', 'Memutuskan apakah adik boleh bermain saat gerimis', 'manusia']];

export default {
  id: 'sdl-56-indra-sensor',
  title: 'Indraku dan Sensor Mesin',
  topic: 'Manusia dan komputer',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🌡️',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Membandingkan indra manusia dengan sensor mesin di empat pos.',
  create: ronde('sl sensor', [
    tahap(jarak, uji(POS1, [
      { teks: 'Lima anak memperkirakan lebar meja guru, lalu sensor mengukurnya. Perkiraan siapa yang paling dekat dengan hasil sensor?', opsi: KIRA.map((k) => k[0]), benar: 'Teman 2', salah: 'Cari angka yang paling dekat dengan 62.', ok: 'Benar. Selisihnya hanya 2 cm.' },
      { teks: 'Berapa selisih perkiraan terkecil dan perkiraan terbesar?', opsi: ['12 cm', '20 cm', '25 cm'], benar: '25 cm', salah: 'Perkiraan terkecil adalah 50 cm. Cari perkiraan terbesar.', ok: 'Benar. 75 − 50 = 25 cm.' },
      { teks: 'Mengapa perkiraan kelima anak itu berbeda-beda?', opsi: ['Setiap anak mengira-ngira dari pengalamannya', 'Lebar mejanya berubah-ubah', 'Sensornya rusak'], benar: 'Setiap anak mengira-ngira dari pengalamannya', salah: 'Mejanya sama. Apa yang berbeda?', ok: 'Benar. Sensor mengukur dengan cara yang sama setiap kali.' }], 2800)),
    tahap(cahaya, uji(() => dua(batang(), POS2()), [
      { teks: 'Apa yang ditemukan sensor cahaya pada ketiga bagian batang itu?', opsi: ['Ujung kiri lebih terang', 'Ketiga bagian sama terang', 'Ujung kanan lebih terang'], benar: 'Ketiga bagian sama terang', salah: 'Bandingkan ketiga angka pada kartu sensor.', ok: 'Benar. Angkanya selalu 50.' },
      { teks: 'Bagi banyak orang, ujung kiri tampak lebih terang. Mengapa mata memberi hasil yang berbeda dari sensor?', opsi: ['Mata membandingkan batang dengan latar di sekitarnya', 'Mata tidak dapat melihat warna abu-abu', 'Sensor salah membaca angka'], benar: 'Mata membandingkan batang dengan latar di sekitarnya', salah: 'Ingat perbedaannya saat latar batang ditutup.', ok: 'Benar. Sensor hanya mengukur bagian yang ditunjuknya.' }], 2800)),
    tahap(suhu, uji(POS3, [
      { teks: 'Menurut sensor, bagaimana suhu kunci dan suhu meja?', opsi: ['Kunci lebih dingin', 'Suhunya sama', 'Meja lebih dingin'], benar: 'Suhunya sama', salah: 'Baca angka pada kedua sensor suhu.', ok: 'Benar. Keduanya bersuhu 29 °C.' },
      { teks: 'Logam adalah penghantar panas yang baik. Mengapa kunci terasa lebih dingin, padahal suhunya sama?', opsi: ['Panas tangan cepat berpindah ke logam', 'Kunci disimpan di lemari es', 'Kayu selalu lebih panas daripada logam'], benar: 'Panas tangan cepat berpindah ke logam', salah: 'Kulit merasakan panas yang keluar dari tangan. Ke benda mana panas itu lebih cepat berpindah?', ok: 'Benar. Kulit merasakan perpindahan panas, bukan suhu bendanya.' }], 2800)),
    tahap(bunyi, uji(POS4, [
      { teks: 'Pada detik ke berapa sensor bunyi menampilkan angka terbesar?', opsi: [10, 15, 25], benar: 15, salah: 'Cari batang yang paling tinggi.', ok: 'Benar. Angkanya 70 pada detik ke-15.' },
      { teks: 'Bunyi mana yang paling mungkin menghasilkan angka terbesar itu?', opsi: ['burung berkicau', 'motor lewat', 'langkah kaki'], benar: 'motor lewat', salah: 'Bunyi mana yang biasanya paling keras?', ok: 'Benar. Namun, sensor sendiri tidak dapat memastikannya.' },
      { teks: 'Apa yang diketahui Syifa, tetapi tidak diketahui sensor?', opsi: ['Sumber setiap bunyi', 'Keras bunyi dalam angka', 'Waktu setiap bunyi dalam detik'], benar: 'Sumber setiap bunyi', salah: 'Hal itu tercatat pada kartu sensor.', ok: 'Benar. Syifa mengenali bunyi itu, sedangkan sensor hanya mengukur kerasnya.' },
      { teks: 'Apa yang dicatat sensor, tetapi sulit dicatat Syifa?', opsi: ['Keras bunyi dalam angka setiap 5 detik', 'Siapa yang batuk', 'Burung yang berkicau'], benar: 'Keras bunyi dalam angka setiap 5 detik', salah: 'Syifa dapat mengetahui hal itu dengan mudah.', ok: 'Benar. Sensor dapat melakukannya sepanjang hari tanpa lelah.' }], 2800)),
    tahap(
      lengkapi({ teks: 'Setiap pekerjaan ini memerlukan indra atau sensor. Siapa yang lebih cocok mengerjakannya, manusia atau mesin?', adegan: () => tabel(null, KERJA.map(([g, t], i) => [g, t, `?${i}`])).node, opsi: ['manusia', 'mesin'], jawab: Object.fromEntries(KERJA.map((k, i) => [i, k[2]])), salah: 'Mesin cocok untuk mengukur dengan angka terus-menerus. Manusia cocok untuk memahami arti dan mengambil keputusan.', ok: 'Benar. Setiap pihak memiliki kelebihannya.' }),
      uji(() => tabel(null, KERJA.map((k) => k)).node, [
        { teks: 'Mengapa mesin lebih cocok untuk mencatat suhu sepanjang malam?', opsi: ['Mesin tidak mengantuk dan selalu mengukur dengan cara yang sama', 'Mesin menyukai udara malam', 'Mesin memahami perasaan orang'], benar: 'Mesin tidak mengantuk dan selalu mengukur dengan cara yang sama', salah: 'Pikirkan kesulitan manusia jika harus mencatat setiap menit.', ok: 'Benar. Pekerjaan yang berulang cocok untuk mesin.' },
        { teks: 'Seorang murid demam. Pembagian tugas mana yang paling baik?', opsi: ['Termometer mengukur suhunya, lalu guru memutuskan langkah berikutnya', 'Termometer memutuskan murid itu boleh pulang', 'Guru menebak suhunya dengan tangan saja'], benar: 'Termometer mengukur suhunya, lalu guru memutuskan langkah berikutnya', salah: 'Manusia dan mesin sama-sama memiliki tugas yang cocok.', ok: 'Benar. Sensor memberi angka, dan manusia memahami artinya.' }], 2800)),
  ]),
};
