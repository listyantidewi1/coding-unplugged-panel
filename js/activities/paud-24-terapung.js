// Terapung atau Tenggelam? — PAUD (4–6 tahun), menebak dan menguji.
// Guess first, then drop each thing into the basin and compare.

import { choice, dnd, el, gb, kabar, onTap, ronde, shake, tanya } from './paud-kit.js';

const e = (x) => () => el('span', { class: 'apg-emoji' }, x);
const B = {
  daun: { nama: 'daun', apung: true, g: () => gb('b-daun') }, batu: { nama: 'batu', apung: false, g: () => gb('b-batu') },
  sendok: { nama: 'sendok logam', apung: false, g: () => gb('b-sendok') }, tutup: { nama: 'tutup botol plastik', apung: true, g: () => gb('b-tutup') },
  apel: { nama: 'apel', apung: true, g: e('🍎') }, kunci: { nama: 'kunci logam', apung: false, g: e('🔑') },
  kayu: { nama: 'potongan kayu', apung: true, g: e('🪵') }, koin: { nama: 'koin', apung: false, g: e('🪙') },
};
const KATA = { true: 'terapung', false: 'tenggelam' };

function percobaan(kunci) {
  return (wrap, ctx, next) => {
    const benda = kunci.map((k) => ({ k, ...B[k], tebak: null, hasil: null }));
    const pesan = kabar();
    const tanyaan = tanya('Tebak dulu. Apakah setiap benda akan terapung atau tenggelam? Ketuk tebakanmu. Semua tebakan boleh, karena kita belum mencoba.');
    const air = el('div', { class: 'apg-air' });
    const bak = el('div', { class: 'apg-bak', 'data-drop': 'bak' }, gb('baskom'), air);
    let tahap = 0;
    const deret = el('div', { class: 'apg-deret' }, benda.map((b) => {
      b.gambar = el('div', { class: 'apg-benda locked', 'data-drag': '', 'data-k': b.k }, b.g());
      b.pilih = [true, false].map((v) => onTap(el('button', { class: 'apg-tebak', type: 'button' }, gb(KATA[v]), el('b', null, KATA[v])), () => {
        if (tahap) return;
        b.tebak = v;
        ctx.sound.tap();
        b.pilih.forEach((x, i) => x.classList.toggle('pilih', (i === 0) === v));
        if (benda.every((x) => x.tebak !== null)) {
          tahap = 1;
          benda.forEach((x) => x.gambar.classList.remove('locked'));
          deret.classList.add('coba');
          tanyaan.textContent = 'Sekarang, kita coba. Seret setiap benda ke dalam baskom dan perhatikan yang terjadi.';
        }
      }));
      b.catat = el('div', { class: 'apg-hasil' });
      return el('div', { class: 'apg-kolom' }, el('div', { class: 'apg-tempat' }, b.gambar), el('b', { class: 'apg-nama' }, b.nama), el('div', { class: 'apg-dua' }, b.pilih), b.catat);
    }));
    const papan = el('div', { class: 'apg-papan' }, deret, bak);
    dnd(papan, (item) => {
      const b = benda.find((x) => x.k === item.dataset.k);
      if (tahap !== 1 || b.hasil !== null) return;
      b.hasil = b.apung;
      item.classList.add('locked', 'masuk');
      const i = benda.indexOf(b);
      const g = el('span', { class: `apg-celup ${KATA[b.apung]}`, style: { left: `${17 + i * 22}%` } }, b.g());
      air.append(g);
      ctx.sound.hop();
      const cocok = b.tebak === b.apung;
      setTimeout(() => {
        b.catat.replaceChildren(gb(KATA[b.apung]), el('b', null, `Hasilnya ${KATA[b.apung]}`), el('span', null, cocok ? '⭐' : ''));
        pesan.info(`${b.nama[0].toUpperCase()}${b.nama.slice(1)} ${KATA[b.apung]}. ${cocok ? 'Tebakanmu cocok!' : 'Hasilnya berbeda dengan tebakanmu, dan itu tidak apa-apa.'}`);
        if (benda.some((x) => x.hasil === null)) return;
        tahap = 2;
        tanyaan.textContent = 'Hitung bintangnya. Berapa tebakan yang cocok dengan hasilnya? Ketuk angkanya.';
        const n = benda.filter((x) => x.tebak === x.apung).length;
        const angka = el('div', { class: 'pk-angka' }, [0, 1, 2, 3, 4].map((x) => onTap(el('button', { class: 'pk-tombol-angka', type: 'button' }, x), (ev) => {
          const t = ev.currentTarget;
          if (tahap !== 2 || t.disabled) return;
          if (x !== n) { ctx.mistake(); t.disabled = true; shake(t); return; }
          tahap = 3;
          t.classList.add('benar');
          pesan.ok(`Benar, ada ${n} tebakan yang cocok. Sekarang kita tahu hasilnya karena sudah mencoba.`);
          next(2600);
        })));
        pesan.node.before(angka);
      }, 1300);
    });
    wrap.append(tanyaan, papan, pesan.node);
  };
}

