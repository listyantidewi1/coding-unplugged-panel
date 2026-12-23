// Siapa Duduk di Mana? — SD Awal (7–9 tahun), penalaran dengan petunjuk.
// Four children, four numbered seats seen from behind. A clue card turns green
// when it fits the seating on the screen.

import { beruntun, button, dnd, duaTim, el, gb, kabar, nomor, ronde, shake, tanya, tombol } from './sda-kit.js';

const NAMA = { A: 'Ani', B: 'Budi', C: 'Cici', D: 'Dito' };
const HURUF = ['A', 'B', 'C', 'D'];
// A clue is {teks, cek(p)}; p maps a letter to its seat number (undefined when standing).
const ada = (p, ...h) => h.every((x) => p[x]);
const K = {
  kursi: (a, n) => ({ teks: `${NAMA[a]} duduk di kursi ${n}.`, cek: (p) => p[a] === n }),
  ujung: (a) => ({ teks: `${NAMA[a]} duduk di ujung.`, cek: (p) => p[a] === 1 || p[a] === 4 }),
  bukanUjung: (a) => ({ teks: `${NAMA[a]} tidak duduk di ujung.`, cek: (p) => p[a] === 2 || p[a] === 3 }),
  sebelah: (a, b) => ({ teks: `${NAMA[a]} duduk di sebelah ${NAMA[b]}.`, cek: (p) => ada(p, a, b) && Math.abs(p[a] - p[b]) === 1 }),
  bukanSebelah: (a, b) => ({ teks: `${NAMA[a]} tidak duduk di sebelah ${NAMA[b]}.`, cek: (p) => ada(p, a, b) && Math.abs(p[a] - p[b]) !== 1 }),
  kanan: (a, b) => ({ teks: `${NAMA[a]} duduk tepat di sebelah kanan ${NAMA[b]}.`, cek: (p) => ada(p, a, b) && p[a] - p[b] === 1 }),
};
const SEMUA = [];
for (const a of HURUF) for (const b of HURUF) for (const c of HURUF) for (const d of HURUF) if (new Set([a, b, c, d]).size === 4) SEMUA.push([a, b, c, d]);
const posisi = (s) => Object.fromEntries(s.map((h, i) => [h, i + 1]).filter(([h]) => h));
const cocok = (petunjuk) => SEMUA.filter((s) => petunjuk.every((x) => x.cek(posisi(s))));

const kartuPetunjuk = (x, i) => el('div', { class: 'dud-petunjuk' }, nomor(i + 1), el('span', null, x.teks));
const barisan = (s) => el('div', { class: 'dud-baris' }, s.map((h, i) => el('div', { class: 'dud-kursi' }, gb(h ? `kursi-${h.toLowerCase()}` : 'kursi-kosong'), el('b', null, i + 1), h ? el('small', null, NAMA[h]) : null)));

// Seats that children can be dragged to. onUbah(positions, all seated?) runs
// after every change.
function papanKursi(ctx, onUbah) {
  const kursi = [1, 2, 3, 4].map((n) => el('div', { class: 'dud-kursi', 'data-drop': n }, gb('kursi-kosong', 'kosong'), el('b', null, n)));
  const anak = HURUF.map((h) => el('div', { class: 'dud-anak', 'data-drag': '', 'data-h': h }, gb(`kepala-${h.toLowerCase()}`, 'wajah'), gb(`kursi-${h.toLowerCase()}`, 'duduk'), el('small', null, NAMA[h])));
  const tray = el('div', { class: 'dud-berdiri', 'data-drop': 'tray' }, anak);
  const node = el('div', { class: 'dud-papan' }, el('div', { class: 'dud-layar' }, 'layar tancap'), el('div', { class: 'dud-baris' }, kursi), tray);
  const isi = () => kursi.map((k) => k.querySelector('.dud-anak')?.dataset.h);
  let kunci = false;
  dnd(node, (item, target) => {
    if (kunci) return;
    const asal = item.parentNode;
    if (target.dataset.drop !== 'tray') {
      const lain = target.querySelector('.dud-anak');
      if (lain && lain !== item) asal.append(lain);
    }
    target.append(item);
    ctx.sound.tap();
    onUbah?.(posisi(isi()), isi().every(Boolean));
  });
  return { node, isi, kunci() { kunci = true; anak.forEach((a) => a.classList.add('locked')); }, buka() { kunci = false; anak.forEach((a) => { a.classList.remove('locked'); tray.append(a); }); } };
}

