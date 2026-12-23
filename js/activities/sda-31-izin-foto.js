// Izin Dulu, Baru Foto — SD Awal (7–9 tahun), Literasi Digital.
// Choose BOLEH, MINTA IZIN or JANGAN, then see how the person feels.

import { beruntun, dnd, el, gb, kabar, ronde, shake, tanya, tombol } from './sda-kit.js';

const TANDA = { boleh: 'BOLEH', izin: 'MINTA IZIN', jangan: 'JANGAN' };
const ikon = (t) => gb(`tanda-${t}`);

function enamKejadian(wrap, ctx, next) {
  const KASUS = [
    ['a', 'Aldi ingin memotret kucingnya sendiri.', 'boleh', null, 'Kucing itu milik Aldi, dan tidak ada orang yang ikut terfoto.', 'Adakah orang yang perlu ditanya? Kucing itu milik siapa?'],
    ['b', 'Koko sedang bermain bola. Aldi ingin memotretnya.', 'izin', 'senang', 'Koko senang karena Aldi bertanya dulu.', 'Koko belum ditanya. Apa yang harus dilakukan Aldi dahulu?'],
    ['c', 'Aldi sudah bertanya, dan Tiara tidak mau difoto.', 'jangan', 'senang', 'Tiara lega karena Aldi menghargai jawabannya.', 'Tiara sudah menjawab. Apa jawabannya?'],
    ['d', 'Aldi sudah bertanya, dan Kak Fitri mau difoto.', 'boleh', 'senang', 'Kak Fitri senang karena sudah memberi izin.', 'Kak Fitri sudah menjawab. Apa jawabannya?'],
    ['e', 'Adik sedang mandi. Aldi ingin memotretnya untuk bercanda.', 'jangan', 'sedih', 'Adik akan malu dan sedih. Orang yang sedang mandi tidak boleh difoto.', 'Orang yang sedang mandi atau berganti pakaian tidak boleh difoto.'],
    ['f', 'Aldi ingin mengirim foto Koko ke grup keluarga.', 'izin', 'senang', 'Koko senang karena ditanya lagi. Izin memotret belum tentu izin membagikan.', 'Koko hanya mengizinkan Aldi memotret. Sudahkah Koko ditanya tentang mengirim foto?'],
  ];
  const foto = el('div', { class: 'izn-foto' }), rasa = el('div', { class: 'izn-rasa' });
  beruntun(wrap, ctx, el('div', { class: 'izn-adegan' }, foto, rasa), KASUS.map(([k, teks, benar, raut, alasan, salah], i) => ({
    teks: `${teks} ${i ? 'Apa tanda yang tepat?' : 'Ketuk tanda yang tepat untuk Aldi.'}`, mulai: () => { foto.replaceChildren(gb(`izin-${k}`)); rasa.replaceChildren(); },
    opsi: Object.entries(TANDA).map(([t, n]) => [ikon(t), n]), benar: TANDA[benar], salah, ok: alasan, jeda: 3600,
    sesudah: () => rasa.replaceChildren(raut ? gb(`raut-${raut}`) : el('span', { class: 'izn-kucing' }, '🐱')),
  })), () => next(3800));
}

function perasaanKoko(wrap, ctx, next) {
  const KASUS = [['a', 'Aldi memotret Koko tanpa bertanya.', 'sedih', 'Koko sedih karena ia difoto tanpa ditanya.'], ['b', 'Aldi bertanya dulu, dan Koko setuju.', 'senang', 'Koko senang karena Aldi bertanya dulu.'], ['c', 'Koko menolak, tetapi Aldi tetap memotret.', 'sedih', 'Koko sedih karena penolakannya tidak dihargai.']];
  const kartu = KASUS.map(([k, teks]) => el('div', { class: 'izn-kartu' }, el('b', null, k), el('div', { class: 'izn-muka' }, gb('raut-datar')), el('p', null, teks)));
  const nyala = (i) => kartu.forEach((c, j) => c.classList.toggle('nyala', i === j));
  beruntun(wrap, ctx, el('div', { class: 'izn-tiga' }, kartu), [
    ...KASUS.map(([k, teks, r, ok], i) => ({ teks: `${teks} Bagaimana perasaan Koko pada gambar ${k}?`, mulai: () => nyala(i), opsi: ['senang', 'sedih'].map((x) => [gb(`raut-${x}`), x]), benar: r, salah: 'Bayangkan kamu menjadi Koko. Apakah pendapatmu ditanya dan dihargai?', ok, sesudah: () => kartu[i].querySelector('.izn-muka').replaceChildren(gb(`raut-${r}`)) })),
    { teks: 'Lihat ketiga wajah Koko. Mengapa Koko hanya senang pada gambar b?', mulai: () => nyala(1), opsi: ['Karena Aldi memakai ponsel baru.', 'Karena Aldi bertanya dulu, dan Koko setuju.', 'Karena fotonya diambil dengan cepat.'], benar: 'Karena Aldi bertanya dulu, dan Koko setuju.', salah: 'Baca lagi kalimat di bawah gambar b.', ok: 'Benar. Izin dulu, baru foto.' },
  ], () => next(2600));
}

