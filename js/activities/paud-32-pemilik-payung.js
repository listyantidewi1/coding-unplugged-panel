// Siapa Pemilik Payung Ini? — PAUD (4–6 tahun), menyaring dengan petunjuk.
// Cross out the children who do not fit each clue until one is left.

import { button, duaTim, el, gb, kabar, kartu, nomor, onTap, pengeras, ronde, shake, tanya } from './paud-kit.js';

const TOKOH = [
  { topi: true, baju: 'merah', kacamata: false }, { topi: true, baju: 'merah', kacamata: true }, { topi: false, baju: 'merah', kacamata: false },
  { topi: true, baju: 'biru', kacamata: false }, { topi: false, baju: 'biru', kacamata: true }, { topi: true, baju: 'kuning', kacamata: false },
];
const kalimat = { topi: (v) => `Pemiliknya ${v ? '' : 'tidak '}memakai topi.`, baju: (v) => `Baju pemiliknya berwarna ${v}.`, kacamata: (v) => `Pemiliknya ${v ? '' : 'tidak '}memakai kacamata.` };
const alasan = { topi: (t) => (t.topi ? 'memakai topi' : 'tidak memakai topi'), baju: (t) => `memakai baju ${t.baju}`, kacamata: (t) => (t.kacamata ? 'memakai kacamata' : 'tidak memakai kacamata') };

function gambarCiri(k, v) {
  return k === 'baju' ? el('span', { class: 'pyg-ciri' }, gb(`kaus-${v}`))
    : el('span', { class: 'pyg-ciri' }, gb(`ciri-${k}`), el('i', { class: v ? 'ya' : 'bukan' }, v ? '✓' : '✗'));
}

function barisAnak(onKetuk) {
  const anak = TOKOH.map((_, i) => {
    const b = el('button', { class: 'pyg-anak', type: 'button', 'aria-label': `anak nomor ${i + 1}` }, el('span', { class: 'pyg-gambar' }, gb(`tokoh-${i + 1}`)), nomor(i + 1));
    return onTap(b, () => onKetuk(i, b));
  });
  return { node: el('div', { class: 'pyg-baris' }, anak), anak };
}

function selidiki(pilih) {
  return (wrap, ctx, next) => {
    const { benda, nama, pemilik, urutan } = pilih(ctx);
    const pesan = kabar();
    const petunjuk = el('div', { class: 'pyg-petunjuk' });
    const barang = el('span', { class: 'pyg-barang' }, benda());
    const aktif = new Set(TOKOH.keys());
    const p = TOKOH[pemilik];
    let ke = -1, jeda = false;
    const cocok = (i, k) => TOKOH[i][k] === p[k];
    function tambah() {
      ke++;
      jeda = false;
      const k = urutan[ke];
      const teks = kalimat[k](p[k]);
      petunjuk.append(el('div', { class: 'pyg-kartu' }, gambarCiri(k, p[k]), pengeras(teks, ctx.sound)));
      pesan.info('Ketuk anak yang tidak cocok dengan petunjuk itu.');
    }
    const b = barisAnak((i, n) => {
      if (jeda || !aktif.has(i)) return;
      const k = urutan[ke];
      if (cocok(i, k)) { ctx.mistake(); shake(n); pesan.salah(`Anak nomor ${i + 1} ${alasan[k](TOKOH[i])}, jadi anak itu cocok dengan petunjuk.`); return; }
      aktif.delete(i);
      n.classList.add('coret');
      ctx.sound.tap();
      pesan.info(`Anak nomor ${i + 1} ${alasan[k](TOKOH[i])}, jadi anak itu dicoret.`);
      if ([...aktif].some((x) => !cocok(x, k))) return;
      jeda = true;
      if (aktif.size > 1) { ctx.sound.good(); pesan.info(`Bagus. Masih ada ${aktif.size} anak yang cocok.`); setTimeout(tambah, 1700); return; }
      const m = b.anak[pemilik];
      m.classList.add('pemilik');
      m.querySelector('.pyg-gambar').append(barang);
      pesan.ok(`Hanya anak nomor ${pemilik + 1} yang tersisa. Dialah pemilik ${nama}!`);
      next(2800);
    });
    wrap.append(tanya(`Ada ${nama} yang tertinggal di kelas. Dengarkan petunjuknya, lalu ketuk setiap anak yang tidak cocok untuk mencoretnya.`),
      b.node, el('div', { class: 'pyg-bawah' }, el('span', { class: 'pyg-tempat' }, barang), petunjuk), pesan.node);
    tambah();
  };
}

