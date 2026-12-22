// Papan Skor Lempar Gelang — SD Awal (7–9 tahun), variabel.
// The board holds one number. After each throw the old number is wiped and the
// new one written.

import { beruntun, button, el, gb, kabar, nomor, onTap, ronde, shake, tanya, tombol } from './sda-kit.js';

const POIN = { dekat: 1, jauh: 3, meleset: 0 };
const HASIL = { dekat: 'Gelang masuk ke botol dekat.', jauh: 'Gelang masuk ke botol jauh.', meleset: 'Gelang meleset.' };
const papan = (n, cls = '') => el('div', { class: `skr-papan ${cls}` }, el('b', null, n));
const aturan = () => el('div', { class: 'skr-aturan' }, el('span', null, gb('botol-dekat-masuk'), '+ 1'), el('span', null, gb('botol-jauh-masuk'), '+ 3'), el('span', null, gb('gelang'), 'meleset, skor tetap'));

// The throwing lane: a near and a far bottle; lempar() flies the ring there.
function lapangan() {
  const gelang = el('span', { class: 'skr-gelang' }, gb('gelang'));
  const dekat = el('span', { class: 'skr-botol dekat' }, gb('botol-dekat')), jauh = el('span', { class: 'skr-botol jauh' }, gb('botol-jauh'));
  const node = el('div', { class: 'skr-lapangan' }, el('span', { class: 'skr-anak' }, '🧒'), dekat, jauh, gelang);
  return {
    node,
    awal() { gelang.getAnimations().forEach((a) => a.cancel()); gelang.className = 'skr-gelang'; gelang.style.left = '10%'; dekat.replaceChildren(gb('botol-dekat')); jauh.replaceChildren(gb('botol-jauh')); },
    // x: where the ring lands, in percent of the lane.
    lempar(hasil, x, done) {
      this.awal();
      const ke = hasil === 'dekat' ? 45 : hasil === 'jauh' ? 82 : x;
      const tiba = () => {
        gelang.style.left = `${ke}%`;
        if (hasil !== 'meleset') { gelang.classList.add('masuk'); (hasil === 'dekat' ? dekat : jauh).replaceChildren(gb(`botol-${hasil}-masuk`)); }
        done();
      };
      const a = gelang.animate([{ left: '10%', bottom: '38%' }, { left: `${(10 + ke) / 2}%`, bottom: '86%', easing: 'ease-in' }, { left: `${ke}%`, bottom: hasil === 'meleset' ? '4%' : '46%' }], { duration: 850, easing: 'ease-out' });
      a.onfinish = () => { if (node.isConnected) tiba(); };
    },
  };
}

// Tap the board to wipe it, then pick the new number.
function ganti(ctx, { lama, poin, node, opsi, pesan, salah, benar }) {
  const b = node.querySelector('b');
  let terhapus = false;
  const pilihan = [...new Set([lama, lama + 1, lama + 3, lama + 4, poin || lama + 2])].sort((x, y) => x - y);
  const isi = () => opsi.replaceChildren(...pilihan.map((n) => tombol(null, String(n), (k) => {
    if (n !== lama + poin) { k.disabled = true; salah(n, k); return; }
    b.textContent = n;
    node.classList.remove('hapus', 'ketuk');
    opsi.replaceChildren();
    benar(n);
  })));
  node.classList.add('ketuk');
  node.onpointerdown = () => {
    if (terhapus || !node.classList.contains('ketuk')) return;
    terhapus = true;
    b.textContent = '';
    node.classList.add('hapus');
    ctx.sound.tap();
    pesan.info(`Angka lama ${lama} sudah dihapus. Ketuk angka yang baru.`);
    isi();
  };
  opsi.replaceChildren(tombol(null, 'Angkanya tetap', (k) => {
    if (terhapus) return;
    if (poin) { k.disabled = true; salah(lama, k); return; }
    node.classList.remove('ketuk');
    opsi.replaceChildren();
    benar(lama);
  }));
}

const MERAH = ['dekat', 'meleset', 'jauh', 'dekat', 'jauh'], BIRU = ['jauh', 'meleset', 'dekat', 'jauh', 'jauh'];

