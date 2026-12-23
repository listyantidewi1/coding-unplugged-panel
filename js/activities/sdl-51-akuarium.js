// Akuarium Berprogram — SD Lanjut (10–12 tahun), objek dengan sifat masing-masing.
// All fish run one program; speed and direction come from each fish card.

import { button, dua, duaTim, el, jika, kabar, kolom, langkah, lengkapi, lukis, onTap, program, ronde, stepper, tabel, tahap, tanya, uji } from './sdl-kit.js';

const KOI = { nama: 'Koi', warna: 'oranye', c: '#f28e2b', v: 1, arah: 1, x: 1, g: 2 }, CUPANG = { nama: 'Cupang', warna: 'biru', c: '#4f86c6', v: 2, arah: -1, x: 10, g: 0 }, LELE = { nama: 'Lele', warna: 'abu-abu', c: '#6b7280', v: 3, arah: 1, x: 2, g: 1 };
const TIGA = [KOI, CUPANG, LELE];
// One step of the program for one fish.
function maju(f) { const x = Math.min(10, Math.max(1, f.x + f.v * f.arah)); return { ...f, x, arah: x === 1 || x === 10 ? -f.arah : f.arah }; }
const setelah = (f, n) => { let g = f; for (let i = 0; i < n; i++) g = maju(g); return g; };

const PROG = (gelembung) => program(['b|BERENANG {kecepatan} petak ke {arah}', jika('JIKA menyentuh dinding MAKA', ['u|BALIK {arah}']), ...(gelembung ? ['t|TIUP {gelembung} gelembung'] : [])], { judul: 'Program ikan' }).node;
const gambarIkan = (f) => `<g transform="scale(${f.arah < 0 ? -1 : 1},1)"><path d="M-14,0L-28,-12V12Z" fill="${f.c}" stroke="#1e293b" stroke-width="1.5"/><ellipse rx="19" ry="12" fill="${f.c}" stroke="#1e293b" stroke-width="1.5"/><circle cx="10" cy="-3" r="2.6" fill="#fff"/><circle cx="10.6" cy="-3" r="1.4" fill="#1e293b"/></g><text x="-2" y="1" font-size="13" style="fill:#fff">${f.nama[0]}</text>`;
const kartuSifat = (f, opsi = {}) => el('div', { class: 'aku-kartu', style: { '--w': f.c } }, el('b', null, f.nama), tabel(null, [['warna', f.warna], ['kecepatan', f.v], ['arah', f.arah > 0 ? 'kanan' : 'kiri'], ...(opsi.g ? [['gelembung', f.g]] : [])]).node);

// The tank: one row of 10 columns per fish.
function akuarium(ikan, { onPetak, tinggi, lebar = 80 } = {}) {
  const X = (x) => 90 + (x - 0.5) * 62, Y = (r) => 32 + (r + 0.5) * 50, h = ikan.length * 50;
  const d = lukis(720, h + 40, `<g font-size="16">${Array.from({ length: 10 }, (_, i) => `<text x="${X(i + 1)}" y="16">${i + 1}</text>`).join('')}${ikan.map((f, r) => `<text x="42" y="${Y(r)}">${f.nama}</text>`).join('')}</g>
    ${ikan.map((_, r) => Array.from({ length: 10 }, (_, i) => `<rect class="aku-petak" data-r="${r}" data-x="${i + 1}" x="${X(i + 1) - 31}" y="${Y(r) - 25}" width="62" height="50" fill="#e3f2fb" stroke="#a9cfe6" stroke-width="1.5"/>`).join('')).join('')}
    <path d="M88,30V${h + 34}M712,30V${h + 34}" stroke="#334155" stroke-width="7"/><g class="aku-jejak"></g>${ikan.map((f, r) => `<g class="aku-ikan" data-r="${r}"></g>`).join('')}`, { tinggi: tinggi ?? 9 + ikan.length * 9, lebar });
  const g = (r) => d.querySelector(`.aku-ikan[data-r="${r}"]`), kini = ikan.slice();
  const taruh = (r, f) => { kini[r] = f; g(r).style.transform = `translate(${X(f.x)}px,${Y(r)}px)`; g(r).innerHTML = gambarIkan(f); };
  ikan.forEach((f, r) => taruh(r, f));
  if (onPetak) d.querySelectorAll('.aku-petak').forEach((p) => { p.classList.add('ketuk'); onTap(p, () => onPetak(Number(p.dataset.r), Number(p.dataset.x), p)); });
  d.kini = kini; d.taruh = taruh;
  d.jejak = (r, x, t, w = '#1e3a5f') => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = `<circle cx="${X(x)}" cy="${Y(r)}" r="13" fill="#fff" stroke="${w}" stroke-width="2"/><text x="${X(x)}" y="${Y(r)}" font-size="14">${t}</text>`; d.querySelector('.aku-jejak').append(e); };
  d.sorot = (r, x) => { d.querySelectorAll('.aku-petak').forEach((p) => p.classList.toggle('pilih', Number(p.dataset.r) === r && Number(p.dataset.x) === x)); };
  return d;
}