function percakapan(wrap, ctx, next) {
  const isian = (k) => el('span', { class: 'izn-isian', 'data-drop': k }, '......');
  const baris = (orang, cls, ...isi) => el('div', { class: `izn-baris ${cls}` }, gb(orang), el('p', null, isi));
  const kotak = el('div', { class: 'izn-tray' }, ctx.rand.shuffle(['Bolehkah', 'Boleh', 'Maaf', 'tidak apa-apa']).map((x) => el('b', { class: 'izn-kata', 'data-drag': '', 'data-kata': x }, x)));
  const papan = el('div', { class: 'izn-papan' },
    el('div', { class: 'izn-dua' },
      el('div', { class: 'izn-cakap' }, el('b', null, 'Percakapan 1'), baris('aldi', '', isian('Bolehkah'), ' aku memotret Kakak?'), baris('fitri', 'kanan', isian('Boleh'), ', silakan.')),
      el('div', { class: 'izn-cakap' }, el('b', null, 'Percakapan 2'), baris('aldi', '', 'Bolehkah aku memotretmu?'), baris('tiara', 'kanan', isian('Maaf'), ', aku tidak mau difoto.'), baris('aldi', '', 'Baik, ', isian('tidak apa-apa'), '.'))), kotak);
  const PETUNJUK = { Bolehkah: 'Aldi sedang bertanya. Cari kata tanya.', Boleh: 'Kak Fitri mengizinkan. Cari kata yang berarti setuju.', Maaf: 'Tiara menolak dengan sopan. Cari kata yang sopan.', 'tidak apa-apa': 'Aldi menerima penolakan Tiara tanpa marah.' };
  const pesan = kabar();
  let sisa = 4;
  dnd(papan, (item, target) => {
    if (target.classList.contains('isi')) return;
    if (item.dataset.kata !== target.dataset.drop) { ctx.mistake(); shake(item); pesan.salah(PETUNJUK[target.dataset.drop]); return; }
    target.textContent = item.dataset.kata;
    target.classList.add('isi');
    item.remove();
    ctx.sound.tap();
    pesan.hapus();
    if (--sisa) return;
    pesan.ok('Percakapannya lengkap. Aldi bertanya dengan sopan dan menerima jawaban apa pun tanpa marah.');
    next(3400);
  });
  wrap.append(tanya('Lengkapi dua percakapan ini. Seret setiap kata ke titik-titik yang tepat.'), papan, pesan.node);
}

