// Siang dan Malam Berputar — PAUD (4–6 tahun), pengulangan tanpa akhir.
// A wheel of the day that keeps turning: morning, noon, evening, night.

import { button, choice, dnd, el, gb, kabar, kartu, onTap, ronde, shake, tanya } from './paud-kit.js';

const WAKTU = ['pagi', 'siang', 'sore', 'malam'];
const SELAMAT = { pagi: 'Matahari terbit dan ayam berkokok.', siang: 'Matahari berada tinggi di langit.', sore: 'Matahari hampir terbenam.', malam: 'Bulan dan bintang terlihat.' };

// The wheel shows one peg; maju() moves it one step and changes the sky.
function roda(mulai, { onMaju, ketuk = true } = {}) {
  let i = WAKTU.indexOf(mulai), putaran = i;
  const jepit = el('span', { class: 'sgm-jepit' }, el('i'));
  const bagian = WAKTU.map((w) => el('span', { class: `sgm-bagian ${w}` }, gb(`waktu-${w}`), el('b', null, w)));
  const node = el(ketuk ? 'button' : 'div', { class: 'sgm-roda', type: ketuk ? 'button' : null, 'aria-label': 'roda hari' }, bagian, el('span', { class: 'sgm-putar' }, '↻'), jepit);
  const tampil = () => {
    jepit.style.setProperty('--sudut', `${putaran * 90}deg`);
    bagian.forEach((b, k) => b.classList.toggle('kini', k === i));
    const wrap = node.closest('.act');
    if (wrap) wrap.dataset.langit = WAKTU[i];
  };
  const r = { node, get waktu() { return WAKTU[i]; }, tampil, maju() { putaran++; i = putaran % 4; tampil(); onMaju?.(WAKTU[i]); } };
  if (ketuk) onTap(node, r.maju);
  return r;
}

function putar(wrap, ctx, next) {
  const pesan = kabar();
  const deret = el('div', { class: 'sgm-deret' }, el('span', { class: 'sgm-kotak' }, gb('waktu-pagi'), el('b', null, 'pagi')), Array.from({ length: 5 }, () => el('span', { class: 'sgm-kotak kosong' }, '?')));
  const teks = tanya('Ketuk roda hari untuk memajukan jepit merah satu langkah. Perhatikan langit yang berganti.');
  const bawah = el('div', { class: 'pk-baris' });
  let ke = 1, menjawab = false;
  const isi = (w) => { deret.children[ke].replaceWith(el('span', { class: 'sgm-kotak' }, gb(`waktu-${w}`), el('b', null, w))); ke++; };
  const r = roda('pagi', { onMaju(w) {
    ctx.sound.tap();
    if (menjawab || ke > 3) return;
    isi(w);
    pesan.info(`Sekarang ${w}. ${SELAMAT[w]}`);
    if (ke < 4) return;
    menjawab = true;
    setTimeout(tanyakan, 1200);
  } });
  function tanyakan() {
    teks.textContent = `Waktu apa yang datang sesudah ${WAKTU[(ke - 1) % 4]}? Ketuk kartu waktunya. Kamu boleh memutar roda untuk memeriksa.`;
    bawah.replaceChildren(...WAKTU.map((w) => kartu(gb(`waktu-${w}`), w, (b) => {
      if (ke > 5) return;
      if (w !== WAKTU[ke % 4]) { ctx.mistake(); b.disabled = true; shake(b); pesan.salah(`Lihat roda hari. Ikuti arah panah dari ${WAKTU[(ke - 1) % 4]}.`); return; }
      isi(w);
      if (ke > 5) { b.classList.add('benar'); pesan.ok('Benar. Sesudah malam, pagi datang lagi, lalu siang. Urutannya berputar terus.'); next(3000); return; }
      ctx.sound.good();
      pesan.info(`Benar, sesudah malam datang ${w}.`);
      tanyakan();
    }, 'sgm-pilih')));
  }
  wrap.append(teks, el('div', { class: 'pk-dua' }, r.node, el('div', { class: 'pk-sisi' }, deret, bawah)), pesan.node);
  r.tampil();
}