// Guess the column of every fish before each step.
const tebakLangkah = (ikan, banyak, teks, samping) => (wrap, ctx, next) => {
  const pesan = kabar();
  let n = 0, r = 0, sibuk = false;
  const p = tanya('');
  const tulis = () => { p.textContent = `${teks} Ketuk kolom tempat ${ikan[r].nama} berada setelah langkah ${n + 1}.`; };
  const a = akuarium(ikan, { onPetak: (br, x, sel) => {
    if (sibuk || n === banyak) return;
    if (br !== r) { pesan.info(`Sekarang giliran ${ikan[r].nama}. Ketuk petak pada baris ${ikan[r].nama}.`); return; }
    const f = a.kini[r], g = maju(f);
    if (x !== g.x) { ctx.mistake(); sel.classList.add('buruk'); setTimeout(() => sel.classList.remove('buruk'), 700); pesan.salah(`${f.nama} berada di kolom ${f.x}, kecepatannya ${f.v}, dan arahnya ke ${f.arah > 0 ? 'kanan' : 'kiri'}. Ikan tidak dapat menembus dinding.`); return; }
    a.taruh(r, g); a.jejak(r, f.x, n || '•', '#94a3b8');
    ctx.sound.hop();
    if (g.arah !== f.arah) pesan.info(`${f.nama} menyentuh dinding, lalu berbalik ke ${g.arah > 0 ? 'kanan' : 'kiri'}.`); else pesan.hapus();
    if (++r === ikan.length) { r = 0; n++; }
    if (n === banyak) { pesan.ok('Benar. Semua ikan sudah menjalankan programnya.'); next(2400); } else tulis();
  } });
  tulis();
  wrap.append(p, samping(), a, pesan.node);
};
const papanAwal = (g) => dua(PROG(g), ...TIGA.map((f) => kartuSifat(f, { g })));

const baris3 = TIGA.map((f) => [f.nama, setelah(f, 4).x, ...[5, 6, 7, 8].map((n) => `?${f.nama[0]}${n}`)]);
const kunci3 = Object.fromEntries(TIGA.flatMap((f) => [5, 6, 7, 8].map((n) => [`${f.nama[0]}${n}`, setelah(f, n).x])));

const MISTERI = [{ nama: 'X', c: '#8e6bbf', v: 2, arah: -1, x: 9 }, { nama: 'Y', c: '#59a14f', v: 4, arah: 1, x: 3 }];
const jejakMisteri = () => { const a = akuarium(MISTERI, { tinggi: 32 }); MISTERI.forEach((f, r) => [1, 2, 3, 4].forEach((n) => a.jejak(r, setelah(f, n).x, n, f.c))); return a; };

