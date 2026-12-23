// Diagram Alir Menanak Nasi — SD Lanjut (10–12 tahun), simbol dan panah diagram alir.
// The child moves a marker along a flowchart and answers its decisions with event cards.

import { button, dnd, dua, duaTim, el, kabar, kolom, langkah, lengkapi, lubang, onTap, orang, panel, ronde, shake, tahap, tanya, ucap, uji } from './sdl-kit.js';

const WARNA = { ujung: ['#dff0d4', '#3f7a32'], langkah: ['#dcebfb', '#2b5797'], putusan: ['#fff0b8', '#b8860b'] };

// d = {w, h, s: {id: [kind, x, y, w, h, text]}, p: {id: [points, label, lx, ly]}}
function diagram(d, { huruf = false, onSimbol, tinggi = 62, lebar = 60 } = {}) {
  const bentuk = Object.entries(d.s).map(([id, [t, x, y, w, h]]) => {
    const [f, g] = WARNA[t], a = `data-s="${id}" fill="${f}" stroke="${g}" stroke-width="3"`;
    return t === 'putusan' ? `<path ${a} d="M${x - w / 2},${y}L${x},${y - h / 2}L${x + w / 2},${y}L${x},${y + h / 2}Z"/>` : `<rect ${a} x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${t === 'ujung' ? h / 2 : 8}"/>`;
  }).join('');
  const panah = Object.entries(d.p).map(([id, [titik, label, lx, ly]]) => `<g data-p="${id}"><polyline points="${titik}" fill="none" stroke="#5a6478" stroke-width="3.5" marker-end="url(#dgr-ujung)"/>${label ? `<text x="${lx}" y="${ly}" font-size="16" style="fill:${label === 'ya' ? '#2f6b24' : '#a32020'}">${label}</text>` : ''}${huruf ? `<circle cx="${d.p[id][4]}" cy="${d.p[id][5]}" r="12" fill="#fff3d6" stroke="#b8860b" stroke-width="2"/><text x="${d.p[id][4]}" y="${d.p[id][5]}" font-size="15">${id}</text>` : ''}</g>`).join('');
  const node = el('div', { class: 'dgr', style: { '--w': d.w, '--h': d.h, '--lw': lebar, '--lh': tinggi } });
  node.innerHTML = `<svg viewBox="0 0 ${d.w} ${d.h}" aria-hidden="true"><defs><marker id="dgr-ujung" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0L10,5L0,10Z" fill="#5a6478"/></marker></defs>${panah}${bentuk}</svg>`;
  const pos = (x, y, w, h) => ({ left: `${(x - w / 2) / d.w * 100}%`, top: `${(y - h / 2) / d.h * 100}%`, width: `${w / d.w * 100}%`, height: `${h / d.h * 100}%` });
  const sim = {};
  for (const [id, [t, x, y, w, h, teks]] of Object.entries(d.s)) {
    const s = el(onSimbol ? 'button' : 'div', { class: `dgr-sim ${t}`, type: onSimbol ? 'button' : null, 'data-id': id, style: pos(x, y, w, h) }, teks instanceof Node || Array.isArray(teks) ? teks : el('span', null, teks));
    if (onSimbol) onTap(s, () => onSimbol(id, s));
    sim[id] = s;
    node.append(s);
  }
  const penanda = el('span', { class: 'dgr-penanda' });
  return {
    node, sim, d,
    di(id) { if (!penanda.isConnected) node.append(penanda); const [, x, y, w] = d.s[id]; penanda.style.left = `${(x - w / 2) / d.w * 100}%`; penanda.style.top = `${y / d.h * 100}%`; Object.entries(sim).forEach(([k, s]) => s.classList.toggle('nyala', k === id)); },
    pindahPanah(id, titik) { node.querySelector(`[data-p="${id}"] polyline`).setAttribute('points', titik); },
    sorotPanah(id, c = 'dgr-sorot') { node.querySelectorAll('[data-p]').forEach((g) => g.classList.remove(c)); node.querySelector(`[data-p="${id}"]`)?.classList.add(c); },
  };
}

