// Tombol Urungkan — SD Lanjut (10–12 tahun), tumpukan: last in, first out.
// Every drawing command puts a card on a stack; undo takes the top card.

import { button, dua, duaTim, el, kabar, kartuCmd, kolom, langkah, lengkapi, lubang, onTap, panel, program, ronde, tabel, tahap, tanya, tulisProgram, uji } from './sdl-kit.js';

const GAMBAR = { rumah: ['🏡', 24, 74], pohon: ['🌲', 58, 72], matahari: ['☀️', 78, 24], awan: ['☁️', 36, 22], burung: ['🐦', 60, 34], gunung: ['⛰️', 24, 66], sapi: ['🐄', 80, 78], bunga: ['🌷', 42, 82], kucing: ['🐈', 24, 78], ayam: ['🐓', 62, 78], bola: ['⚽', 82, 82], ikan: ['🐠', 28, 78], perahu: ['⛵', 60, 60], pelangi: ['🌈', 78, 30] };
const G = (n) => `GAMBAR {${n}}`, U = 'o|URUNGKAN', L = 't|ULANGI LAGI';
const nama = (c) => c.match(/\{(.+)\}/)?.[1];
// Runs one command on { g: drawing stack, s: saved stack }.
function kerjakan({ g, s }, c) {
  if (nama(c)) return { g: [...g, nama(c)], s: [] };
  if (c === U) return g.length ? { g: g.slice(0, -1), s: [...s, g.at(-1)] } : { g, s };
  return s.length ? { g: [...g, s.at(-1)], s: s.slice(0, -1) } : { g, s };
}
const akhir = (prog, awal = []) => prog.reduce(kerjakan, { g: awal, s: [] });

const kartu = (n) => el('div', { class: 'tpk-kartu' }, el('span', null, GAMBAR[n][0]), n);
// A stack; item 0 lies at the bottom.
function tumpukan(judul, awal = [], maks = 4) {
  const rak = el('div', { class: 'tpk-rak', style: `--n:${maks}` });
  const node = el('div', { class: 'tpk' }, rak, el('small', null, judul));
  const api = { node, isi: [], atur(x, onKetuk) { const baru = Boolean(api.siap) && x.length > api.isi.length; api.isi = x.slice(); rak.replaceChildren(...x.map((n, i) => { const k = kartu(n); if (baru && i === x.length - 1) k.classList.add('baru'); if (onKetuk) onTap(k, () => onKetuk(i, k)); return k; })); } };
  api.atur(awal);
  api.siap = true;
  return api;
}
const layar = (awal = []) => { const node = el('div', { class: 'tpk-layar' }); node.atur = (x) => node.replaceChildren(...x.map((n) => el('span', { style: { left: `${GAMBAR[n][1]}%`, top: `${GAMBAR[n][2]}%` } }, GAMBAR[n][0]))); node.atur(awal); return node; };
const kosong = (judul, h, n) => el('div', { class: 'tpk' }, el('div', { class: 'tpk-rak', style: `--n:${n}` }, Array.from({ length: n }, (_, i) => lubang(`${h}${i}`))), el('small', null, judul));
const rupa = (v) => (GAMBAR[v] ? `${GAMBAR[v][0]} ${v}` : v);
const ATURAN = () => panel('Aturan aplikasi gambar', el('div', { class: 'tpk-aturan' }, kartuCmd('GAMBAR {benda}'), el('span', null, 'Taruh kartu benda di atas tumpukan.'), kartuCmd(U), el('span', null, 'Ambil kartu paling atas.')));
const ATURAN2 = () => panel('Aturan dengan dua tumpukan', el('div', { class: 'tpk-aturan' }, kartuCmd('GAMBAR {benda}'), el('span', null, 'Taruh kartu di tumpukan gambar, lalu buang semua kartu di tumpukan simpanan.'), kartuCmd(U), el('span', null, 'Pindahkan kartu paling atas dari tumpukan gambar ke tumpukan simpanan.'), kartuCmd(L), el('span', null, 'Pindahkan kartu paling atas dari tumpukan simpanan ke tumpukan gambar.')));

