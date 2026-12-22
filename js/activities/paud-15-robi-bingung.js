// Robi Tidak Mengerti — PAUD (4–6 tahun), perintah yang jelas.
// Robi only acts on a clear command; children pick or complete commands.

import { balon, button, duaTim, el, gb, kabar, kartu, onTap, ronde, shake, skala, tanya } from './paud-kit.js';

const BINGUNG = 'Robi tidak mengerti.';

// Robi with a speech bubble and an empty hand for the thing it fetches.
function robi() {
  const kata = balon('Robi siap menunggu perintah.', 'robi');
  const tangan = el('div', { class: 'rbi-tangan' });
  const badan = el('div', { class: 'rbi-badan' }, gb('robi'));
  return {
    node: el('div', { class: 'rbi-robi' }, kata, el('div', { class: 'rbi-berdiri' }, badan, tangan)),
    badan, tangan,
    kata(t, cls = '') { kata.textContent = t; kata.className = `pk-balon robi ${cls}`; },
    bingung(t = BINGUNG) { this.kata(t, 'salah'); shake(badan); },
  };
}

const benda = (jenis, warna, s = 1) => skala(gb(`${jenis}-${warna}`, 'benda'), s);

// Two command balloons; Robi carries out the one that is tapped.
function duaPerintah({ prompt, jelas, kabur, urutan, siapkan }) {
  return (wrap, ctx, next) => {
    const r = robi();
    const pesan = kabar();
    let selesai = false;
    const adegan = siapkan(r);
    const tombol = urutan.map((x) => {
      const benar = x === 'jelas';
      const b = onTap(el('button', { class: 'pk-balon pilih', type: 'button' }, benar ? jelas : kabur), () => {
        if (selesai || b.disabled) return;
        if (!benar) {
          b.disabled = true;
          ctx.mistake();
          r.bingung();
          pesan.salah('Perintah itu belum jelas, jadi Robi berhenti.');
          return;
        }
        selesai = true;
        b.classList.add('benar');
        r.kata('Baik!', 'benar');
        const lama = adegan.jalankan(ctx);
        setTimeout(() => pesan.ok('Perintah itu jelas, jadi Robi bisa menjalankannya.'), lama);
        next(lama + 2000);
      });
      return b;
    });
    wrap.append(tanya(prompt), el('div', { class: 'rbi-panggung' }, r.node, adegan.node), el('div', { class: 'rbi-perintah' }, tombol), pesan.node);
  };
}

const ambilGelas = duaPerintah({
  prompt: 'Tio ingin gelas biru. Ketuk perintah yang lebih jelas untuk Robi.',
  jelas: 'Ambil gelas biru!', kabur: 'Ambil itu!', urutan: ['kabur', 'jelas'],
  siapkan(r) {
    const gelas = ['merah', 'biru', 'kuning'].map((w) => benda('gelas', w));
    return {
      node: el('div', { class: 'rbi-meja' }, el('div', { class: 'rbi-atas' }, gelas), el('div', { class: 'rbi-papan' })),
      jalankan() { setTimeout(() => r.tangan.append(gelas[1]), 500); return 1100; },
    };
  },
});
const majuTiga = duaPerintah({
  prompt: 'Tio ingin Robi berjalan ke bendera. Ketuk perintah yang lebih jelas untuk Robi.',
  jelas: 'Maju tiga langkah!', kabur: 'Ke sana!', urutan: ['jelas', 'kabur'],
  siapkan(r) {
    const ubin = Array.from({ length: 4 }, (_, i) => el('div', { class: 'rbi-ubin' }, i === 3 ? '🚩' : null));
    const kecil = skala(gb('robi'), 0.8);
    ubin[0].append(kecil);
    r.badan.parentElement.remove(); // Robi stands on the path in this round
    return {
      node: el('div', { class: 'rbi-jalan' }, ubin),
      jalankan(ctx) {
        for (let i = 1; i <= 3; i++) setTimeout(() => { ubin[i].append(kecil); ctx.sound.hop(); r.kata(`Langkah ${i}`, 'benar'); }, i * 700);
        return 2500;
      },
    };
  },
});
const taruhBola = duaPerintah({
  prompt: 'Robi memegang bola. Tio ingin bolanya masuk ke keranjang. Ketuk perintah yang lebih jelas untuk Robi.',
  jelas: 'Taruh bola di dalam keranjang!', kabur: 'Taruh di tempatnya!', urutan: ['kabur', 'jelas'],
  siapkan(r) {
    const bola = benda('bola', 'merah');
    r.tangan.append(bola);
    const masuk = el('div', { class: 'rbi-masuk' });
    return {
      node: el('div', { class: 'rbi-wadah' }, masuk, gb('keranjang')),
      jalankan() { setTimeout(() => masuk.append(bola), 500); return 1100; },
    };
  },
});

