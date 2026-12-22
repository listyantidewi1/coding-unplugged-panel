// Foto Sungguhan atau Gabungan? — SD Awal (7–9 tahun), Literasi Digital.
// Tap a photo to magnify it and find the part that was pasted in.

import { beruntun, button, duaTim, el, gb, kabar, kartu, onTap, ronde, shake, tanya } from './sda-kit.js';

const TIGA = [['1', 'Mungkinkah?', 'Apakah ini mungkin terjadi?'], ['2', 'Cocokkah?', 'Apakah ukuran dan bayangannya cocok?'], ['3', 'Adakah bekas tempelan?', 'Apakah ada tepi putih atau tepi kasar?']];
const tigaPertanyaan = () => {
  const k = TIGA.map(([n, a, b]) => el('div', { class: 'fto-tanya' }, el('i', { class: 'pk-nomor' }, n), el('b', null, a), el('span', null, b)));
  return { node: el('div', { class: 'fto-tiga' }, k), nyala(i) { k.forEach((x, j) => x.classList.toggle('nyala', i.includes(j + 1))); } };
};

// A photo that magnifies the tapped place. onKetuk(x, y, lens) gets percentages.
function foto(nama, onKetuk) {
  const lensa = el('span', { class: 'fto-lensa' });
  const node = el('div', { class: 'fto-foto' }, gb(nama), lensa);
  onTap(node, (e) => {
    const r = node.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
    if (!(x >= 0 && x <= 100 && y >= 0 && y <= 100)) return;
    const isi = el('span', { class: 'fto-isi', style: { width: `${r.width * 2}px`, height: `${r.height * 2}px`, '--x': `${x}%`, '--y': `${y}%` } }, gb(nama));
    lensa.replaceChildren(isi);
    lensa.style.left = `${x}%`;
    lensa.style.top = `${y}%`;
    lensa.className = 'fto-lensa tampak';
    onKetuk?.(x, y, lensa);
  });
  return node;
}
// `zona` lists [x1, y1, x2, y2, text, right?] in percentages of the photo.
const cari = (zona, x, y) => zona.find(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);

const ketukJanggal = ({ nama, teks, zona, ok, pertanyaan, lanjutan, cls = '' }) => (wrap, ctx, next) => {
  const pesan = kabar(), q = tigaPertanyaan();
  let beres = false;
  const f = foto(nama, (x, y, lensa) => {
    if (beres) return;
    const z = cari(zona, x, y);
    if (!z) { ctx.sound.tap(); pesan.info('Bagian ini tampak wajar. Ketuk bagian lain untuk memperbesarnya.'); return; }
    if (!z[5]) { ctx.mistake(); pesan.salah(z[4]); return; }
    beres = true;
    lensa.classList.add('ketemu');
    q.nyala(pertanyaan);
    pesan.ok(ok);
    ctx.sound.good();
    setTimeout(() => { if (!f.isConnected) return; wrap.replaceChildren(); beruntun(wrap, ctx, el('div', { class: `fto-susun ${cls}` }, f, q.node), lanjutan, () => next(3200)); }, 3000);
  });
  wrap.append(tanya(teks), el('div', { class: `fto-susun ${cls}` }, f, q.node), pesan.node);
};