const NURUL = {
  w: 1000, h: 470,
  s: {
    mulai: ['ujung', 210, 30, 130, 40, 'MULAI'], takar: ['langkah', 210, 98, 290, 46, 'Takar 2 gelas beras.'], cuci: ['langkah', 210, 172, 290, 46, 'Cuci beras.'],
    jernih: ['putusan', 210, 280, 260, 116, 'Air cucian sudah jernih?'], tuang: ['langkah', 210, 412, 290, 58, 'Tuang air setinggi satu ruas jari di atas beras.'],
    masak: ['langkah', 640, 46, 290, 58, 'Masak dengan api sedang selama 10 menit.'], habis: ['putusan', 640, 170, 260, 116, 'Air di panci sudah habis?'], tunggu: ['langkah', 890, 170, 150, 58, 'Tunggu 5 menit.'],
    kecil: ['langkah', 640, 286, 290, 58, 'Kecilkan api. Tutup panci selama 10 menit.'], mati: ['langkah', 640, 366, 290, 46, 'Matikan kompor.'], selesai: ['ujung', 640, 436, 130, 40, 'SELESAI'],
  },
  p: {
    1: ['210,50 210,72'], 2: ['210,121 210,146'], 3: ['210,195 210,219'], 4: ['80,280 30,280 30,172 62,172', 'tidak', 54, 262], 5: ['210,338 210,380', 'ya', 232, 358],
    6: ['355,412 430,412 430,12 640,12 640,14'], 7: ['640,75 640,109'], 8: ['770,170 812,170', 'tidak', 790, 152], 9: ['890,141 890,92 648,92'], 10: ['640,228 640,254', 'ya', 662, 241], 11: ['640,315 640,340'], 12: ['640,389 640,413'],
  },
};
const LANJUT = { mulai: 'takar', takar: 'cuci', cuci: 'jernih', tuang: 'masak', masak: 'habis', tunggu: 'habis', kecil: 'mati', mati: 'selesai' };

const kejadian = (n, teks) => el('div', { class: 'dgr-kejadian' }, el('b', null, `Kartu kejadian ${n}`), teks);

// Round 2: move the marker. Counts passes and minutes along the way.
function jalankanNurul(wrap, ctx, next) {
  const pesan = kabar();
  let di = 'mulai', cuci = 0, menit = 0, tunggu = 0, sibuk = false;
  const hitung = el('p', { class: 'sl-catatan' });
  const tulis = () => { hitung.textContent = `Beras dicuci ${cuci} kali. Lama memasak ${menit} menit.`; };
  const pindah = (id) => {
    di = id; g.di(id); ctx.sound.tap();
    if (id === 'cuci') cuci++;
    if (id === 'masak') menit = 10;
    if (id === 'tunggu') { menit += 5; tunggu++; }
    if (id === 'kecil') menit += 10;
    tulis();
    pilih.hidden = d1.hidden = d2.hidden = true;
    if (id === 'jernih') { d1.hidden = pilih.hidden = false; pesan.info(`Ini cucian ke-${cuci}. Apakah airnya sudah jernih? Pilih panahnya.`); }
    if (id === 'habis') { d2.hidden = pilih.hidden = false; pesan.info(`Sekarang menit ke-${menit}. Apakah airnya sudah habis? Pilih panahnya.`); }
    if (id === 'selesai') {
      sibuk = true;
      ctx.sound.win();
      pesan.ok('Penandamu sudah tiba di SELESAI. Sekarang, jawab pertanyaan berikutnya.');
      setTimeout(() => { if (wrap.isConnected) { wrap.replaceChildren(); uji(() => dua(g.node, kolom(kejadian(1, 'Air cucian baru jernih pada cucian ke-3.'), kejadian(2, 'Air di panci habis pada menit ke-20.'))), [
        { teks: 'Berapa kali langkah "Cuci beras" dilewati?', opsi: [1, 2, 3], benar: 3, salah: 'Air cucian baru jernih pada cucian ke-3.', ok: 'Benar. Setelah cucian pertama dan kedua, jawabannya masih "tidak".' },
        { teks: 'Berapa kali pertanyaan "Air di panci sudah habis?" dilewati?', opsi: [1, 2, 3], benar: 3, salah: 'Pertanyaan itu dilewati pada menit ke-10, lalu setiap kali selesai menunggu 5 menit.', ok: 'Benar. Pertanyaan itu dilewati pada menit ke-10, ke-15, dan ke-20.' },
        { teks: 'Pada menit ke berapa kompor dimatikan?', opsi: [20, 25, 30], benar: 30, salah: 'Air habis pada menit ke-20. Setelah itu, panci masih ditutup selama 10 menit.', ok: 'Benar. 20 + 10 = 30.' },
      ])(wrap, ctx, next); } }, 2600);
    }
  };
  const g = diagram(NURUL, { onSimbol: (id, s) => {
    if (sibuk || id === di) return;
    if (di === 'jernih' || di === 'habis') { pesan.info('Penandamu ada di simbol keputusan. Pilih panah "ya" atau panah "tidak".'); return; }
    if (id !== LANJUT[di]) { shake(s); ctx.mistake(); pesan.salah('Penanda hanya boleh mengikuti panah. Lihat ujung panah dari simbol yang menyala.'); return; }
    pesan.hapus();
    pindah(id);
  } });
  const jawab = (ya) => {
    const benar = di === 'jernih' ? cuci >= 3 : menit >= 20;
    if (ya !== benar) { ctx.mistake(); pesan.salah(di === 'jernih' ? `Ini baru cucian ke-${cuci}. Baca kartu kejadian 1 lagi.` : `Sekarang menit ke-${menit}. Baca kartu kejadian 2 lagi.`); return; }
    pesan.hapus();
    pindah(di === 'jernih' ? (ya ? 'tuang' : 'cuci') : ya ? 'kecil' : 'tunggu');
  };
  const d1 = kejadian(1, 'Air cucian baru jernih pada cucian ke-3.'), d2 = kejadian(2, 'Air di panci habis pada menit ke-20.');
  const pilih = el('div', { class: 'row' }, button('Panah "ya"', () => jawab(true)), button('Panah "tidak"', () => jawab(false)));
  wrap.append(tanya('Jalankan diagram alir Nurul. Ketuk simbol berikutnya sesuai arah panah. Di simbol keputusan, baca kartu kejadian, lalu pilih panahnya.'), dua(g.node, kolom(hitung, d1, d2, pilih)), pesan.node);
  pilih.hidden = d1.hidden = d2.hidden = true;
  g.di('mulai'); tulis();
}

