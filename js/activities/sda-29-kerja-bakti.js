// Kerja Bakti Kelas — SD Awal (7–9 tahun), pekerjaan yang dikerjakan bersamaan.
// Six jobs on the time lines of two or three groups. Mopping waits for sweeping.

import { beruntun, button, dnd, el, gb, kabar, ronde, tanya } from './sda-kit.js';

const KERJA = { sapu: ['menyapu lantai', 2], pel: ['mengepel lantai', 2], papan: ['menghapus papan tulis', 1], jendela: ['mengelap jendela', 3], rak: ['merapikan rak buku', 2], tanaman: ['menyiram tanaman', 1] };
const LAMA = Object.fromEntries(Object.entries(KERJA).map(([k, v]) => [k, v[1]]));
const lama = (baris, l) => baris.reduce((s, k) => s + l[k], 0);

const kartu = (k, l, seret) => el('div', { class: `krj-kartu ${k}`, style: { '--l': l[k] }, 'data-k': k, 'data-drag': seret ? '' : null, 'data-drop': seret ? k : null },
  gb(`kerja-${k}`), el('span', null, KERJA[k][0]), el('b', null, `${l[k] * 5} menit`));

// Time lines, one per group. `n` is the number of 5-minute boxes.
function garis({ tim, n, batas, jadwal, l = LAMA, seret, onUbah }) {
  const baris = tim.map((t, i) => el('div', { class: 'krj-jalur', 'data-drop': seret ? `jalur-${i}` : null }));
  const akhir = tim.map(() => el('b', { class: 'krj-akhir' }));
  const jarum = el('span', { class: 'krj-jarum' });
  const node = el('div', { class: `krj-garis ${seret ? 'seret' : ''}`, style: { '--n': n } },
    tim.map((t, i) => [el('b', { class: 'krj-nama' }, t), baris[i], akhir[i]]),
    el('span'), el('div', { class: 'krj-menit' }, Array.from({ length: n + 1 }, (_, i) => el('i', { class: i === batas ? 'batas' : '', style: { '--i': i } }, i * 5)), batas ? el('span', { class: 'krj-batas', style: { '--i': batas } }) : null, jarum));
  const api = {
    node, jadwal, jarum,
    // Minute box at which a job starts and ends, or null while it is not placed.
    waktu(k) { for (const b of jadwal) { const i = b.indexOf(k); if (i >= 0) { const m = lama(b.slice(0, i), l); return [m, m + l[k]]; } } return null; },
    terlaluAwal() { const s = api.waktu('sapu'), p = api.waktu('pel'); return Boolean(p && s && p[0] < s[1]); },
    selesai: () => Math.max(...jadwal.map((b) => lama(b, l))),
    tandai(k) { node.querySelectorAll('.krj-kartu').forEach((c) => c.classList.toggle('sorot', c.dataset.k === k)); },
    gambar() {
      jadwal.forEach((b, i) => {
        baris[i].replaceChildren(...b.map((k) => kartu(k, l, seret)));
        akhir[i].textContent = seret ? `selesai di menit ke-${lama(b, l) * 5}` : '';
        akhir[i].classList.toggle('lewat', Boolean(batas) && lama(b, l) > batas);
      });
      node.querySelector('.pel')?.classList.toggle('awal', api.terlaluAwal());
      if (mulai) onUbah?.(api);
    },
  };
  let mulai = false;
  api.gambar();
  mulai = true;
  return api;
}

function satuKelompok(wrap, ctx, next) {
  const g = garis({ tim: ['Semua murid'], n: 12, batas: 6, jadwal: [Object.keys(KERJA)] });
  g.node.classList.add('satu');
  beruntun(wrap, ctx, g.node, [
    { teks: 'Semua murid mengerjakan enam pekerjaan satu per satu. Satu kotak waktu sama dengan 5 menit. Berapa kotak waktu yang terpakai?', opsi: [6, 10, 11, 12], benar: 11, salah: 'Hitung kotak waktu setiap pekerjaan, yaitu 2 + 2 + 1 + 3 + 2 + 1.', ok: 'Benar. 2 + 2 + 1 + 3 + 2 + 1 = 11 kotak waktu.' },
    { teks: 'Semua pekerjaan selesai pada menit ke berapa?', opsi: [30, 50, 55, 60], benar: 55, salah: 'Lihat angka menit di bawah ujung kartu terakhir.', ok: 'Benar. Pekerjaan terakhir selesai pada menit ke-55.' },
    { teks: 'Waktu kerja bakti hanya 30 menit. Selesaikah semua pekerjaan itu?', opsi: ['selesai', 'tidak selesai'], benar: 'tidak selesai', salah: 'Garis merah adalah menit ke-30. Lihat pekerjaan yang melewatinya.', ok: 'Benar. Karena itu, kelas akan dibagi menjadi dua kelompok.' },
  ], () => next(2800));
}

