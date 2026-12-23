// Katak Melompat — PAUD (4–6 tahun), perintah berangka.
// A number card tells Kiko how many leaves to jump.

import { button, el, gb, kabar, onTap, ronde, shake, tanya } from './paud-kit.js';

const DAUN = 6;

// Stone and six leaves; Kiko jumps from the stone.
function kolam(bunga, onDaun) {
  const kiko = el('span', { class: 'ktk-kiko' }, '🐸');
  const hitung = el('span', { class: 'ktk-hitung' });
  const batu = el('div', { class: 'ktk-batu' }, el('span', null, '🪨'));
  const daun = Array.from({ length: DAUN }, (_, i) => {
    const d = el('button', { class: 'ktk-daun', type: 'button', 'aria-label': `daun ${i + 1}` }, gb('teratai'), bunga === i + 1 ? el('span', { class: 'ktk-bunga' }, '🪷') : null, el('b', null, i + 1));
    return onDaun ? onTap(d, () => onDaun(i + 1, d)) : d;
  });
  const node = el('div', { class: 'ktk-kolam' }, batu, daun);
  let di = 0;
  const taruh = (i) => { di = i; (i ? daun[i - 1] : batu).append(kiko); };
  taruh(0);
  return {
    node, daun, kiko,
    pulang() { hitung.remove(); taruh(0); },
    // Jumps n leaves, counting aloud on screen; done(at) runs afterwards.
    lompat(n, ctx, done) {
      let k = 0;
      (function satu() {
        if (k === n || di === DAUN) { setTimeout(() => done(di), 500); return; }
        k++;
        taruh(di + 1);
        kiko.classList.remove('lompat');
        void kiko.offsetWidth;
        kiko.classList.add('lompat');
        hitung.textContent = k;
        kiko.append(hitung);
        ctx.sound.hop();
        setTimeout(satu, 650);
      }());
    },
  };
}

const kartuLompat = (n, onKetuk) => {
  const b = el('button', { class: 'ktk-kartu', type: 'button' }, el('small', null, 'lompat'), el('b', null, n));
  return onKetuk ? onTap(b, () => onKetuk(b)) : b;
};

function mendarat(pilih) {
  return (wrap, ctx, next) => {
    const n = pilih(ctx);
    const pesan = kabar();
    let selesai = false;
    const k = kolam(0, (i, d) => {
      if (selesai) return;
      if (i !== n) { ctx.mistake(); shake(d); pesan.salah('Hitung lagi. Mulailah dari daun setelah batu.'); return; }
      selesai = true;
      d.classList.add('benar');
      pesan.info('Mari kita hitung bersama lompatan Kiko.');
      k.lompat(n, ctx, () => { pesan.ok(`Benar. Kiko melompat ${n} kali dan mendarat di daun ke-${n}.`); next(1900); });
    });
    wrap.append(tanya(`Kartu ini menyuruh Kiko melompat ${n} kali dari batu. Di daun mana Kiko mendarat? Ketuk daun itu.`), el('div', { class: 'pk-baris' }, kartuLompat(n)), k.node, pesan.node);
  };
}

function pilihKartu(pilih) {
  return (wrap, ctx, next) => {
    const { bunga, kartu } = pilih(ctx);
    const pesan = kabar();
    let sibuk = false;
    const k = kolam(bunga);
    wrap.append(tanya('Kiko ingin mendarat tepat di daun yang ada bunganya. Hitung daunnya mulai dari batu, lalu ketuk kartu yang tepat.'), k.node,
      el('div', { class: 'pk-baris' }, kartu.map((n) => kartuLompat(n, (b) => {
        if (sibuk) return;
        sibuk = true;
        pesan.hapus();
        k.lompat(n, ctx, () => {
          if (n === bunga) { b.classList.add('benar'); pesan.ok(`Kiko mendarat di bunga setelah ${n} lompatan!`); next(1900); return; }
          ctx.mistake();
          shake(b);
          b.disabled = true;
          pesan.salah(n < bunga ? 'Angkanya terlalu kecil, jadi Kiko belum sampai di bunga.' : 'Angkanya terlalu besar, jadi Kiko melewati bunga.');
          setTimeout(() => { k.pulang(); sibuk = false; }, 1300);
        });
      }))), pesan.node);
  };
}

