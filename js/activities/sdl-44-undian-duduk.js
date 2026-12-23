// Undian Tempat Duduk — SD Lanjut (10–12 tahun), bilangan acak tanpa pengulangan.
// Three versions of the draw: dice, dice with a list, and a jar of numbers.

import { acak, button, dua, el, kabar, kolom, langkah, lengkapi, lubang, onTap, panel, program, ronde, shake, tabel, tahap, tanya, uji, ulangi } from './sdl-kit.js';

const MURID = ['Abi', 'Beni', 'Cinta', 'Dita', 'Edo', 'Faisal'], DADU1 = [4, 2, 4, 6, 1, 2];
const TITIK = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
const dadu = (n, cls = '') => { const d = el('span', { class: `und-dadu ${cls}` }); d.innerHTML = `<svg viewBox="0 0 60 60" aria-label="${n}"><rect x="3" y="3" width="54" height="54" rx="11" fill="#fff" stroke="#334155" stroke-width="3"/>${TITIK[n].map(([x, y]) => `<circle cx="${15 + x * 15}" cy="${15 + y * 15}" r="5.5" fill="#334155"/>`).join('')}</svg>`; return d; };
const ACAK = 'o|ATUR {nomor} MENJADI ACAK {1} SAMPAI {6}', DUDUK = 'b|{murid} DUDUK DI KURSI {nomor}', TIAP = 'UNTUK SETIAP {murid} DALAM {kelompok}', AMBIL = 'o|ATUR {nomor} MENJADI KERTAS ACAK DARI {stoples}', HAPUS = 'h|HAPUS {nomor} DARI {stoples}', BUAT = 'h|BUAT DAFTAR {stoples} BERISI {1, 2, 3, 4, 5, 6}';
const progSatu = () => program([ulangi(TIAP, ACAK, DUDUK)], { judul: 'Program undian Faisal' });
const progDua = () => program(['h|BUAT DAFTAR {terpakai} KOSONG', ulangi(TIAP, ACAK, ulangi('ULANGI SAMPAI {nomor} TIDAK ADA DI {terpakai}', ACAK), 'h|TAMBAHKAN {nomor} KE {terpakai}', DUDUK)], { judul: 'Program kedua' });
const progTiga = () => program([BUAT, ulangi(TIAP, AMBIL, HAPUS, DUDUK)], { judul: 'Program ketiga' });

function denah(n, onKursi, cls = '') {
  const isi = Array.from({ length: n }, () => []);
  const kursi = isi.map((_, i) => { const k = el(onKursi ? 'button' : 'div', { class: 'und-kursi', type: onKursi ? 'button' : null }, el('b', null, `${n > 6 ? '' : 'Kursi '}${i + 1}`), el('span')); if (onKursi) onTap(k, () => onKursi(i + 1, k)); return k; });
  return { node: el('div', { class: `und-denah ${cls}` }, kursi), isi, kursi, duduk(no, nama) { isi[no - 1].push(nama); const k = kursi[no - 1]; k.lastChild.textContent = isi[no - 1].join(' dan '); k.classList.toggle('kembar', isi[no - 1].length > 1); k.classList.add('isi'); } };
}

function dudukkan(wrap, ctx, next) {
  const pesan = kabar(), p = progSatu();
  let i = 0;
  const giliran = el('div', { class: 'und-giliran' });
  const d = denah(6, (no, k) => {
    if (i >= 6) return;
    if (no !== DADU1[i]) { ctx.mistake(); shake(k); pesan.salah(`Dadu ${MURID[i]} menunjukkan angka ${DADU1[i]}. Program tidak memeriksa apakah kursinya sudah terisi.`); return; }
    const penuh = d.isi[no - 1].length;
    d.duduk(no, MURID[i++]);
    if (penuh) { pesan.salah(`Kursi ${no} diperebutkan oleh ${d.isi[no - 1].join(' dan ')}.`); ctx.sound.bad(); } else { pesan.hapus(); ctx.sound.hop(); }
    tulis();
    if (i === 6) next(2800);
  });
  const tulis = () => giliran.replaceChildren(...MURID.map((m, x) => el('span', { class: x === i ? 'kini' : x < i ? 'sudah' : '' }, el('b', null, m), dadu(DADU1[x]))));
  tulis();
  wrap.append(tanya('Faisal menguji programnya. Perintah ACAK diganti dengan lemparan dadu. Ketuk kursi untuk murid yang menyala, sesuai dengan angka dadunya.'), dua(p.node, giliran), d.node, pesan.node);
}
const denahJadi = () => { const d = denah(6); MURID.forEach((m, i) => d.duduk(DADU1[i], m)); return dua(progSatu().node, d.node); };