const TIM = ['Kelompok Ilham', 'Kelompok Uli', 'Kelompok Didi'];
const pilihKerja = (...k) => k.map((x) => [gb(`kerja-${x}`), KERJA[x][0]]);

function rencanaIlham(wrap, ctx, next) {
  const g = garis({ tim: TIM.slice(0, 2), n: 8, batas: 6, jadwal: [['sapu', 'papan', 'tanaman'], ['pel', 'jendela', 'rak']] });
  g.node.classList.add('diam');
  beruntun(wrap, ctx, g.node, [
    { teks: 'Ilham membagi pekerjaan untuk dua kelompok yang bekerja pada waktu yang sama. Kelompok Ilham selesai pada menit ke berapa?', opsi: [15, 20, 35], benar: 20, salah: 'Lihat ujung kartu terakhir pada baris Kelompok Ilham.', ok: 'Benar. 10 + 5 + 5 = 20 menit.' },
    { teks: 'Kelompok Uli selesai pada menit ke berapa?', opsi: [20, 30, 35, 40], benar: 35, salah: 'Lihat ujung kartu terakhir pada baris Kelompok Uli.', ok: 'Benar. 10 + 15 + 10 = 35 menit.' },
    { teks: 'Lantai harus selesai disapu dahulu, baru boleh dipel. Pekerjaan mana yang dimulai terlalu awal?', opsi: pilihKerja('sapu', 'pel', 'jendela', 'rak'), benar: KERJA.pel[0], salah: 'Lihat dua pekerjaan lantai. Keduanya dimulai pada menit ke-0.', ok: 'Benar. Mengepel dimulai pada menit ke-0, padahal lantai belum selesai disapu.', sesudah: () => g.tandai('pel') },
    { teks: 'Mengepel lantai harus menunggu sampai pekerjaan apa selesai?', opsi: pilihKerja('papan', 'sapu', 'tanaman'), benar: KERJA.sapu[0], salah: 'Pekerjaan itu juga dilakukan di lantai.', ok: 'Benar. Menyapu lantai selesai pada menit ke-10.', sesudah: () => g.tandai('sapu') },
  ], () => next(2800));
}

function rencanaUli(wrap, ctx, next) {
  const g = garis({ tim: TIM.slice(0, 2), n: 8, batas: 6, jadwal: [['sapu', 'papan', 'tanaman'], ['jendela', 'pel', 'rak']] });
  g.node.classList.add('diam');
  beruntun(wrap, ctx, g.node, [
    { teks: 'Uli memperbaiki rencana itu. Sekarang, mengepel lantai dimulai pada menit ke berapa?', opsi: [0, 10, 15, 25], benar: 15, salah: 'Lihat ujung kiri kartu mengepel lantai.', ok: 'Benar. Kelompok Uli mengelap jendela dahulu sampai menit ke-15.', sesudah: () => g.tandai('pel') },
    { teks: 'Pada menit ke-15, apakah lantai sudah selesai disapu?', opsi: ['sudah', 'belum'], benar: 'sudah', salah: 'Kelompok Ilham selesai menyapu pada menit ke-10.', ok: 'Benar. Jadi, lantai boleh dipel.' },
    { teks: 'Waktu kerja bakti hanya 30 menit. Selesaikah semua pekerjaan dengan rencana Uli?', opsi: ['selesai', 'tidak selesai'], benar: 'tidak selesai', mulai: () => g.tandai(), salah: 'Lihat pekerjaan yang melewati garis merah.', ok: 'Benar. Semua pekerjaan baru selesai pada menit ke-35.' },
    { teks: 'Kelompok mana yang bekerja lebih lama?', opsi: ['Kelompok Ilham', 'Kelompok Uli'], benar: 'Kelompok Uli', salah: 'Bandingkan panjang kedua baris.', ok: 'Benar. Kelompok Uli bekerja 35 menit, sedangkan Kelompok Ilham hanya 20 menit.' },
  ], () => next(3000));
}