const ikanDiPohon = ketukJanggal({ nama: 'foto-ikan', teks: 'Paman Wira memperlihatkan foto ini. Ketuk foto untuk memperbesarnya, lalu temukan bagian yang janggal.', pertanyaan: [3],
  zona: [[26, 0, 52, 52, '', true], [66, 45, 97, 90, 'Rumah itu memiliki bayangan dan ukurannya wajar.'], [53, 66, 68, 95, 'Kambing itu memiliki bayangan di tanah, jadi tampak wajar.'], [22, 40, 54, 95, 'Pohon itu tampak wajar. Lihat apa yang ada di puncaknya.']],
  ok: 'Kamu menemukannya! Di sekeliling ikan ada tepi putih yang kasar, yaitu bekas tempelan.',
  lanjutan: [
    { teks: 'Pertanyaan pertama. Mungkinkah ikan berdiri di atas pohon?', opsi: ['mungkin', 'tidak mungkin'], benar: 'tidak mungkin', salah: 'Ingat tempat hidup ikan.', ok: 'Benar. Ikan hidup di air dan tidak memiliki kaki.' },
    { teks: 'Pertanyaan kedua. Bandingkan ikan dengan kambing. Cocokkah ukurannya?', opsi: ['cocok', 'tidak cocok'], benar: 'tidak cocok', salah: 'Lihat mana yang tampak lebih besar.', ok: 'Benar. Ikan itu tampak lebih besar daripada kambing.' },
    { teks: 'Jadi, foto apakah ini?', opsi: ['foto sungguhan', 'foto gabungan'], benar: 'foto gabungan', salah: 'Ingat jawaban ketiga pertanyaan tadi.', ok: 'Benar. Gambar ikan ditempel pada foto pohon.' }] });

function empatFoto(wrap, ctx, next) {
  const FOTO = [
    ['a', false, 'Kucing, pot, dan bayangannya tampak wajar.', 'Pakai tiga pertanyaan. Adakah yang tidak mungkin, tidak cocok, atau bertepi putih?'],
    ['b', true, 'Kambing itu tampak sebesar rumah, bertepi putih, dan tidak memiliki bayangan.', 'Bandingkan ukuran kambing dan rumah.', [52, 4, 99, 97]],
    ['c', false, 'Bayangan sapi dan bayangan pohon jatuh ke arah yang sama.', 'Lihat bayangan sapi dan bayangan pohon. Apakah arahnya sama?'],
    ['d', true, 'Perahu tidak mungkin berlayar di antara awan, dan tepinya putih.', 'Mungkinkah perahu berada di tempat itu?', [33, 4, 64, 56]],
  ];
  const adegan = el('div', { class: 'fto-susun' });
  const q = tigaPertanyaan();
  let i = 0;
  function mulai() {
    const [k, gabungan, alasan, salah, z] = FOTO[i];
    let mencari = false;
    const lanjut = () => { i++; if (i === FOTO.length) { next(3000); return; } ctx.sound.good(); setTimeout(() => { if (adegan.isConnected) mulai(); }, 2800); };
    const pesan = kabar(), p = tanya('Tunjukkan buktinya. Ketuk bagian yang janggal pada foto ini.');
    const f = foto(`foto-${k}`, (x, y, lensa) => {
      if (!mencari) return;
      if (!cari([z], x, y)) { ctx.sound.tap(); pesan.info('Bagian ini tampak wajar. Cari bagian yang tertempel.'); return; }
      mencari = false;
      lensa.classList.add('ketemu');
      pesan.ok(alasan);
      lanjut();
    });
    adegan.replaceChildren(f, q.node);
    wrap.replaceChildren();
    beruntun(wrap, ctx, adegan, [{ teks: `Foto ${i + 1} dari 4. Ketuk foto untuk memperbesarnya. Apakah foto ini sungguhan atau gabungan?`, opsi: ['foto sungguhan', 'foto gabungan'], benar: gabungan ? 'foto gabungan' : 'foto sungguhan', salah, ok: gabungan ? 'Benar, foto ini gabungan.' : `Benar. ${alasan}` }], () => {
      if (!gabungan) { lanjut(); return; }
      ctx.sound.good();
      setTimeout(() => { if (!adegan.isConnected) return; mencari = true; wrap.replaceChildren(p, adegan, pesan.node); }, 1400);
    });
  }
  mulai();
}