// Missing word: two glasses, one word card makes the command clear.
function kataKurang(wrap, ctx, next) {
  const r = robi();
  const pesan = kabar();
  const gelas = ['merah', 'biru'].map((w) => benda('gelas', w));
  const kosong = el('span', { class: 'rbi-kosong' }, '…');
  let selesai = false;
  const kata = [['merah', el('i', { class: 'rbi-warna', style: { background: '#e15759' } })], ['besar', el('i', { class: 'rbi-ukur besar' })], ['cepat', '💨']];
  wrap.append(
    tanya('Tio ingin gelas yang merah. Tio hanya berkata, "Ambil gelas!" Robi bingung karena ada dua gelas. Ketuk kata yang harus ditambahkan Tio.'),
    el('div', { class: 'rbi-panggung' }, r.node, el('div', { class: 'rbi-meja' }, el('div', { class: 'rbi-atas' }, gelas), el('div', { class: 'rbi-papan' }))),
    el('div', { class: 'pk-balon kalimat' }, 'Ambil gelas ', kosong, '!'),
    el('div', { class: 'pk-baris' }, kata.map(([k, gambar]) => kartu(gambar, k, (b) => {
      if (selesai) return;
      kosong.textContent = k;
      if (k !== 'merah') {
        ctx.mistake();
        b.disabled = true;
        r.bingung();
        pesan.salah(k === 'besar' ? 'Kedua gelas itu sama besar, jadi Robi masih bingung.' : 'Kata cepat tidak menunjukkan gelas yang mana.');
        return;
      }
      selesai = true;
      b.classList.add('benar');
      r.kata('Baik!', 'benar');
      setTimeout(() => { r.tangan.append(gelas[0]); pesan.ok('Robi mengambil gelas merah, karena sekarang perintahnya jelas.'); }, 500);
      next(3000);
    }))), pesan.node);
}

const UKUR = { besar: 1.25, kecil: 0.7 };
const JENIS = { bola: 'bola', mobil: 'mobil', 'balok-mainan': 'balok' };
const gambarWarna = (w) => gb(`bola-${w}`, 'contoh');
const gambarUkuran = (u) => el('i', { class: `rbi-ukur ${u}` });

// Complete the command with one colour card and one size card.
function lengkapi(pilih) {
  return (wrap, ctx, next) => {
    const { jenis, warna, mau } = pilih(ctx);
    const r = robi();
    const pesan = kabar();
    let selesai = false;
    const isi = { warna: null, ukuran: null };
    const semua = ctx.rand.shuffle(warna.flatMap((w) => Object.keys(UKUR).map((u) => ({ w, u }))));
    const rak = el('div', { class: 'rbi-meja' }, el('div', { class: 'rbi-atas' }, semua.map((x) => {
      x.node = benda(jenis, x.w, UKUR[x.u]);
      x.tempat = el('div', { class: 'rbi-benda' }, x.w === mau.w && x.u === mau.u ? el('span', { class: 'rbi-bintang' }, '⭐') : null, x.node);
      return x.tempat;
    })), el('div', { class: 'rbi-papan' }));
    const slot = { warna: el('span', { class: 'rbi-kosong' }, '…'), ukuran: el('span', { class: 'rbi-kosong' }, '…') };
    const deret = (nama, daftar, gambar) => el('div', { class: 'pk-baris' }, daftar.map((k) => {
      const b = kartu(gambar(k), k, () => {
        if (selesai) return;
        isi[nama] = k;
        slot[nama].textContent = k;
        ctx.sound.tap();
        b.parentElement.querySelectorAll('.pk-kartu').forEach((n) => n.classList.toggle('pilih', n === b));
      });
      return b;
    }));
    const nama = JENIS[jenis];
    const suruh = button('▶ Beri perintah', () => {
      if (selesai) return;
      if (!isi.warna || !isi.ukuran) {
        r.bingung();
        pesan.salah(isi.warna || isi.ukuran ? `Masih ada dua ${nama} yang cocok. Tambahkan satu kartu lagi.` : `Ada empat ${nama} di rak. Pilih kartu warna dan kartu ukuran.`);
        ctx.sound.bad();
        return;
      }
      const x = semua.find((y) => y.w === isi.warna && y.u === isi.ukuran);
      if (x.w === mau.w && x.u === mau.u) {
        selesai = true;
        r.kata('Baik!', 'benar');
        r.tangan.append(x.node);
        pesan.ok(`Robi mengambil ${nama} ${x.w} yang ${x.u}. Perintahmu lengkap.`);
        next(2600);
        return;
      }
      ctx.mistake();
      r.kata(`Ini ${nama} ${x.w} yang ${x.u}.`, 'salah');
      shake(x.tempat);
      pesan.salah('Robi menuruti perintahmu, tetapi itu bukan benda yang diberi bintang.');
    }, 'primary');
    wrap.append(
      tanya(`Tio ingin ${nama} yang diberi bintang. Ketuk satu kartu warna dan satu kartu ukuran, lalu ketuk "Beri perintah".`),
      el('div', { class: 'rbi-panggung' }, r.node, rak),
      el('div', { class: 'rbi-susun' }, el('div', { class: 'pk-balon kalimat' }, `Ambil ${nama} `, slot.warna, ' yang ', slot.ukuran, '!'),
        el('div', { class: 'pk-baris' }, deret('warna', warna, gambarWarna), deret('ukuran', ['besar', 'kecil'], gambarUkuran), suruh)),
      pesan.node);
  };
}