const WARNA = [['hijau', '#59a14f'], ['merah', '#dc2626'], ['ungu', '#8e6bbf'], ['kuning', '#d9a400']], NAMA = ['Sepat', 'Gurami', 'Nila', 'Mujair'];
// A panel with controls for the properties of one fish.
function perancang(f, onUbah) {
  const pilih = (daftar, kunci, teks) => { const b = button('', () => { if (api.mati) return; const i = daftar.findIndex((x) => x[0] === f[kunci]); Object.assign(f, daftar[(i + 1) % daftar.length][1]); teksnya(); onUbah(); }); const teksnya = () => { b.textContent = `${teks}: ${daftar.find((x) => x[0] === f[kunci])[2] ?? f[kunci]}`; }; teksnya(); return b; };
  const v = stepper({ nilai: f.v, min: 1, max: 5, label: 'kecepatan', onUbah: (n) => { f.v = n; onUbah(); } }), x = stepper({ nilai: f.x, min: 1, max: 10, label: 'kolom awal', onUbah: (n) => { f.x = n; onUbah(); } });
  const api = { mati: false, kunci() { api.mati = v.mati = x.mati = true; }, node: el('div', { class: 'aku-rancang' }, pilih(NAMA.map((n) => [n, { nama: n }]), 'nama', 'nama'), pilih(WARNA.map(([w, c]) => [w, { warna: w, c }]), 'warna', 'warna'), pilih([[1, { arah: 1 }, 'kanan'], [-1, { arah: -1 }, 'kiri']], 'arah', 'arah'), v.node, x.node) };
  return api;
}
function buatIkan(wrap, ctx, next) {
  const f = { nama: 'Sepat', warna: 'hijau', c: '#59a14f', v: 2, arah: -1, x: 5, g: 1 }, tempat = el('div', { class: 'aku-tempat' });
  const gambar = () => tempat.replaceChildren(dua(kartuSifat(f), akuarium([f], { tinggi: 20, lebar: 60 })));
  const r = perancang(f, () => { ctx.sound.tap(); gambar(); });
  gambar();
  wrap.append(tanya('Sekarang, buat ikan keempat. Ketuk tombol untuk mengganti sifatnya, lalu masukkan ikan itu ke akuarium.'), tempat, r.node, button('Ikanku siap berenang', () => { const g = { ...f }; wrap.replaceChildren(); tebakLangkah([g], 3, 'Ikan buatanmu menjalankan program yang sama.', () => dua(PROG(), kartuSifat(g)))(wrap, ctx, next); }, 'primary'));
}

const tebakLetak = duaTim('akuarium', {
  tirai: false,
  sembunyi(wrap, t) {
    const f = { nama: 'Sepat', warna: 'hijau', c: '#59a14f', v: 3, arah: 1, x: 4 }, tempat = el('div', { class: 'aku-tempat' });
    const gambar = () => tempat.replaceChildren(dua(kartuSifat(f), akuarium([f], { tinggi: 20, lebar: 60 })));
    const r = perancang(f, () => { t.ctx.sound.tap(); gambar(); }), n = stepper({ nilai: 4, min: 2, max: 8, label: 'banyak langkah' });
    gambar();
    r.node.append(n.node);
    wrap.append(tanya(`${t.a}, atur sifat ikan dan banyak langkahnya. ${t.b} akan menebak kolom tempat ikan itu berhenti.`), tempat, r.node, button('Ikan kami siap', () => t.siap({ f: { ...f }, n: n.nilai }), 'primary'));
  },
  tebak(wrap, t) {
    const { f, n } = t.rahasia, pesan = kabar(), g = setelah(f, n);
    let sudah = false;
    const a = akuarium([f], { tinggi: 24, onPetak: (_, x) => {
      if (sudah) return;
      sudah = true; a.sorot(0, x);
      langkah(a, n, 700, (i) => { const lama = a.kini[0]; a.taruh(0, maju(lama)); a.jejak(0, lama.x, i || '•', '#94a3b8'); t.ctx.sound.hop(); }, () => t.selesai(x === g.x ? 2 : Math.abs(x - g.x) === 1 ? 1 : 0, x === g.x ? `Tepat. ${f.nama} berhenti di kolom ${g.x}.` : `${f.nama} berhenti di kolom ${g.x}, sedangkan tebakannya kolom ${x}.`));
    } });
    wrap.append(tanya(`${t.b}, di kolom berapa ${f.nama} berada setelah ${n} langkah? Ketuk kolomnya. Tebakan yang tepat bernilai 2 poin, dan selisih satu kolom bernilai 1 poin.`), dua(PROG(), kartuSifat(f)), a, pesan.node);
  },
});

