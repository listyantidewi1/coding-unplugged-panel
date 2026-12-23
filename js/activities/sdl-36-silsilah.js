// Silsilah Keluarga Besar — SD Lanjut (10–12 tahun), data yang berbentuk pohon.
// The same tree board shows a family, folders, and cats rebuilt from a list.

import { dnd, dua, el, kabar, kepala, lengkapi, lubang, onTap, ronde, shake, tabel, tahap, tanya, uji } from './sdl-kit.js';

const K = {
  rustam: ['Kakek Rustam', null, 'kakek', '#7d8da3'], latif: ['Pak Latif', 'rustam', 'bapak', '#59a14f'], ratih: ['Bu Ratih', 'rustam', 'ibu_hijab', '#2a9d8f'], yusuf: ['Pak Yusuf', 'rustam', 'bapak', '#b07aa1'],
  fitra: ['Kak Fitra', 'latif', 'ibu', '#e377a2'], kemal: ['Kemal', 'latif', 'anak_l', '#4f86c6'], mahesa: ['Mahesa', 'ratih', 'anak_l', '#59a14f'], lanang: ['Lanang', 'ratih', 'anak_l', '#8e6bbf'], oka: ['Oka', 'ratih', 'anak_l', '#f28e2b'], chandra: ['Kak Chandra', 'yusuf', 'bapak', '#c94345'],
  embun: ['Embun', 'fitra', 'anak_p', '#f2c14e'], tirta: ['Tirta', 'fitra', 'anak_l', '#2a9d8f'],
};
// Places a tree from {id: [label, parent, …]}. Leaves get equal columns.
function tataPohon(data) {
  const anak = {}, tk = {};
  for (const [id, [, p]] of Object.entries(data)) (anak[p] ??= []).push(id);
  let kol = 0;
  const x = {};
  (function jalan(id, t) { tk[id] = t; const a = anak[id] ?? []; a.forEach((c) => jalan(c, t + 1)); x[id] = a.length ? (x[a[0]] + x[a.at(-1)]) / 2 : kol++; })(anak.null[0], 1);
  return { anak, tk, x, kol, dalam: Math.max(...Object.values(tk)) };
}
function pohon(data, isi, { onKetuk, cls = '', tingkat = true, minKol = 0, minTingkat = 0 } = {}) {
  const node = el('div', { class: `slh-pohon ${cls}` });
  const kotak = {};
  let t;
  const api = {
    node, kotak,
    get t() { return t; },
    gambar(d = data) {
      data = d;
      t = tataPohon(data);
      const kol = Math.max(t.kol, minKol), dalam = Math.max(t.dalam, minTingkat), geser = (kol - t.kol) / 2;
      const X = (id) => (t.x[id] + geser + 0.5) / kol * 100, Y = (id) => (t.tk[id] - 0.5) / dalam * 100;
      node.style.setProperty('--kol', kol); node.style.setProperty('--tk', dalam);
      let g = '';
      for (const [id, [, p]] of Object.entries(data)) if (p) { const m = (Y(p) + Y(id)) / 2; g += `<polyline data-g="${id}" points="${X(p)},${Y(p)} ${X(p)},${m} ${X(id)},${m} ${X(id)},${Y(id)}"/>`; }
      node.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${g}</svg>`;
      if (tingkat) for (let i = 1; i <= dalam; i++) node.append(el('small', { class: 'slh-tingkat', style: { top: `${(i - 0.5) / dalam * 100}%` } }, `Tingkat ${i}`));
      for (const id of Object.keys(data)) {
        const b = el(onKetuk ? 'button' : 'div', { class: 'slh-kotak', type: onKetuk ? 'button' : null, 'data-id': id, style: { left: `${X(id)}%`, top: `${Y(id)}%` } }, isi(id, data[id]));
        if (onKetuk) onTap(b, () => onKetuk(id, b));
        kotak[id] = b;
        node.append(b);
      }
      return api;
    },
    jalur(id) { const r = []; for (let k = id; k; k = data[k][1]) r.unshift(k); return r; },
    nyalaJalur(id) { const r = id ? api.jalur(id) : []; Object.entries(kotak).forEach(([k, b]) => b.classList.toggle('jalur', r.includes(k))); node.querySelectorAll('[data-g]').forEach((g) => g.classList.toggle('jalur', r.includes(g.dataset.g))); return r; },
  };
  return api.gambar();
}
const wajah = (id, [nama, , jenis, baju]) => [kepala(jenis, { baju, warna: '#2a9d8f' }), el('b', null, nama)];

// Questions answered by tapping names on the tree. benar holds the right ids; all must be found.
const ketukNama = (soal, data = K, tambahan) => (wrap, ctx, next) => {
  const p = tanya(''), pesan = kabar();
  let i = 0, temu = new Set(), sibuk = false;
  const ph = pohon(data, wajah, { cls: 'keluarga', onKetuk: (id, b) => {
    if (sibuk || temu.has(id)) return;
    const s = soal[i];
    ph.nyalaJalur(id);
    if (!s.benar.includes(id)) { shake(b); ctx.mistake(); pesan.salah(s.salah); return; }
    temu.add(id); b.classList.add('benar');
    if (temu.size < s.benar.length) { ctx.sound.tap(); pesan.info(`Betul. Masih ada ${s.benar.length - temu.size} lagi.`); return; }
    sibuk = true;
    pesan.ok(s.ok);
    if (++i === soal.length) { next(2600); return; }
    ctx.sound.good();
    setTimeout(muat, 2400);
  } });
  function muat() { if (!wrap.isConnected) return; sibuk = false; temu = new Set(); Object.values(ph.kotak).forEach((b) => b.classList.remove('benar')); ph.nyalaJalur(null); pesan.hapus(); p.textContent = soal[i].teks; }
  wrap.append(p, ph.node, pesan.node);
  if (tambahan) wrap.append(tambahan());
  muat();
};
const pohonDiam = (data, terang = []) => () => { const ph = pohon(data, wajah, { cls: 'keluarga' }); terang.forEach((id) => ph.kotak[id].classList.add('sorot')); ph.node.ph = ph; return ph.node; };

const FOLDER = {
  foto: ['Foto Keluarga', null, 1], kumpul: ['Kumpul Keluarga', 'foto', 1], liburan: ['Liburan', 'foto', 1], sekolah: ['Sekolah', 'foto', 1],
  kakek: ['kakek.jpg', 'kumpul'], sepupu: ['sepupu.jpg', 'kumpul'], gunung: ['Gunung', 'liburan', 1], pantai: ['Pantai', 'liburan', 1], upacara: ['upacara.jpg', 'sekolah'],
  kabut: ['kabut.jpg', 'gunung'], ombak: ['ombak.jpg', 'pantai'], pasir: ['pasir.jpg', 'pantai'],
};
const daftarFolder = () => {
  const { anak, tk } = tataPohon(FOLDER), node = el('div', { class: 'slh-daftar' }, el('b', { class: 'sl-judul' }, 'Tampilan di komputer'));
  (function jalan(id) { node.append(el('span', { style: { '--d': tk[id] - 1 } }, `${FOLDER[id][2] ? '📁' : '📄'} ${FOLDER[id][0]}`)); (anak[id] ?? []).forEach(jalan); })('foto');
  return node;
};
const berkas = (kosong) => (id, [nama, , f]) => { return kosong.includes(id) ? [f ? '📁' : '📄', lubang(id)] : [f ? '📁' : '📄', el('b', null, nama)]; };
const KOSONG = ['liburan', 'sepupu', 'pantai', 'kabut', 'pasir'];

// Cats from a list of name and parent: drop each card on its parent.
const KUCING = [['Kumis', 'Belang'], ['Cici', 'Moli'], ['Titik', 'Loreng'], ['Moli', 'tidak tercatat'], ['Putih', 'Cici'], ['Belang', 'Moli'], ['Abu', 'Loreng'], ['Loreng', 'Cici']];
const INDUK = Object.fromEntries(KUCING);
function pohonKucing(wrap, ctx, next) {
  const pesan = kabar(), t = tabel(['Nama', 'Induk'], KUCING, 'kecil'), data = {};
  const isi = (id, [nama]) => { return ['🐈', el('b', null, nama)]; };
  const tempat = el('div', { class: 'slh-tempat' }, el('div', { class: 'slh-akar', 'data-drop': 'akar' }, 'Taruh akar pohon di sini'));
  const tray = el('div', { class: 'slh-tray' }, KUCING.map(([n]) => el('div', { class: 'slh-kucing', 'data-drag': '', 'data-n': n }, '🐈', el('b', null, n))));
  const papan = dua(t.node, tempat);
  let ph = null;
  const semua = el('div', { class: 'slh-susun' }, papan, tray);
  dnd(semua, (item, target) => {
    const n = item.dataset.n, ke = target.dataset.drop, i = KUCING.findIndex((x) => x[0] === n);
    const tolak = (teks) => { ctx.mistake(); shake(item); t.sel.forEach((b, x) => b[0].parentNode.classList.toggle('sorot', x === i)); pesan.salah(teks); };
    if (ke === 'akar') {
      if (n !== 'Moli') { tolak(`Induk ${n} adalah ${INDUK[n]}. Akar adalah nama yang induknya tidak tercatat.`); return; }
      data.Moli = ['Moli', null];
      ph = pohon(data, isi, { cls: 'kucing', minKol: 4, minTingkat: 4 });
      tempat.replaceChildren(ph.node);
    } else {
      if (ke !== INDUK[n]) { tolak(`Baca baris ${n} pada daftar. Induknya adalah ${INDUK[n]}.`); return; }
      data[n] = [n, ke];
      ph.gambar(data);
    }
    Object.entries(ph.kotak).forEach(([k, b]) => { b.dataset.drop = k; });
    item.remove();
    t.sel[i][0].parentNode.classList.add('slh-pakai'); t.sel.forEach((b) => b[0].parentNode.classList.remove('sorot'));
    ctx.sound.tap();
    pesan.hapus();
    if (tray.childElementCount) return;
    ctx.sound.good();
    pesan.ok('Pohonnya sudah lengkap! Sekarang, jawab pertanyaan tentang pohon itu.');
    setTimeout(() => { if (!wrap.isConnected) return; wrap.replaceChildren(); uji(papan, [
      { teks: 'Akar pohon ini adalah Moli. Mengapa?', opsi: ['Hanya Moli yang induknya tidak tercatat', 'Moli kucing yang paling besar', 'Nama Moli paling pendek'], benar: 'Hanya Moli yang induknya tidak tercatat', salah: 'Baca kolom Induk pada daftar.', ok: 'Benar. Akar tidak memiliki induk di dalam pohon.' },
      { teks: 'Daun adalah kotak yang tidak memiliki anak. Berapa banyak daun pada pohon ini?', opsi: [2, 3, 4, 5], benar: 4, salah: 'Hitung kucing yang tidak memiliki garis ke bawah.', ok: 'Benar. Daunnya adalah Kumis, Putih, Titik, dan Abu.' },
      { teks: 'Berapa banyak tingkat pada pohon ini?', opsi: [2, 3, 4], benar: 4, salah: 'Lihat tulisan tingkat di samping pohon.', ok: 'Benar. Titik dan Abu berada pada tingkat 4.' },
    ])(wrap, ctx, next); }, 2400);
  });
  wrap.append(tanya('Daftar ini mencatat nama kucing dan induknya. Seret kartu akar ke kotak kosong. Setelah itu, seret setiap kartu ke atas induknya sampai pohonnya lengkap.'), semua, pesan.node);
}

export default {
  id: 'sdl-36-silsilah',
  title: 'Silsilah Keluarga Besar',
  topic: 'Data berbentuk pohon',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '🌳',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Murid membaca akar, induk, daun, dan tingkat pada sebuah pohon, menelusuri jalurnya, lalu menyusun pohon dari sebuah daftar.',
  create: ronde('sl silsilah', [
    ketukNama([
      { teks: 'Ini pohon keturunan Kakek Rustam. Akar adalah kotak paling atas. Ketuk akar pohon ini.', benar: ['rustam'], salah: 'Akar berada pada tingkat 1.', ok: 'Benar. Akar pohon ini adalah Kakek Rustam.' },
      { teks: 'Induk adalah kotak tepat di atas sebuah nama. Ketuk induk Kemal.', benar: ['latif'], salah: 'Cari Kemal, lalu ikuti garisnya ke atas.', ok: 'Benar. Induk Kemal adalah Pak Latif.' },
      { teks: 'Ketuk semua anak Bu Ratih.', benar: ['mahesa', 'lanang', 'oka'], salah: 'Ikuti garis dari Bu Ratih ke bawah.', ok: 'Benar. Anak Bu Ratih adalah Mahesa, Lanang, dan Oka.' },
      { teks: 'Daun adalah kotak yang tidak memiliki anak. Ketuk semua daun pada pohon ini.', benar: ['embun', 'tirta', 'kemal', 'mahesa', 'lanang', 'oka', 'chandra'], salah: 'Kotak itu masih memiliki garis ke bawah, jadi kotak itu bukan daun.', ok: 'Benar. Pohon ini memiliki tujuh daun.' },
    ]),
    tahap(
      ketukNama([
        { teks: 'Jalur adalah urutan nama dari akar sampai ke seseorang. Ketuk nama yang ada di tengah jalur dari Kakek Rustam ke Oka.', benar: ['ratih'], salah: 'Ikuti garis dari Oka ke atas sampai ke Kakek Rustam.', ok: 'Benar. Jalurnya adalah Kakek Rustam, Bu Ratih, lalu Oka.' },
        { teks: 'Leluhur bersama terdekat adalah nama terakhir yang masih dilewati oleh dua jalur. Ketuk leluhur bersama terdekat Embun dan Kemal.', benar: ['latif'], salah: 'Jalur ke Embun adalah Kakek Rustam, Pak Latif, Kak Fitra, lalu Embun. Bandingkan dengan jalur ke Kemal.', ok: 'Benar. Kedua jalur berpisah sesudah Pak Latif.' },
        { teks: 'Ketuk leluhur bersama terdekat Tirta dan Oka.', benar: ['rustam'], salah: 'Bandingkan jalur ke Tirta dan jalur ke Oka. Di mana kedua jalur itu berpisah?', ok: 'Benar. Kedua jalur sudah berpisah sesudah Kakek Rustam.' },
      ]),
      uji(pohonDiam(K, ['embun', 'oka']), [{ teks: 'Mengapa Embun memanggil Oka dengan sebutan om?', opsi: ['Oka berada pada tingkat yang sama dengan ibu Embun', 'Oka lebih tinggi daripada Embun', 'Oka dan Embun berada pada tingkat yang sama'], benar: 'Oka berada pada tingkat yang sama dengan ibu Embun', salah: 'Ibu Embun adalah Kak Fitra. Lihat tingkat Kak Fitra dan tingkat Oka.', ok: 'Benar. Oka dan Kak Fitra sama-sama berada pada tingkat 3.' }]),
    ),
    tahap(
      ketukNama([{ teks: 'Kabar pertama: anak pertama Kak Chandra baru lahir. Namanya Dara. Ketuk kotak yang menjadi induk Dara.', benar: ['chandra'], salah: 'Dara adalah anak Kak Chandra.', ok: 'Benar. Kotak Dara ditaruh di bawah Kak Chandra.' }]),
      uji(pohonDiam({ ...K, dara: ['Dara', 'chandra', 'anak_p', '#e377a2'] }, ['dara']), [{ teks: 'Sebelum Dara lahir, pohon ini memiliki 7 daun. Sekarang, banyak daunnya menjadi berapa?', opsi: [6, 7, 8], benar: 7, salah: 'Dara menjadi daun baru. Namun, apakah Kak Chandra masih menjadi daun?', ok: 'Benar. Dara menjadi daun, tetapi Kak Chandra tidak lagi menjadi daun.' }]),
      ketukNama([{ teks: 'Kabar kedua: Kak Fitra melahirkan anak ketiga. Namanya Mega. Ketuk kotak yang menjadi induk Mega.', benar: ['fitra'], salah: 'Mega adalah anak Kak Fitra.', ok: 'Benar. Kotak Mega ditaruh di samping Embun dan Tirta.' }], { ...K, dara: ['Dara', 'chandra', 'anak_p', '#e377a2'] }),
      uji(pohonDiam({ ...K, dara: ['Dara', 'chandra', 'anak_p', '#e377a2'], mega: ['Mega', 'fitra', 'anak_p', '#8e6bbf'] }, ['mega']), [{ teks: 'Sesudah Mega ditambahkan, banyak daun menjadi berapa?', opsi: [7, 8, 9], benar: 8, salah: 'Kak Fitra sudah memiliki anak sebelum Mega lahir.', ok: 'Benar. Kali ini, daunnya bertambah satu.' }]),
    ),
    tahap(
      lengkapi({ teks: 'Folder di komputer juga membentuk pohon. Baca daftar folder Oka, lalu isi kotak yang kosong pada pohonnya.', adegan: () => dua(daftarFolder(), pohon(FOLDER, berkas(KOSONG), { cls: 'folder', tingkat: false }).node), opsi: () => KOSONG.map((k) => FOLDER[k][0]).sort(), jawab: Object.fromEntries(KOSONG.map((k) => [k, FOLDER[k][0]])), salah: 'Lihat daftar folder. Nama yang menjorok ke kanan berada di dalam folder di atasnya.', ok: 'Benar. Pohon folder Oka sudah lengkap.' }),
      uji(() => dua(daftarFolder(), pohon(FOLDER, berkas([]), { cls: 'folder', tingkat: false }).node), [
        { teks: 'Folder mana yang menjadi akar pohon ini?', opsi: ['Foto Keluarga', 'Liburan', 'pasir.jpg'], benar: 'Foto Keluarga', salah: 'Akar berada paling atas.', ok: 'Benar. Semua folder dan berkas berada di dalam Foto Keluarga.' },
        { teks: 'Jalur mana yang benar menuju berkas pasir.jpg?', opsi: ['Foto Keluarga, Liburan, Pantai, pasir.jpg', 'Foto Keluarga, Pantai, Liburan, pasir.jpg', 'Foto Keluarga, Gunung, pasir.jpg'], benar: 'Foto Keluarga, Liburan, Pantai, pasir.jpg', salah: 'Mulai dari akar, lalu ikuti garisnya sampai ke pasir.jpg.', ok: 'Benar. Jalur itu melewati dua folder di antara akar dan berkasnya.' },
        { teks: 'Oka membuat folder Danau untuk foto liburannya. Di dalam folder mana Danau ditaruh?', opsi: ['Sekolah', 'Liburan', 'Pantai'], benar: 'Liburan', salah: 'Danau juga tempat liburan, sama seperti Gunung dan Pantai.', ok: 'Benar. Danau menjadi anak dari folder Liburan.' },
      ]),
    ),
    pohonKucing,
  ]),
};
