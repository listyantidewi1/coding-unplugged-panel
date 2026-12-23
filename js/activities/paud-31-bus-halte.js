// Bus Berhenti di Halte — PAUD (4–6 tahun), mengulang sampai syarat tercapai.
// "Keep going until the stop": the bus checks after every square.

import { el, gb, kabar, langkah, onTap, pilihAngka, ronde, shake, tanya } from './paud-kit.js';

const TUJUAN = { halte: ['🚏', 'halte'], pohon: ['🌳', 'pohon'], sekolah: ['🏫', 'sekolah'] };

// A road is a list of squares: '' empty, 'halte', 'pohon', 'sekolah'.
function jalan(isi, { penumpang = {}, onKotak } = {}) {
  const kotak = isi.map((x, i) => {
    const k = el('div', { class: `bus-kotak ${x}`, 'data-i': i },
      penumpang[i] ? el('span', { class: 'bus-tunggu' }, penumpang[i].map((n) => gb(`anak-${n}`))) : null,
      x ? el('span', { class: 'bus-tujuan' }, el('i', null, TUJUAN[x][0]), el('small', null, TUJUAN[x][1])) : null, el('b', { class: 'bus-hitung' }));
    if (onKotak) onTap(k, () => onKotak(i, k));
    return k;
  });
  const bus = el('span', { class: 'bus-bus' }, gb('bus'));
  const mulai = el('div', { class: 'bus-kotak mulai' }, bus);
  const node = el('div', { class: 'bus-jalan', style: { '--n': isi.length + 1 } }, mulai, kotak);
  let di = -1;
  return {
    node, kotak, isi,
    get di() { return di; },
    ulang() { di = -1; mulai.append(bus); kotak.forEach((k) => { k.classList.remove('lewat'); k.querySelector('.bus-hitung').textContent = ''; }); },
    // Drives square by square until `sampai`, or to the end of the road.
    maju(sampai, ctx, done, hitung = false) {
      let akhir = di + 1;
      while (akhir < isi.length && isi[akhir] !== sampai) akhir++;
      const ada = akhir < isi.length;
      const n = (ada ? akhir : isi.length - 1) - di;
      langkah(node, n, 520, () => {
        kotak[di]?.classList.add('lewat');
        di++;
        kotak[di].append(bus);
        if (hitung && !isi[di]) kotak[di].querySelector('.bus-hitung').textContent = di + 1;
        ctx.sound.hop();
      }, () => done(ada));
    },
    bus,
  };
}
const perintah = (tuju, onKetuk) => {
  const k = el('button', { class: 'bus-perintah', type: 'button' }, el('span', null, 'Jalan terus sampai'), el('i', null, TUJUAN[tuju][0]), el('b', null, TUJUAN[tuju][1]));
  return onTap(k, () => onKetuk(k));
};

function duaJalan(wrap, ctx, next) {
  const pesan = kabar();
  const teks = tanya('Ketuk kartu perintah. Bus akan maju satu kotak demi satu kotak sampai tiba di halte.');
  let ke = 0, jalanSibuk = false;
  const j = [3, 5].map((n) => jalan([...Array(n).fill(''), 'halte']));
  const jawab = [0, 1].map(() => el('div', { class: 'bus-jawab' }));
  const k = perintah('halte', () => {
    if (jalanSibuk || ke > 1) return;
    jalanSibuk = true;
    k.classList.add('nyala');
    pesan.hapus();
    j[ke].maju('halte', ctx, () => {
      k.classList.remove('nyala');
      ctx.sound.good();
      teks.textContent = `Bus sudah berhenti di halte. Berapa kotak abu-abu yang dilewati bus di jalan ${'AB'[ke]}? Ketuk angkanya.`;
      jawab[ke].append(pilihAngka([2, 3, 4, 5, 6], [3, 5][ke], {
        salah() { ctx.mistake(); j[ke].kotak.forEach((c, i) => { if (!j[ke].isi[i]) c.querySelector('.bus-hitung').textContent = i + 1; }); pesan.salah('Hitung lagi kotak abu-abu di antara bus dan halte. Kotak halte tidak ikut dihitung.'); },
        benar() {
          jawab[ke].replaceChildren(el('b', { class: 'bus-hasil' }, `${[3, 5][ke]} kotak`));
          if (++ke > 1) { pesan.ok('Benar. Perintahnya sama, tetapi jumlah kotaknya berbeda.'); next(2600); return; }
          ctx.sound.good();
          pesan.info('Benar, ada 3 kotak di jalan A.');
          teks.textContent = 'Sekarang giliran jalan B. Ketuk lagi kartu perintah yang sama.';
          jalanSibuk = false;
        },
      }));
    });
  });
  wrap.append(teks, k, el('div', { class: 'bus-dua' }, j.map((x, i) => el('div', { class: 'bus-baris' }, el('b', { class: 'bus-huruf' }, 'AB'[i]), x.node, jawab[i]))), pesan.node);
}