// The other way around: choose the clues that fit one child.
function buatPetunjuk(wrap, ctx, next) {
  const i = ctx.rand.int(0, 5), t = TOKOH[i];
  const pesan = kabar();
  let sisa = 3;
  const baris = [['topi', [true, false]], ['baju', ['merah', 'biru', 'kuning']], ['kacamata', [true, false]]].map(([k, pilihan]) => {
    let beres = false;
    return el('div', { class: 'pyg-pilih' }, pilihan.map((v) => kartu(gambarCiri(k, v), null, (b) => {
      if (beres) return;
      if (v !== t[k]) { ctx.mistake(); b.disabled = true; shake(b); pesan.salah(`Lihat lagi. Anak nomor ${i + 1} ${alasan[k](t)}.`); return; }
      beres = true;
      b.classList.add('benar');
      ctx.sound.tap();
      pesan.info(`Benar, anak nomor ${i + 1} ${alasan[k](t)}.`);
      if (--sisa) return;
      pesan.ok('Ketiga petunjukmu cocok dengan anak itu.');
      next(2400);
    })));
  });
  wrap.append(tanya('Sekarang, kamu yang membuat petunjuk untuk anak ini. Ketuk satu gambar yang cocok di setiap baris.'),
    el('div', { class: 'pk-dua' }, el('div', { class: 'pyg-satu' }, gb(`tokoh-${i + 1}`), nomor(i + 1)), el('div', { class: 'pk-sisi' }, baris)), pesan.node);
}

const tebakTeman = duaTim('pemilik-payung', {
  sembunyi(wrap, t) {
    wrap.append(tanya(`${t.a}, pilih satu anak diam-diam, lalu ketuk anak itu. ${t.b}, tutup mata dulu, ya!`), barisAnak((i) => t.siap(i)).node);
  },
  tebak(wrap, t) {
    const pesan = kabar();
    const p = TOKOH[t.rahasia];
    let pakai = 0, selesai = false;
    const b = barisAnak((i, n) => { if (!selesai) { n.classList.toggle('coret'); t.ctx.sound.tap(); } });
    const tanda = { topi: ['Topi', '🧢'], baju: ['Warna baju', '👕'], kacamata: ['Kacamata', '👓'] };
    const petunjuk = el('div', { class: 'pk-baris' }, Object.entries(tanda).map(([k, [nama, ikon]]) => {
      const c = kartu(el('span', { class: 'pyg-tutup' }, ikon), nama, () => {
        if (selesai) return;
        pakai++;
        t.ctx.sound.good();
        c.replaceWith(el('div', { class: 'pyg-kartu' }, gambarCiri(k, p[k]), el('b', null, kalimat[k](p[k]).replace('Pemiliknya', 'Anak itu').replace('Baju pemiliknya', 'Baju anak itu'))));
      });
      return c;
    }));
    const tebak = button('Ini anaknya!', () => {
      if (selesai) return;
      const sisa = b.anak.flatMap((n, i) => (n.classList.contains('coret') ? [] : [i]));
      if (sisa.length !== 1) { pesan.info('Coret dulu anak yang tidak cocok sampai tersisa satu anak.'); return; }
      selesai = true;
      tebak.remove();
      pesan.hapus();
      b.anak[t.rahasia].classList.remove('coret');
      b.anak[t.rahasia].classList.add('pemilik');
      const tepat = sisa[0] === t.rahasia;
      t.selesai(tepat ? Math.max(1, 4 - pakai) : 0, tepat ? 'Tebakannya tepat!' : `Belum tepat. ${t.a} memilih anak nomor ${t.rahasia + 1}.`);
    }, 'primary');
    wrap.append(tanya(`${t.a}, ketuk kartu untuk membuka satu petunjuk. ${t.b}, ketuk anak yang tidak cocok untuk mencoretnya.`), b.node, petunjuk, tebak, pesan.node);
  },
});

export default {
  id: 'paud-32-pemilik-payung',
  title: 'Siapa Pemilik Payung Ini?',
  topic: 'Menyaring dengan petunjuk',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '☂️',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak mencoret pilihan yang tidak cocok dengan setiap petunjuk sampai tersisa satu jawaban.',
  extraModes: [
    { id: 'tebak', icon: '🕵️', label: 'Tebak Temanku', desc: 'Satu tim memilih satu anak diam-diam dan membuka petunjuk. Tim lain menebak anak itu dengan petunjuk sesedikit mungkin.', create: tebakTeman },
  ],
  create: ronde('pemilik-payung', [
    selidiki(() => ({ benda: () => el('i', { class: 'pyg-emoji' }, '☂️'), nama: 'payung', pemilik: 0, urutan: ['topi', 'baju', 'kacamata'] })),
    selidiki(() => ({ benda: () => gb('botol-minum'), nama: 'botol minum', pemilik: 4, urutan: ['topi', 'kacamata'] })),
    buatPetunjuk,
    selidiki((ctx) => {
      const [ikon, nama] = ctx.rand.pick([['🎒', 'tas'], ['📕', 'buku'], ['🧣', 'syal']]);
      // Every clue must remove someone, and the last one must leave one child.
      for (;;) {
        const pemilik = ctx.rand.int(0, 5), urutan = ctx.rand.shuffle(['topi', 'baju', 'kacamata']);
        let sisa = [...TOKOH.keys()];
        const pakai = [];
        for (const k of urutan) { const baru = sisa.filter((x) => TOKOH[x][k] === TOKOH[pemilik][k]); if (baru.length < sisa.length) pakai.push(k); sisa = baru; if (sisa.length === 1) break; }
        if (sisa.length === 1 && pakai.length > 1) return { benda: () => el('i', { class: 'pyg-emoji' }, ikon), nama, pemilik, urutan: pakai };
      }
    }),
    buatPetunjuk,
  ]),
};