function periksaPetunjuk(wrap, ctx, next) {
  const s = ['C', 'A', 'B', 'D'], p = posisi(s);
  const soal = [[K.sebelah('A', 'B'), 'Ani di kursi 2 dan Budi di kursi 3.'], [K.bukanUjung('C'), 'Cici duduk di kursi 1, yaitu di ujung.'], [K.kursi('D', 4), 'Dito memang duduk di kursi 4.'], [K.kanan('B', 'C'), 'Yang duduk tepat di sebelah kanan Cici adalah Ani.']];
  beruntun(wrap, ctx, barisan(s), soal.map(([x, alasan], i) => ({
    teks: `${i ? '' : 'Anak-anak duduk menghadap layar, dan kita melihat mereka dari belakang. '}Petunjuknya berbunyi "${x.teks}" Cocokkah dengan gambar?`,
    opsi: ['cocok', 'tidak cocok'], benar: x.cek(p) ? 'cocok' : 'tidak cocok', salah: alasan, ok: `Benar. ${alasan}`,
  })), () => next(2600));
}

const tekaTeki = (petunjuk, teks, lanjutan) => (wrap, ctx, next) => {
  const daftar = typeof petunjuk === 'function' ? petunjuk(ctx) : petunjuk;
  const pesan = kabar();
  const kartu = daftar.map(kartuPetunjuk);
  const papan = papanKursi(ctx, (p, penuh) => {
    const benar = daftar.map((x) => x.cek(p));
    kartu.forEach((k, i) => k.classList.toggle('cocok', benar[i]));
    if (!penuh) { pesan.hapus(); return; }
    if (!benar.every(Boolean)) { pesan.salah(benar.some(Boolean) ? `Petunjuk nomor ${benar.map((b, i) => (b ? null : i + 1)).filter(Boolean).join(' dan ')} belum cocok. Pindahkan anak-anaknya.` : 'Belum ada petunjuk yang cocok. Pindahkan anak-anaknya.'); return; }
    papan.kunci();
    pesan.ok(`Semua petunjuk cocok. Urutannya adalah ${papan.isi().map((h) => NAMA[h]).join(', ')}.`);
    if (!lanjutan) { next(3000); return; }
    ctx.sound.good();
    setTimeout(() => {
      if (!papan.node.isConnected) return;
      const isi = papan.isi();
      wrap.replaceChildren();
      beruntun(wrap, ctx, el('div', { class: 'dud-dua' }, el('div', { class: 'dud-daftar' }, kartu), barisan(isi)), lanjutan, () => next(2800));
    }, 2200);
  });
  wrap.append(tanya(teks), el('div', { class: 'dud-dua' }, el('div', { class: 'dud-daftar' }, kartu), papan.node), pesan.node);
};