const JALI = {
  w: 640, h: 470,
  s: {
    masak: ['langkah', 220, 46, 290, 58, 'Masak dengan api sedang selama 10 menit.'], habis: ['putusan', 220, 170, 260, 116, 'Air di panci sudah habis?'], tunggu: ['langkah', 520, 170, 160, 58, 'Tunggu 5 menit.'],
    kecil: ['langkah', 220, 290, 290, 58, 'Kecilkan api. Tutup panci selama 10 menit.'], mati: ['langkah', 220, 370, 290, 46, 'Matikan kompor.'], selesai: ['ujung', 220, 438, 130, 40, 'SELESAI'],
  },
  p: {
    a: ['220,75 220,109', '', 0, 0, 195, 92], b: ['350,170 436,170', 'tidak', 388, 150, 395, 192], c: ['520,199 520,370 370,370', '', 0, 0, 548, 290], d: ['220,228 220,258', 'ya', 246, 243, 195, 243], e: ['220,319 220,344', '', 0, 0, 195, 331], f: ['220,393 220,415', '', 0, 0, 195, 404],
  },
};
const TUJUAN = { habis: '520,141 520,92 228,92', tunggu: '600,185 632,185 632,120 560,120 560,138', masak: '520,141 520,46 369,46', kecil: '520,199 520,290 369,290', mati: '520,199 520,370 370,370', selesai: '520,199 520,438 288,438' };

function perbaikiJali(wrap, ctx, next) {
  const pesan = kabar(), g = diagram(JALI, { huruf: true });
  let beres = false;
  const ujung = el('button', { class: 'dgr-ujung', type: 'button', 'data-drag': '', style: { left: `${370 / 640 * 100}%`, top: `${370 / 470 * 100}%` }, 'aria-label': 'ujung panah c' });
  Object.values(g.sim).forEach((s) => { s.dataset.drop = s.dataset.id; });
  g.node.append(ujung);
  dnd(g.node, (_, t) => {
    if (beres) return;
    const ke = t.dataset.drop;
    g.pindahPanah('c', TUJUAN[ke]);
    if (ke !== 'habis') { ctx.mistake(); pesan.salah(ke === 'tunggu' ? 'Penanda akan menunggu terus dan tidak pernah tiba di SELESAI. Air di panci harus diperiksa lagi.' : 'Dengan panah itu, air di panci tetap tidak diperiksa lagi. Cari simbol yang memeriksa air.'); return; }
    beres = true;
    ujung.remove();
    pesan.ok('Benar. Setelah menunggu 5 menit, air di panci diperiksa lagi. Sekarang, diagram Jali sudah benar.');
    next(3400);
  });
  g.sorotPanah('c');
  wrap.append(tanya('Panah c salah arah. Seret bulatan di ujung panah c ke simbol yang benar supaya air di panci diperiksa lagi.'), dua(ucap(orang('Jali', 'anak_l', { baju: '#59a14f', raut: 'kaget' }), 'Nasiku masih berair!'), g.node), pesan.node);
}

