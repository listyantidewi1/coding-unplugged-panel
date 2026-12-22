// Perahu Kertas dan Langkah yang Hilang — SD Awal (7–9 tahun), menemukan
// langkah yang hilang (debugging a sequence).

import { button, duaTim, el, gb, kabar, langkah, nomor, onTap, ronde, shake, tanya, tombol } from './sda-kit.js';

const LENGKAP = ['Lipat kertas menjadi dua. Lipatannya ada di atas.', 'Lipat dua sudut atas ke tengah. Bentuknya seperti atap.', 'Lipat tepi bawah yang depan ke atas.',
  'Balik kertasmu, lalu lipat tepi bawah yang satu lagi ke atas.', 'Buka bagian bawah, lalu rapatkan sampai menjadi belah ketupat.', 'Lipat sudut bawah yang depan ke atas.',
  'Balik kertasmu, lalu lipat sudut bawah yang satu lagi ke atas.', 'Buka bagian bawah, lalu rapatkan sampai menjadi belah ketupat kecil.', 'Tarik dua ujung atas ke samping. Perahu pun jadi!'];
const FAREL = [0, 1, 2, 3, 4, 5, 7, 8];
const HURUF = 'ABCDEFGHI';
const polos = () => el('span', { class: 'prh-polos' });
const kertas = (t) => (t ? gb(t === 'kusut' ? 'kertas-kusut' : `kertas-${t}`) : polos());

// The list of steps. `ids` index into `teks`; tapping a gap calls onCelah(i).
function daftar(ids, teks, { onCelah, onKartu, sisip } = {}) {
  const isi = [];
  const celah = (i) => onTap(el('button', { class: 'prh-celah', type: 'button', 'aria-label': `Celah sebelum langkah ${i + 1}` }, el('span', null, '＋')), (e) => onCelah(i, e.currentTarget));
  ids.forEach((id, i) => {
    if (onCelah) isi.push(celah(i));
    const k = el(onKartu ? 'button' : 'div', { class: `prh-langkah ${id === sisip ? 'sisip' : ''}`, type: onKartu ? 'button' : null }, nomor(i + 1), el('span', null, teks[id]));
    if (onKartu) onTap(k, () => onKartu(i, k));
    isi.push(k);
  });
  if (onCelah) isi.push(celah(ids.length));
  const node = el('div', { class: `prh-daftar ${onCelah ? 'bercelah' : ''}` }, isi);
  const kartu = [...node.querySelectorAll('.prh-langkah')];
  return { node, kartu, nyala: (i, cls = 'nyala') => kartu.forEach((k, j) => { k.classList.toggle(cls, j === i); if (cls === 'nyala') k.classList.remove('gagal'); }) };
}

// Paper after running the steps `ids` one by one: each step must follow the
// previous fold, otherwise the paper crumples there.
function bentuk(ids, i) {
  let t = 0;
  for (let j = 0; j <= i; j++) { if (ids[j] !== t) return 'kusut'; t = ids[j] + 1; }
  return t;
}

function lipat(wrap, ctx, next) {
  const pesan = kabar();
  let i = 0;
  const layar = el('div', { class: 'prh-kertas' }, kertas(0));
  const d = daftar(FAREL, LENGKAP, { onKartu(j, k) {
    if (i > 6) return;
    if (j !== i) { ctx.mistake(); shake(k); pesan.salah(`Kerjakan petunjuk secara berurutan. Sekarang giliran langkah ${i + 1}.`); return; }
    const t = bentuk(FAREL, i);
    layar.replaceChildren(kertas(t));
    ctx.sound.tap();
    i++;
    if (t !== 'kusut') { d.nyala(i); pesan.info(`Langkah ${i} sudah dikerjakan.`); return; }
    d.nyala(-1);
    k.classList.add('gagal');
    pesan.ok('Langkah 7 tidak dapat dikerjakan, dan kertasnya kusut. Ada satu langkah yang hilang dari petunjuk Farel.');
    next(4200);
  } });
  d.nyala(0);
  wrap.append(tanya('Farel melipat kertas sesuai petunjuk ini, tetapi perahunya tidak jadi. Ketuk langkah satu per satu, dan perhatikan bentuk kertasnya.'),
    el('div', { class: 'pk-dua' }, d.node, layar), pesan.node);
}

function cocokkan(wrap, ctx, next) {
  const pesan = kabar();
  let beres = false;
  const d = daftar(FAREL, LENGKAP);
  const gambar = el('div', { class: 'prh-gambar' }, HURUF.split('').map((h, t) => {
    const k = el('button', { class: 'pk-kartu', type: 'button' }, gb(`kertas-${t + 1}`), nomor(h));
    return onTap(k, () => {
      if (beres || k.disabled) return;
      if (t !== 6) { k.disabled = true; ctx.mistake(); shake(k); const n = FAREL.indexOf(t); pesan.salah(`Gambar ${h} adalah hasil langkah ${n + 1}.`); d.nyala(n); return; }
      beres = true;
      k.classList.add('benar');
      d.nyala(-1);
      pesan.ok('Benar. Tidak ada langkah yang mengubah gambar F menjadi gambar G.');
      next(3000);
    });
  }));
  wrap.append(tanya('Gambar A sampai I memperlihatkan bentuk kertas yang benar secara berurutan. Satu gambar tidak memiliki langkah. Ketuk gambar itu.'),
    el('div', { class: 'pk-dua' }, d.node, gambar), pesan.node);
}

