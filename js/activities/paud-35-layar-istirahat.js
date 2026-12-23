// Layar Istirahat Dulu — PAUD (4–6 tahun), memakai layar dengan sehat.
// Sort activities, compare two days, then really rest the eyes.

import { button, choice, dnd, el, gb, kabar, kartu, langkah, pilihAngka, ronde, shake, tanya } from './paud-kit.js';

const KEGIATAN = { video: ['menonton video', 1], bola: ['bermain bola', 0], gim: ['gim di tablet', 1], buku: ['membaca buku', 0], panggilan: ['panggilan video', 1], pasir: ['bermain pasir', 0], makan: ['makan', 0] };
const kartuKeg = (k, atr = {}) => el('div', { class: 'lyr-kartu', ...atr }, el('span', { class: 'lyr-gambar' }, gb(`g-${k}`)), el('b', null, KEGIATAN[k][0]));

function pilah(wrap, ctx, next) {
  const pesan = kabar();
  let sisa = 6;
  const wadah = (v, ikon, nama) => el('div', { class: `lyr-wadah ${v ? 'pakai' : 'tanpa'}`, 'data-drop': String(v) }, el('div', { class: 'lyr-kepala' }, el('span', null, ikon), el('b', null, nama)), el('div', { class: 'lyr-isi' }));
  const papan = el('div', { class: 'lyr-papan' }, el('div', { class: 'lyr-rak' }, ctx.rand.shuffle(['video', 'bola', 'gim', 'buku', 'panggilan', 'pasir']).map((k) => kartuKeg(k, { 'data-drag': '', 'data-k': k }))),
    el('div', { class: 'lyr-dua' }, wadah(1, '📺', 'layar'), wadah(0, '🌳', 'tanpa layar')));
  dnd(papan, (item, target) => {
    const [nama, v] = KEGIATAN[item.dataset.k];
    if (String(v) !== target.dataset.drop) { ctx.mistake(); shake(item); pesan.salah(v ? `Lihat gambarnya lagi. Kegiatan ${nama} memakai layar.` : `Lihat gambarnya lagi. Tidak ada layar saat ${nama}.`); return; }
    item.classList.add('locked');
    target.querySelector('.lyr-isi').append(item);
    ctx.sound.tap();
    if (--sisa) return;
    pesan.ok('Benar. Tiga kegiatan memakai layar, dan tiga kegiatan tidak memakai layar.');
    next(2400);
  });
  wrap.append(tanya('Kegiatan Banyu mana yang memakai layar? Seret setiap gambar ke kelompok "layar" atau kelompok "tanpa layar".'), papan, pesan.node);
}

const banyak = (hari) => hari.filter((k) => KEGIATAN[k][1]).length;
function bandingkan(pilih) {
  return (wrap, ctx, next) => {
    const hari = pilih(ctx);
    const pesan = kabar();
    const teks = tanya('');
    const jumlah = hari.map(() => el('span', { class: 'lyr-jumlah' }, '?'));
    const baris = hari.map((h, i) => el('div', { class: 'lyr-hari' }, el('b', { class: 'lyr-huruf' }, `Hari ${'AB'[i]}`), el('div', { class: 'lyr-deret' }, h.map((k) => kartuKeg(k))), jumlah[i]));
    const bawah = el('div', { class: 'lyr-bawah' });
    function hitung(i) {
      teks.textContent = `Berapa kali Banyu memakai layar pada hari ${'AB'[i]}? Hitung gambarnya, lalu ketuk angkanya.`;
      baris.forEach((b, j) => b.classList.toggle('kini', i === j));
      const n = banyak(hari[i]);
      bawah.replaceChildren(pilihAngka([0, 1, 2, 3, 4, 5], n, {
        benar() {
          ctx.sound.good();
          jumlah[i].replaceChildren(`${n} kali`);
          jumlah[i].classList.add('isi');
          pesan.info(`Benar, layar dipakai ${n} kali pada hari ${'AB'[i]}.`);
          if (i === 0) hitung(1); else sehat();
        },
        salah() { ctx.mistake(); pesan.salah('Hitung lagi. Cari gambar televisi dan gambar tablet saja.'); },
      }));
    }
    function sehat() {
      teks.textContent = 'Hari mana yang lebih sehat untuk mata dan badan Banyu? Ketuk harinya.';
      baris.forEach((b) => b.classList.remove('kini'));
      const b = banyak(hari[0]) < banyak(hari[1]) ? 0 : 1;
      let selesai = false;
      bawah.replaceChildren(el('div', { class: 'pk-baris' }, [0, 1].map((i) => kartu(el('span', { class: 'lyr-besar' }, 'AB'[i]), `Hari ${'AB'[i]}`, (k) => {
        if (selesai) return;
        if (i !== b) { ctx.mistake(); k.disabled = true; shake(k); pesan.salah('Pada hari itu, layar dipakai lebih sering. Mata Banyu bisa lelah.'); return; }
        selesai = true;
        k.classList.add('benar');
        pesan.ok(`Benar. Pada hari ${'AB'[i]}, Banyu lebih banyak bergerak dan bermain tanpa layar.`);
        next(2800);
      }))));
    }
    wrap.append(teks, el('div', { class: 'lyr-banding' }, baris), bawah, pesan.node);
    hitung(0);
  };
}

