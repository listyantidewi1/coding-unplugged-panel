// Antre di Puskesmas — SD Awal (7–9 tahun), antrean (queue).
// Seat patients by arrival time, run call and arrival events, then add a rule
// for emergency patients.

import { beruntun, button, dnd, el, gb, kabar, nomor, onTap, ronde, shake, tanya } from './sda-kit.js';

const PASIEN = [['bu-sri', 'Bu Sri', '07.02'], ['nenek', 'Nenek Ijah', '07.05'], ['pak-karim', 'Pak Karim', '07.10'], ['deni', 'Deni', '07.15'], ['kak-ketut', 'Kak Ketut', '07.20'],
  ['bu-ana', '', ''], ['butet', '', ''], ['pak-tono', '', '']];
const orang = (n, cls = '') => el('div', { class: `atr-orang ${cls}`, 'data-n': n }, gb(`duduk-${PASIEN[n - 1][0]}`), nomor(n));
const bangku = (isi, cls = '') => el('div', { class: `atr-bangku ${cls}` }, isi);
const pintu = (isi) => el('div', { class: 'atr-pintu' }, gb('pintu-periksa'), el('div', { class: 'atr-dalam' }, isi));

function datang(wrap, ctx, next) {
  const pesan = kabar();
  let sisa = 5;
  const kursi = [1, 2, 3, 4, 5].map((n) => el('div', { class: 'atr-kursi', 'data-drop': n }, nomor(n)));
  const tray = el('div', { class: 'atr-tunggu' }, ctx.rand.shuffle([0, 1, 2, 3, 4]).map((i) => el('div', { class: 'atr-pasien', 'data-drag': '', 'data-n': i + 1 },
    gb(`duduk-${PASIEN[i][0]}`), el('b', null, PASIEN[i][1]), el('span', { class: 'atr-jam' }, `🕖 ${PASIEN[i][2]}`))));
  const papan = el('div', { class: 'atr-papan' }, tray, bangku(kursi, 'lebar'));
  dnd(papan, (item, target) => {
    const n = Number(item.dataset.n), [, nama, jam] = PASIEN[n - 1];
    if (target.dataset.drop !== item.dataset.n) {
      ctx.mistake();
      shake(item);
      const dulu = n - 1;
      pesan.salah(`${nama} datang pukul ${jam}. ${dulu ? `Ada ${dulu} pasien yang datang lebih dulu.` : 'Tidak ada pasien yang datang lebih dulu.'}`);
      return;
    }
    item.classList.add('locked');
    target.replaceChildren(item, nomor(n));
    ctx.sound.tap();
    pesan.info(`${nama} mendapat nomor ${n}.`);
    if (--sisa) return;
    pesan.ok('Bu Sri dipanggil paling awal, dan Kak Ketut dipanggil paling akhir.');
    next(2600);
  });
  wrap.append(tanya('Lima pasien datang pada jam yang berbeda. Lihat jam datangnya, lalu seret setiap pasien ke kursi dengan nomor antrean yang benar.'), papan, pesan.node);
}

function tunggu(wrap, ctx, next) {
  const adegan = el('div', { class: 'atr-adegan' }, pintu(orang(1)), bangku([orang(2), orang(3), orang(4, 'sorot')]));
  beruntun(wrap, ctx, adegan, [
    { teks: 'Pasien nomor 1 baru saja masuk ke ruang periksa. Deni mendapat nomor 4. Berapa pasien lagi yang dipanggil sebelum Deni?', opsi: [1, 2, 3, 4], benar: 2,
      salah: 'Hitung pasien di bangku yang nomornya lebih kecil daripada nomor Deni.', ok: 'Benar, yaitu pasien nomor 2 dan nomor 3.' },
    { teks: 'Setiap pasien diperiksa selama 5 menit. Berapa menit Deni menunggu sampai ia dipanggil?', opsi: ['5 menit', '10 menit', '15 menit', '20 menit'], benar: '15 menit',
      salah: 'Deni menunggu sampai nomor 1, nomor 2, dan nomor 3 selesai diperiksa. Setiap pasien 5 menit.', ok: 'Benar. Waktunya 5 + 5 + 5 = 15 menit.' },
  ], () => next(2600));
}

