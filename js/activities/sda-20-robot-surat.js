// Robot Pengantar Surat — SD Awal (7–9 tahun), belok menurut arah hadap robot.
// Popo knows MAJU, BELOK KIRI and BELOK KANAN. It starts at the post office
// (A1) facing up and may only enter the building it is sent to.

import { beruntun, button, duaTim, el, gambarPanah, gb, kabar, langkah, maju, onTap, peta, ronde, shake, tanya } from './sda-kit.js';

const PUTAR = ['atas', 'kanan', 'bawah', 'kiri'];
const HADAP = { atas: 'ke atas', kanan: 'ke kanan', bawah: 'ke bawah', kiri: 'ke kiri' };
const KARTU = { M: 'MAJU', Ki: 'BELOK KIRI', Ka: 'BELOK KANAN' };
const BANGUNAN = { C1: ['rumah-hijau', 'rumah hijau'], E1: ['rumah-biru', 'rumah biru'], E3: ['rumah-kuning', 'rumah kuning'], C4: ['rumah-merah', 'rumah merah'], E4: ['balai-desa', 'balai desa'] };
const HALANG = { B2: 'kolam', B4: 'pohon', E2: 'pohon' };
const belok = (h, k) => PUTAR[(PUTAR.indexOf(h) + (k === 'Ka' ? 1 : 3)) % 4];

const gambarKartu = (k) => (k === 'M' ? gambarPanah('atas') : gb(k === 'Ka' ? 'belok-kanan' : 'belok-kiri'));
const kartu = (k, no, onKetuk) => {
  const b = el(onKetuk ? 'button' : 'div', { class: `srt-kartu ${k}`, type: onKetuk ? 'button' : null, 'aria-label': KARTU[k] }, gambarKartu(k), el('small', null, KARTU[k]), no ? el('i', null, no) : null);
  return onKetuk ? onTap(b, () => onKetuk(b)) : b;
};
const popo = (arah) => { const g = gb('popo', 'popo'); g.style.rotate = `${PUTAR.indexOf(arah) * 90}deg`; return g; };

function denah(tujuan, onPetak, mulai = 'A1', hadap = 'atas') {
  const isi = { A1: { gambar: () => gb('kantor-pos'), label: 'kantor pos', cls: 'jalan pos' } };
  for (const [n, [g, l]] of Object.entries(BANGUNAN)) isi[n] = { gambar: () => gb(g), label: l, cls: `jalan ${n === tujuan ? 'tujuan' : ''}` };
  for (const [n, g] of Object.entries(HALANG)) isi[n] = { gambar: () => gb(g), cls: g };
  const robot = popo(hadap);
  const p = peta({ kolom: 5, baris: 4, isi, pion: () => robot, onPetak, cls: 'denah' });
  let sudut = PUTAR.indexOf(hadap) * 90;
  const d = {
    node: p.node, p, hadap,
    awal() { sudut = PUTAR.indexOf(hadap) * 90; robot.style.rotate = `${sudut}deg`; d.hadap = hadap; p.bersih(); p.taruh(mulai); },
    // Runs one card. Returns a message when Popo is blocked.
    satu(k) {
      if (k !== 'M') { d.hadap = belok(d.hadap, k); sudut += k === 'Ka' ? 90 : -90; robot.style.rotate = `${sudut}deg`; return null; }
      const n = maju(p.di, d.hadap, 5, 4);
      if (!n) { p.geleng(); return 'Popo berhenti karena sudah sampai di tepi denah.'; }
      if (HALANG[n]) { p.geleng(); return `Popo berhenti karena ada ${HALANG[n]} di depannya.`; }
      if (BANGUNAN[n] && tujuan && n !== tujuan) { p.geleng(); return `Popo berhenti karena ${BANGUNAN[n][1]} bukan tujuannya.`; }
      p.jejak(p.di);
      p.taruh(n);
      return null;
    },
  };
  d.awal();
  return d;
}