const JALI_UJI = uji(() => { const g = diagram(JALI, { huruf: true }); const n = dua(kolom(ucap(orang('Jali', 'anak_l', { baju: '#59a14f', raut: 'kaget' }), 'Nasiku masih berair!'), kejadian(2, 'Air di panci habis pada menit ke-20.')), g.node); n.g = g; return n; }, [
  { teks: 'Ini bagian kedua diagram buatan Jali. Jalankan dari atas. Berapa kali pertanyaan "Air di panci sudah habis?" dilewati?', opsi: [1, 2, 3], benar: 1, salah: 'Pada menit ke-10, air belum habis. Ikuti panah b, lalu panah c.', ok: 'Benar. Nasi hanya diperiksa pada menit ke-10.' },
  { teks: 'Pada menit ke berapa kompor dimatikan?', opsi: [10, 15, 20, 30], benar: 15, salah: 'Masak selama 10 menit, lalu tunggu 5 menit. Sesudah itu, ikuti panah c.', ok: 'Benar. Padahal, air baru habis pada menit ke-20.' },
  { teks: 'Panah mana yang salah arah?', opsi: ['a', 'b', 'c', 'd', 'e', 'f'], benar: 'c', salah: 'Lihat panah sesudah "Tunggu 5 menit". Ke mana seharusnya penanda pergi?', ok: 'Benar. Sesudah menunggu, air di panci harus diperiksa lagi.' },
], 1200);

// A small flowchart with five empty symbols: three steps, a decision, and one step.
const kerangka = (isi) => ({
  w: 600, h: 480,
  s: { mulai: ['ujung', 250, 26, 130, 40, 'MULAI'], 1: ['langkah', 250, 92, 320, 48, isi(1)], 2: ['langkah', 250, 164, 320, 48, isi(2)], 3: ['langkah', 250, 236, 320, 48, isi(3)], 4: ['putusan', 250, 324, 340, 92, isi(4)], 5: ['langkah', 250, 414, 320, 44, isi(5)], selesai: ['ujung', 250, 462, 130, 34, 'SELESAI'] },
  p: { a: ['250,46 250,66'], b: ['250,116 250,138'], c: ['250,188 250,210'], d: ['250,260 250,277'], tidak: ['420,324 470,324', 'tidak', 446, 306], e: ['250,370 250,390', 'ya', 272, 380], f: ['250,436 250,444'] },
});
const KEMBALI = { 1: '420,324 560,324 560,92 412,92', 2: '420,324 560,324 560,164 412,164', 3: '420,324 560,324 560,236 412,236', 5: '420,324 560,324 560,414 412,414' };
const nomorkan = (g) => [1, 2, 3, 4, 5].forEach((n) => { const [, , y] = g.d.s[n]; g.node.append(el('i', { class: 'dgr-no', style: { top: `${y / g.d.h * 100}%` } }, n)); });

const susun = ({ teks, langkah: L, panah, salahPanah, ok, putaran }) => lengkapi({
  teks,
  adegan: () => {
    const g = diagram(kerangka((n) => lubang(n)), { lebar: 44, tinggi: 60 });
    nomorkan(g);
    return { node: dua(g.node, kolom(panel('Kartu langkah', el('ul', { class: 'dgr-kartu' }, acak(L).map((x) => el('li', null, x)))), el('p', { class: 'sl-catatan' }, 'Panah "tidak" menuju simbol nomor ', lubang('p')))), g };
  },
  opsi: (i) => (i === 'p' ? [1, 2, 3, 5] : acak(L)),
  onUbah: (n, a) => { if (n.p) a.g.pindahPanah('tidak', KEMBALI[n.p]); },
  jawab: { 1: L[0], 2: L[1], 3: L[2], 4: L[3], 5: L[4], p: panah },
  salah: (k) => (k.length === 1 && k[0] === 'p' ? salahPanah : k.includes('4') ? 'Simbol nomor 4 adalah belah ketupat. Isinya harus pertanyaan yang dijawab ya atau tidak.' : 'Urutan yang ditandai merah belum benar. Bayangkan kamu mengerjakannya satu per satu.'),
  ok, tombol: 'Periksa dan jalankan',
  sesudah: (a, selesai, ctx, pesan) => {
    const rute = ['mulai', '1', '2', '3', '4', ...Array.from({ length: putaran - 1 }, () => ['3', '4']).flat(), '5', 'selesai'];
    langkah(a.node, rute.length, 650, (i) => { a.g.di(rute[i]); ctx.sound.tap(); }, () => { pesan.ok(ok); selesai(); });
  },
});
const acak = (L) => [L[2], L[4], L[3], L[1], L[0]];