// Role play: ask, open the friend's answer card, then act on it. Three times.
function berlatih(wrap, ctx, next) {
  const kartu = ctx.rand.shuffle(['boleh', 'jangan', ctx.rand.pick(['boleh', 'jangan'])]);
  const orang = ['koko', 'fitri', 'tiara'], nama = ['Koko', 'Kak Fitri', 'Tiara'];
  const pesan = kabar(), p = tanya(''), opsi = el('div', { class: 'sd-opsi panjang' });
  const teman = el('div', { class: 'izn-teman' }), balon = el('div', { class: 'pk-balon izn-balon' });
  const hitung = el('p', { class: 'izn-hitung' });
  let i = 0;
  const pilih = (daftar, benar, salah, lanjut) => {
    let beres = false;
    opsi.replaceChildren(...daftar.map((x) => tombol(null, x, (b) => {
      if (beres) return;
      if (x !== benar) { b.disabled = true; shake(b); ctx.mistake(); pesan.salah(salah); return; }
      beres = true;
      b.classList.add('benar');
      lanjut();
    })));
  };
  function mulai() {
    const k = kartu[i], setuju = k === 'boleh';
    hitung.textContent = `Latihan ${i + 1} dari 3`;
    teman.replaceChildren(gb(orang[i]), el('div', { class: 'izn-tutup' }, '?'));
    balon.textContent = '';
    pesan.hapus();
    p.textContent = `Kamu memegang kamera kardus dan ingin memotret ${nama[i]}. Apa yang kamu lakukan dahulu?`;
    const tanyaDulu = `Bertanya, "Bolehkah aku memotret${i === 1 ? ' Kakak' : 'mu'}?"`;
    pilih(ctx.rand.shuffle([tanyaDulu, 'Langsung memotret dengan cepat.', 'Memotret diam-diam dari jauh.']), tanyaDulu, `${nama[i]} belum tahu bahwa kamu ingin memotret. Mintalah izin dahulu.`, () => {
      ctx.sound.good();
      pesan.ok(`Bagus. Sekarang, ${nama[i]} mengambil satu kartu jawaban.`);
      setTimeout(() => {
        if (!p.isConnected) return;
        pesan.hapus();
        teman.lastChild.replaceWith(el('div', { class: `izn-tutup buka ${k}` }, ikon(k), el('b', null, TANDA[k])));
        balon.textContent = setuju ? 'Boleh, silakan.' : 'Maaf, aku tidak mau difoto.';
        p.textContent = `${nama[i]} sudah menjawab. Apa yang kamu lakukan sekarang?`;
        const foto = 'Memotret, lalu mengucapkan terima kasih.', turun = 'Menurunkan kamera, lalu berkata, "Baik, tidak apa-apa."';
        pilih([foto, 'Membujuk terus dengan wajah marah.', turun], setuju ? foto : turun, setuju ? `${nama[i]} sudah mengizinkan. Kamu boleh memotret dengan sopan.` : `${nama[i]} tidak mau difoto. Hargai jawabannya.`, () => {
          i++;
          pesan.ok(setuju ? `${nama[i - 1]} tersenyum karena kamu bertanya dulu.` : `${nama[i - 1]} lega karena kamu tidak marah.`);
          if (i === 3) { next(3000); return; }
          ctx.sound.good();
          setTimeout(() => { if (p.isConnected) mulai(); }, 2400);
        });
      }, 1600);
    });
  }
  wrap.append(p, el('div', { class: 'izn-latihan' }, el('div', { class: 'izn-kamera' }, gb('kamera-kardus'), hitung), teman, balon), opsi, pesan.node);
  mulai();
}

function sebaiknya(wrap, ctx, next) {
  const foto = el('div', { class: 'izn-foto' });
  const gambar = (k) => () => foto.replaceChildren(gb(`tantang-${k}`));
  beruntun(wrap, ctx, foto, [
    { teks: 'Empat temanmu mau difoto bersama, tetapi Tiara tidak mau. Apa yang sebaiknya kamu lakukan?', mulai: gambar('a'), opsi: ['Memaksa Tiara ikut supaya fotonya lengkap.', 'Memotret empat teman saja, dan mengajak Tiara menjadi pemotret.', 'Memotret Tiara diam-diam dari samping.'], benar: 'Memotret empat teman saja, dan mengajak Tiara menjadi pemotret.', salah: 'Tiara sudah berkata tidak mau. Cari tindakan yang menghargai Tiara.', ok: 'Benar. Tiara tidak dipaksa, tetapi tetap bisa ikut bermain.' },
    { teks: 'Seorang teman jatuh dan menangis. Temanmu yang lain berkata, "Ayo difoto, lucu!" Apa yang sebaiknya kamu lakukan?', mulai: gambar('b'), opsi: ['Menolongnya berdiri, lalu memanggil guru.', 'Memotretnya, lalu menghapus fotonya nanti.', 'Menertawakannya bersama-sama.'], benar: 'Menolongnya berdiri, lalu memanggil guru.', salah: 'Teman yang jatuh sedang kesakitan dan sedih. Apa yang ia perlukan?', ok: 'Benar. Orang yang sedang kesulitan perlu ditolong, bukan difoto.' },
    { teks: 'Temanmu memotretmu tanpa izin, dan kamu tidak suka. Apa yang sebaiknya kamu lakukan?', mulai: gambar('c'), opsi: ['Diam saja walaupun merasa sedih.', 'Merebut dan membanting kameranya.', 'Berkata, "Tolong hapus fotoku, ya."'], benar: 'Berkata, "Tolong hapus fotoku, ya."', salah: 'Kamu boleh menolak. Cari cara yang jelas dan sopan.', ok: 'Benar. Jika temanmu tidak mau menghapusnya, beri tahu guru atau orang tuamu.' },
  ], () => next(3200));
}

export default {
  id: 'sda-31-izin-foto',
  title: 'Izin Dulu, Baru Foto',
  topic: 'Izin memotret',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '📷',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak meminta izin sebelum memotret atau membagikan foto, dan menghargai orang yang tidak mau difoto.',
  create: ronde('izin-foto', [enamKejadian, perasaanKoko, percakapan, berlatih, sebaiknya]),
};