// Shows a program and highlights the running card. done(pesan|null, index).
function jalankan(d, program, kartuNode, sound, done) {
  d.awal();
  let henti = null;
  langkah(d.node, program.length, 620, (i) => {
    if (henti) return;
    kartuNode.forEach((k, j) => k.classList.toggle('nyala', i === j));
    sound.hop?.();
    const pesan = d.satu(program[i]);
    if (pesan) { henti = [pesan, i]; kartuNode[i].classList.add('macet'); }
  }, () => { if (!henti) kartuNode.forEach((k) => k.classList.remove('nyala')); done(...(henti ?? [null, -1])); });
}

const baris = (program) => { const k = program.map((x, i) => kartu(x, i + 1)); return { k, node: el('div', { class: 'srt-program' }, k) }; };

function belokDulu(wrap, ctx, next) {
  const soal = [['atas', 'Ka'], ['kanan', 'Ka'], ['bawah', 'Ka'], ['bawah', 'Ki']];
  const kotak = el('div', { class: 'srt-belok' });
  beruntun(wrap, ctx, kotak, soal.map(([h, k], i) => ({
    teks: `Popo menghadap ${HADAP[h]}, lalu menjalankan kartu ${KARTU[k]}. Ke mana Popo menghadap sekarang? ${i ? '' : 'Bagian depan Popo memiliki dua mata dan segitiga jingga.'}`.trim(),
    mulai: () => kotak.replaceChildren(popo(h), kartu(k)),
    opsi: ['atas', 'kanan', 'bawah', 'kiri'].map((a) => [gambarPanah(a), HADAP[a]]), benar: HADAP[belok(h, k)],
    salah: h === 'bawah' ? 'Popo menghadap ke bawah, jadi kanan dan kirinya terbalik dengan kanan dan kirimu.' : 'Bayangkan kamu menjadi Popo dan menghadap ke arah yang sama.',
    ok: `Benar. Sekarang Popo menghadap ${HADAP[belok(h, k)]}.`,
    sesudah: () => { const p = kotak.querySelector('.popo'); p.style.rotate = `${PUTAR.indexOf(h) * 90 + (k === 'Ka' ? 90 : -90)}deg`; },
  })), () => next(2200), 'arah');
}

function telusuri(wrap, ctx, next) {
  const program = ['M', 'M', 'Ka', 'M', 'M', 'Ki', 'M'], jalur = ['A1', 'A2', 'A3', 'A3', 'B3', 'C3', 'C3', 'C4'];
  const pesan = kabar();
  let i = 0;
  const b = baris(program);
  const d = denah(null, (nama, c) => {
    if (i >= program.length) return;
    if (nama !== jalur[i + 1]) {
      ctx.mistake();
      shake(c);
      pesan.salah(program[i] === 'M' ? `Popo sedang menghadap ${HADAP[d.hadap]}. Kartu MAJU memindahkan Popo satu petak ke depannya.` : 'Kartu belok hanya memutar Popo. Popo tetap berada di petak yang sama.');
      return;
    }
    d.satu(program[i]);
    ctx.sound.tap();
    i++;
    b.k.forEach((k, j) => k.classList.toggle('nyala', j === i));
    if (i < program.length) { pesan.info(program[i - 1] === 'M' ? `Popo maju ke petak ${jalur[i]}.` : `Popo berputar di petak ${jalur[i]}. Sekarang ia menghadap ${HADAP[d.hadap]}.`); return; }
    pesan.ok('Popo sampai di rumah merah. Kartu belok hanya memutar Popo, jadi petak yang dilewati lebih sedikit daripada kartunya.');
    next(3400);
  });
  b.k[0].classList.add('nyala');
  wrap.append(tanya('Jalankan program Popo kartu demi kartu. Lihat kartu yang menyala, lalu ketuk petak tempat Popo berada sesudah kartu itu.'), el('div', { class: 'pk-dua srt-dua' }, d.node, b.node), pesan.node);
}