// Two cards add up to the flower's leaf. `selesai(benar)` decides what next.
function duaKartu(ctx, bunga, onHasil) {
  const pesan = kabar();
  const k = kolam(bunga);
  const pilih = [];
  let sibuk = false;
  const slot = [0, 1].map(() => el('span', { class: 'ktk-slot' }));
  const gambar = () => slot.forEach((s, i) => s.replaceChildren(pilih[i] ? kartuLompat(pilih[i]) : '?'));
  const mulai = () => {
    if (sibuk) return;
    if (pilih.length < 2) { shake(slot[pilih.length]); pesan.info('Kiko memerlukan dua kartu.'); return; }
    sibuk = true;
    pesan.hapus();
    const [a, b] = pilih;
    if (a + b > DAUN) {
      pesan.salah('Lompatannya terlalu banyak. Kiko bisa keluar dari kolam.');
      onHasil(false, pesan);
      setTimeout(() => { pilih.length = 0; gambar(); sibuk = false; }, 1300);
      return;
    }
    slot[0].classList.add('nyala');
    k.lompat(a, ctx, () => {
      slot[0].classList.remove('nyala');
      slot[1].classList.add('nyala');
      k.lompat(b, ctx, (di) => {
        slot[1].classList.remove('nyala');
        if (di === bunga) { pesan.ok(`Lompat ${a}, lalu lompat ${b}. Kiko mendarat di daun ke-${bunga}!`); onHasil(true, pesan); return; }
        pesan.salah(di < bunga ? 'Kiko belum sampai di bunga. Pilih angka yang lebih besar.' : 'Kiko melewati bunga. Pilih angka yang lebih kecil.');
        onHasil(false, pesan);
        setTimeout(() => { k.pulang(); pilih.length = 0; gambar(); sibuk = false; }, 1500);
      });
    });
  };
  gambar();
  const tangan = el('div', { class: 'pk-baris' }, [1, 2, 3, 4].map((n) => kartuLompat(n, () => {
    if (sibuk) return;
    if (pilih.length === 2) pilih.length = 0;
    pilih.push(n);
    ctx.sound.tap();
    gambar();
  })));
  return [k.node, el('div', { class: 'pk-dua' }, tangan, el('div', { class: 'pk-baris' }, slot, button('▶ Lompat', mulai, 'primary'))), pesan.node];
}

function jumlahLima(pilih) {
  return (wrap, ctx, next) => {
    const bunga = pilih(ctx);
    wrap.append(tanya(`Bunga ada di daun ke-${bunga}. Ketuk dua kartu supaya Kiko sampai di bunga, lalu ketuk "Lompat".`),
      ...duaKartu(ctx, bunga, (benar) => { if (benar) next(2200); else ctx.mistake(); }));
  };
}

// Dua Lompatan: the flower moves between leaf 3 and 6; teams take turns.
function duaLompatan(root, ctx) {
  const wrap = el('div', { class: 'act pk katak-melompat' });
  root.append(wrap);
  const skor = [0, 0];
  let giliran = 0, lama = 0;
  (function mulai() {
    const tim = giliran % 2;
    let bunga;
    do bunga = ctx.rand.int(3, 6); while (bunga === lama);
    lama = bunga;
    let coba = 0;
    const papan = el('p', { class: 'pk-skor' });
    const tulis = () => papan.replaceChildren(el('span', null, `Tim 1: ${skor[0]} poin`), el('span', null, `Tim 2: ${skor[1]} poin`));
    tulis();
    wrap.replaceChildren(tanya(`Giliran Tim ${tim + 1}. Bunga ada di daun ke-${bunga}. Ketuk dua kartu supaya Kiko mendarat tepat di bunga, lalu ketuk "Lompat".`),
      ...duaKartu(ctx, bunga, (benar) => {
        coba++;
        if (!benar) { ctx.sound.bad(); return; }
        skor[tim] += Math.max(1, 4 - coba);
        ctx.sound.win();
        tulis();
        wrap.append(button(`Giliran Tim ${2 - tim}`, () => { giliran++; mulai(); }, 'primary'));
      }), papan);
  }());
}

export default {
  id: 'paud-19-katak-melompat',
  title: 'Katak Melompat',
  topic: 'Perintah berangka',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🐸',
  source: null,
  rounds: 6,
  maxPlayers: 4,
  goal: 'Anak menjalankan perintah yang memuat angka dan memilih angka yang tepat. Anak juga menggabungkan dua perintah untuk mencapai satu tujuan.',
  extraModes: [
    { id: 'dua', icon: '🪷', label: 'Dua Lompatan', desc: 'Letak bunga selalu berpindah. Setiap tim memilih dua kartu angka supaya Kiko mendarat tepat di bunga.', create: duaLompatan },
  ],
  create: ronde('katak-melompat', [
    mendarat(() => 2), mendarat(() => 4),
    pilihKartu(() => ({ bunga: 3, kartu: [2, 3, 4] })), pilihKartu(() => ({ bunga: 5, kartu: [3, 4, 5] })),
    jumlahLima(() => 5),
    jumlahLima((ctx) => ctx.rand.pick([3, 4, 6])),
  ]),
};