// Free planning: cards move between the tray and the time lines.
function susun({ jumlah, n, batas, ctx, l = LAMA, tim = TIM, onUbah }) {
  const g = garis({ tim: tim.slice(0, jumlah), n, batas, l, seret: true, jadwal: Array.from({ length: jumlah }, () => []), onUbah });
  const tray = el('div', { class: 'krj-tray', 'data-drop': 'tray' }, ctx.rand.shuffle(Object.keys(l)).map((k) => kartu(k, l, true)));
  const node = el('div', { class: 'krj-papan', style: { '--n': n } }, g.node, tray);
  let kunci = false;
  dnd(node, (item, target) => {
    if (kunci) return;
    const k = item.dataset.k;
    let ke = target.dataset.drop;
    if (ke === k) return;
    if (item.parentNode === tray) item.remove();
    g.jadwal.forEach((b) => { const i = b.indexOf(k); if (i >= 0) b.splice(i, 1); });
    const diTray = target.closest('.krj-tray');
    if (diTray) tray.append(kartu(k, l, true));
    else if (ke.startsWith('jalur-')) g.jadwal[+ke.slice(6)].push(k);
    else { const b = g.jadwal.find((x) => x.includes(ke)); b.splice(b.indexOf(ke), 0, k); }
    ctx.sound.tap();
    g.gambar();
  });
  return { node, g, tray, penuh: () => !tray.childElementCount, kunci() { kunci = true; node.querySelectorAll('.krj-kartu').forEach((c) => c.classList.add('locked')); } };
}

const susunRencana = ({ jumlah, n, batas, teks, hore, lanjutan }) => (wrap, ctx, next) => {
  const pesan = kabar();
  let beres = false;
  const p = susun({ jumlah, n, batas, ctx, onUbah: (g) => {
    if (beres) return;
    if (g.terlaluAwal()) { pesan.salah('Mengepel lantai dimulai terlalu awal. Lantai belum selesai disapu.'); return; }
    if (!p.penuh()) { pesan.hapus(); return; }
    if (g.selesai() > batas) { pesan.info(`Semua pekerjaan selesai pada menit ke-${g.selesai() * 5}. Pindahkan kartu supaya selesai pada menit ke-${batas * 5}.`); return; }
    beres = true;
    p.kunci();
    pesan.ok(hore(g));
    if (!lanjutan) { next(3000); return; }
    ctx.sound.good();
    setTimeout(() => { if (!g.node.isConnected) return; wrap.replaceChildren(); beruntun(wrap, ctx, g.node, lanjutan, () => next(2800)); }, 2400);
  } });
  wrap.append(tanya(teks), p.node, pesan.node);
};