const CARA = [['A', '🎲', 'Sebuah dadu dilempar enam kali.', 'bisa kembar'], ['B', '🫙', 'Kertas gulung diambil, dibaca, lalu dimasukkan kembali.', 'bisa kembar'], ['C', '📜', 'Kertas gulung diambil, dibaca, lalu disisihkan.', 'tidak bisa kembar'], ['D', '🃏', 'Enam kartu bernomor dikocok, lalu dibagikan satu per satu.', 'tidak bisa kembar']];
const kartuCara = (kosong) => el('div', { class: 'und-cara' }, CARA.map(([h, e, t, j], i) => el('div', null, el('b', null, h), el('span', { class: 'sl-emoji' }, e), el('span', null, t), kosong ? lubang(i) : el('em', { class: j[0] === 't' ? 'tidak' : '' }, j))));

const DADU2 = [4, 2, 4, 6, 1, 2, 2, 5, 4, 1, 3];
// Accept or reject every number with the list `terpakai`.
function acakUlang(wrap, ctx, next) {
  const pesan = kabar(), p = progDua(), t = tabel(['Murid', 'Angka dadu yang keluar', 'Nomor kursi'], MURID.map((m, i) => [m, i ? '' : '4', i ? '' : '4']), 'kecil');
  let n = 1, m = 1, keluar = [];
  const pakai = [4], deret = el('div', { class: 'tkg-deret und-deret' }), daftar = el('div', { class: 'sl-panel' });
  const gambar = () => { deret.replaceChildren(...DADU2.map((d, i) => dadu(d, i === n ? 'kini' : i < n ? 'sudah' : 'nanti'))); daftar.replaceChildren(el('b', { class: 'sl-judul' }, 'Daftar terpakai'), el('b', null, pakai.join(', '))); };
  gambar();
  const pilih = (terima) => {
    if (n >= DADU2.length) return;
    const d = DADU2[n], ada = pakai.includes(d);
    if (terima === ada) { ctx.mistake(); pesan.salah(ada ? `Nomor ${d} sudah ada di daftar terpakai.` : `Nomor ${d} belum ada di daftar terpakai, jadi kursinya masih kosong.`); return; }
    keluar.push(d); n++;
    t.isi(m, 1, keluar.join(', '), '');
    if (terima) { pakai.push(d); t.isi(m, 2, d); pesan.info(`${MURID[m]} duduk di kursi ${d}.`); m++; keluar = []; } else pesan.info(`Nomor ${d} dibuang. ${MURID[m]} mengacak lagi.`);
    ctx.sound.tap(); gambar();
    if (n === DADU2.length) { baris.remove(); pesan.ok('Semua murid sudah mendapat kursi yang berbeda.'); next(2600); }
  };
  const baris = el('div', { class: 'row' }, button('Nomor dipakai', () => pilih(true)), button('Nomor dibuang, acak lagi', () => pilih(false)));
  wrap.append(tanya('Program kedua mencatat nomor yang sudah dipakai. Periksa setiap angka dadu dengan daftar terpakai. Apakah nomor itu dipakai atau dibuang?'), dua(p.node, kolom(deret, dua(daftar, t.node))), baris, pesan.node);
}