const QORI = [G('rumah'), G('pohon'), G('matahari'), U, G('awan')];
// Step through a program; at every undo the child taps the card that is taken.
function jalankan(wrap, ctx, next) {
  const p = program(QORI, { judul: 'Program Qori' }), t = tumpukan('tumpukan kartu'), l = layar(), pesan = kabar(), teks = tanya('Qori memberi lima perintah kepada aplikasi gambar. Setiap perintah menggambar dicatat pada satu kartu. Jalankan perintah itu satu per satu.');
  let i = 0, st = { g: [], s: [] };
  const b = button('▶ Jalankan perintah 1', () => {
    if (b.disabled || i >= QORI.length) return;
    p.nyala(i);
    if (QORI[i] === U) {
      b.disabled = true;
      pesan.info('Aplikasi menerima perintah URUNGKAN. Ketuk kartu yang harus diambil.');
      t.atur(t.isi, (x, k) => { if (x !== t.isi.length - 1) { ctx.mistake(); k.classList.add('salah'); setTimeout(() => k.classList.remove('salah'), 700); pesan.salah('Kartu itu tertindih kartu lain. URUNGKAN hanya mengambil kartu paling atas.'); return; } pesan.info(`Kartu ${t.isi[x]} diambil, jadi gambarnya ikut hilang dari layar.`); maju(); });
      return;
    }
    pesan.hapus(); maju();
  }, 'primary');
  function maju() {
    st = kerjakan(st, QORI[i]); t.atur(st.g); l.atur(st.g); ctx.sound.hop(); i++;
    b.disabled = false;
    if (i === QORI.length) { b.remove(); pesan.ok('Kelima perintah sudah dijalankan.'); next(2200); } else b.textContent = `▶ Jalankan perintah ${i + 1}`;
  }
  wrap.append(teks, dua(p.node, t.node, l), b, pesan.node);
}

// Choose everything that is still on the screen, then watch the program run.
const sisa = ({ teks, prog, judul, awal = [], benda, ok, salah }) => (wrap, ctx, next) => {
  const p = program(prog, { judul }), t = tumpukan('tumpukan kartu', awal, 5), l = layar(awal), pesan = kabar(), pilih = new Set(), h = akhir(prog, awal).g;
  const kotak = el('div', { class: 'tpk-pilih' }, benda.map((n) => { const k = el('button', { class: 'tpk-kartu', type: 'button' }, el('span', null, GAMBAR[n][0]), n); return onTap(k, () => { if (b.mati) return; if (pilih.has(n)) pilih.delete(n); else pilih.add(n); k.classList.toggle('pilih', pilih.has(n)); ctx.sound.tap(); pesan.hapus(); }); }));
  const b = button('Periksa dan jalankan', () => {
    if (b.mati) return;
    if (!pilih.size) { pesan.info('Ketuk dulu benda yang menurutmu masih tampak di layar.'); return; }
    b.mati = true;
    b.hidden = true;
    const benar = pilih.size === h.length && h.every((n) => pilih.has(n));
    let st = { g: awal, s: [] };
    langkah(l, prog.length, benar ? 750 : 950, (i) => { p.nyala(i); st = kerjakan(st, prog[i]); t.atur(st.g); l.atur(st.g); ctx.sound.hop(); }, () => {
      p.nyala(-1);
      if (benar) { pesan.ok(ok); next(2600); return; }
      ctx.mistake();
      pesan.salah(salah ?? 'Tebakanmu belum sama dengan layarnya. Lihat lagi kartu yang diambil oleh setiap perintah URUNGKAN, lalu perbaiki pilihanmu.');
      setTimeout(() => { if (!l.isConnected) return; b.mati = false; b.hidden = false; t.atur(awal); l.atur(awal); }, 2600);
    });
  }, 'primary');
  wrap.append(tanya(teks), dua(p.node, t.node, l), kotak, b, pesan.node);
};
const PA = [G('gunung'), G('awan'), G('burung'), U, U, G('pohon'), G('sapi'), U], PB = [G('bunga'), U, G('kucing'), G('ayam'), U, G('bola')];
const EMPAT = ['rumah', 'pohon', 'awan', 'burung'];