function duaJawaban(wrap, ctx, next) {
  const daftar = [K.ujung('C'), K.sebelah('A', 'C'), K.bukanUjung('D')];
  const pesan = kabar(), kartu = daftar.map(kartuPetunjuk);
  const p = tanya('Tiga petunjuk ini cocok dengan dua susunan tempat duduk. Seret anak-anak ke kursi untuk menemukan susunan yang pertama.');
  const catatan = el('div', { class: 'dud-catatan' });
  const temuan = [];
  const papan = papanKursi(ctx, (pos, penuh) => {
    const benar = daftar.map((x) => x.cek(pos));
    kartu.forEach((k, i) => k.classList.toggle('cocok', benar[i]));
    if (!penuh || temuan.length === 2) { pesan.hapus(); return; }
    if (!benar.every(Boolean)) { pesan.salah('Masih ada petunjuk yang belum cocok. Lihat kartu yang belum hijau.'); return; }
    const s = papan.isi();
    if (temuan.some((t) => t.join('') === s.join(''))) { pesan.info('Susunan itu sudah kamu temukan. Cari susunan yang lain.'); return; }
    temuan.push(s);
    catatan.append(el('div', { class: 'dud-kecil' }, el('b', null, `Jawaban ${temuan.length}`), barisan(s)));
    ctx.sound.good();
    if (temuan.length === 1) {
      pesan.ok('Semua petunjuk cocok, tetapi masih ada satu susunan lain.');
      setTimeout(() => { if (!papan.node.isConnected) return; papan.buka(); kartu.forEach((k) => k.classList.remove('cocok')); p.textContent = 'Sekarang, seret anak-anak lagi untuk menemukan susunan yang kedua.'; }, 2200);
      return;
    }
    pesan.ok('Kedua susunan sudah ditemukan. Yang satu adalah cermin dari yang lain.');
    setTimeout(() => {
      if (!papan.node.isConnected) return;
      wrap.replaceChildren();
      catatan.classList.add('besar');
      beruntun(wrap, ctx, catatan, [{ teks: 'Pak Hasan ingin menambahkan satu petunjuk supaya jawabannya tinggal satu. Petunjuk mana yang membantu?', opsi: ['Budi duduk di ujung.', 'Ani tidak duduk di sebelah Budi.', 'Budi duduk di kursi 1.'], benar: 'Budi duduk di kursi 1.',
        salah: 'Petunjuk itu cocok dengan kedua susunan, jadi jawabannya masih dua.', ok: 'Benar. Hanya susunan Budi, Dito, Ani, Cici yang cocok dengan petunjuk itu.' }], () => next(3200));
    }, 2600);
  });
  wrap.append(p, el('div', { class: 'dud-dua' }, el('div', { class: 'dud-daftar' }, kartu, catatan), papan.node), pesan.node);
}

// True clues about a seating, in mixed order.
function petunjukBenar(s, rand) {
  const p = posisi(s), d = [];
  for (const a of HURUF) {
    d.push(p[a] === 1 || p[a] === 4 ? K.ujung(a) : K.bukanUjung(a));
    for (const b of HURUF) if (a !== b) {
      if (p[a] - p[b] === 1) d.push(K.kanan(a, b));
      if (a < b) d.push(Math.abs(p[a] - p[b]) === 1 ? K.sebelah(a, b) : K.bukanSebelah(a, b));
    }
  }
  return rand.shuffle([...d, ...rand.shuffle(HURUF).slice(0, 2).map((a) => K.kursi(a, p[a]))]);
}
function acak(ctx) {
  for (let i = 0; i < 300; i++) {
    const d = petunjukBenar(ctx.rand.shuffle(HURUF), ctx.rand).slice(0, 3);
    if (cocok(d).length === 1 && d.every((x) => cocok(d.filter((y) => y !== x)).length > 1)) return d;
  }
  return [K.kursi('A', 1), K.kanan('D', 'C'), K.ujung('B')];
}