function kataTepat(wrap, ctx, next) {
  const v = ctx.rand.next() < 0.5;
  choice(wrap, {
    prompt: v ? 'Perahu kertas Bagas tetap berada di atas air. Kata apa yang tepat untuk perahu itu? Ketuk jawabanmu.' : 'Kelereng Bagas turun sampai ke dasar baskom. Kata apa yang tepat untuk kelereng itu? Ketuk jawabanmu.',
    subject: el('div', { class: 'apg-contoh' }, gb(KATA[v])), ctx, onRight: () => next(), columns: 2,
    options: [true, false].map((x) => ({ icon: x ? '⬆️' : '⬇️', label: KATA[x], correct: x === v })),
  });
}

function pilah(wrap, ctx, next) {
  const pesan = kabar();
  const isi = ctx.rand.shuffle(Object.keys(B)).slice(0, 6);
  if (new Set(isi.map((k) => B[k].apung)).size < 2) isi[0] = Object.keys(B).find((k) => B[k].apung !== B[isi[0]].apung);
  let sisa = isi.length;
  const wadah = [true, false].map((v) => el('div', { class: 'apg-wadah', 'data-drop': String(v) }, el('div', { class: 'apg-kepala' }, gb(KATA[v]), el('b', null, KATA[v])), el('div', { class: 'pk-baris' })));
  const papan = el('div', { class: 'apg-pilah' }, el('div', { class: 'pk-baris' }, isi.map((k) => el('div', { class: 'apg-kartu', 'data-drag': '', 'data-k': k }, B[k].g(), el('b', null, B[k].nama)))), el('div', { class: 'apg-dua-wadah' }, wadah));
  dnd(papan, (item, target) => {
    const b = B[item.dataset.k];
    if (String(b.apung) !== target.dataset.drop) { ctx.mistake(); shake(item); pesan.salah(`Ingat hasil percobaan tadi. Ternyata, ${b.nama} ${KATA[b.apung]}.`); return; }
    item.classList.add('locked');
    target.lastChild.append(item);
    ctx.sound.tap();
    if (--sisa) return;
    pesan.ok('Semua benda sudah dikelompokkan sesuai hasil percobaan.');
    next(2200);
  });
  wrap.append(tanya('Ingat hasil percobaanmu. Seret setiap benda ke kelompok "terapung" atau "tenggelam".'), papan, pesan.node);
}

export default {
  id: 'paud-24-terapung',
  title: 'Terapung atau Tenggelam?',
  topic: 'Menebak dan menguji',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '⛵',
  source: null,
  rounds: 4,
  maxPlayers: 4,
  goal: 'Anak menebak lebih dulu, mencoba, mencatat hasilnya, lalu membandingkan hasil itu dengan tebakannya.',
  create: ronde('terapung', [percobaan(['daun', 'batu', 'sendok', 'tutup']), kataTepat, percobaan(['apel', 'kunci', 'kayu', 'koin']), pilah]),
};