function yangJauh(wrap, ctx, next) {
  const isi = (a, b, jauh) => el('span', { class: `lyr-pandang ${jauh ? 'jauh' : ''}` }, a, b);
  const i = (x) => el('i', null, x);
  choice(wrap, {
    prompt: 'Mata beristirahat saat melihat benda yang jauh. Benda mana yang letaknya jauh? Ketuk jawabanmu.', ctx, columns: 3,
    options: [
      { icon: isi(gb('tablet'), i('🤲')), label: 'tablet di tangan', correct: false },
      { icon: isi(el('span', { class: 'lyr-jendela' }, i('🌳')), null, true), label: 'pohon di luar jendela', correct: true },
      { icon: isi(gb('g-buku'), i('🧒')), label: 'buku di pangkuan', correct: false },
    ],
    hint: 'Benda itu dekat dengan mata, sehingga mata tetap bekerja keras. Cari benda yang berada di luar rumah.',
    onRight: () => next(),
  });
}

function istirahat(wrap, ctx, next) {
  const angka = el('div', { class: 'lyr-angka' }, '👀');
  const teks = tanya('Sekarang, istirahatkan matamu. Berdirilah dan cari satu benda yang jauh, misalnya pohon di luar jendela. Lalu, ketuk "Aku siap".');
  const mulai = button('Aku siap', () => {
    if (mulai.disabled) return;
    mulai.disabled = true;
    mulai.hidden = true;
    teks.textContent = 'Lihat benda yang jauh itu, jangan lihat layar. Berhitunglah bersama-sama sampai 20.';
    wrap.classList.add('redup');
    let n = 0;
    langkah(angka, 20, 1000, () => { angka.textContent = ++n; wrap.style.setProperty('--redup', 0.25 + n * 0.03); ctx.sound.tap(); }, () => {
      wrap.classList.remove('redup');
      angka.textContent = '😊';
      teks.textContent = 'Matamu sudah beristirahat. Kedipkan mata, lalu gerakkan badanmu.';
      next(3500);
    });
  }, 'primary');
  wrap.append(teks, angka, mulai);
}

export default {
  id: 'paud-35-layar-istirahat',
  title: 'Layar Istirahat Dulu',
  topic: 'Memakai layar dengan sehat',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '😌',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak membedakan kegiatan dengan layar dan tanpa layar, lalu berlatih mengistirahatkan mata.',
  create: ronde('layar-istirahat', [
    pilah, bandingkan(() => [['video', 'gim', 'makan', 'video', 'gim'], ['bola', 'buku', 'video', 'pasir', 'makan']]), yangJauh, istirahat,
    bandingkan((ctx) => {
      const L = ['video', 'gim', 'panggilan'], T = ['bola', 'buku', 'pasir', 'makan'];
      const buat = (n) => ctx.rand.shuffle([...Array.from({ length: n }, () => ctx.rand.pick(L)), ...ctx.rand.shuffle(T).slice(0, 5 - n)]);
      const [a, b] = ctx.rand.shuffle([1, 2, 3, 4]);
      return [buat(a), buat(b)];
    }),
  ]),
};