// Pick the gap, then the missing card, then watch the repaired steps run.
function sisipkan({ prompt, teks, ids, hilang, pilihan, layar, jalan, petunjuk, hore }) {
  return (wrap, ctx, next) => {
    const pesan = kabar();
    const benar = ids.findIndex((x) => x > hilang);
    const p = tanya(prompt), bawah = el('div', { class: 'sd-opsi panjang' });
    const kotak = el('div', { class: 'prh-kertas' }, layar());
    const kiri = el('div', { class: 'prh-wadah' });
    const d = daftar(ids, teks, { onCelah(i, b) {
      if (bawah.childNodes.length) return;
      if (i !== benar) { b.disabled = true; ctx.mistake(); shake(b); pesan.salah(petunjuk(i, benar)); return; }
      b.classList.add('benar');
      ctx.sound.good();
      pesan.hapus();
      p.textContent = 'Letaknya benar. Sekarang, ketuk langkah yang hilang.';
      bawah.append(...ctx.rand.shuffle(pilihan).map(([t, salah]) => tombol(null, t, (k) => {
        if (salah) { k.disabled = true; ctx.mistake(); shake(k); pesan.salah(salah); return; }
        bawah.replaceChildren();
        pesan.info('Petunjuk dijalankan lagi dari awal.');
        const baru = [...ids.slice(0, benar), hilang, ...ids.slice(benar)];
        const l = daftar(baru, teks, { sisip: hilang });
        kiri.replaceChildren(l.node);
        kotak.replaceChildren(layar());
        langkah(kotak, baru.length, 850, (j) => { l.nyala(j); jalan(kotak, baru, j); ctx.sound.tap(); }, () => { l.nyala(-1); pesan.ok(hore); next(3200); });
      })));
    } });
    kiri.append(d.node);
    wrap.append(p, el('div', { class: 'pk-dua' }, kiri, el('div', { class: 'pk-sisi prh-sisi' }, kotak, bawah)), pesan.node);
  };
}

const perahu = sisipkan({
  prompt: 'Langkah yang hilang mengubah gambar F menjadi gambar G. Ketuk tanda ＋ di tempat langkah itu harus disisipkan.',
  teks: LENGKAP, ids: FAREL, hilang: 6,
  pilihan: [[LENGKAP[6]], ['Lipat kertas menjadi dua sekali lagi.', 'Lihat gambar G. Kertasnya tidak dilipat menjadi dua lagi.'], ['Balik kertasmu.', 'Langkah itu belum lengkap. Setelah dibalik, apa yang harus dilipat?']],
  layar: () => el('div', { class: 'prh-pasangan' }, gb('kertas-6'), nomor('F'), el('span', null, '➡️'), gb('kertas-7'), nomor('G')),
  jalan: (kotak, ids, j) => kotak.replaceChildren(kertas(bentuk(ids, j))),
  petunjuk: (i, b) => (i < b ? 'Sampai langkah 6, bentuk kertasnya masih benar.' : 'Kertasnya sudah kusut sebelum langkah itu.'),
  hore: 'Perahunya jadi! Langkah itu disisipkan di antara langkah 6 dan langkah 7.',
});