// Susun Perintah: one team secretly picks a thing, the other builds a command
// from a name, a colour and a size card until Robi fetches that very thing.
const semuaBenda = () => ['bola', 'mobil'].flatMap((j) => ['merah', 'biru'].flatMap((w) => ['besar', 'kecil'].map((u) => ({ j, w, u }))));
const susunPerintah = duaTim('robi-bingung', {
  sembunyi(wrap, t) {
    wrap.append(tanya(`${t.a}, ketuk satu benda secara diam-diam. ${t.b}, tutup mata dulu, ya!`),
      el('div', { class: 'rbi-rak' }, semuaBenda().map((x) => kartu(benda(x.j, x.w, UKUR[x.u]), null, () => t.siap(x)))));
  },
  tebak(wrap, t) {
    const r = robi();
    const pesan = kabar();
    const isi = { j: null, w: null, u: null };
    let coba = 0, selesai = false;
    const rak = semuaBenda().map((x) => { x.node = el('div', { class: 'pk-kartu' }, benda(x.j, x.w, UKUR[x.u])); return x; });
    const kalimat = el('div', { class: 'pk-balon kalimat' });
    const tulis = () => { kalimat.textContent = `Ambil ${isi.j ?? '…'} ${isi.w ?? '…'} yang ${isi.u ?? '…'}!`; };
    const deret = (nama, daftar, gambar) => el('div', { class: 'pk-baris' }, daftar.map((k) => {
      const b = kartu(gambar(k), k, () => {
        isi[nama] = isi[nama] === k ? null : k;
        t.ctx.sound.tap();
        tulis();
        b.parentElement.querySelectorAll('.pk-kartu').forEach((n) => n.classList.toggle('pilih', n === b && isi[nama] === k));
      });
      return b;
    }));
    const beri = button('▶ Beri perintah', () => {
      if (selesai) return;
      const cocok = rak.filter((x) => ['j', 'w', 'u'].every((k) => !isi[k] || isi[k] === x[k]));
      if (cocok.length > 1) {
        t.ctx.sound.bad();
        r.bingung();
        pesan.salah(`Ada ${cocok.length} benda yang cocok dengan perintah itu. Lengkapi kartunya.`);
        return;
      }
      coba++;
      const benar = ['j', 'w', 'u'].filter((k) => isi[k] === t.rahasia[k]).length;
      if (benar === 3) {
        selesai = true;
        cocok[0].node.classList.add('benar');
        r.kata('Ini bendanya!', 'benar');
        beri.remove();
        t.selesai(Math.max(1, 4 - coba), 'Robi mengambil benda yang dipilih.');
        return;
      }
      t.ctx.sound.bad();
      cocok[0].node.classList.add('salah');
      r.kata('Bukan benda ini.', 'salah');
      pesan.salah(benar ? `Baru ${benar} dari 3 kartu yang cocok dengan benda rahasia.` : 'Belum ada kartu yang cocok dengan benda rahasia.');
    }, 'primary');
    tulis();
    wrap.append(tanya(`${t.b}, susun perintah untuk Robi. Pakai kartu nama benda, kartu warna, dan kartu ukuran.`),
      el('div', { class: 'rbi-panggung' }, r.node, el('div', { class: 'rbi-rak kecil' }, rak.map((x) => x.node))), kalimat,
      el('div', { class: 'pk-baris' }, deret('j', ['bola', 'mobil'], (j) => el('span', { class: 'rbi-polos' }, j === 'bola' ? '⚽' : '🚗')), deret('w', ['merah', 'biru'], (w) => el('i', { class: `rbi-warna ${w}` })), deret('u', ['besar', 'kecil'], gambarUkuran), beri), pesan.node);
  },
});

export default {
  id: 'paud-15-robi-bingung',
  title: 'Robi Tidak Mengerti',
  topic: 'Perintah yang jelas',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🤖',
  source: null,
  rounds: 6,
  maxPlayers: 4,
  goal: 'Anak membedakan perintah yang jelas dari perintah yang masih membingungkan. Anak juga melengkapi perintah dengan nama benda, warna, atau ukurannya.',
  extraModes: [
    { id: 'susun', icon: '🗣️', label: 'Susun Perintah', desc: 'Satu tim memilih satu benda secara diam-diam. Tim lain menyusun perintah dari kartu nama benda, warna, dan ukuran.', create: susunPerintah },
  ],
  create: ronde('robi-bingung', [
    ambilGelas, majuTiga, taruhBola, kataKurang,
    lengkapi(() => ({ jenis: 'bola', warna: ['merah', 'biru'], mau: { w: 'merah', u: 'kecil' } })),
    lengkapi((ctx) => { const warna = ctx.rand.shuffle(['merah', 'biru', 'kuning', 'hijau']).slice(0, 2); return { jenis: ctx.rand.pick(['mobil', 'balok-mainan']), warna, mau: { w: ctx.rand.pick(warna), u: ctx.rand.pick(['besar', 'kecil']) } }; }),
  ]),
};