function pasangkan(wrap, ctx, next) {
  const pesan = kabar();
  const keg = [['tidur', 'tidur', 'malam'], ['sarapan', 'sarapan', 'pagi'], ['bermain', 'bermain layang-layang', 'sore'], ['pulang', 'pulang sekolah', 'siang']];
  let sisa = 4;
  const papan = el('div', { class: 'sgm-pasang' }, el('div', { class: 'pk-baris' }, keg.map(([g, n, w]) => el('div', { class: 'sgm-keg', 'data-drag': '', 'data-w': w, 'data-n': n }, gb(`keg-${g}`), el('b', null, n)))),
    el('div', { class: 'pk-baris' }, WAKTU.map((w) => el('div', { class: 'sgm-waktu', 'data-drop': w }, gb(`waktu-${w}`), el('b', null, w), el('span', { class: 'sgm-isi' })))));
  dnd(papan, (item, target) => {
    if (item.dataset.w !== target.dataset.drop) { ctx.mistake(); shake(item); pesan.salah(`Kirana biasanya ${item.dataset.n} pada waktu yang lain. Lihat gambar langitnya.`); return; }
    item.classList.add('locked');
    target.querySelector('.sgm-isi').append(item);
    target.classList.add('benar');
    ctx.sound.tap();
    if (--sisa) return;
    pesan.ok('Benar. Semua kegiatan Kirana sudah bertemu dengan waktunya.');
    next(2400);
  });
  wrap.append(tanya('Kapan Kirana melakukan setiap kegiatan ini? Seret gambar kegiatan ke waktunya.'), papan, pesan.node);
}

function majukan(pilih) {
  return (wrap, ctx, next) => {
    const { dari, n } = pilih(ctx);
    const jawab = WAKTU[(WAKTU.indexOf(dari) + n) % 4];
    const pilihan = jawab === 'pagi' && n === 2 ? ['pagi', 'siang', 'malam'] : WAKTU;
    const r = roda(dari, { ketuk: false });
    const maju = el('div', { class: 'sgm-maju' }, el('span', null, 'Sekarang ', el('b', null, dari)), el('b', { class: 'sgm-langkah' }, `Maju ${n} langkah`));
    choice(wrap, {
      prompt: `Jepit merah menunjuk ${dari}. Jepit itu akan maju ${n} langkah searah panah. Waktu apa yang akan ditunjuk jepit? Ketuk jawabanmu.`,
      subject: el('div', { class: 'pk-dua' }, r.node, maju), ctx, columns: pilihan.length, shuffle: false,
      options: pilihan.map((w) => ({ icon: el('span', { class: 'sgm-pilih' }, gb(`waktu-${w}`)), label: w, correct: w === jawab })),
      hint: `Tunjuk waktu ${dari} di roda, lalu melangkahlah searah panah sambil berhitung sampai ${n}.`,
      onRight: () => { for (let i = 0; i < n; i++) setTimeout(() => { r.maju(); ctx.sound.tap(); }, 700 * (i + 1)); next(700 * n + 1800); },
    });
    r.tampil();
  };
}

export default {
  id: 'paud-34-siang-malam',
  title: 'Siang dan Malam Berputar',
  topic: 'Pengulangan terus-menerus',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🌗',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak mengenali urutan waktu yang berulang terus dan menentukan waktu yang datang berikutnya.',
  create: ronde('siang-malam', [
    putar, pasangkan, majukan(() => ({ dari: 'sore', n: 2 })),
    majukan((ctx) => ({ dari: ctx.rand.pick(['pagi', 'siang', 'malam']), n: 3 })),
    majukan((ctx) => ({ dari: ctx.rand.pick(WAKTU), n: ctx.rand.pick([4, 5]) })),
  ]),
};