const ROBOT = ['Ambil botol.', 'Buka tutup botol.', 'Tuang air ke botol.', 'Pasang tutup botol.', 'Masukkan botol ke tas.'];
const GAMBAR = { 0: ['🤖', 'botol-tutup'], 1: ['🤖', 'botol-buka'], 2: ['🫗', 'botol-buka'], 3: ['💧', 'botol-tutup'], 4: ['🎒', null] };
const robot = (ket, ikon, botol, cls = '') => el('div', { class: `prh-robot ${cls}` }, gb('robot-ungu'), el('span', null, ikon), botol ? gb(botol) : null, el('b', null, ket));
const jalanRobot = (basah) => (kotak, ids, j) => {
  const id = ids[j], [ikon, botol] = GAMBAR[id];
  const tumpah = id === 4 && basah;
  kotak.replaceChildren(robot(tumpah ? 'Tas robot basah di dalam!' : ROBOT[id], ikon, botol, tumpah ? 'basah' : ''));
};
const botolSatu = sisipkan({
  prompt: 'Robot mengisi botol sesuai tiga langkah ini, tetapi air tumpah ke meja. Botolnya masih tertutup! Ketuk tanda ＋ di tempat langkah yang hilang.',
  teks: ROBOT, ids: [0, 2, 4], hilang: 1,
  pilihan: [[ROBOT[1]], ['Isi teko dengan air.', 'Tekonya sudah berisi air. Masalahnya ada pada botol.'], ['Goyangkan botol.', 'Air tetap tidak dapat masuk kalau botolnya hanya digoyangkan.']],
  layar: () => robot('Air tumpah ke meja!', '🫗', 'botol-tutup', 'basah'),
  jalan: jalanRobot(true),
  petunjuk: (i) => (i === 0 ? 'Robot belum memegang botol di awal petunjuk.' : 'Air sudah tumpah sebelum langkah itu.'),
  hore: 'Air sudah masuk ke botol. Namun, sekarang tas robot basah di dalam. Masih ada langkah yang hilang.',
});
const botolDua = sisipkan({
  prompt: 'Air sudah masuk ke botol, tetapi tas robot basah di dalam. Masih ada satu langkah yang hilang. Ketuk tanda ＋ di tempat langkah itu.',
  teks: ROBOT, ids: [0, 1, 2, 4], hilang: 3,
  pilihan: [[ROBOT[3]], ['Ambil tas yang lebih besar.', 'Tas yang besar tetap basah kalau airnya tumpah dari botol.'], ['Buka tutup botol lagi.', 'Botolnya sudah terbuka. Justru itu yang membuat air tumpah.']],
  layar: () => robot('Tas robot basah di dalam!', '🎒', 'botol-buka', 'basah'),
  jalan: jalanRobot(false),
  petunjuk: (i) => (i === 4 ? 'Botolnya sudah berada di dalam tas. Air sudah tumpah.' : 'Sampai di bagian itu, robot masih bekerja dengan benar.'),
  hore: 'Petunjuknya sudah lengkap. Langkah kedua yang hilang baru terlihat setelah petunjuk dijalankan lagi.',
});

const sembunyikan = duaTim('perahu', {
  sembunyi(wrap, t) {
    const d = daftar(LENGKAP.map((_, i) => i), LENGKAP, { onKartu: (i) => t.siap(i) });
    wrap.append(tanya(`Petunjuk ini sudah lengkap. ${t.a}, ketuk satu langkah untuk disembunyikan. ${t.b} tidak boleh melihat layar.`), d.node);
  },
  tebak(wrap, t) {
    const ids = LENGKAP.map((_, i) => i).filter((i) => i !== t.rahasia);
    const pesan = kabar();
    let coba = 0, selesai = false;
    const layar = el('div', { class: 'prh-kertas' }, kertas(0));
    const d = daftar(ids, LENGKAP, { onCelah(i, b) {
      if (selesai) return;
      if (i !== t.rahasia) {
        b.disabled = true;
        t.ctx.sound.bad();
        if (++coba < 2) { shake(b); pesan.salah('Belum tepat. Jalankan petunjuknya, lalu perhatikan bentuk kertasnya.'); return; }
      }
      selesai = true;
      jalan.remove();
      d.node.querySelectorAll('.prh-celah').forEach((x) => x.remove());
      d.node.classList.remove('bercelah');
      const poin = i === t.rahasia ? 2 - coba : 0;
      t.selesai(poin, `Langkah yang hilang adalah "${LENGKAP[t.rahasia]}"`);
    } });
    const jalan = button('▶ Jalankan petunjuk', () => {
      jalan.disabled = true;
      layar.replaceChildren(kertas(0));
      let mati = false;
      langkah(layar, ids.length, 750, (j) => {
        if (mati || selesai) return;
        const s = bentuk(ids, j);
        layar.replaceChildren(kertas(s));
        d.nyala(j);
        if (s === 'kusut') { mati = true; d.kartu[j].classList.add('gagal'); pesan.salah(`Langkah ${j + 1} tidak dapat dikerjakan.`); }
      }, () => { jalan.disabled = false; if (!mati && !selesai) pesan.salah('Semua langkah sudah selesai, tetapi perahunya belum jadi.'); });
    });
    wrap.append(tanya(`Satu langkah hilang. ${t.b}, jalankan petunjuknya, lalu ketuk tanda ＋ di tempat langkah yang hilang.`), el('div', { class: 'pk-dua' }, d.node, el('div', { class: 'pk-sisi' }, layar, jalan)), pesan.node);
  },
});

export default {
  id: 'sda-18-perahu-kertas',
  title: 'Perahu Kertas dan Langkah yang Hilang',
  topic: 'Langkah yang hilang',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '⛵',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak menjalankan petunjuk langkah demi langkah, menemukan tempat langkah yang hilang, lalu menyisipkan langkah itu.',
  extraModes: [{ id: 'sembunyi', icon: '🙈', label: 'Sembunyikan Langkah', desc: 'Satu tim menyembunyikan satu langkah, lalu tim lain menunjuk tempatnya.', create: sembunyikan }],
  create: ronde('perahu', [lipat, cocokkan, perahu, botolSatu, botolDua]),
};