// Write a program, run it, and check the picture.
const tulis = ({ teks, palet, maks, awal = [], cek }) => (wrap, ctx, next) => {
  const t = tumpukan('tumpukan kartu', awal, 6), l = layar(awal), pesan = kabar(), w = tulisProgram({ palet, maks, sound: ctx.sound, onUbah: () => pesan.hapus() });
  const b = button('▶ Jalankan program', () => {
    if (b.disabled) return;
    if (!w.isi.length) { pesan.info('Programnya masih kosong. Ketuk kartu perintah untuk mengisinya.'); return; }
    b.disabled = true; w.kunci();
    let st = { g: awal, s: [] };
    const isi = w.isi.slice();
    langkah(l, isi.length, 650, (i) => { w.p.nyala(i); st = kerjakan(st, isi[i]); t.atur(st.g); l.atur(st.g); ctx.sound.hop(); }, () => {
      w.p.nyala(-1);
      const r = cek(st.g, isi);
      if (r.ok) { b.remove(); pesan.ok(r.ok); next(3000); return; }
      ctx.mistake(); pesan.salah(r.salah);
      setTimeout(() => { if (!l.isConnected) return; w.kunci(false); b.disabled = false; t.atur(awal); l.atur(awal); }, 2400);
    });
  }, 'primary');
  wrap.append(tanya(teks), dua(kolom(l, w.kartu), t.node, w.node), b, pesan.node);
};
const ganti = (g) => {
  if (g.includes('pohon')) return { salah: 'Gambar pohon masih ada. Kartu pohon tertindih kartu lain, jadi ambil dulu kartu di atasnya.' };
  const hilang = ['rumah', 'bunga', 'awan', 'burung'].filter((n) => !g.includes(n));
  if (hilang.length) return { salah: `Benda ini belum ada di layar: ${hilang.join(', ')}. Gambar lagi benda yang ikut terambil.` };
  if (new Set(g).size < g.length) return { salah: 'Ada benda yang digambar dua kali. Setiap benda cukup digambar satu kali.' };
  return { ok: 'Benar. Pohon sudah berganti menjadi bunga, dan benda lain tetap ada.' };
};

const T4 = [[G('ikan'), 'ikan', 'kosong'], [G('perahu'), 'ikan, perahu', 'kosong'], [G('awan'), 'ikan, perahu, awan', 'kosong'], [U, 'ikan, perahu', 'awan'], [U, 'ikan', 'awan, perahu'], [L, 'ikan, perahu', 'awan'], [G('matahari'), 'ikan, perahu, matahari', 'kosong']];
const tabel4 = (isi) => tabel(['', 'Perintah', 'Tumpukan gambar', 'Tumpukan simpanan'], T4.map(([c, g, s], i) => [i + 1, kartuCmd(c), isi || i < 4 ? g : `?g${i}`, isi || i < 4 ? s : `?s${i}`]), 'kecil').node;
const P5 = [L, L, U, G('pelangi'), L];
const dua5 = () => dua(panel('Kedua tumpukan Qori sekarang', dua(tumpukan('tumpukan gambar', ['rumah', 'pohon', 'awan'], 3).node, tumpukan('tumpukan simpanan', ['burung', 'matahari'], 3).node)), program(P5, { judul: 'Program' }).node);