function jemput(wrap, ctx, next) {
  const pesan = kabar();
  const teks = tanya('Jemput semua anak. Ketuk kartu perintah, lalu lihat bus berhenti di setiap halte.');
  const anak = { 2: [1, 2], 6: [3], 8: [4, 5, 6] };
  const j = jalan(['', '', 'halte', '', '', '', 'halte', '', 'halte', '', '', 'sekolah'], { penumpang: anak });
  const jawab = el('div', { class: 'bus-jawab' });
  let sibuk = false, naik = 0, kali = 0;
  const k = perintah('halte', () => {
    if (sibuk) return;
    sibuk = true;
    k.classList.add('nyala');
    j.maju('halte', ctx, () => {
      k.classList.remove('nyala');
      kali++;
      const n = anak[j.di].length;
      naik += n;
      j.kotak[j.di].querySelector('.bus-tunggu').classList.add('naik');
      ctx.sound.good();
      pesan.info(`Bus berhenti di halte. ${n} anak naik ke bus.`);
      if (kali < 3) { sibuk = false; return; }
      teks.textContent = 'Semua anak sudah naik. Bus berjalan terus sampai sekolah.';
      setTimeout(() => j.maju('sekolah', ctx, () => {
        k.hidden = true;
        teks.textContent = 'Bus sudah tiba di sekolah. Berapa anak yang berada di dalam bus? Ketuk angkanya.';
        jawab.append(pilihAngka([4, 5, 6, 7], naik, {
          salah() { ctx.mistake(); j.kotak.forEach((c) => c.querySelector('.bus-tunggu')?.classList.remove('naik')); pesan.salah('Lihat lagi anak di setiap halte, lalu hitung semuanya.'); },
          benar() { pesan.ok('Benar. 2 anak, 1 anak, dan 3 anak berjumlah 6 anak.'); next(2600); },
        }));
      }), 1100);
    });
  });
  wrap.append(teks, j.node, el('div', { class: 'bus-kendali' }, k, jawab), pesan.node);
}

function pilihKartu(pilih) {
  return (wrap, ctx, next) => {
    const { isi, tujuan, prompt } = pilih(ctx);
    const pesan = kabar();
    const j = jalan(isi);
    let sibuk = false;
    const kartu = ['halte', 'pohon', 'sekolah'].map((t) => perintah(t, (b) => {
      if (sibuk || b.disabled) return;
      sibuk = true;
      b.classList.add('nyala');
      pesan.hapus();
      j.maju(t, ctx, (ada) => {
        b.classList.remove('nyala');
        if (ada && t === tujuan) { b.classList.add('benar'); pesan.ok(`Benar. Dengan perintah itu, bus berhenti tepat di ${tujuan}.`); next(2200); return; }
        ctx.mistake();
        b.disabled = true;
        pesan.salah(ada ? `Bus sudah berhenti di ${t}, padahal bus harus berhenti di ${tujuan}.` : `Di jalan ini tidak ada ${t}, jadi bus tidak tahu kapan harus berhenti.`);
        setTimeout(() => { j.ulang(); sibuk = false; }, 2200);
      });
    }));
    wrap.append(tanya(prompt), j.node, el('div', { class: 'pk-baris' }, kartu), pesan.node);
  };
}

function berhentiDiMana(wrap, ctx, next) {
  const tuju = ctx.rand.pick(['halte', 'pohon', 'sekolah']);
  const isi = Array(9).fill('');
  const lain = ctx.rand.shuffle(['halte', 'pohon', 'sekolah'].filter((x) => x !== tuju));
  const [a, b, c, d] = ctx.rand.shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4).sort((x, y) => x - y);
  // The wanted thing appears twice, so only the first one is right.
  Object.assign(isi, { [a]: lain[0], [b]: tuju, [c]: lain[1], [d]: tuju });
  const pesan = kabar();
  let selesai = false;
  const j = jalan(isi, { onKotak(i, k) {
    if (selesai) return;
    if (i !== b) { ctx.mistake(); shake(k); pesan.salah(isi[i] === tuju ? 'Bus sudah berhenti sebelum sampai di sana.' : `Di kotak itu tidak ada ${tuju}. Tunjuk kotaknya satu per satu dari bus.`); return; }
    selesai = true;
    j.maju(tuju, ctx, () => { k.classList.add('tepat'); pesan.ok(`Benar, bus berhenti di ${tuju} yang pertama.`); next(2200); });
  } });
  const k = perintah(tuju, () => { if (!selesai) pesan.info('Tebak dulu tempat bus berhenti, lalu bus akan berjalan.'); });
  wrap.append(tanya('Baca kartu perintah ini. Di kotak mana bus akan berhenti? Ketuk kotak itu sebelum bus berjalan.'), k, j.node, pesan.node);
}

export default {
  id: 'paud-31-bus-halte',
  title: 'Bus Berhenti di Halte',
  topic: 'Mengulang sampai tujuan',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🚌',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak menjalankan perintah "jalan terus sampai" dan menentukan kapan pengulangan itu berhenti.',
  create: ronde('bus-halte', [
    duaJalan, jemput,
    pilihKartu(() => ({ isi: ['', '', 'pohon', '', '', '', 'sekolah'], tujuan: 'sekolah', prompt: 'Bus harus berhenti tepat di sekolah. Kartu perintah mana yang benar? Ketuk kartunya untuk mencoba.' })),
    berhentiDiMana,
    pilihKartu((ctx) => { const [a, b] = ctx.rand.shuffle(['pohon', 'halte']); return { isi: ['', a, '', '', b, '', '', 'sekolah'], tujuan: b, prompt: `Sekarang bus harus berhenti tepat di ${b}. Kartu perintah mana yang benar? Ketuk kartunya untuk mencoba.` }; }),
  ]),
};
