// Kelasku Menjadi Komputer — SD Lanjut (10–12 tahun), lima bagian komputer.
// A diagram of the parts lights up while a command travels through it.

import { acak, button, dua, duaTim, el, kabar, kolom, langkah, lengkapi, lubang, lukis, onTap, panel, ronde, tabel, tahap, tanya, uji } from './sdl-kit.js';

const B = { ketik: ['papan ketik', '⌨️', '#dcebfb', '#2b5797'], prosesor: ['prosesor', '⚙️', '#ffefb8', '#b8860b'], memori: ['memori', '📝', '#fdecec', '#b03a3a'], simpan: ['penyimpanan', '📒', '#e0f2dc', '#3f7a32'], layar: ['layar', '🖥️', '#efe6f7', '#5e4590'] };
const NAMA = Object.values(B).map((x) => x[0]);
const LETAK = { ketik: [250, 60], prosesor: [470, 60], layar: [690, 60], memori: [360, 190], simpan: [580, 190] };

// The diagram; nyala(id) lights a part, isi(id, text) writes on it.
function bagan({ tinggi = 38, lebar = 74, onBagian } = {}) {
  const kotak = Object.entries(LETAK).map(([k, [x, y]]) => `<g class="kom-kotak" data-k="${k}" transform="translate(${x},${y})"><rect x="-85" y="-40" width="170" height="80" rx="12" fill="${B[k][2]}" stroke="${B[k][3]}" stroke-width="3"/><text y="-16" font-size="24">${B[k][1]}</text><text y="8" font-size="17">${B[k][0]}</text><text class="kom-isi" y="28" font-size="15" style="fill:#b91c1c"></text></g>`).join('');
  const d = lukis(800, 250, `<g fill="none" stroke="#5a6478" stroke-width="4"><path d="M95,60h60M335,60h45M555,60h45"/><path d="M440,103L400,147M500,103L545,147"/></g>
    <g fill="#5a6478"><path d="M165,60l-14,-8v16ZM385,60l-14,-8v16ZM605,60l-14,-8v16ZM393,154l4,-16l11,10ZM447,96l-15,7l11,9ZM552,154l-15,-6l10,-11ZM493,96l5,15l10,-10Z"/></g>
    <text x="55" y="48" font-size="38">🧒</text><text x="55" y="82" font-size="16">pengguna</text>${kotak}`, { cls: `kom-bagan ${onBagian ? 'pilih' : ''}`, tinggi, lebar });
  const g = (k) => d.querySelector(`[data-k=${k}]`);
  if (onBagian) Object.keys(B).forEach((k) => onTap(g(k), () => onBagian(k)));
  d.nyala = (...ids) => d.querySelectorAll('.kom-kotak').forEach((x) => x.classList.toggle('nyala', ids.includes(x.dataset.k)));
  d.tulis = (k, t) => { g(k).querySelector('.kom-isi').textContent = t; };
  d.mati = (k) => g(k).classList.add('mati');
  return d;
}
// Plays [part or parts, part to write on, text] one after another.
const mainkan = (b, urutan, sound, done, ms = 1100) => langkah(b, urutan.length + 1, ms, (i) => { if (i === urutan.length) { b.nyala(); return; } const [k, di, t] = urutan[i]; b.nyala(...[k].flat()); if (di) b.tulis(di, t); sound.tap(); }, done);

const KEJADIAN = ['Farah menekan huruf P.', 'Angka 12 dan angka 9 dijumlahkan.', 'Hasil hitungan terlihat oleh Farah.', 'Gambar Kevin tetap ada setelah komputer dimatikan.', 'Pantun yang sedang diketik dicatat untuk sementara.'];
const ALAT = [['🖱️', 'tetikus', 'masukan'], ['🎤', 'mikrofon', 'masukan'], ['🔊', 'pengeras suara', 'keluaran'], ['🖨️', 'pencetak', 'keluaran']];
const KARTU = [['A', 'Prosesor menjumlahkan kedua angka, lalu mencatat hasilnya di memori.'], ['B', 'Papan ketik mengirim ketikan 12 + 9 ke prosesor.'], ['C', 'Layar menampilkan hasil dari prosesor.'], ['D', 'Prosesor mencatat angka 12 dan angka 9 di memori.']];
const LAPORAN = [['A', 'Komputer sudah menghitung, tetapi pengguna tidak melihat hasilnya.'], ['B', 'Tombol sudah ditekan, tetapi tidak ada ketikan yang sampai ke prosesor.'], ['C', 'Tugas kemarin tidak dapat dibuka. Tugas hari ini tidak dapat disimpan.'], ['D', 'Ketikan sudah sampai, tetapi tidak ada yang menghitungnya.'], ['E', 'Prosesor menerima angka, tetapi tidak ada tempat untuk mencatatnya.']];