function kacaPembesar(wrap, ctx, next) {
  const pesan = kabar();
  const ISI = { a: 'Sapi dan bayangannya menyatu dengan rumput. Tidak ada tepi putih.', b: 'Perahu itu memiliki tepi putih yang bergerigi.', c: 'Kambing itu memiliki tepi putih dan tidak memiliki bayangan.' };
  const ketemu = new Set();
  let beres = false;
  const k = Object.keys(ISI).map((h) => kartu(gb(`kaca-${h}`), h, (b) => {
    if (beres || ketemu.has(h)) return;
    if (h === 'a') { ctx.mistake(); shake(b); pesan.salah(ISI.a); return; }
    ketemu.add(h);
    b.classList.add('benar');
    ctx.sound.good();
    pesan.ok(ISI[h]);
    if (ketemu.size < 2) return;
    beres = true;
    setTimeout(() => {
      if (!deret.isConnected) return;
      wrap.replaceChildren();
      beruntun(wrap, ctx, deret, [{ teks: 'Pada gambar mana hewan dan bayangannya menyatu dengan rumput?', opsi: ['a', 'b', 'c'], benar: 'a', salah: 'Cari hewan yang memiliki bayangan di bawah kakinya.', ok: 'Benar. Gambar a tidak memiliki bekas tempelan.' },
        { teks: 'Batang pohon pada gambar c memiliki bayangan, tetapi kambing tidak. Apa artinya?', opsi: ['Kambing itu sedang tidur.', 'Kambing itu ditempel dari gambar lain.', 'Pohon itu terlalu besar.'], benar: 'Kambing itu ditempel dari gambar lain.', salah: 'Matahari yang sama seharusnya membuat bayangan untuk semua benda.', ok: 'Benar. Bayangan yang hilang adalah tanda tempelan.' }], () => next(2800));
    }, 2200);
  }, 'fto-kaca'));
  const deret = el('div', { class: 'fto-deret' }, k);
  wrap.append(tanya('Tiga bagian foto diperbesar dengan kaca pembesar. Ketuk dua gambar yang memiliki bekas tempelan.'), deret, pesan.node);
}

// Free placement of cut-outs on a scene. Items may be dragged again later.
function tempelan({ latar, isi, maks, ctx, onUbah, tambahan = [] }) {
  const area = el('div', { class: 'fto-foto fto-tempat' }, gb(latar), tambahan);
  const kotak = el('div', { class: 'fto-tray' }, isi.map((e) => el('button', { class: 'fto-potong', type: 'button' }, e)));
  const pasang = [];
  let kunci = false, angkat = null;
  const node = el('div', { class: 'fto-meja' }, area, kotak);
  const letak = (s, e) => {
    const r = area.getBoundingClientRect();
    s.x = ((e.clientX - r.left) / r.width) * 100;
    s.y = ((e.clientY - r.top) / r.height) * 100;
    s.n.style.left = `${s.x}%`;
    s.n.style.top = `${s.y}%`;
  };
  node.addEventListener('pointerdown', (e) => {
    if (kunci || angkat || e.button > 0) return;
    const lama = pasang.find((s) => s.n === e.target.closest('.fto-tempel')), baru = e.target.closest('.fto-potong');
    if (!lama && !baru) return;
    e.preventDefault();
    if (baru && pasang.length >= maks) { shake(baru); return; }
    const s = lama ?? { e: baru.textContent, n: el('span', { class: 'fto-tempel' }, baru.textContent) };
    if (!lama) { area.append(s.n); letak(s, e); }
    angkat = { s, lama, id: e.pointerId, x: e.clientX, y: e.clientY, geser: false };
    s.n.classList.add('angkat');
    node.setPointerCapture?.(e.pointerId);
  });
  node.addEventListener('pointermove', (e) => { if (angkat?.id === e.pointerId) { angkat.geser ||= Math.hypot(e.clientX - angkat.x, e.clientY - angkat.y) > 8; letak(angkat.s, e); } });
  const lepas = (e) => {
    if (angkat?.id !== e.pointerId) return;
    const { s, lama, geser } = angkat;
    angkat = null;
    s.n.classList.remove('angkat');
    // A tap on a cut-out in the tray puts it somewhere on the scene.
    if (!lama && !geser) { s.x = 20 + ctx.rand.next() * 60; s.y = 25 + ctx.rand.next() * 50; s.n.style.left = `${s.x}%`; s.n.style.top = `${s.y}%`; }
    const luar = s.x < 0 || s.x > 100 || s.y < 0 || s.y > 100;
    if (luar) { s.n.remove(); if (lama) pasang.splice(pasang.indexOf(s), 1); } else if (!lama) pasang.push(s);
    ctx.sound.tap();
    onUbah?.(pasang.length);
  };
  node.addEventListener('pointerup', lepas);
  node.addEventListener('pointercancel', lepas);
  return { node, area, pasang, kunci() { kunci = true; kotak.remove(); } };
}