const KERTAS = [3, 6, 1, 4, 5, 2], SISA = ['1, 2, 4, 5, 6', '1, 2, 4, 5', '2, 4, 5', '2, 5', '2', 'kosong'];
// Tap the line of Echa's program that is in the wrong place.
function pindahkan(wrap, ctx, next) {
  const pesan = kabar(), tempat = el('div');
  let beres = false;
  const p = program([ulangi(TIAP, BUAT, AMBIL, HAPUS, DUDUK)], { judul: 'Program Echa', onBaris: (i, b) => {
    if (beres) return;
    if (i !== 1) { ctx.mistake(); shake(b); pesan.salah('Baris itu memang harus dijalankan untuk setiap murid. Cari baris yang mengisi stoples lagi pada setiap giliran.'); return; }
    beres = true;
    const q = progTiga();
    q.tandai(0, 'betul');
    tempat.replaceChildren(q.node);
    q.node.querySelector('.sl-judul').textContent = 'Program Echa yang sudah diperbaiki';
    pesan.ok('Benar. BUAT DAFTAR dipindahkan ke atas perulangan, sehingga stoples hanya diisi satu kali.');
    next(3200);
  } });
  tempat.append(p.node);
  wrap.append(tanya('Satu baris pada program Echa berada di tempat yang salah. Ketuk baris yang harus dipindahkan ke luar perulangan.'), tempat, pesan.node);
}