const SIRAM = ['Ambil gembor.', 'Isi gembor dengan air.', 'Siram tanaman sedikit.', 'Tanah sudah basah?', 'Simpan gembor.'];
const BAK = ['Tutup lubang bak mandi.', 'Buka keran.', 'Tunggu sebentar.', 'Bak sudah penuh?', 'Tutup keran.'];
const TEH = ['Seduh teh dengan air hangat.', 'Tambah satu sendok gula.', 'Aduk, lalu cicipi.', 'Teh sudah manis?', 'Sajikan tehnya.'];
const KEGIATAN = [['Menyiram tanaman', SIRAM, ['2', '3']], ['Mengisi bak mandi', BAK, ['3']], ['Membuat teh manis', TEH, ['2']]];

// Extra mode: one team builds a chart, possibly with a mistake; the other team runs it.
const susunJalankan = duaTim('sl diagram-nasi dua', {
  tirai: false,
  sembunyi(wrap, t) {
    const [nama, L, P] = KEGIATAN[Math.floor(Math.random() * 3)];
    const isi = {}, pesan = kabar();
    let pilih = null;
    const g = diagram(kerangka((n) => onTap(el('button', { class: 'sl-lubang', type: 'button', 'data-n': n }), () => { if (pilih === null) return; for (const k in isi) if (isi[k] === pilih) { delete isi[k]; kotak(k).textContent = ''; kotak(k).classList.remove('isi'); } isi[n] = pilih; kotak(n).textContent = pilih; kotak(n).classList.add('isi'); t.ctx.sound.tap(); pilih = null; gambar(); })), { lebar: 44, tinggi: 56 });
    const kotak = (n) => g.node.querySelector(`[data-n="${n}"]`);
    nomorkan(g);
    let panah = null;
    const kartu = el('div', { class: 'sl-strip' }), arah = el('div', { class: 'sl-strip' });
    const gambar = () => {
      kartu.replaceChildren(...acak(L).map((x) => onTap(el('button', { class: `sl-opsi ${pilih === x ? 'dgr-pilih' : ''} ${Object.values(isi).includes(x) ? 'dgr-pakai' : ''}`, type: 'button' }, x), () => { pilih = x; gambar(); })));
      arah.replaceChildren(el('b', null, 'Panah "tidak" menuju simbol nomor'), ...[1, 2, 3, 5].map((n) => onTap(el('button', { class: `sl-opsi ${panah === n ? 'dgr-pilih' : ''}`, type: 'button' }, n), () => { panah = n; g.pindahPanah('tidak', KEMBALI[n]); gambar(); })));
      siap.disabled = Object.keys(isi).length < 5 || !panah;
    };
    const siap = button(`Selesai. ${t.b}, silakan menjalankan`, () => {
      const urut = L.every((x, i) => isi[i + 1] === x), arahOk = P.includes(String(panah));
      t.siap({ nama, isi: { ...isi }, panah, keadaan: !urut ? 'urutan' : !arahOk ? 'panah' : 'benar', L });
    }, 'primary');
    gambar();
    wrap.append(tanya(`${t.a}, susun diagram "${nama}". Ketuk kartu, lalu ketuk simbolnya. Kalian boleh sengaja membuat satu kesalahan untuk ditemukan ${t.b}.`), dua(g.node, kolom(kartu, arah)), siap, pesan.node);
  },
  tebak(wrap, t) {
    const r = t.rahasia, g = diagram(kerangka((n) => r.isi[n]), { lebar: 46, tinggi: 60 });
    g.pindahPanah('tidak', KEMBALI[r.panah]);
    nomorkan(g);
    const jalan = button('▶ Jalankan penanda', () => { const rute = ['mulai', '1', '2', '3', '4', ...[1, 2, 3, 4, 5].filter((n) => n >= r.panah).map(String), ...(r.panah < 5 ? ['5'] : []), 'selesai']; jalan.disabled = true; langkah(g.node, rute.length, 700, (i) => { g.di(rute[i]); t.ctx.sound.tap(); }, () => { jalan.disabled = false; }); });
    const JAWAB = { benar: 'Diagram ini sudah benar', urutan: 'Urutan langkahnya salah', panah: 'Panah "tidak" salah arah' };
    const opsi = el('div', { class: 'sd-opsi' }, Object.entries(JAWAB).map(([k, x]) => button(x, () => { opsi.remove(); jalan.remove(); t.selesai(k === r.keadaan ? 3 : 0, `${JAWAB[r.keadaan]}.`); })));
    wrap.append(tanya(`${t.b}, periksa diagram "${r.nama}" buatan ${t.a}. Jalankan penandanya. Pada putaran pertama, jawaban keputusannya "tidak". Laporkan hasil pemeriksaanmu.`), g.node, jalan, opsi);
  },
});