const PALET = ['rumah', 'pohon', 'awan', 'burung', 'bunga', 'matahari', 'kucing', 'bola'];
const tebakGambar = duaTim('urungkan', {
  sembunyi(wrap, t) {
    const pesan = kabar(), w = tulisProgram({ palet: [...PALET.map(G), U], maks: 8, sound: t.ctx.sound, onUbah: () => pesan.hapus() });
    wrap.append(tanya(`${t.a}, tulis program berisi 5 sampai 8 perintah. Pakai URUNGKAN paling sedikit dua kali. ${t.b} tidak boleh melihat layar.`), dua(w.kartu, w.node), button('Program kami siap', () => {
      const g = akhir(w.isi).g;
      if (w.isi.length < 5) { pesan.info('Programnya harus berisi paling sedikit 5 perintah.'); return; }
      if (w.isi.filter((c) => c === U).length < 2) { pesan.info('Pakailah URUNGKAN paling sedikit dua kali.'); return; }
      if (!g.length) { pesan.info('Sisakan paling sedikit satu benda di layar.'); return; }
      if (new Set(w.isi.filter((c) => c !== U)).size < w.isi.filter((c) => c !== U).length) { pesan.info('Setiap benda cukup digambar satu kali.'); return; }
      t.siap(w.isi.slice());
    }, 'primary'), pesan.node);
  },
  tebak(wrap, t) {
    const prog = t.rahasia, h = akhir(prog).g, p = program(prog, { judul: `Program ${t.a}` }), l = layar(), s = tumpukan('tumpukan kartu', [], 6), pilih = new Set();
    let sudah = false;
    const kotak = el('div', { class: 'tpk-pilih' }, prog.filter((c) => c !== U).map(nama).map((n) => { const k = el('button', { class: 'tpk-kartu', type: 'button' }, el('span', null, GAMBAR[n][0]), n); return onTap(k, () => { if (sudah) return; if (pilih.has(n)) pilih.delete(n); else pilih.add(n); k.classList.toggle('pilih', pilih.has(n)); t.ctx.sound.tap(); }); }));
    const b = button('Itu tebakan kami', () => {
      if (sudah) return;
      sudah = true; b.remove();
      let st = { g: [], s: [] };
      langkah(l, prog.length, 700, (i) => { p.nyala(i); st = kerjakan(st, prog[i]); s.atur(st.g); l.atur(st.g); t.ctx.sound.hop(); }, () => { const benar = pilih.size === h.length && h.every((n) => pilih.has(n)); t.selesai(benar ? h.length : 0, benar ? 'Tebakannya tepat.' : `Benda yang tersisa adalah ${h.join(', ')}.`); });
    }, 'primary');
    wrap.append(tanya(`${t.b}, ketuk semua benda yang masih tampak di layar setelah program selesai. Tebakan yang tepat bernilai satu poin untuk setiap benda.`), dua(p.node, s.node, l), kotak, b);
  },
});

