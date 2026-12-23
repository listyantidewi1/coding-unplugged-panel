// Lagu dari Gambar — PAUD (4–6 tahun), gambar sebagai kode bunyi.
// Circles mean a drum beat, stars mean a shake of the rice bottle.

import { button, duaTim, el, gb, kabar, kartu, langkah, onTap, pilihAngka, ronde, shake, tanya } from './paud-kit.js';

const L = 'bulat', S = 'bintang';
const BUNYI = { bulat: 'dug', bintang: 'cik' };
const TEMPO = 650;

function deret(lagu, cls = '') {
  const node = el('div', { class: `lgu-deret ${cls}`, style: { '--n': lagu.length } }, lagu.map((x) => el('span', { class: 'lgu-tanda' }, gb(`tanda-${x}`))));
  return { node, nyala(i) { [...node.children].forEach((c, k) => c.classList.toggle('nyala', k === i)); }, tandai(i, cls2) { node.children[i]?.classList.add(cls2); } };
}

// Both instruments. They move when they sound, so the song can also be followed
// with the sound off.
function alat(ctx, onKetuk) {
  const satu = (x, g, teks) => {
    const isi = [gb(g), el('b', null, teks), el('small', null, `"${BUNYI[x]}"`)];
    const n = onKetuk ? onTap(el('button', { class: `lgu-alat ${x}`, type: 'button' }, isi), () => onKetuk(x)) : el('div', { class: `lgu-alat ${x}` }, isi);
    return n;
  };
  const a = { [L]: satu(L, 'rebana', 'rebana'), [S]: satu(S, 'botol-beras', 'botol beras') };
  return {
    node: el('div', { class: 'lgu-alat2' }, a[L], a[S]), a,
    bunyi(x) {
      ctx.sound[BUNYI[x]]();
      a[x].classList.remove('goyang');
      void a[x].offsetWidth;
      a[x].classList.add('goyang');
    },
  };
}

function putar(lagu, al, d, tombol, done) {
  tombol.disabled = true;
  langkah(al.node, lagu.length, TEMPO, (i) => { al.bunyi(lagu[i]); d?.nyala(i); }, () => { d?.nyala(-1); tombol.disabled = false; done?.(); });
}

function dengar(wrap, ctx, next) {
  const lagu = [L, L, S, L, L, S];
  const pesan = kabar();
  const d = deret(lagu), al = alat(ctx);
  const teks = tanya('Lingkaran berarti pukul rebana. Bintang berarti goyang botol beras. Ketuk "Putar lagu", lalu ikuti gambarnya.');
  const bawah = el('div', { class: 'lgu-tanya' });
  const hitung = (x, soal, betul, lanjut) => {
    teks.textContent = soal;
    bawah.replaceChildren(pilihAngka([1, 2, 3, 4, 5], betul, {
      benar() { pesan.ok(`Benar. Ada ${betul} ${x === L ? 'lingkaran' : 'bintang'} di lagu itu.`); ctx.sound.good(); [...d.node.children].forEach((c) => c.classList.remove('hitung')); lanjut(); },
      salah() { ctx.mistake(); lagu.forEach((y, i) => { if (y === x) d.tandai(i, 'hitung'); }); pesan.salah(`Hitung semua ${x === L ? 'lingkaran' : 'bintang'} yang bergaris jingga.`); },
    }));
  };
  const main = button('▶ Putar lagu', () => putar(lagu, al, d, main, () => {
    if (bawah.childElementCount) return;
    hitung(L, 'Berapa kali rebana dipukul? Hitung lingkarannya, lalu ketuk angkanya.', 4, () => setTimeout(() => {
      pesan.hapus();
      hitung(S, 'Berapa kali botol beras digoyang? Hitung bintangnya, lalu ketuk angkanya.', 2, () => next(2000));
    }, 1600));
  }), 'primary');
  wrap.append(teks, d.node, al.node, main, bawah, pesan.node);
}