const jaga = (tim, daftar) => (wrap, ctx, next) => {
  const pesan = kabar(), opsi = el('div', { class: 'sd-opsi' }), p = tanya('');
  const lap = lapangan(), skor = papan(0, tim);
  const catat = el('div', { class: 'skr-catat' });
  let i = 0, nilai = 0;
  const lempar = () => {
    p.textContent = `Tim ${tim === 'merah' ? 'Merah' : 'Biru'} melempar gelang ke-${i + 1}.`;
    pesan.hapus();
    lap.lempar(daftar[i], 63, () => {
      const poin = POIN[daftar[i]];
      p.textContent = `${HASIL[daftar[i]]} Ketuk papan skor untuk menghapus angka lama, lalu tulis angka yang baru. Jika skornya tidak berubah, ketuk "Angkanya tetap".`;
      ganti(ctx, { lama: nilai, poin, node: skor, opsi, pesan,
        salah(n, k) { ctx.mistake(); shake(k); pesan.salah(poin ? `Skor lama ${nilai}, dan lemparan ini bernilai ${poin}. Hitung ${nilai} + ${poin}.` : 'Gelangnya meleset, jadi skornya tidak bertambah.'); },
        benar(n) {
          pesan.ok(poin ? `Benar. ${nilai} + ${poin} = ${n}.` : `Benar. Skornya tetap ${n}.`);
          nilai = n;
          i++;
          catat.append(el('span', { class: daftar[i - 1] }, nomor(i), daftar[i - 1] === 'meleset' ? 'meleset' : `botol ${poin}`, el('b', null, n)));
          if (i === daftar.length) { pesan.ok(`Skor akhirnya ${n}. Papan itu selalu berisi satu angka, yaitu angka yang paling baru.`); next(3000); return; }
          ctx.sound.good();
          setTimeout(() => { if (skor.isConnected) lempar(); }, 1500);
        } });
    });
  };
  setTimeout(() => { if (skor.isConnected) lempar(); }, 500);
  p.textContent = 'Kamu menjaga papan skor. Perhatikan setiap lemparan.';
  wrap.append(p, el('div', { class: 'skr-main' }, lap.node, el('div', { class: 'pk-sisi' }, skor, aturan())), opsi, catat, pesan.node);
};

const deret = (tim, daftar, nilai) => {
  const p = nilai.map((n) => papan(n, `${tim} kecil`));
  return { p, node: el('div', { class: 'skr-deret' }, daftar.map((h, i) => el('div', { class: 'skr-kolom', 'data-i': i }, el('div', { class: 'skr-lempar' }, nomor(i + 1), h === 'meleset' ? [gb('gelang'), el('small', null, 'meleset')] : gb(`botol-${h}-masuk`)), p[i]))) };
};

function sebelumSesudah(wrap, ctx, next) {
  const d = deret('merah', MERAH, [1, 1, 4, 5, 8]);
  beruntun(wrap, ctx, el('div', { class: 'skr-susun' }, d.node), [
    { teks: 'Ini papan skor Tim Merah sesudah setiap lemparan. Angka berapa yang tertulis tepat sebelum lemparan 3?', opsi: [1, 3, 4], benar: 1, salah: 'Lihat papan sesudah lemparan 2.', ok: 'Benar. Sebelum lemparan 3, papannya berisi angka 1.' },
    { teks: 'Gelang ke-3 masuk ke botol jauh. Angka 1 dihapus dan diganti dengan angka berapa?', opsi: [3, 4, 13], benar: 4, salah: 'Skor barunya adalah skor lama ditambah poin lemparan itu.', ok: 'Benar. 1 + 3 = 4.' },
    { teks: 'Lemparan 2 meleset. Apakah angka di papan skor berubah?', opsi: ['ya', 'tidak'], benar: 'tidak', salah: 'Bandingkan papan sesudah lemparan 1 dan sesudah lemparan 2.', ok: 'Benar. Lemparan yang meleset tidak menambah poin.' },
    { teks: 'Lengkapi aturan penjaga papan. Skor baru = skor lama + ...', opsi: ['1', '3', 'poin lemparan itu'], benar: 'poin lemparan itu', salah: 'Poinnya tidak selalu sama. Ada lemparan yang bernilai 1, 3, atau 0.', ok: 'Benar. Aturan itu berlaku untuk semua lemparan.' },
  ], () => next(2600));
}