export default {
  id: 'sdl-53-tombol-urungkan',
  title: 'Tombol Urungkan',
  topic: 'Tumpukan perintah',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '↩️',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menumpuk kartu perintah dan mengambil kartu yang terakhir ditaruh.',
  extraModes: [{ id: 'tebak-gambar', icon: '🖼️', label: 'Tebak Gambar Akhir', desc: 'Satu tim menulis perintah menggambar dan mengurungkan. Tim lain menebak benda yang masih tampak di layar.', create: tebakGambar }],
  create: ronde('sl urungkan', [
    tahap(jalankan,
      lengkapi({ teks: 'Lengkapi tumpukan sesudah perintah 3, 4, dan 5, mulai dari kotak paling bawah. Pilih "kosong" jika kotak itu tidak berisi kartu.', adegan: () => dua(program(QORI, { judul: 'Program Qori' }).node, kosong('perintah 3', 'a', 3), kosong('perintah 4', 'b', 3), kosong('perintah 5', 'c', 3)), rupa, opsi: ['rumah', 'pohon', 'matahari', 'awan', 'kosong'],
        jawab: { a0: 'rumah', a1: 'pohon', a2: 'matahari', b0: 'rumah', b1: 'pohon', b2: 'kosong', c0: 'rumah', c1: 'pohon', c2: 'awan' }, salah: 'GAMBAR menaruh kartu di atas tumpukan. URUNGKAN mengambil kartu paling atas.', ok: 'Benar. Kartu yang terakhir ditaruh diambil lebih dulu.' }),
      uji(ATURAN, [{ teks: 'Mengapa perintah 4 tidak mengambil kartu rumah?', opsi: ['Kartu rumah berada paling bawah', 'Gambar rumah paling besar', 'Rumah tidak boleh dihapus'], benar: 'Kartu rumah berada paling bawah', salah: 'Baca aturan URUNGKAN. Kartu mana yang diambil?', ok: 'Benar. URUNGKAN hanya mengambil kartu paling atas.' }])),
    tahap(
      sisa({ teks: 'Layar dan tumpukannya kosong. Tebaklah semua benda yang masih tampak setelah program A selesai.', prog: PA, judul: 'Program A', benda: ['gunung', 'awan', 'burung', 'pohon', 'sapi'], ok: 'Benar. Hanya gunung dan pohon yang masih tampak.' }),
      lengkapi({ teks: 'Program A memiliki tiga perintah URUNGKAN. Isi kartu yang diambil oleh setiap perintah itu.', adegan: () => dua(program(PA, { judul: 'Program A' }).node, tabel(['Perintah', 'Kartu yang diambil'], [['nomor 4', '?0'], ['nomor 5', '?1'], ['nomor 8', '?2']]).node), rupa, opsi: ['gunung', 'awan', 'burung', 'pohon', 'sapi'], jawab: { 0: 'burung', 1: 'awan', 2: 'sapi' }, salah: 'Cari kartu yang berada paling atas tepat sebelum perintah itu dijalankan.', ok: 'Benar. Burung diambil sebelum awan karena kartunya ditaruh paling akhir.' }),
      sisa({ teks: 'Tebaklah semua benda yang masih tampak setelah program B selesai.', prog: PB, judul: 'Program B', benda: ['bunga', 'kucing', 'ayam', 'bola'], ok: 'Benar. Hanya kucing dan bola yang masih tampak.' }),
      uji(() => program(PB, { judul: 'Program B' }).node, [{ teks: 'Program B ditambah satu perintah URUNGKAN lagi di akhir. Benda mana yang hilang?', opsi: ['kucing', 'ayam', 'bola'], benar: 'bola', salah: 'Benda mana yang terakhir digambar?', ok: 'Benar. Kartu bola berada paling atas.' }])),
    tahap(
      sisa({ teks: 'Qori ingin mengganti pohon dengan bunga, dan benda lain harus tetap ada. Pandu menulis program pendek. Benda apa saja yang tampak setelah program itu dijalankan?', prog: [U, G('bunga')], judul: 'Program Pandu', awal: EMPAT, benda: [...EMPAT, 'bunga'], ok: 'Benar. Rumah, pohon, awan, dan bunga tampak di layar.' }),
      uji(() => dua(tumpukan('tumpukan awal', EMPAT, 4).node, program([U, G('bunga')], { judul: 'Program Pandu' }).node), [
        { teks: 'Apa yang keliru pada hasil program Pandu?', opsi: ['Burung hilang, sedangkan pohon masih ada', 'Pohon hilang, sedangkan bunga belum ada', 'Semua benda hilang'], benar: 'Burung hilang, sedangkan pohon masih ada', salah: 'Kartu mana yang berada paling atas pada tumpukan awal?', ok: 'Benar. URUNGKAN mengambil kartu burung, bukan kartu pohon.' },
        { teks: 'Berapa kali Qori harus menekan tombol urungkan supaya kartu pohon terambil?', opsi: [1, 2, 3], benar: 3, salah: 'Hitung kartu yang menindih pohon, lalu tambahkan kartu pohon sendiri.', ok: 'Benar. Dua kartu di atasnya harus diambil lebih dulu.' }]),
      tulis({ teks: 'Tulis program yang benar untuk mengganti pohon dengan bunga. Tidak semua kotak harus terisi.', palet: [U, G('pohon'), G('bunga'), G('awan'), G('burung')], maks: 7, awal: EMPAT, cek: ganti })),
    tahap(
      lengkapi({ teks: 'Tombol ulangi lagi mengembalikan benda yang baru diurungkan. Untuk itu, aplikasi memakai dua tumpukan. Lengkapi tabelnya. Isi tumpukan ditulis dari bawah ke atas.', adegan: () => dua(ATURAN2(), tabel4()), opsi: (i) => (i[0] === 'g' ? ['ikan', 'ikan, perahu', 'ikan, perahu, awan', 'ikan, perahu, matahari'] : ['kosong', 'awan', 'awan, perahu', 'perahu, awan']),
        jawab: { g4: 'ikan', s4: 'awan, perahu', g5: 'ikan, perahu', s5: 'awan', g6: 'ikan, perahu, matahari', s6: 'kosong' }, salah: 'Lihat baris sebelumnya, lalu pindahkan hanya kartu yang paling atas. Perintah GAMBAR juga mengosongkan tumpukan simpanan.', ok: 'Benar. Kedua tumpukan bekerja bersama.' }),
      uji(() => dua(ATURAN2(), tabel4(true)), [
        { teks: 'Benda mana yang dikembalikan ke layar oleh perintah 6?', opsi: ['ikan', 'perahu', 'awan'], benar: 'perahu', salah: 'Bandingkan tumpukan gambar sesudah perintah 5 dan perintah 6.', ok: 'Benar. Kartu perahu berada paling atas di tumpukan simpanan.' },
        { teks: 'Sesudah perintah 7, Qori menekan tombol ulangi lagi. Apakah awan muncul kembali?', opsi: ['Ya, karena awan pernah diurungkan', 'Tidak, karena tumpukan simpanan sudah kosong'], benar: 'Tidak, karena tumpukan simpanan sudah kosong', salah: 'Lihat tumpukan simpanan pada baris terakhir.', ok: 'Benar. Kartu awan dibuang saat matahari digambar.' }])),
    tahap(
      uji(() => tumpukan('tumpukan simpanan', ['burung', 'matahari'], 3).node, [{ teks: 'Qori mengurungkan dua benda berturut-turut. Benda mana yang diurungkan lebih dulu?', opsi: ['burung', 'matahari'], benar: 'burung', salah: 'Kartu yang masuk lebih dulu berada di bawah.', ok: 'Benar. Kartu burung berada paling bawah, jadi kartu itu masuk lebih dulu.' }]),
      lengkapi({ teks: 'Jalankan program itu. Isi tumpukan gambar sesudah perintah 5, mulai dari kotak paling bawah.', adegan: () => dua(dua5(), kosong('tumpukan gambar', 'k', 5)), rupa, opsi: ['rumah', 'pohon', 'awan', 'burung', 'matahari', 'pelangi'], jawab: { k0: 'rumah', k1: 'pohon', k2: 'awan', k3: 'matahari', k4: 'pelangi' }, salah: 'Dua perintah pertama mengembalikan matahari, lalu burung. Setelah itu, perintah 3 mengambil kartu paling atas.', ok: 'Benar. Burung tidak ada lagi di layar.' }),
      uji(dua5, [{ teks: 'Perintah nomor berapa yang tidak mengubah apa pun?', opsi: [1, 3, 5], benar: 5, salah: 'Apa isi tumpukan simpanan sesudah pelangi digambar?', ok: 'Benar. Kartu burung sudah dibuang saat pelangi digambar, jadi tumpukan simpanan kosong.' }]),
      tulis({ teks: 'Tulis program berisi tepat enam perintah yang menyisakan dua benda di layar. Layarnya kosong. Mintalah temanmu menebak kedua benda itu sebelum program dijalankan.', palet: [U, L, ...['rumah', 'pohon', 'awan', 'burung', 'bunga'].map(G)], maks: 6, cek: (g, isi) => (isi.length !== 6 ? { salah: `Programmu baru berisi ${isi.length} perintah. Lengkapi sampai enam perintah.` } : g.length !== 2 ? { salah: `Benda yang tersisa ada ${g.length}, padahal seharusnya dua.` } : { ok: `Benar. Benda yang tersisa adalah ${g.join(' dan ')}.` }) })),
  ]),
};