function cocokkan(pilih) {
  return (wrap, ctx, next) => {
    const lagu = pilih(ctx);
    const pesan = kabar();
    const al = alat(ctx);
    const kunci = lagu.join();
    const lain = new Map();
    while (lain.size < 2) {
      const x = lagu.slice();
      const i = ctx.rand.int(0, x.length - 1);
      x[i] = x[i] === L ? S : L;
      if (ctx.rand.next() < 0.5) x.reverse();
      if (x.join() !== kunci) lain.set(x.join(), x);
    }
    let sudah = false, selesai = false;
    const opsi = el('div', { class: 'lgu-opsi menunggu' }, ctx.rand.shuffle([lagu, ...lain.values()]).map((x) => {
      const d = deret(x, 'kecil');
      return kartu(d.node, null, (b) => {
        if (!sudah || selesai) return;
        if (x.join() !== kunci) { ctx.mistake(); b.disabled = true; shake(b); pesan.salah('Bunyinya belum cocok. Putar lagunya lagi, lalu tunjuk gambarnya satu per satu.'); return; }
        selesai = true;
        b.classList.add('benar');
        pesan.ok(`Benar. Bunyinya adalah ${lagu.map((y) => BUNYI[y]).join(', ')}.`);
        putar(lagu, al, d, main, () => next(1200));
      });
    }));
    const main = button('▶ Putar lagu', () => putar(lagu, al, null, main, () => { sudah = true; opsi.classList.remove('menunggu'); }), 'primary');
    wrap.append(tanya('Ketuk "Putar lagu" dan dengarkan. Deret gambar mana yang cocok dengan lagu itu? Ketuk deretnya.'),
      el('div', { class: 'pk-dua' }, el('div', { class: 'pk-sisi' }, al.node, main), opsi), pesan.node);
  };
}

// Plays a given song with the two buttons. salah(i) is told about each miss.
function mainkan(wrap, ctx, lagu, prompt, { benar, salah }) {
  const pesan = kabar();
  const d = deret(lagu);
  let i = 0;
  const al = alat(ctx, (x) => {
    if (i >= lagu.length) return;
    if (x !== lagu[i]) { salah(); shake(al.a[x]); pesan.salah(`Gambar yang menyala adalah ${lagu[i] === L ? 'lingkaran. Ketuk rebana.' : 'bintang. Ketuk botol beras.'}`); return; }
    al.bunyi(x);
    pesan.hapus();
    d.tandai(i++, 'sudah');
    d.nyala(i);
    if (i === lagu.length) benar(pesan);
  });
  d.nyala(0);
  wrap.append(tanya(prompt), d.node, al.node, pesan.node);
}
const acak = (ctx, n) => { for (;;) { const x = Array.from({ length: n }, () => ctx.rand.pick([L, S])); const s = x.filter((y) => y === S).length; if (s > 1 && s < n - 1) return x; } };

const main = (n) => (wrap, ctx, next) => mainkan(wrap, ctx, acak(ctx, n), 'Sekarang, kamu yang bermain musik. Ketuk rebana atau botol beras sesuai gambar yang menyala.', {
  benar(p) { p.ok('Lagunya selesai. Permainan musikmu hebat!'); next(2000); }, salah() { ctx.mistake(); },
});

const buatLagu = duaTim('lagu-gambar', {
  tirai: false,
  sembunyi(wrap, t) {
    let lagu = [];
    const tampil = el('div', { class: 'lgu-susun' });
    const siap = button('Lagunya sudah siap', () => { if (lagu.length >= 4) t.siap(lagu); }, 'primary');
    const gambar = () => {
      tampil.replaceChildren(...Array.from({ length: 6 }, (_, i) => el('span', { class: `lgu-tanda ${lagu[i] ? '' : 'kosong'}` }, lagu[i] ? gb(`tanda-${lagu[i]}`) : null)));
      siap.disabled = lagu.length < 4;
    };
    const al = alat(t.ctx, (x) => { if (lagu.length < 6) { lagu.push(x); al.bunyi(x); gambar(); } });
    gambar();
    wrap.append(tanya(`${t.a}, buatlah sebuah lagu. Ketuk rebana atau botol beras untuk menaruh gambarnya. Lagumu berisi 4 sampai 6 gambar.`), tampil, al.node,
      el('div', { class: 'row' }, button('Hapus', () => { lagu = []; gambar(); }, 'ghost'), siap));
  },
  tebak(wrap, t) {
    let salah = 0;
    mainkan(wrap, t.ctx, t.rahasia, `${t.b}, mainkan lagu buatan ${t.a}. Ketuk alat musik sesuai gambar yang menyala.`, {
      benar(p) { p.hapus(); t.selesai(Math.max(1, 3 - salah), 'Lagunya selesai dimainkan!'); }, salah() { salah++; t.ctx.sound.bad(); },
    });
  },
});

export default {
  id: 'paud-30-lagu-gambar',
  title: 'Lagu dari Gambar',
  topic: 'Gambar sebagai kode',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🪘',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak membaca deretan gambar dari kiri ke kanan sebagai urutan bunyi, lalu memainkan dan mengenali lagunya.',
  extraModes: [
    { id: 'buat', icon: '🎼', label: 'Buat Lagu', desc: 'Satu tim menyusun lagu dari lingkaran dan bintang. Tim lain memainkan lagu itu.', create: buatLagu },
  ],
  create: ronde('lagu-gambar', [dengar, cocokkan(() => [L, S, S, L]), main(5), cocokkan((ctx) => acak(ctx, 5)), main(6)]),
};