function lupa(wrap, ctx, next) {
  const pesan = kabar(), opsi = el('div', { class: 'sd-opsi' });
  const nilai = [3, 3, 4, 4, 7], benar = [3, 3, 4, 7, 10];
  const d = deret('biru', BIRU, nilai);
  const p = tanya('Yanti menjaga papan skor Tim Biru. Ia satu kali lupa mengganti angka. Periksa setiap lemparan, lalu ketuk papan yang lupa diganti.');
  let tahap = 0;
  const perbaiki = (i) => {
    p.textContent = i === 3 ? 'Lemparan 4 masuk ke botol jauh, tetapi papannya masih berisi angka 4. Ketuk papan itu, lalu tulis angka yang benar.' : 'Angka sesudahnya ikut salah. Ketuk papan lemparan 5, lalu tulis angka yang benar.';
    ganti(ctx, { lama: benar[i - 1], poin: 3, node: d.p[i], opsi, pesan,
      salah(n, k) { ctx.mistake(); shake(k); pesan.salah(`Papan sebelumnya berisi ${benar[i - 1]}. Hitung ${benar[i - 1]} + 3.`); },
      benar(n) {
        d.p[i].classList.add('benar');
        ctx.sound.good();
        pesan.ok(`Benar. ${benar[i - 1]} + 3 = ${n}.`);
        setTimeout(() => {
          if (!opsi.isConnected) return;
          pesan.hapus();
          if (i === 3) { perbaiki(4); return; }
          wrap.replaceChildren();
          beruntun(wrap, ctx, d.node, [{ teks: 'Skor Tim Merah 8. Skor Tim Biru yang benar 10. Tim mana yang sebenarnya menang?', opsi: ['Tim Merah', 'Tim Biru'], benar: 'Tim Biru', salah: 'Bandingkan 8 dan 10.', ok: 'Benar. Satu angka yang lupa diganti hampir membuat Tim Biru kalah.' }], () => next(3000));
        }, 1500);
      } });
    opsi.replaceChildren();
  };
  d.p.forEach((n, i) => onTap(n, () => {
    if (tahap) return;
    if (i !== 3) { ctx.mistake(); shake(n); pesan.salah(i === 4 ? 'Dari 4 menjadi 7 memang bertambah 3. Kesalahannya terjadi sebelum itu.' : 'Papan itu sudah sesuai dengan lemparannya.'); return; }
    tahap = 1;
    ctx.sound.good();
    pesan.hapus();
    perbaiki(3);
  }));
  wrap.append(p, d.node, opsi, pesan.node);
}