const PANTUN = [['Farah mengetik dua baris pantun.', '2 baris', 'kosong'], ['Farah menekan tombol Simpan.'], ['Farah mengetik dua baris lagi.'], ['⚡ Listrik padam.'], ['Komputer menyala lagi, lalu Farah membuka berkasnya.']];
const tabelPantun = (isi) => tabel(['', 'Kejadian', '📝 Isi memori', '📒 Isi penyimpanan'], PANTUN.map(([t, a, b], i) => [i + 1, t, a ?? (isi ? isi[i][0] : `?${i}m`), b ?? (isi ? isi[i][1] : `?${i}s`)]), 'kecil kom-pantun');
const ISI = [['2 baris', 'kosong'], ['2 baris', '2 baris'], ['4 baris', '2 baris'], ['kosong', '2 baris'], ['2 baris', '2 baris']];

const HAL = { p1: 'mencatat angka 7 dan 6 di memori', p2: 'mengalikan kedua angka, lalu mencatat 42 di memori', l: 'menampilkan angka 42', s: 'menyimpan angka 42' };
const barisHal = [['prosesor', HAL.p1], ['prosesor', HAL.p2], ['layar', HAL.l], ['penyimpanan', HAL.s]];
const cekHal = (n) => {
  const salah = [];
  const mau = n['4h'] === HAL.s ? [barisHal[0], barisHal[1], barisHal[3], barisHal[2]] : barisHal;
  mau.forEach(([b, h], i) => { if (n[`${i + 2}b`] !== b) salah.push(`${i + 2}b`); if (n[`${i + 2}h`] !== h) salah.push(`${i + 2}h`); });
  return salah;
};
cekHal.contoh = Object.fromEntries(barisHal.flatMap(([b, h], i) => [[`${i + 2}b`, b], [`${i + 2}h`, h]]));