export default {
  id: 'sdl-33-diagram-nasi',
  title: 'Diagram Alir Menanak Nasi',
  topic: 'Diagram alir',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '🍚',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Murid membaca dan menjalankan diagram alir, menemukan panah yang salah, lalu menyusun diagram alir sendiri.',
  extraModes: [{ id: 'susun', icon: '🔀', label: 'Susun dan Jalankan', desc: 'Satu tim menyusun diagram alir, lalu tim lain menjalankannya dan melaporkan kesalahannya.', create: susunJalankan }],
  create: ronde('sl diagram-nasi', [
    uji(() => dua(diagram(NURUL, { tinggi: 58, lebar: 66 }).node, el('div', { class: 'dgr-ket' }, el('span', { class: 'ujung' }, 'mulai atau selesai'), el('span', { class: 'langkah' }, 'langkah'), el('span', { class: 'putusan' }, 'keputusan'))), [
      { teks: 'Nurul menggambar cara Nenek menanak nasi. Persegi panjang biru berarti langkah. Berapa banyak langkah pada diagram ini?', opsi: [5, 6, 7, 8], benar: 7, salah: 'Hitung hanya persegi panjang yang berwarna biru.', ok: 'Benar. Ada tujuh langkah.' },
      { teks: 'Belah ketupat kuning berarti keputusan. Berapa banyak keputusan pada diagram ini?', opsi: [1, 2, 3], benar: 2, salah: 'Hitung hanya bentuk belah ketupat.', ok: 'Benar. Kedua keputusan itu berupa pertanyaan.' },
      { teks: 'Berapa panah yang keluar dari setiap simbol keputusan?', opsi: [1, 2, 3], benar: 2, salah: 'Lihat kata yang tertulis di dekat panah keputusan.', ok: 'Benar. Satu panah untuk jawaban "ya" dan satu panah untuk jawaban "tidak".' },
      { teks: 'Pada keputusan pertama, panah "tidak" menuju langkah apa?', opsi: ['Takar 2 gelas beras', 'Cuci beras', 'Tuang air'], benar: 'Cuci beras', salah: 'Ikuti panah "tidak" dari pertanyaan tentang air cucian.', ok: 'Benar. Beras dicuci lagi sampai air cuciannya jernih.' },
    ]),
    jalankanNurul,
    tahap(JALI_UJI, perbaikiJali),
    susun({ teks: 'Susun diagram alir untuk menyiram tanaman. Isi setiap simbol dengan kartu yang tepat, lalu tentukan tujuan panah "tidak".', langkah: SIRAM, panah: ['3', '2'], putaran: 3, salahPanah: 'Jika tanah belum basah, apa yang harus dilakukan lagi?', ok: 'Diagrammu berhasil! Tanaman disiram lagi sampai tanahnya basah.' }),
    susun({ teks: 'Susun diagram alir untuk mengisi bak mandi. Bak itu penuh setelah kamu menunggu tiga kali.', langkah: BAK, panah: ['3'], putaran: 3, salahPanah: 'Jika bak belum penuh, keran tetap terbuka. Langkah mana yang diulang?', ok: 'Diagrammu berhasil! Penanda menunggu tiga kali, lalu tiba di SELESAI.' }),
  ]),
};