function duaPapan(wrap, ctx, next) {
  const URUT = [['merah', 'dekat'], ['biru', 'jauh'], ['merah', 'meleset'], ['biru', 'dekat'], ['merah', 'jauh'], ['biru', 'jauh']];
  const pesan = kabar(), opsi = el('div', { class: 'sd-opsi' }), p = tanya('');
  const lap = lapangan(), nilai = { merah: 0, biru: 0 }, node = { merah: papan(0, 'merah'), biru: papan(0, 'biru') };
  let i = 0, tunggu = false;
  const kolom = (t) => el('div', { class: 'pk-sisi' }, el('b', { class: `skr-tim ${t}` }, t === 'merah' ? 'Tim Merah' : 'Tim Biru'), node[t]);
  const nama = (t) => (t === 'merah' ? 'Tim Merah' : 'Tim Biru');
  const lempar = () => {
    const [t, h] = URUT[i];
    p.textContent = `Lemparan ${i + 1}. ${nama(t)} melempar.`;
    pesan.hapus();
    lap.lempar(h, 63, () => { tunggu = true; p.textContent = `${nama(t)} melempar. ${HASIL[h]} Papan siapa yang harus diperiksa? Ketuk papannya.`; });
  };
  const buka = (t) => {
    const [tim, h] = URUT[i], poin = POIN[h];
    if (!tunggu) return;
    if (t !== tim) { ctx.mistake(); shake(node[t]); pesan.salah(`Yang melempar adalah ${nama(tim)}. Papan ${nama(t)} tidak berubah.`); return; }
    tunggu = false;
    pesan.info(`Papan ${nama(tim)} berisi angka ${nilai[t]}.`);
    p.textContent = `${HASIL[h]} Angka berapa yang sekarang tertulis di papan ${nama(tim)}? Ketuk angkanya.`;
    const lama = nilai[t];
    opsi.replaceChildren(...[...new Set([lama, lama + 1, lama + 3, lama + 4])].map((n) => tombol(null, String(n), (k) => {
      if (n !== lama + poin) { k.disabled = true; ctx.mistake(); shake(k); pesan.salah(poin ? `Hitung ${lama} + ${poin}.` : 'Gelangnya meleset, jadi angkanya tetap.'); return; }
      nilai[t] = n;
      node[t].firstChild.textContent = n;
      opsi.replaceChildren();
      i++;
      if (i === URUT.length) { pesan.ok('Skor akhir Tim Merah 4, dan skor akhir Tim Biru 7. Lemparan satu tim tidak mengubah papan tim lain.'); next(3400); return; }
      ctx.sound.good();
      pesan.ok(`Benar. Papan ${nama(tim)} berisi angka ${n}.`);
      setTimeout(() => { if (opsi.isConnected) lempar(); }, 1500);
    })));
  };
  for (const t of ['merah', 'biru']) onTap(node[t], () => buka(t));
  setTimeout(() => { if (opsi.isConnected) lempar(); }, 500);
  p.textContent = 'Pada babak tambahan, kedua tim melempar bergantian. Setiap tim memiliki papan skor sendiri.';
  wrap.append(p, el('div', { class: 'skr-main dua' }, kolom('merah'), lap.node, kolom('biru')), opsi, pesan.node);
}

function dafa(wrap, ctx, next) {
  const s = papan(7, 'merah');
  beruntun(wrap, ctx, el('div', { class: 'pk-dua' }, s, aturan()), [
    { teks: 'Skor Dafa 7, dan ia masih memiliki satu lemparan. Skor berapa saja yang dapat tertulis sesudah lemparan itu?', opsi: ['7, 8, atau 9', '7, 8, atau 10', '8, 9, atau 10'], benar: '7, 8, atau 10', salah: 'Satu lemparan bernilai 0, 1, atau 3. Tambahkan setiap poin itu ke angka 7.', ok: 'Benar. 7 + 0 = 7, 7 + 1 = 8, dan 7 + 3 = 10.' },
    { teks: 'Jadi, dapatkah skor Dafa menjadi 9 dengan satu lemparan itu?', opsi: ['dapat', 'tidak dapat'], benar: 'tidak dapat', salah: 'Dari 7 ke 9 bertambah 2. Adakah lemparan yang bernilai 2?', ok: 'Benar. Tidak ada lemparan yang bernilai 2.' },
  ], () => next(2800));
}