// ---------- Matikan Satu Bagian ----------
const PERINTAH = [
  { teks: 'Hitung 7 × 6, tampilkan hasilnya, lalu simpan.', jalan: [['ketik', 'prosesor', '7 × 6'], ['prosesor', 'memori', '7 dan 6'], [['prosesor', 'memori'], 'memori', '42'], ['layar', 'layar', '42'], ['simpan', 'simpan', '42']],
    akibat: { ketik: 'Angka 7 dan 6 tidak sampai ke prosesor.', prosesor: 'Angka 7 dan 6 sampai, tetapi tidak ada yang mengalikannya.', memori: 'Angka 7 dan 6 diterima, tetapi tidak dapat dicatat untuk dihitung.', layar: 'Angka 42 tersimpan, tetapi tidak terlihat oleh pengguna.', simpan: 'Angka 42 terlihat, tetapi tidak ada lagi setelah komputer dimatikan.' } },
  { teks: 'Buka gambar yang disimpan kemarin, lalu tampilkan.', jalan: [['ketik', 'prosesor', 'buka'], ['prosesor', null], ['simpan', 'simpan', 'gambar'], [['prosesor', 'memori'], 'memori', 'gambar'], ['layar', 'layar', 'gambar']],
    akibat: { ketik: 'Perintah membuka gambar tidak pernah sampai.', prosesor: 'Perintah sampai, tetapi tidak ada yang mengerjakannya.', memori: 'Gambar ditemukan, tetapi tidak ada tempat untuk mencatatnya sementara.', layar: 'Gambar sudah dibuka, tetapi tidak terlihat oleh pengguna.', simpan: 'Gambar kemarin tidak dapat diambil.' } },
  { teks: 'Catat ketikan "Halo", tampilkan, lalu simpan.', jalan: [['ketik', 'prosesor', 'Halo'], ['prosesor', null], [['prosesor', 'memori'], 'memori', 'Halo'], ['layar', 'layar', 'Halo'], ['simpan', 'simpan', 'Halo']],
    akibat: { ketik: 'Kata "Halo" tidak pernah sampai ke prosesor.', prosesor: 'Kata "Halo" sampai, tetapi tidak ada yang mengolahnya.', memori: 'Kata "Halo" diterima, tetapi tidak dapat dicatat untuk sementara.', layar: 'Kata "Halo" tersimpan, tetapi tidak terlihat.', simpan: 'Kata "Halo" terlihat, tetapi hilang setelah komputer dimatikan.' } },
];
const matikan = duaTim('komputer', {
  tirai: false,
  sembunyi(wrap, t) {
    const c = PERINTAH[(t.ctx.kom = (t.ctx.kom ?? -1) + 1) % PERINTAH.length];
    let pilih = null;
    const b = bagan({ tinggi: 46, lebar: 88, onBagian: (k) => { pilih = k; b.nyala(k); t.ctx.sound.tap(); siap.disabled = false; } });
    const siap = button('Matikan bagian ini', () => { if (pilih) t.siap({ c, mati: pilih }); }, 'primary');
    siap.disabled = true;
    wrap.append(tanya(`Komputer mendapat perintah ini: "${c.teks}" ${t.a}, ketuk satu bagian yang akan kalian matikan.`), b, siap);
  },
  tebak(wrap, t) {
    const { c, mati } = t.rahasia, b = bagan({ tinggi: 40, lebar: 80 }), pesan = kabar();
    b.mati(mati);
    const semua = acak.shuffle(Object.keys(B)).filter((k) => k !== mati).slice(0, 2), opsi = acak.shuffle([mati, ...semua]);
    let sudah = false;
    const kotak = el('div', { class: 'sd-opsi panjang' }, opsi.map((k) => onTap(el('button', { class: 'sd-pilih', type: 'button' }, el('b', null, c.akibat[k])), (e) => {
      if (sudah) return;
      sudah = true;
      e.currentTarget.classList.add('benar');
      const macet = c.jalan.findIndex(([x]) => [x].flat().includes(mati)), jalan = ['layar', 'simpan'].includes(mati) && c.jalan[macet + 1] ? c.jalan.filter(([x]) => x !== mati) : c.jalan.slice(0, macet);
      mainkan(b, jalan.length ? jalan : [[[]]], t.ctx.sound, () => { kotak.remove(); t.selesai(k === mati ? 1 : 0, `${k === mati ? 'Tebakannya tepat.' : 'Tebakannya belum tepat.'} ${c.akibat[mati]}`); });
    })));
    wrap.append(tanya(`${B[mati][0][0].toUpperCase()}${B[mati][0].slice(1)} dimatikan. Perintahnya adalah "${c.teks}" ${t.b}, tebak akibatnya.`), b, kotak, pesan.node);
  },
});