function buatGabungan(wrap, ctx, next) {
  const pesan = kabar();
  let beres = false;
  const tulis = button('Tulis GABUNGAN', () => {
    if (beres) return;
    beres = true;
    tulis.disabled = true;
    m.kunci();
    m.area.append(el('b', { class: 'fto-cap' }, 'GABUNGAN'));
    pesan.ok(`Fotomu memiliki ${m.pasang.length} tempelan. Tulisan GABUNGAN membuat orang lain tidak tertipu.`);
    next(4200);
  }, 'primary');
  tulis.disabled = true;
  const m = tempelan({ latar: 'foto-sekolah', isi: ['🐟', '⛵', '🐘', '🎈', '🚀', '🐢'], maks: 3, ctx, onUbah: (n) => { tulis.disabled = n < 2; if (n >= 2) pesan.info('Tempelannya sudah cukup. Tekan tombol Tulis GABUNGAN supaya semua orang tahu.'); else pesan.hapus(); } });
  wrap.append(tanya('Buat foto gabunganmu sendiri. Seret dua atau tiga potongan gambar ke foto halaman sekolah.'), m.node, tulis, pesan.node);
}

const periksaBayangan = ketukJanggal({ nama: 'foto-bayangan', cls: 'lebar', teks: 'Matahari menyinari halaman ini dari sebelah kiri, jadi bayangan jatuh ke kanan. Ketuk hewan atau benda yang bayangannya jatuh ke arah lain.', pertanyaan: [2],
  zona: [[40, 50, 61, 97, '', true], [8, 26, 34, 92, 'Bayangan pohon jatuh ke kanan, jadi sudah benar.'], [34, 32, 40, 92, 'Bayangan tiang bendera jatuh ke kanan, jadi sudah benar.'], [64, 44, 82, 92, 'Bayangan rumah jatuh ke kanan, jadi sudah benar.'], [82, 60, 99, 97, 'Bayangan kambing jatuh ke kanan, jadi sudah benar.']],
  ok: 'Kamu menemukannya! Bayangan sapi berbeda dari bayangan yang lain.',
  lanjutan: [
    { teks: 'Bayangan sapi jatuh ke arah mana?', opsi: ['ke kiri', 'ke kanan'], benar: 'ke kiri', salah: 'Lihat lagi tanah di dekat kaki sapi.', ok: 'Benar. Bayangan benda lain jatuh ke kanan. Jadi, sapi itu tempelan.' },
    { teks: 'Temanmu mengirim foto ular sebesar bus. Apa yang sebaiknya kamu lakukan dahulu?', opsi: ['Memeriksanya dengan tiga pertanyaan.', 'Mengirimkannya ke semua teman.', 'Langsung percaya karena ada fotonya.'], benar: 'Memeriksanya dengan tiga pertanyaan.', salah: 'Foto di layar mudah diubah. Jangan langsung percaya atau menyebarkannya.', ok: 'Benar. Mungkinkah? Cocokkah? Adakah bekas tempelan?' },
    { teks: 'Setelah diperiksa, kamu masih ragu. Apa yang sebaiknya kamu lakukan?', opsi: ['Menyebarkan foto itu supaya teman lain ikut menebak.', 'Bertanya kepada orang tua atau guru.', 'Menakut-nakuti adik dengan foto itu.'], benar: 'Bertanya kepada orang tua atau guru.', salah: 'Cari orang yang dapat membantumu memeriksa.', ok: 'Benar. Bertanyalah kepada orang dewasa, dan jangan menyebarkan foto itu.' }] });