// Extra mode: two teams throw by swiping and write their own score.
function lemparGelang(root, ctx) {
  const wrap = el('div', { class: 'act pk papan-gelang' });
  root.append(wrap);
  const nama = ['Tim Merah', 'Tim Biru'], warna = ['merah', 'biru'], LEMPARAN = 5;
  function main() {
    const nilai = [0, 0], node = [papan(0, 'merah'), papan(0, 'biru')];
    const pesan = kabar(), opsi = el('div', { class: 'sd-opsi' }), p = tanya(''), lap = lapangan();
    const tenaga = el('div', { class: 'skr-tenaga' }, el('i'));
    let giliran = 0, boleh = true, awal = null;
    const mulai = () => {
      const t = giliran % 2;
      lap.awal();
      boleh = true;
      p.textContent = `${nama[t]}, lemparan ${Math.floor(giliran / 2) + 1} dari ${LEMPARAN}. Geser jari di lapangan dari kiri ke kanan, lalu lepaskan. Geseran yang lebih panjang melempar lebih jauh.`;
      node.forEach((n, i) => n.classList.toggle('giliran', i === t));
    };
    const kuat = (e) => Math.max(0, Math.min(1, (e.clientX - awal.x) / (lap.node.clientWidth * 0.5)));
    lap.node.classList.add('main');
    lap.node.addEventListener('pointerdown', (e) => { if (!boleh) return; e.preventDefault(); awal = { x: e.clientX }; lap.node.setPointerCapture?.(e.pointerId); });
    lap.node.addEventListener('pointermove', (e) => { if (awal && boleh) tenaga.firstChild.style.width = `${kuat(e) * 100}%`; });
    lap.node.addEventListener('pointerup', (e) => {
      if (!awal || !boleh) return;
      const k = kuat(e);
      awal = null;
      tenaga.firstChild.style.width = '0';
      if (k < 0.08) { pesan.info('Geser jari lebih panjang, lalu lepaskan.'); return; }
      boleh = false;
      pesan.hapus();
      const x = 12 + k * 84 + (ctx.rand.next() - 0.5) * 5;
      const h = Math.abs(x - 45) < 6 ? 'dekat' : Math.abs(x - 82) < 6 ? 'jauh' : 'meleset';
      const t = giliran % 2;
      ctx.sound.hop?.();
      lap.lempar(h, x, () => {
        p.textContent = `${HASIL[h]} ${nama[t]}, tulis skor kalian yang baru. Ketuk angkanya.`;
        const lama = nilai[t], poin = POIN[h];
        const jadi = (benar) => {
          opsi.replaceChildren();
          if (benar) { nilai[t] = lama + poin; ctx.sound.good(); } else ctx.sound.bad();
          node[t].firstChild.textContent = nilai[t];
          pesan[benar ? 'ok' : 'salah'](benar ? `Benar. Skor ${nama[t]} sekarang ${nilai[t]}.` : `Angka yang ditulis keliru, jadi poin lemparan ini tidak dihitung. Skornya tetap ${lama}.`);
          giliran++;
          setTimeout(() => { if (!p.isConnected) return; pesan.hapus(); if (giliran < LEMPARAN * 2) mulai(); else akhir(); }, 2200);
        };
        opsi.replaceChildren(...[...new Set([lama, lama + 1, lama + 2, lama + 3, lama + 4])].map((n) => tombol(null, String(n), () => jadi(n === lama + poin))));
      });
    });
    const akhir = () => {
      const [a, b] = nilai;
      ctx.sound.win();
      node.forEach((n) => n.classList.remove('giliran'));
      p.textContent = a === b ? `Skornya sama, yaitu ${a}. Kedua tim hebat!` : `${a > b ? nama[0] : nama[1]} menang dengan skor ${Math.max(a, b)} lawan ${Math.min(a, b)}!`;
      opsi.replaceChildren(button('🔁 Main lagi', main, 'primary'));
    };
    wrap.replaceChildren(p, el('div', { class: 'skr-main dua' }, ...[0, 1].map((i) => el('div', { class: 'pk-sisi' }, el('b', { class: `skr-tim ${warna[i]}` }, nama[i]), node[i]))), lap.node, tenaga, opsi, pesan.node);
    mulai();
  }
  main();
}

export default {
  id: 'sda-24-papan-skor',
  title: 'Papan Skor Lempar Gelang',
  topic: 'Variabel',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🎯',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak menyimpan skor sebagai satu angka yang selalu diganti dengan angka terbaru, lalu menemukan angka yang lupa diganti.',
  extraModes: [{ id: 'lempar', icon: '⭕', label: 'Lempar Gelang', desc: 'Dua tim melempar gelang dengan menggeser jari, lalu menulis skornya sendiri.', create: lemparGelang }],
  create: ronde('papan-gelang', [jaga('merah', MERAH), sebelumSesudah, lupa, duaPapan, dafa]),
};