// Extra mode: two teams plan the same jobs, then both plans run together.
function aduJadwal(root, ctx) {
  const wrap = el('div', { class: 'act pk kerja-bakti dua-tim' });
  root.append(wrap);
  const skor = [0, 0];
  let babak = 0;
  function mulai() {
    const l = babak ? Object.fromEntries(Object.keys(KERJA).map((k) => [k, k === 'sapu' || k === 'pel' ? 2 : ctx.rand.int(1, 3)])) : LAMA;
    babak++;
    const pesan = kabar(), siap = [false, false];
    const sisi = [0, 1].map((i) => {
      const p = susun({ jumlah: 2, n: 9, ctx, l, tim: ['Kelompok A', 'Kelompok B'], onUbah: (g) => {
        catatan.className = `krj-catatan ${g.terlaluAwal() ? 'salah' : ''}`;
        catatan.textContent = g.terlaluAwal() ? 'Lantai belum selesai disapu, tetapi sudah dipel.' : p.penuh() ? `Selesai pada menit ke-${g.selesai() * 5}.` : '';
        tombolSiap.disabled = !p.penuh() || g.terlaluAwal();
      } });
      const catatan = el('p', { class: 'krj-catatan' });
      const tombolSiap = button('Jadwal kami siap', () => {
        siap[i] = true;
        p.kunci();
        tombolSiap.disabled = true;
        tombolSiap.textContent = '✓ Siap';
        ctx.sound.good();
        if (siap[0] && siap[1]) jalan();
      }, 'primary');
      tombolSiap.disabled = true;
      return { p, node: el('div', { class: 'pk-sisi krj-sisi' }, el('b', null, `Tim ${i + 1}`), p.node, catatan, tombolSiap) };
    });
    function jalan() {
      const akhir = sisi.map((s) => s.p.g.selesai()), habis = Math.max(...akhir);
      let m = 0;
      sisi.forEach((s) => s.p.tray.remove());
      (function maju() {
        if (!wrap.isConnected) return;
        sisi.forEach((s, i) => { const x = Math.min(m, akhir[i]); s.p.g.jarum.style.setProperty('--i', x); s.p.g.jarum.classList.add('jalan'); if (m === akhir[i]) { s.node.classList.add('tiba'); ctx.sound.hop?.(); } });
        if (m++ < habis) { setTimeout(maju, 550); return; }
        const [a, b] = akhir;
        if (a <= b) skor[0]++;
        if (b <= a) skor[1]++;
        ctx.sound.win();
        pesan.ok(a === b ? `Kedua jadwal selesai pada menit ke-${a * 5}. Kedua tim mendapat 1 poin.` : `Tim ${a < b ? 1 : 2} menang! Jadwalnya selesai pada menit ke-${Math.min(a, b) * 5}, sedangkan jadwal lawannya pada menit ke-${habis * 5}.`);
        wrap.append(el('p', { class: 'pk-skor' }, el('span', null, `Tim 1: ${skor[0]} poin`), el('span', null, `Tim 2: ${skor[1]} poin`)), button('🔁 Daftar pekerjaan baru', mulai, 'primary'));
      }());
    }
    wrap.replaceChildren(tanya('Setiap tim menyusun jadwal untuk daftar pekerjaan yang sama. Seret semua kartu ke dua garis waktu. Lantai harus selesai disapu dahulu, baru boleh dipel.'),
      el('div', { class: 'pk-dua krj-dua' }, sisi.map((s) => s.node)), pesan.node);
  }
  mulai();
}

export default {
  id: 'sda-29-kerja-bakti',
  title: 'Kerja Bakti Kelas',
  topic: 'Bekerja bersamaan',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🧹',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak membagi pekerjaan supaya dapat dikerjakan bersamaan, dan menunggu pekerjaan lain jika urutannya tidak boleh dibalik.',
  extraModes: [{ id: 'adu', icon: '⏱️', label: 'Adu Jadwal Tercepat', desc: 'Dua tim menyusun jadwal dari daftar pekerjaan yang sama. Jadwal yang lebih cepat selesai akan menang.', create: aduJadwal }],
  create: ronde('kerja-bakti', [satuKelompok, rencanaIlham, rencanaUli,
    susunRencana({ jumlah: 2, n: 9, batas: 6, teks: 'Sekarang, susun rencana yang lebih cepat. Seret enam pekerjaan ke garis waktu dua kelompok. Semua pekerjaan harus selesai dalam 30 menit.',
      hore: () => 'Hebat! Semua pekerjaan selesai pada menit ke-30, dan lantai dipel sesudah disapu.' }),
    susunRencana({ jumlah: 3, n: 8, batas: 4, teks: 'Sekarang ada tiga kelompok. Seret enam pekerjaan ke garis waktu. Cari rencana yang selesai dalam 20 menit.',
      hore: () => 'Hebat! Semua pekerjaan selesai pada menit ke-20.',
      lanjutan: [{ teks: 'Rencana itu tidak dapat dipercepat lagi. Bagaimana menyapu dan mengepel harus dikerjakan?', opsi: ['bersamaan', 'bergantian'], benar: 'bergantian', salah: 'Ingat aturannya. Lantai harus selesai disapu dahulu, baru boleh dipel.', ok: 'Benar. Keduanya memerlukan 10 + 10 = 20 menit, berapa pun banyak kelompoknya.' }] })]),
};