function jalankan(wrap, ctx, next) {
  const kejadian = [0, 6, 0, 0, 7, 8, 0];
  const antre = [1, 2, 3, 4, 5];
  const pesan = kabar();
  let i = 0;
  const kartu = kejadian.map((k, j) => el('div', { class: `atr-kejadian ${k ? 'datang' : 'panggil'}` }, nomor(j + 1), el('span', null, k ? '🚶' : '📣'), el('b', null, k ? `DATANG nomor ${k}` : 'PANGGIL')));
  const kursi = bangku(antre.map((n) => orang(n)), 'lebar');
  const ruang = pintu(null);
  const catatan = el('p', { class: 'atr-catatan' });
  const prompt = tanya('Jalankan tujuh kejadian ini secara berurutan. Lihat kartu yang menyala, lalu tekan tombol yang sama.');
  const tulis = (n) => { catatan.replaceChildren(el('span', null, 'Nomor yang dilayani: ', el('b', null, n ?? '-')), el('span', null, 'Orang di bangku: ', el('b', null, antre.length))); };
  const nyala = () => kartu.forEach((k, j) => { k.classList.toggle('nyala', j === i); k.classList.toggle('lewat', j < i); });
  function tekan(panggil, b) {
    if (i >= kejadian.length) return;
    const k = kejadian[i];
    if (panggil !== !k) { ctx.mistake(); shake(b); pesan.salah(k ? `Kartu yang menyala bertulisan DATANG nomor ${k}.` : 'Kartu yang menyala bertulisan PANGGIL.'); return; }
    ctx.sound.tap();
    if (panggil) {
      const n = antre.shift();
      kursi.firstChild.remove();
      ruang.querySelector('.atr-dalam').replaceChildren(orang(n));
      pesan.info(`Nomor ${n} berada paling depan, jadi nomor ${n} masuk ke ruang periksa.`);
      tulis(n);
      dilayani = n;
    } else {
      antre.push(k);
      kursi.append(orang(k, 'baru'));
      pesan.info(`Nomor ${k} baru datang, jadi ia duduk di belakang.`);
      tulis(dilayani);
    }
    i++;
    nyala();
    if (i === kejadian.length) setTimeout(() => { if (wrap.contains(kursi)) akhir(); }, 1800);
  }
  let dilayani = null;
  const adegan = el('div', { class: 'atr-adegan' }, ruang, el('div', { class: 'pk-sisi' }, kursi, catatan));
  const a = button('📣 Panggil', () => tekan(true, a), 'primary'), b = button('🚶 Datang', () => tekan(false, b), 'primary');
  function akhir() {
    wrap.replaceChildren();
    beruntun(wrap, ctx, adegan, [
      { teks: 'Tujuh kejadian sudah selesai. Kalau perawat memanggil lagi, nomor berapa yang dipanggil?', opsi: [5, 6, 7, 8], benar: 5,
        salah: 'Pasien baru selalu duduk di belakang. Lihat pasien yang paling depan.', ok: 'Benar. Nomor yang dipanggil selalu berurutan walaupun pasien baru terus datang.' },
    ], () => next(2800));
  }
  nyala();
  tulis(null);
  wrap.append(prompt, el('div', { class: 'atr-daftar' }, kartu), adegan, el('div', { class: 'pk-baris' }, a, b), pesan.node);
}

function serobot(wrap, ctx, next) {
  const adegan = el('div', { class: 'atr-adegan' }, pintu(null), el('div', { class: 'atr-orang menyerobot' }, gb('duduk-pak-yos'), el('b', null, 'Pak Yos')), bangku([orang(6), orang(7), orang(8)]));
  beruntun(wrap, ctx, adegan, [
    { teks: 'Pak Yos baru datang. Ia tidak mengambil nomor, tetapi langsung berdiri di depan pintu. Kalau Pak Yos masuk lebih dulu, berapa orang yang menunggu lebih lama?', opsi: [1, 2, 3, 4], benar: 3,
      salah: 'Hitung semua pasien yang sudah menunggu di bangku.', ok: 'Benar, yaitu pasien nomor 6, 7, dan 8.' },
    { teks: 'Adilkah kalau Pak Yos masuk lebih dulu?', opsi: ['adil', 'tidak adil'], benar: 'tidak adil',
      salah: 'Pasien nomor 6, 7, dan 8 datang lebih dulu daripada Pak Yos.', ok: 'Benar. Mereka datang lebih dulu, tetapi harus menunggu lebih lama.' },
    { teks: 'Apa yang seharusnya dilakukan Pak Yos?', opsi: ['Berdiri lebih dekat ke pintu.', 'Mengambil nomor 9, lalu duduk di belakang.', 'Meminta nomor milik pasien lain.'], benar: 'Mengambil nomor 9, lalu duduk di belakang.',
      salah: 'Pasien lain tetap harus menunggu lebih lama kalau Pak Yos melakukan itu.', ok: 'Benar. Dengan begitu, semua orang mendapat giliran.' },
  ], () => next(2600));
}