export default {
  id: 'sdl-51-akuarium',
  title: 'Akuarium Berprogram',
  topic: 'Objek dan sifatnya',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🐠',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menjalankan satu program untuk banyak ikan yang memiliki sifat masing-masing.',
  extraModes: [{ id: 'tebak-letak', icon: '🎯', label: 'Tebak Letak Ikan', desc: 'Satu tim mengatur sifat ikan. Tim lain menebak letak ikan itu setelah beberapa langkah.', create: tebakLetak }],
  create: ronde('sl akuarium', [
    tahap(tebakLangkah(TIGA, 4, 'Ketiga ikan menjalankan program yang sama, tetapi sifatnya berbeda.', () => papanAwal()),
      uji(() => papanAwal(), [
        { teks: 'Ikan mana yang menyentuh dinding selama 4 langkah tadi?', opsi: ['Koi', 'Cupang', 'Lele'], benar: 'Lele', salah: 'Ingat ikan yang berbalik arah.', ok: 'Benar. Lele tiba di kolom 10 pada langkah 3.' },
        { teks: 'Sifat apa yang berubah pada Lele setelah menyentuh dinding?', opsi: ['warna', 'kecepatan', 'arah'], benar: 'arah', salah: 'Lihat baris BALIK pada program.', ok: 'Benar. Arah Lele berubah dari kanan menjadi kiri.' }])),
    tahap(
      uji(() => dua(kolom(el('b', null, 'Kartu lama'), kartuSifat(KOI)), kolom(el('b', null, 'Kartu baru'), kartuSifat({ ...KOI, v: 2 }))), [{ teks: 'Nilam ingin Koi berenang lebih cepat. Bagian mana yang diubahnya?', opsi: ['program ikan', 'kartu sifat Koi', 'kartu sifat semua ikan'], benar: 'kartu sifat Koi', salah: 'Bandingkan kedua kartu itu. Apakah programnya ikut berubah?', ok: 'Benar. Nilam hanya mengganti angka kecepatan pada kartu Koi.' }]),
      tebakLangkah([{ ...KOI, v: 2 }], 4, 'Kecepatan Koi sekarang 2.', () => dua(PROG(), kartuSifat({ ...KOI, v: 2 }))),
      uji(() => dua(PROG(), kartuSifat({ ...KOI, v: 2 }), kartuSifat(CUPANG), kartuSifat(LELE)), [{ teks: 'Apakah Cupang dan Lele ikut menjadi lebih cepat?', opsi: ['Ya, karena programnya sama', 'Tidak, karena setiap ikan membaca kartu sifatnya sendiri'], benar: 'Tidak, karena setiap ikan membaca kartu sifatnya sendiri', salah: 'Lihat kecepatan pada kartu Cupang dan Lele.', ok: 'Benar. Sifat satu ikan tidak mengubah ikan lain.' }])),
    tahap(
      lengkapi({ teks: 'Kecepatan Koi dikembalikan menjadi 1. Lele sekarang berenang ke kiri. Isi letak setiap ikan sampai langkah 8.', adegan: () => { const a = akuarium(TIGA.map((f) => setelah(f, 4)), { tinggi: 28 }); return { node: kolom(a, tabel(['Ikan', 'Langkah 4', 'Langkah 5', 'Langkah 6', 'Langkah 7', 'Langkah 8'], baris3, 'kecil').node), a }; },
        opsi: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], jawab: kunci3, salah: 'Periksa kecepatan dan arahnya. Ikan yang tiba di kolom 1 atau kolom 10 berbalik arah pada langkah berikutnya.', ok: 'Benar. Sekarang, lihat ikan-ikannya bergerak.', tombol: 'Periksa dan jalankan',
        sesudah: ({ a }, selesai, ctx) => langkah(a, 4, 800, () => { a.kini.slice().forEach((f, r) => a.taruh(r, maju(f))); ctx.sound.hop(); }, () => selesai(1800)) }),
      uji(() => akuarium(TIGA.map((f) => setelah(f, 8)), { tinggi: 32 }), [
        { teks: 'Setelah langkah 8, ikan mana saja yang berada di kolom yang sama?', opsi: ['Koi dan Cupang', 'Cupang dan Lele', 'Koi dan Lele'], benar: 'Cupang dan Lele', salah: 'Lihat nomor kolom di atas setiap ikan.', ok: 'Benar. Keduanya berada di kolom 7.' },
        { teks: 'Koi mulai dari kolom 1 dan maju satu kolom pada setiap langkah. Pada langkah berapa Koi menyentuh dinding?', opsi: [8, 9, 10], benar: 9, salah: 'Dari kolom 1 ke kolom 10, Koi harus maju berapa kolom?', ok: 'Benar. Koi maju 9 kolom, jadi ia tiba di dinding pada langkah 9.' }])),
    uji(jejakMisteri, [
      { teks: 'Kartu sifat ikan X dan Y hilang, tetapi jejaknya tercatat. Angka menunjukkan nomor langkah. Bagaimana sifat ikan X?', opsi: ['ke kiri, kecepatan 2', 'ke kanan, kecepatan 2', 'ke kiri, kecepatan 4'], benar: 'ke kiri, kecepatan 2', salah: 'Lihat perpindahan ikan X dari kolom awal ke lingkaran 1.', ok: 'Benar. Ikan X berpindah dari kolom 9 ke kolom 7.' },
      { teks: 'Bagaimana sifat ikan Y pada awalnya?', opsi: ['ke kanan, kecepatan 3', 'ke kanan, kecepatan 4', 'ke kiri, kecepatan 4'], benar: 'ke kanan, kecepatan 4', salah: 'Lihat perpindahan ikan Y dari kolom 3 ke lingkaran 1.', ok: 'Benar. Ikan Y berpindah dari kolom 3 ke kolom 7.' },
      { teks: 'Pada langkah 2, ikan Y hanya berpindah 3 petak. Mengapa?', opsi: ['Kecepatannya berkurang', 'Ikan tidak dapat menembus dinding di kolom 10', 'Ikan Y berbalik lebih dulu'], benar: 'Ikan tidak dapat menembus dinding di kolom 10', salah: 'Dari kolom 7, masih ada berapa petak sampai dinding?', ok: 'Benar. Dari kolom 7, hanya tersisa 3 petak sampai dinding.' },
      { teks: 'Di kolom berapa ikan X berada setelah langkah 5?', opsi: [1, 2, 3], benar: 3, salah: 'Pada langkah 4, ikan X menyentuh dinding di kolom 1, lalu berbalik.', ok: 'Benar. Ikan X berenang ke kanan dari kolom 1 ke kolom 3.' }], 2600),
    tahap(
      lengkapi({ teks: 'Nilam menambah satu baris pada program dan satu sifat pada setiap kartu. Berapa gelembung yang ditiup setiap ikan setelah 5 langkah?', adegan: () => kolom(papanAwal(true), tabel(['Ikan', 'Koi', 'Cupang', 'Lele'], [['Gelembung setelah 5 langkah', '?0', '?1', '?2']], 'kecil').node), opsi: [0, 1, 2, 5, 7, 10], jawab: { 0: 10, 1: 0, 2: 5 }, salah: 'Kalikan sifat gelembung pada kartu ikan itu dengan 5 langkah.', ok: 'Benar. Banyak gelembung dibaca dari kartu sifat masing-masing.' }),
      uji(() => PROG(true), [{ teks: 'Nilam hanya menambah satu baris program. Mengapa ketiga ikan langsung dapat meniup gelembung?', opsi: ['Semua ikan menjalankan program yang sama', 'Ketiga ikan berwarna sama', 'Ikan saling meniru'], benar: 'Semua ikan menjalankan program yang sama', salah: 'Berapa program yang dipakai oleh ketiga ikan?', ok: 'Benar. Baris baru itu berlaku bagi setiap ikan.' }]),
      buatIkan),
  ]),
};