// Extra mode: one team pastes cut-outs among real things, the other finds them.
const BENDA = ['🐄', '🐐', '🐈', '🐓', '⚽', '🪴', '🚲', '🦆'];
const tempelTebak = duaTim('foto-gabungan', {
  sembunyi(wrap, t) {
    const { rand } = t.ctx, tempat = rand.shuffle([[8, 83], [26, 74], [32, 86], [66, 84], [79, 74], [94, 82]]);
    const asli = rand.shuffle(BENDA).slice(0, 4).map((e, i) => ({ e, x: tempat[i][0], y: tempat[i][1] }));
    const siap = button('Fotonya sudah siap', () => t.siap({ asli, pasang: m.pasang.map(({ e, x, y }) => ({ e, x, y })) }), 'primary');
    siap.disabled = true;
    const m = tempelan({ latar: 'foto-sekolah', isi: BENDA, maks: 4, ctx: t.ctx, tambahan: asli.map(benda), onUbah: (n) => { siap.disabled = n < 2; } });
    wrap.append(tanya(`${t.a}, buat foto gabungan secara rahasia. Seret dua sampai empat potongan gambar ke foto. Letakkan di tempat yang membuat ${t.b} ragu.`), m.node, siap);
  },
  tebak(wrap, t) {
    const pesan = kabar(), { asli, pasang } = t.rahasia, { ctx } = t;
    let ketemu = 0, salah = 0, habis = false;
    const judul = tanya(`${t.b}, ketuk semua tempelan di foto ini. Tempelan memiliki tepi putih dan tidak memiliki bayangan. Kalian boleh keliru dua kali.`);
    const area = el('div', { class: 'fto-foto fto-tempat' }, gb('foto-sekolah'));
    const akhir = () => { habis = true; selesai.remove(); area.querySelectorAll('.fto-tempel').forEach((n) => n.classList.add('buka')); t.selesai(ketemu, `${t.a} menempel ${pasang.length} gambar, dan ${t.b} menemukan ${ketemu}.`); };
    const selesai = button('Kami sudah selesai', akhir);
    area.append(...asli.map((a) => onTap(benda(a), (e) => {
      if (habis) return;
      shake(e.currentTarget);
      ctx.sound.bad();
      if (++salah === 3) { akhir(); return; }
      pesan.salah('Benda ini memiliki bayangan, jadi bukan tempelan.');
    })), ...pasang.map((a) => { const n = el('span', { class: 'fto-tempel', style: { left: `${a.x}%`, top: `${a.y}%` } }, a.e); return onTap(n, () => {
      if (habis || n.classList.contains('ketemu')) return;
      n.classList.add('ketemu');
      ketemu++;
      ctx.sound.good();
      pesan.ok('Benar, ini tempelan.');
      if (ketemu === pasang.length) akhir();
    }); }));
    wrap.append(judul, el('div', { class: 'fto-meja' }, area), selesai, pesan.node);
  },
});
function benda({ e, x, y }) { return el('span', { class: 'fto-benda', style: { left: `${x}%`, top: `${y}%` } }, e); }

export default {
  id: 'sda-32-foto-gabungan',
  title: 'Foto Sungguhan atau Gabungan?',
  topic: 'Memeriksa foto',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🔍',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak memeriksa foto dengan tiga pertanyaan, yaitu apakah kejadiannya mungkin, apakah ukuran dan bayangannya cocok, dan apakah ada bekas tempelan.',
  extraModes: [{ id: 'tempel', icon: '✂️', label: 'Tempel dan Tebak', desc: 'Satu tim menempel potongan gambar pada foto, lalu tim lain mencari semua tempelannya.', create: tempelTebak }],
  create: ronde('foto-gabungan', [ikanDiPohon, empatFoto, kacaPembesar, buatGabungan, periksaBayangan]),
};