// The program editor: tap a card to add it, tap a placed card to remove it.
function editor(d, { maks, sound, pesan, selesai }) {
  let program = [], sibuk = false;
  const tempat = el('div', { class: 'srt-program isi' });
  let node = [];
  function gambar() {
    node = program.map((k, i) => kartu(k, i + 1, () => { if (sibuk) return; program.splice(i, 1); sound.tap(); gambar(); }));
    tempat.replaceChildren(...node, ...Array.from({ length: maks - program.length }, (_, i) => el('div', { class: 'srt-kartu kosong' }, el('i', null, program.length + i + 1))));
    jalan.disabled = !program.length;
  }
  const pilih = el('div', { class: 'srt-pilih' }, Object.keys(KARTU).map((k) => kartu(k, null, (b) => {
    if (sibuk) return;
    if (program.length === maks) { shake(b); pesan.salah('Papan programnya sudah penuh. Ketuk kartu di papan untuk menghapusnya.'); return; }
    program.push(k);
    sound.tap();
    gambar();
  })));
  const jalan = button('▶ Jalankan', () => {
    if (sibuk || !program.length) return;
    sibuk = true;
    pesan.hapus();
    jalankan(d, program, node, sound, (p, i) => { sibuk = selesai(p, program, i) === true; });
  }, 'primary');
  const hapus = button('Hapus semua', () => { if (sibuk) return; program = []; d.awal(); gambar(); });
  gambar();
  return el('div', { class: 'pk-sisi srt-editor' }, tempat, pilih, el('div', { class: 'pk-baris' }, jalan, hapus));
}

const tulis = (tujuan, { teks, maks, singkat, mulai = 'A1', hadap = 'atas' }) => (wrap, ctx, next) => {
  const pesan = kabar();
  const nama = BANGUNAN[tujuan]?.[1] ?? 'kantor pos';
  const d = denah(tujuan, null, mulai, hadap);
  if (tujuan === 'A1') d.p.sel.A1.classList.add('tujuan');
  const e = editor(d, { maks, sound: ctx.sound, pesan, selesai(p, program) {
    if (!p && d.p.di === tujuan) {
      d.p.pion.classList.add('senang');
      pesan.ok(`Popo sampai di ${nama} dengan ${program.length} kartu. ${program.length > singkat ? `Program terpendeknya memakai ${singkat} kartu.` : 'Itu program terpendek!'}`);
      next(3000);
      return true;
    }
    ctx.mistake();
    pesan.salah(p ? `${p} Perbaiki programnya.` : `Popo berhenti di petak ${d.p.di}, belum di ${nama}. Perbaiki programnya.`);
    return false;
  } });
  wrap.append(tanya(teks), el('div', { class: 'pk-dua srt-dua' }, d.node, e), pesan.node);
};

function keliru(wrap, ctx, next) {
  const program = ['M', 'M', 'Ka', 'M', 'M', 'M', 'Ka', 'M', 'M', 'Ka', 'M'];
  const pesan = kabar();
  const d = denah(null);
  d.p.sel.E1.classList.add('tujuan');
  let tahap = 0;
  const p = tanya('Wayan menulis program ini untuk rumah biru. Tekan tombol Jalankan, dan perhatikan rumah tempat Popo berhenti.');
  const node = program.map((x, i) => kartu(x, i + 1, (b) => {
    if (tahap !== 1) return;
    if (i !== 9) { ctx.mistake(); shake(b); pesan.salah(i > 9 ? 'Popo sudah menghadap ke arah yang keliru sebelum kartu itu.' : 'Sampai kartu itu, Popo masih berjalan ke arah yang benar.'); return; }
    tahap = 2;
    b.classList.add('nyala');
    pesan.hapus();
    ctx.sound.good();
    jalan.remove();
    opsi.append(...['M', 'Ki', 'Ka'].map((k) => kartu(k, null, (c) => {
      if (tahap !== 2) return;
      if (k !== 'Ki') { ctx.mistake(); shake(c); pesan.salah(k === 'Ka' ? 'Itu kartu yang dipakai Wayan, dan Popo berbelok ke arah yang keliru.' : 'Popo harus berbelok dulu supaya menghadap ke rumah biru.'); return; }
      tahap = 3;
      opsi.replaceChildren();
      const baru = program.map((y, j) => (j === 9 ? 'Ki' : y));
      const ganti = kartu('Ki', 10);
      node[9].replaceWith(ganti);
      node[9] = ganti;
      jalankan(d, baru, node, ctx.sound, () => {
        d.p.pion.classList.add('senang');
        pesan.ok('Suratnya sampai di rumah biru. Di petak D1, Popo menghadap ke bawah, jadi kiri Popo berada di sebelah kananmu.');
        next(3800);
      });
    })));
    p.textContent = 'Kartu nomor 10 memang keliru. Kartu apa yang seharusnya dipakai? Ketuk penggantinya.';
  }));
  const jalan = button('▶ Jalankan', () => {
    jalan.disabled = true;
    jalankan(d, program, node, ctx.sound, () => {
      jalan.disabled = false;
      if (tahap) return;
      tahap = 1;
      p.textContent = 'Surat itu sampai di rumah hijau, bukan di rumah biru. Satu kartu keliru. Ketuk kartu yang keliru itu.';
    });
  }, 'primary');
  const opsi = el('div', { class: 'srt-pilih' }, jalan);
  wrap.append(p, el('div', { class: 'pk-dua srt-dua' }, d.node, el('div', { class: 'pk-sisi srt-editor' }, el('div', { class: 'srt-program' }, node), opsi)), pesan.node);
}