function darurat(wrap, ctx, next) {
  const pasien = [['kakek', 'Kakek Wiryo', 'Dadanya sesak. Ia sulit bernapas.'], ['butet', 'Butet', 'Ia batuk dan pilek sejak kemarin.'], ['bu-ana', 'Bu Tuti', 'Ia ingin cepat pulang untuk memasak.']];
  const pesan = kabar();
  const pilih = ctx.rand.shuffle(pasien).map(([g, nama, cerita]) => {
    const k = el('button', { class: 'pk-kartu atr-kasus', type: 'button' }, gb(`duduk-${g}`), el('b', null, nama), el('span', null, cerita));
    return onTap(k, () => {
      if (k.disabled) return;
      if (g !== 'kakek') { k.disabled = true; ctx.mistake(); shake(k); pesan.salah(g === 'butet' ? 'Butet sakit ringan, jadi ia dapat menunggu gilirannya.' : 'Ingin cepat pulang bukan alasan untuk mendahului orang lain.'); return; }
      k.classList.add('benar');
      ctx.sound.good();
      pesan.ok('Benar. Kakek Wiryo sulit bernapas, jadi ia harus segera ditolong.');
      setTimeout(() => { if (k.isConnected) atur(); }, 2200);
    });
  });
  wrap.append(tanya('Pasien gawat darurat adalah pasien yang harus segera ditolong. Siapa yang gawat darurat? Ketuk kartunya.'), el('div', { class: 'pk-baris atr-pilih' }, pilih), pesan.node);

  function atur() {
    pesan.hapus();
    const celah = (n) => el('div', { class: 'atr-celah', 'data-drop': n }, el('span', null, '⬇️'));
    const kakek = el('div', { class: 'atr-pasien', 'data-drag': '' }, gb('duduk-kakek'), el('b', null, 'Kakek Wiryo'));
    const papan = el('div', { class: 'atr-papan' }, bangku([celah(0), orang(6), celah(1), orang(7), celah(2), orang(8), celah(3)], 'lebar bercelah'), kakek);
    let beres = false;
    dnd(papan, (item, target) => {
      if (beres) return;
      if (target.dataset.drop !== '0') { ctx.mistake(); shake(item); pesan.salah(`Kalau duduk di situ, Kakek Wiryo menunggu ${target.dataset.drop} pasien dulu. Padahal, ia harus segera ditolong.`); return; }
      beres = true;
      item.classList.add('locked');
      target.replaceWith(item);
      pesan.ok('Urutannya adalah Kakek Wiryo, nomor 6, nomor 7, lalu nomor 8. Aturan ini berlaku untuk semua orang.');
      next(3200);
    });
    wrap.replaceChildren(tanya('Aturan barunya begini. Pasien gawat darurat dipanggil lebih dulu. Pasien lain tetap dipanggil menurut nomornya. Seret Kakek Wiryo ke tempat yang sesuai dengan aturan itu.'), papan, pesan.node);
  }
}

export default {
  id: 'sda-17-antre-puskesmas',
  title: 'Antre di Puskesmas',
  topic: 'Antrean',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🏥',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak mengatur antrean menurut waktu datang, menjalankan kejadian "panggil" dan "datang", lalu menambahkan aturan untuk pasien gawat darurat.',
  create: ronde('antre-puskesmas', [datang, tunggu, jalankan, serobot, darurat]),
};