const tebakKursi = duaTim('duduk-di-mana', {
  sembunyi(wrap, t) {
    const pesan = kabar(), p = tanya(`${t.a}, susun keempat anak secara rahasia. Seret mereka ke kursi. ${t.b} tidak boleh melihat layar.`);
    const lanjut = button('Pilih petunjuk', () => {
      const s = papan.isi();
      if (!s.every(Boolean)) { pesan.info('Masih ada anak yang belum duduk.'); return; }
      const daftar = petunjukBenar(s, t.ctx.rand).slice(0, 8), pilih = new Set();
      // The two seat numbers are always offered, so three clues can be enough.
      for (const h of t.ctx.rand.shuffle(HURUF).slice(0, 2)) if (!daftar.some((d) => d.teks === K.kursi(h, posisi(s)[h]).teks)) daftar.push(K.kursi(h, posisi(s)[h]));
      p.textContent = `${t.a}, ketuk tiga petunjuk untuk ${t.b}. Petunjuknya harus menghasilkan satu jawaban saja.`;
      pesan.hapus();
      const siap = button('Petunjuknya sudah siap', () => t.siap({ s, daftar: [...pilih] }), 'primary');
      siap.disabled = true;
      lanjut.replaceWith(siap);
      papan.node.replaceWith(el('div', { class: 'dud-dua' }, el('div', { class: 'dud-pilihan' }, daftar.map((x) => tombol(null, x.teks, (b) => {
        if (!pilih.delete(x)) { if (pilih.size === 3) { shake(b); return; } pilih.add(x); }
        b.classList.toggle('benar', pilih.has(x));
        t.ctx.sound.tap();
        const n = cocok([...pilih]).length;
        siap.disabled = pilih.size !== 3 || n !== 1;
        if (pilih.size < 3) pesan.info(`Pilih ${3 - pilih.size} petunjuk lagi.`);
        else if (n === 1) pesan.ok('Petunjuknya hanya cocok dengan satu susunan.');
        else pesan.salah(`Petunjuknya masih cocok dengan ${n} susunan. Ganti salah satu petunjuk.`);
      }))), barisan(s)));
    }, 'primary');
    const papan = papanKursi(t.ctx);
    wrap.append(p, papan.node, lanjut, pesan.node);
  },
  tebak(wrap, t) {
    const pesan = kabar(), { s, daftar } = t.rahasia;
    let coba = 0;
    const papan = papanKursi(t.ctx);
    const cek = button('Periksa', () => {
      const isi = papan.isi();
      if (!isi.every(Boolean)) { pesan.info('Masih ada anak yang belum duduk.'); return; }
      const benar = isi.join('') === s.join('');
      if (!benar && ++coba < 2) { t.ctx.sound.bad(); pesan.salah(`Ada petunjuk yang belum cocok. ${t.b} masih boleh mencoba satu kali.`); return; }
      papan.kunci();
      cek.remove();
      t.selesai(benar ? 2 - coba : 0, `Susunannya adalah ${s.map((h) => NAMA[h]).join(', ')}.`);
    }, 'primary');
    wrap.append(tanya(`${t.b}, baca tiga petunjuk ini. Seret anak-anak ke kursinya, lalu tekan Periksa.`), el('div', { class: 'dud-dua' }, el('div', { class: 'dud-daftar' }, daftar.map(kartuPetunjuk)), papan.node), cek, pesan.node);
  },
});

export default {
  id: 'sda-25-duduk-di-mana',
  title: 'Siapa Duduk di Mana?',
  topic: 'Penalaran',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🪑',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak memeriksa setiap petunjuk, membuang susunan yang tidak cocok, lalu menemukan satu susunan yang cocok dengan semua petunjuk.',
  extraModes: [{ id: 'tebak', icon: '🙈', label: 'Tebak Kursi', desc: 'Satu tim menyusun tempat duduk dan memilih petunjuk, lalu tim lain menebaknya.', create: tebakKursi }],
  create: ronde('duduk-di-mana', [periksaPetunjuk,
    tekaTeki([K.kursi('B', 1), K.sebelah('A', 'B'), K.bukanUjung('C')], 'Baca tiga petunjuk Pak Hasan. Seret setiap anak ke kursinya. Kartu petunjuk menjadi hijau jika sudah cocok.', [
      { teks: 'Petunjuk nomor berapa yang paling pasti sehingga sebaiknya dikerjakan lebih dulu?', opsi: ['1', '2', '3'], benar: '1', salah: 'Cari petunjuk yang langsung menyebut nomor kursi.', ok: 'Benar. Petunjuk 1 langsung menyebut kursi Budi.' }]),
    tekaTeki([K.ujung('D'), K.kanan('C', 'D'), K.bukanSebelah('A', 'C')], 'Kali ini, tidak ada petunjuk yang menyebut nomor kursi. Seret setiap anak ke kursinya sampai semua kartu petunjuk hijau.'),
    duaJawaban,
    tekaTeki(acak, 'Pak Hasan membuat teka-teki baru. Seret setiap anak ke kursinya sampai semua kartu petunjuk hijau.')]),
};