const rumahTujuan = duaTim('surat', {
  tirai: false,
  sembunyi(wrap, t) {
    const d = denah(null, (n, c) => { if (BANGUNAN[n]) t.siap(n); else shake(c); });
    Object.keys(BANGUNAN).forEach((n) => d.p.sel[n].classList.add('bisa'));
    wrap.append(tanya(`${t.a}, ketuk satu bangunan tujuan di denah. Setelah itu, ${t.b} menulis program supaya Popo sampai di sana.`), d.node);
  },
  tebak(wrap, t) {
    const pesan = kabar(), tujuan = t.rahasia, nama = BANGUNAN[tujuan][1];
    const d = denah(tujuan);
    let coba = 0;
    const isi = el('div', { class: 'pk-dua srt-dua' }, d.node);
    isi.append(editor(d, { maks: 12, sound: t.ctx.sound, pesan, selesai(p) {
      const sampai = !p && d.p.di === tujuan;
      if (sampai || ++coba === 3) { t.selesai(sampai ? 3 - coba : 0, sampai ? `Popo sampai di ${nama}.` : `Popo belum sampai di ${nama} setelah tiga kali mencoba.`); return true; }
      t.ctx.sound.bad();
      pesan.salah(`${p ?? `Popo berhenti di petak ${d.p.di}.`} ${t.b} masih boleh mencoba ${3 - coba} kali.`);
      return false;
    } }));
    wrap.append(tanya(`${t.b}, tulis program supaya Popo sampai di ${nama}. Kalian boleh mencoba tiga kali.`), isi, pesan.node);
  },
});

export default {
  id: 'sda-20-robot-surat',
  title: 'Robot Pengantar Surat',
  topic: 'Belok kiri dan kanan',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '📮',
  source: null,
  rounds: 7,
  maxPlayers: 4,
  goal: 'Anak menulis dan menjalankan program dengan perintah maju, belok kiri, dan belok kanan menurut arah hadap robot, lalu menemukan perintah yang keliru.',
  extraModes: [{ id: 'tujuan', icon: '🏠', label: 'Rumah Tujuan', desc: 'Satu tim memilih bangunan, lalu tim lain menulis program untuk ke sana.', create: rumahTujuan }],
  create: ronde('surat', [belokDulu, telusuri,
    tulis('C1', { maks: 6, singkat: 3, teks: 'Tulis program supaya Popo mengantar surat ke rumah hijau. Popo mulai dari kantor pos dan menghadap ke atas. Ketuk kartu untuk menambahkannya, lalu tekan Jalankan.' }),
    tulis('E3', { maks: 10, singkat: 7, teks: 'Sekarang surat untuk rumah kuning. Popo tidak boleh melewati kolam, pohon, dan bangunan lain. Ketuk kartu untuk menulis programnya.' }),
    keliru,
    tulis('E4', { maks: 12, singkat: 10, teks: 'Surat terakhir untuk balai desa. Jalan dari rumah kuning tertutup karena Popo tidak boleh melewati bangunan lain. Ketuk kartu untuk menulis programnya.' }),
    tulis('A1', { maks: 10, singkat: 9, mulai: 'E3', hadap: 'kanan', teks: 'Popo sudah sampai di rumah kuning dan masih menghadap ke kanan. Ketuk kartu untuk menulis program supaya Popo pulang ke kantor pos.' }),
  ]),
};