export default {
  id: 'sdl-42-kelas-komputer',
  title: 'Kelasku Menjadi Komputer',
  topic: 'Bagian-bagian komputer',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🖥️',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Mengenal tugas papan ketik, prosesor, memori, penyimpanan, dan layar.',
  extraModes: [{ id: 'matikan', icon: '🔌', label: 'Matikan Satu Bagian', desc: 'Satu tim mematikan satu bagian komputer. Tim lain menebak akibatnya, lalu layar menunjukkan hal yang terjadi.', create: matikan }],
  create: ronde('sl komputer', [
    tahap(
      lengkapi({ teks: 'Komputer memiliki lima bagian, dan setiap bagian memiliki tugas sendiri. Pilih bagian yang bekerja pada setiap kejadian.',
        adegan: () => el('div', { class: 'kom-tanya sl-panel' , style: { display: 'grid' } }, KEJADIAN.flatMap((k, i) => [el('span', null, k), lubang(i)])),
        opsi: NAMA, jawab: { 0: 'papan ketik', 1: 'prosesor', 2: 'layar', 3: 'penyimpanan', 4: 'memori' },
        salah: 'Prosesor mengerjakan perintah. Isi memori hilang saat listrik padam, sedangkan isi penyimpanan tetap ada.', ok: 'Benar. Setiap bagian memiliki tugas yang berbeda.' }),
      lengkapi({ teks: 'Alat masukan menerima sesuatu dari pengguna. Alat keluaran menyampaikan hasil kepada pengguna. Kelompokkan keempat alat ini.',
        adegan: () => el('div', { class: 'kom-alat' }, ALAT.map(([e, n], i) => panel(null, el('span', { class: 'sl-emoji' }, e), el('b', null, n), lubang(i)))),
        opsi: ['masukan', 'keluaran'], jawab: Object.fromEntries(ALAT.map((a, i) => [i, a[2]])), salah: 'Bayangkan arahnya. Apakah alat itu menerima sesuatu darimu atau menyampaikan sesuatu kepadamu?', ok: 'Benar. Tetikus dan mikrofon menerima masukan, sedangkan pengeras suara dan pencetak menyampaikan hasil.' })),
    tahap(
      lengkapi({ teks: 'Farah mengetik 12 + 9. Empat kartu menceritakan perjalanan ketikan itu, tetapi urutannya teracak. Isi nomor urutannya.',
        adegan: () => { const b = bagan(); return { node: kolom(b, el('div', { class: 'kom-langkah' }, KARTU.map(([h, t], i) => el('div', null, el('span', null, el('b', null, `${h}. `), t), lubang(i))))), b }; },
        opsi: [1, 2, 3, 4], jawab: { 0: 3, 1: 1, 2: 4, 3: 2 }, salah: 'Ikuti panah pada bagan. Kedua angka harus dicatat di memori sebelum dijumlahkan.', ok: 'Benar. Lihat perjalanan ketikannya.', tombol: 'Periksa dan jalankan',
        sesudah: ({ b }, selesai, ctx) => mainkan(b, [['ketik', 'prosesor', '12 + 9'], [['prosesor', 'memori'], 'memori', '12 dan 9'], [['prosesor', 'memori'], 'memori', '12, 9, dan ?'], ['layar']], ctx.sound, () => selesai(1600)) }),
      uji(() => { const b = bagan({ tinggi: 44, lebar: 84 }); b.tulis('memori', '12, 9, dan ?'); return b; }, (b) => [
        { teks: 'Setelah kartu A dijalankan, memori mencatat angka 12, angka 9, dan angka berapa?', opsi: [3, 21, 129], benar: 21, salah: 'Prosesor menjumlahkan 12 dan 9, lalu mencatat hasilnya.', ok: 'Benar. Hasil 12 + 9 adalah 21, dan angka itu juga tampil di layar.', sesudah: () => { b.tulis('memori', '12, 9, dan 21'); b.tulis('layar', '21'); } },
        { teks: 'Bagian mana yang tidak dipakai untuk perintah ini?', opsi: ['memori', 'penyimpanan', 'layar'], benar: 'penyimpanan', salah: 'Bagian itu ikut bekerja. Cari bagian yang tidak disebut pada keempat kartu.', ok: 'Benar. Hasil hitungan itu tidak diminta untuk disimpan.' }])),
    tahap(
      lengkapi({ teks: 'Keesokan harinya, Farah mengetik pantunnya lagi. Isi banyak baris yang tercatat di memori dan di penyimpanan setelah setiap kejadian.',
        adegan: () => tabelPantun(), opsi: ['kosong', '2 baris', '4 baris'], jawab: Object.fromEntries([1, 2, 3, 4].flatMap((i) => [[`${i}m`, ISI[i][0]], [`${i}s`, ISI[i][1]]])),
        salah: (k) => (k.some((x) => x[0] === '3') ? 'Saat listrik padam, isi memori hilang, tetapi isi penyimpanan tetap ada.' : k.some((x) => x[0] === '4') ? 'Berkas dibuka dari penyimpanan, lalu disalin ke memori.' : 'Ketikan baru hanya masuk ke memori. Isi penyimpanan berubah saat tombol Simpan ditekan.'), ok: 'Benar. Sekarang, lihat baris yang hilang.' }),
      uji(() => tabelPantun(ISI).node, [
        { teks: 'Berapa baris pantun Farah yang hilang?', opsi: [2, 4], benar: 2, salah: 'Sebelum listrik padam ada 4 baris. Setelah berkas dibuka lagi, ada berapa baris?', ok: 'Benar. Dua baris terakhir hilang.' },
        { teks: 'Mengapa baris itu hilang?', opsi: ['Baris itu baru tercatat di memori dan belum disimpan', 'Penyimpanan kosong saat listrik padam', 'Layar tidak menampilkan baris itu'], benar: 'Baris itu baru tercatat di memori dan belum disimpan', salah: 'Bandingkan isi memori dan isi penyimpanan pada kejadian nomor 3.', ok: 'Benar. Karena itu, tekan tombol Simpan setiap kali selesai mengetik beberapa baris.' }], 3200)),
    tahap(
      lengkapi({ teks: 'Lima kelas bermain peran menjadi komputer. Di setiap kelas, satu bagian tidak bekerja. Pilih bagian yang tidak bekerja pada setiap laporan.',
        adegan: () => el('div', { class: 'kom-lapor' }, LAPORAN.map(([h, t], i) => el('div', null, el('span', null, el('b', null, `Laporan ${h}. `), t), lubang(i)))),
        opsi: NAMA, jawab: { 0: 'layar', 1: 'papan ketik', 2: 'penyimpanan', 3: 'prosesor', 4: 'memori' }, salah: 'Cari tugas yang tidak dikerjakan pada laporan itu, lalu ingat bagian yang bertugas mengerjakannya.', ok: 'Benar. Setiap bagian diperlukan supaya komputer bekerja.' }),
      uji(() => { const b = bagan({ tinggi: 44, lebar: 84 }); b.mati('layar'); return b; }, [
        { teks: 'Pada laporan A, layarnya tidak bekerja. Di bagian mana hasil hitungannya masih tercatat?', opsi: ['papan ketik', 'memori', 'hasilnya hilang'], benar: 'memori', salah: 'Prosesor selalu mencatat hasil hitungan di satu bagian sebelum hasil itu ditampilkan.', ok: 'Benar. Hasilnya ada di memori, hanya tidak terlihat oleh pengguna.' }])),
    tahap(
      lengkapi({ teks: 'Kevin memberi perintah baru: hitung 7 × 6, tampilkan hasilnya, lalu simpan. Lengkapi langkah komputernya.',
        adegan: () => tabel(['Langkah', 'Bagian yang bekerja', 'Hal yang dilakukan'], [[1, 'papan ketik', 'mengirim ketikan 7 × 6 ke prosesor'], ...[2, 3, 4, 5].map((n) => [n, `?${n}b`, `?${n}h`])], 'kecil'),
        opsi: (i) => (i.endsWith('b') ? ['layar', 'prosesor', 'penyimpanan'] : [HAL.l, HAL.p2, HAL.s, HAL.p1]), jawab: cekHal, salah: 'Kedua angka dicatat lebih dulu, lalu dikalikan. Hasilnya baru dapat ditampilkan dan disimpan sesudah itu.', ok: 'Hebat! Perintah Kevin selesai dikerjakan.' }),
      uji((ctx) => { const b = bagan({ tinggi: 44, lebar: 84 }); setTimeout(() => mainkan(b, PERINTAH[0].jalan, ctx.sound), 400); return b; }, [
        { teks: 'Seandainya Kevin tidak meminta hasil itu disimpan, bagian mana yang tidak dipakai?', opsi: ['prosesor', 'memori', 'penyimpanan'], benar: 'penyimpanan', salah: 'Bagian itu tetap diperlukan untuk menghitung.', ok: 'Benar. Penyimpanan hanya dipakai saat sesuatu harus disimpan atau dibuka lagi.' },
        { teks: 'Alat mana di rumah yang memiliki alat masukan dan alat keluaran?', opsi: ['kalkulator', 'sapu', 'gelas'], benar: 'kalkulator', salah: 'Cari alat yang menerima sesuatu darimu, lalu menyampaikan hasilnya.', ok: 'Benar. Tombol kalkulator adalah alat masukan, dan layar kecilnya adalah alat keluaran.' }])),
  ]),
};