export default {
  id: 'sdl-44-undian-duduk',
  title: 'Undian Tempat Duduk',
  topic: 'Bilangan acak tanpa pengulangan',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🎲',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menemukan penyebab nomor kembar, lalu memperbaiki program undian dengan daftar.',
  create: ronde('sl undian', [
    tahap(dudukkan, uji(denahJadi, [
      { teks: 'Kursi nomor berapa saja yang diperebutkan oleh dua murid?', opsi: ['1 dan 6', '2 dan 4', '3 dan 5'], benar: '2 dan 4', salah: 'Cari kursi yang memuat dua nama.', ok: 'Benar. Akibatnya, kursi nomor 3 dan 5 kosong.' },
      { teks: 'Mengapa program Faisal dapat memberikan nomor yang sama kepada dua murid?', opsi: ['Program tidak mencatat nomor yang sudah keluar', 'Dadunya hanya memiliki dua angka', 'Banyak kursi kurang dari banyak murid'], benar: 'Program tidak mencatat nomor yang sudah keluar', salah: 'Ada enam angka dan enam kursi. Perhatikan apa yang tidak dilakukan oleh program.', ok: 'Benar. Setiap lemparan dapat menghasilkan angka yang sudah keluar.' }])),
    tahap(
      lengkapi({ teks: 'Bu Rini menunjukkan empat cara mengundi enam nomor. Tentukan apakah nomor yang keluar bisa kembar atau tidak.', adegan: () => kartuCara(true), opsi: ['bisa kembar', 'tidak bisa kembar'], jawab: Object.fromEntries(CARA.map((c, i) => [i, c[3]])), salah: 'Tanyakan ini pada setiap cara: apakah nomor yang sudah keluar ikut diundi lagi?', ok: 'Benar. Pada cara C dan cara D, nomor yang sudah keluar tidak ikut diundi lagi.' }),
      uji(() => kartuCara(false), [{ teks: 'Program Faisal bekerja seperti cara yang mana?', opsi: ['cara A', 'cara C', 'cara D'], benar: 'cara A', salah: 'Program Faisal bisa menghasilkan nomor kembar.', ok: 'Benar. Program itu seperti melempar dadu. Cara B juga menghasilkan nomor kembar.' }])),
    tahap(acakUlang, uji(() => dua(progDua().node, tabel(['Murid', 'Angka dadu yang keluar', 'Nomor kursi'], [['Abi', '4', 4], ['Beni', '2', 2], ['Cinta', '4, 6', 6], ['Dita', '1', 1], ['Edo', '2, 2, 5', 5], ['Faisal', '4, 1, 3', 3]], 'kecil').node), [
      { teks: 'Dadu dilempar 11 kali untuk enam murid. Berapa lemparan yang terbuang?', opsi: [4, 5, 6], benar: 5, salah: 'Enam lemparan dipakai oleh enam murid. Sisanya terbuang.', ok: 'Benar. 11 − 6 = 5 lemparan terbuang.' },
      { teks: 'Mengapa giliran Faisal bisa menjadi sangat lama?', opsi: ['Hanya angka 3 yang diterima, sedangkan angka lain terus dibuang', 'Faisal melempar dadu lebih pelan', 'Daftar terpakai masih kosong'], benar: 'Hanya angka 3 yang diterima, sedangkan angka lain terus dibuang', salah: 'Saat giliran Faisal, berapa kursi yang masih kosong?', ok: 'Benar. Makin sedikit kursi yang kosong, makin banyak lemparan yang terbuang.' }])),
    tahap(
      lengkapi({ teks: 'Program ketiga menghapus nomor yang sudah terambil dari daftar stoples. Isi stoples sesudah giliran setiap murid.',
        adegan: () => dua(progTiga().node, tabel(['Murid', 'Kertas yang terambil', 'Isi stoples sesudahnya'], MURID.map((m, i) => [m, KERTAS[i], i ? `?${i}` : SISA[0]]), 'kecil').node),
        opsi: ['2, 5', '1, 2, 4, 5', '2', '2, 4, 5', '1, 2, 5', 'kosong'], jawab: Object.fromEntries(SISA.slice(1).map((s, i) => [i + 1, s])), salah: 'Mulai dari isi stoples pada baris sebelumnya, lalu coret nomor kertas yang terambil.', ok: 'Benar. Setiap nomor hanya terambil satu kali.' }),
      uji(() => progTiga().node, [
        { teks: 'Berapa kali komputer mengacak untuk enam murid?', opsi: [6, 11, 21], benar: 6, salah: 'Setiap kertas yang terambil pasti dapat dipakai.', ok: 'Benar. Komputer mengacak satu kali untuk setiap murid.' },
        { teks: 'Baris nomor berapa yang membuat nomor tidak dapat keluar dua kali?', opsi: [1, 3, 4, 5], benar: 4, salah: 'Cari baris yang mengeluarkan nomor dari daftar stoples.', ok: 'Benar. Baris HAPUS mencoret nomor yang sudah terambil.' }])),
    tahap(
      uji(() => dua(program([ulangi(TIAP, BUAT, AMBIL, HAPUS, DUDUK)], { judul: 'Program Echa' }).node, panel('Hasil undian kelompok Echa', tabel(null, [['Echa', 'kursi 5'], ['Fira', 'kursi 2'], ['Anggi', 'kursi 5']]).node)), [
        { teks: 'Echa dan Anggi mendapat kursi yang sama. Mengapa hal itu dapat terjadi?', opsi: ['Stoples diisi lagi dengan enam nomor pada setiap giliran', 'Nomor 5 ditulis dua kali di stoples', 'Echa lupa memakai kertas acak'], benar: 'Stoples diisi lagi dengan enam nomor pada setiap giliran', salah: 'Perhatikan baris BUAT DAFTAR. Baris itu berada di dalam perulangan.', ok: 'Benar. Nomor yang sudah dihapus muncul kembali.' }], 2600),
      pindahkan,
      lengkapi({ teks: 'Kelas Bu Rini memiliki 24 murid dan 24 kursi. Lengkapi baris 1 yang baru, lalu jalankan undiannya.',
        adegan: () => { const d = denah(24, null, 'besar'); return { node: kolom(program(['h|BUAT DAFTAR {stoples} BERISI {?0} SAMPAI {?1}', ulangi(TIAP, AMBIL, HAPUS, DUDUK)], { judul: 'Program undian kelas Bu Rini' }).node, d.node), d }; },
        opsi: [1, 6, 12, 24], jawab: { 0: 1, 1: 24 }, salah: 'Stoples harus berisi semua nomor kursi, mulai dari nomor 1.', ok: 'Benar. Setiap kursi mendapat tepat satu murid.', tombol: 'Periksa dan jalankan',
        sesudah: ({ d }, selesai, ctx) => { const u = acak.shuffle(Array.from({ length: 24 }, (_, i) => i + 1)); langkah(d.node, 24, 110, (i) => { d.duduk(u[i], '✓'); ctx.sound.tap(); }, () => selesai(2400)); } })),
  ]),
};
