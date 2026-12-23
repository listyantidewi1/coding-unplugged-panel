// Rel Kereta Pengurut — SD Lanjut, sorting networks. Five wagons run through a
// rail map with switches between neighbouring rails only. Odd rows have
// switches 1–2 and 3–4, even rows 2–3 and 4–5. Children run two trains, find
// the pattern for other sizes, count parallel steps, and test a broken map.

import { acak, button, dua, el, kabar, kolom, lengkapi, lubang, lukis, onTap, orang, panel, pas, ronde, shake, stepper, tabel, tahap, tanya, ucap, uji } from './sdl-kit.js';

const PERTAMA = [2, 5, 4, 1, 3], TERBALIK = [5, 4, 3, 2, 1], RUSAK = [5, 1];
const HURUF = ['', 'W', 'E', 'S', 'E', 'L'];
const hendra = () => orang('Pak Hendra', 'bapak', { baju: '#2b5797' });
// Switches in row b: each number is the left rail.
export const posBaris = (n, b) => { const p = []; for (let i = b % 2 ? 1 : 2; i < n; i += 2) p.push(i); return p; };
export const banyakPos = (n) => { let j = 0; for (let b = 1; b <= n; b++) j += posBaris(n, b).length; return j; };
const berurutan = (v) => v.every((x, i) => i === 0 || v[i - 1] < x);
const nanti = (d, ms) => new Promise((ok) => { setTimeout(() => { if (d.isConnected) ok(); }, ms); });

// The rail map. Wagons stand at station s (0 = in, n = out); row b lies between
// station b − 1 and station b. onPos(b, i) makes the switches buttons.
function rel(n, { rusak = null, onPos, lebar = 54, tinggi = 66 } = {}) {
  const A = n > 6 ? 74 : 86, W = 112 + n * 100, H = 88 + n * A, X = (i) => 62 + i * 100, S = (s) => 62 + s * A, Y = (b) => S(b) - A / 2;
  const jalur = Array.from({ length: n }, (_, k) => { const x = X(k + 1); return `<path d="M${x},${S(0)}V${S(n)}" stroke="#d2ab78" stroke-width="34" stroke-dasharray="6 9" class="wsl-bantal"/><path d="M${x - 10},${S(0)}V${S(n)}M${x + 10},${S(0)}V${S(n)}" stroke="#64748b" stroke-width="4"/><text class="wsl-rel" x="${x}" y="14" font-size="28">${k + 1}</text>`; }).join('');
  const letak = (g, x, y) => { g.style.transform = `translate(${x}px,${y}px)`; };
  const posSvg = (b, i) => `<g class="wsl-pos" data-pos="${b}-${i}"><rect x="${X(i) - 14}" y="${Y(b) - 21}" width="128" height="42" fill="transparent"/><path d="M${X(i)},${Y(b)}h100" stroke="#fff" stroke-width="17"/><path class="g" d="M${X(i)},${Y(b)}h100" stroke-width="9"/><circle class="u" cx="${X(i)}" cy="${Y(b)}" r="10"/><circle class="u" cx="${X(i) + 100}" cy="${Y(b)}" r="10"/><g class="x"><path d="M${X(i) + 34},${Y(b) - 16}l32,32m0,-32l-32,32" stroke="#dc2626" stroke-width="8"/></g></g>`;
  const d = lukis(W, H, `<g fill="none">${jalur}</g><g class="wsl-jejak"></g><g class="wsl-semua-pos">${Array.from({ length: n }, (_, k) => posBaris(n, k + 1).map((i) => posSvg(k + 1, i)).join('')).join('')}</g>
    ${Array.from({ length: n }, (_, k) => `<g class="wsl-baris" data-b="${k + 1}"><rect x="0" y="${Y(k + 1) - 18}" width="108" height="36" rx="18"/><text x="54" y="${Y(k + 1)}" font-size="25">Baris ${k + 1}</text></g>`).join('')}
    <text x="54" y="${S(0)}" font-size="26">Masuk</text><text x="54" y="${S(n)}" font-size="26">Keluar</text><g class="wsl-slot"></g><g class="wsl-gerbong-semua"></g>`, { cls: 'wsl', lebar, tinggi });
  const lapis = (c) => d.querySelector(c), buat = (html, c) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', c); g.innerHTML = html; return g; };
  const kotak = (x, y, c, extra = '') => `<rect class="${c}" x="${x - 36}" y="${y - 21}" width="72" height="42" rx="8"/>${extra}`;
  const gerbong = {};
  let v = Array(n).fill(null), s = 0;
  const jejak = () => v.forEach((g, k) => { if (g) lapis('.wsl-jejak').append(buat(`${kotak(X(k + 1), S(s), 'j')}<text x="${X(k + 1)}" y="${S(s)}" font-size="25">${g}</text>`, 'wsl-bekas')); });
  d.pos = (b, i) => d.querySelector(`[data-pos="${b}-${i}"]`);
  d.tandaiRusak = (r) => { rusak = r; d.querySelectorAll('.wsl-pos').forEach((p) => p.classList.toggle('rusak', Boolean(r) && p.dataset.pos === r.join('-'))); };
  d.taruh = (g, k) => {
    v[k] = g;
    const x = gerbong[g] = buat(`<rect x="-37" y="-23" width="74" height="40" rx="7" fill="#c0504d" stroke="#7a2624" stroke-width="3"/><rect x="-23" y="-17" width="46" height="28" rx="5" fill="#fff"/><circle cx="-20" cy="20" r="7" fill="#334155"/><circle cx="20" cy="20" r="7" fill="#334155"/><text y="-2" font-size="27">${g}</text>`, 'wsl-gerbong');
    x.dataset.no = g; letak(x, X(k + 1), S(0)); lapis('.wsl-gerbong-semua').append(x);
  };
  d.kosongkan = () => { v = Array(n).fill(null); s = 0; ['.wsl-jejak', '.wsl-slot', '.wsl-gerbong-semua'].forEach((c) => lapis(c).replaceChildren()); d.querySelectorAll('.wsl-pos').forEach((p) => p.classList.remove('nyala', 'pilih', 'lewat')); d.sorot(0); };
  d.pasang = (isi) => { d.kosongkan(); isi.forEach((g, k) => d.taruh(g, k)); return d; };
  d.isi = () => v.slice();
  d.stasiun = () => s;
  d.sorot = (b) => { d.querySelectorAll('.wsl-baris').forEach((x) => x.classList.toggle('kini', x.dataset.b === String(b))); d.querySelectorAll('.wsl-pos').forEach((x) => x.classList.toggle('kini', x.dataset.pos.startsWith(`${b}-`))); };
  // Switches that will swap in the next row.
  d.tukar = () => posBaris(n, s + 1).filter((i) => v[i - 1] > v[i] && !(rusak && rusak[0] === s + 1 && rusak[1] === i));
  // Runs one row. With `satu`, the switches work one after another.
  d.baris = async (satu, tik) => {
    const b = s + 1, T = d.tukar(), P = posBaris(n, b);
    jejak();
    const lewat = async (daftar) => {
      daftar.forEach((i) => [i - 1, i].forEach((k) => letak(gerbong[v[k]], X(k + 1), Y(b))));
      await nanti(d, 430);
      daftar.forEach((i) => {
        d.pos(b, i)?.classList.add(T.includes(i) ? 'nyala' : 'lewat');
        if (T.includes(i)) { [v[i - 1], v[i]] = [v[i], v[i - 1]]; [i - 1, i].forEach((k) => letak(gerbong[v[k]], X(k + 1), Y(b))); }
      });
      await nanti(d, 480);
      daftar.forEach((i) => [i - 1, i].forEach((k) => letak(gerbong[v[k]], X(k + 1), S(b))));
    };
    if (satu) for (const i of P) { tik?.(); await lewat([i]); await nanti(d, 260); }
    v.forEach((g, k) => { if (!P.includes(k + 1) && !P.includes(k)) letak(gerbong[g], X(k + 1), S(b)); });
    if (!satu) { tik?.(); await lewat(P); }
    s = b;
    await nanti(d, 430);
    return T.length;
  };
  d.jalan = async (sampai = n, satu, tik) => { while (s < sampai) { d.sorot(s + 1); await d.baris(satu, tik); } d.sorot(0); };
  // Goes to the end at once, without movement.
  d.selesaikan = () => {
    while (s < n) { const b = s + 1, T = d.tukar(); jejak(); posBaris(n, b).forEach((i) => { d.pos(b, i).classList.add(T.includes(i) ? 'nyala' : 'lewat'); if (T.includes(i)) [v[i - 1], v[i]] = [v[i], v[i - 1]]; }); s = b; }
    v.forEach((g, k) => letak(gerbong[g], X(k + 1), S(n)));
  };
  d.balik = () => Object.entries(gerbong).forEach(([g, x], k) => setTimeout(() => { x.querySelector('text').textContent = HURUF[g]; x.classList.add('balik'); }, k * 220));
  // Dashed places at the next station that children may tap.
  d.tempat = (onRel) => lapis('.wsl-slot').replaceChildren(...v.map((_, k) => { const g = buat(`${kotak(X(k + 1), S(s + 1), 't')}<text x="${X(k + 1)}" y="${S(s + 1)}" font-size="24">?</text>`, 'wsl-tempat'); g.dataset.rel = k + 1; return onTap(g, () => onRel(k + 1, g)); }));
  d.tutupSlot = () => lapis('.wsl-slot').replaceChildren();
  if (onPos) d.querySelectorAll('.wsl-pos').forEach((p) => { p.classList.add('ketuk'); onTap(p, () => onPos(...p.dataset.pos.split('-').map(Number), p)); });
  d.tandaiRusak(rusak);
  return d;
}

// Loose wagons that children put on the rails, from rail 1 to the right.
const kartuGerbong = (g, onKetuk) => onTap(el('button', { class: 'wsl-kartu', type: 'button', 'aria-label': `gerbong ${g}` }, el('b', null, g)), () => onKetuk(g));

// ---------- question 1: place the train, then choose the switches that swap ----------
const keretaPertama = (wrap, ctx, next) => {
  const pesan = kabar(), p = tanya(`Kereta pertama datang dengan urutan ${PERTAMA.join(', ')}. Ketuk gerbong sesuai urutan itu. Gerbong pertama masuk di rel 1.`);
  let sibuk = true, k = 0;
  const pilih = new Set();
  const peta = rel(5, { onPos(b, i, x) {
    if (sibuk) return;
    if (b !== peta.stasiun() + 1) { pesan.info(`Sekarang gerbong melewati baris ${peta.stasiun() + 1}. Pilih pos di baris itu.`); return; }
    if (pilih.has(i)) pilih.delete(i); else pilih.add(i);
    x.classList.remove('salah'); x.classList.toggle('pilih', pilih.has(i)); ctx.sound.tap(); pesan.hapus();
  } });
  const tugas = () => { peta.sorot(peta.stasiun() + 1); jalan.textContent = `▶ Jalankan baris ${peta.stasiun() + 1}`; };
  const jalan = button('', async () => {
    if (sibuk) return;
    const benar = peta.tukar(), b = peta.stasiun() + 1, keliru = posBaris(5, b).filter((i) => pilih.has(i) !== benar.includes(i));
    if (keliru.length) { ctx.mistake(); keliru.forEach((i) => { peta.pos(b, i).classList.add('salah'); setTimeout(() => peta.pos(b, i)?.classList.remove('salah'), 1600); }); pesan.salah(`Bandingkan lagi dua gerbong yang akan melewati pos ${keliru.map((i) => `${i}–${i + 1}`).join(' dan pos ')}. Gerbong bernomor lebih kecil harus keluar di rel kiri.`); return; }
    sibuk = true; jalan.disabled = true; pilih.clear(); ctx.sound.hop();
    const n = await peta.baris();
    pesan.ok(n ? `Pada baris ${b}, gerbong bertukar rel ${n} kali.` : `Pada baris ${b}, tidak ada gerbong yang bertukar rel.`);
    if (b < 5) { ctx.sound.good(); sibuk = false; jalan.disabled = false; tugas(); return; }
    peta.sorot(0); jalan.remove(); next(1800);
  }, 'primary');
  const samping = kolom(ucap(hendra(), 'Ayo, kereta harus segera berangkat!'));
  const kartu = el('div', { class: 'wsl-antre' }, [1, 2, 3, 4, 5].map((g) => { const x = kartuGerbong(g, () => {
    if (PERTAMA[k] !== g) { ctx.mistake(); shake(x); pesan.salah(`Gerbong di rel ${k + 1} harus bernomor ${PERTAMA[k]}.`); return; }
    peta.taruh(g, k++); x.classList.add('hilang'); x.disabled = true; ctx.sound.tap(); pesan.hapus();
    if (k < 5) return;
    p.textContent = 'Ketuk pos yang harus menukar gerbong di baris yang menyala, lalu jalankan baris itu. Jika tidak ada gerbong yang bertukar, langsung jalankan barisnya.';
    samping.replaceChildren(ucap(hendra(), 'Di setiap pos, gerbong bernomor lebih kecil keluar di rel kiri.'), jalan);
    sibuk = false; tugas();
  }); return x; }));
  samping.append(kartu);
  wrap.append(p, dua(peta, samping), pesan.node);
};

// The finished run of a train, for the questions afterwards.
const sudahJalan = (masuk) => { const d = rel(5).pasang(masuk); d.selesaikan(); return d; };

// ---------- question 2: follow wagon 1 through every row ----------
const ikutiSatu = (wrap, ctx, next) => {
  const pesan = kabar(), p = tanya(''), peta = rel(5).pasang(TERBALIK), catat = tabel(['Setelah baris', 'Letak gerbong 1'], [['Masuk', 'rel 5'], ...[1, 2, 3, 4, 5].map((b) => [String(b), '…'])], 'kecil');
  const tugas = () => {
    const b = peta.stasiun() + 1;
    let sibuk = false;
    p.textContent = b === 1 ? 'Kereta kedua datang dengan urutan terbalik. Ketuk rel tempat gerbong 1 akan berada setelah melewati baris 1.' : `Ketuk rel tempat gerbong 1 akan berada setelah melewati baris ${b}.`;
    peta.sorot(b);
    peta.tempat(async (r, g) => {
      if (sibuk) return;
      const kini = peta.isi().indexOf(1) + 1, nyata = peta.tukar().includes(kini - 1) ? kini - 1 : kini;
      if (r !== nyata) { ctx.mistake(); g.classList.add('salah'); setTimeout(() => g.classList.remove('salah'), 1200); pesan.salah(nyata === kini ? `Rel ${kini} tidak memiliki pos di baris ${b}. Gerbong 1 berjalan terus.` : `Gerbong 1 berada di rel ${kini}. Lihat pos di baris ${b} yang akan dilewatinya.`); return; }
      sibuk = true; peta.tutupSlot(); ctx.sound.hop(); pesan.hapus();
      await peta.baris();
      catat.isi(b, 1, `rel ${r}`);
      pesan.ok(nyata === kini ? `Benar. Gerbong 1 tetap di rel ${kini} karena rel itu tidak memiliki pos di baris ${b}.` : `Benar. Gerbong 1 pindah ke rel ${nyata}.`);
      if (b < 5) { ctx.sound.good(); tugas(); return; }
      peta.sorot(0); next(2200);
    });
  };
  wrap.append(p, dua(peta, catat.node), pesan.node);
  tugas();
};

// ---------- question 3: maps of other sizes beside the table ----------
const relLain = () => {
  const wadah = el('div', { class: 'wsl-wadah' }), tombol = [3, 4, 5, 6].map((n) => button(`${n} jalur`, () => tampil(n)));
  const tampil = (n) => { wadah.replaceChildren(rel(n, { lebar: 38, tinggi: 44 })); tombol.forEach((b, i) => b.classList.toggle('primary', i + 3 === n)); };
  tampil(4);
  return dua(kolom(el('div', { class: 'row' }, tombol), wadah), tabel(['Banyak jalur', 'Banyak baris', 'Banyak pos'], [[3, 3, 3], ...[4, 5, 6].map((n) => [n, `?b${n}`, `?p${n}`])]).node);
};
const hasilLain = () => dua(rel(6, { lebar: 38, tinggi: 44 }), tabel(['Banyak jalur', 'Banyak baris', 'Banyak pos'], [3, 4, 5, 6, 7].map((n) => [n, n, n < 7 ? banyakPos(n) : '…'])).node);

// ---------- question 4: one after another, or together ----------
const bersamaan = (ctx) => {
  const peta = rel(5).pasang(TERBALIK), hasil = tabel(['Cara bekerja', 'Langkah'], [['Satu per satu', '…'], ['Bersamaan', '…']]);
  let sibuk = false;
  const mulai = (satu) => async () => {
    if (sibuk) return;
    sibuk = true; B.forEach((b) => { b.disabled = true; });
    let n = 0;
    peta.pasang(TERBALIK); await nanti(peta, 300);
    await peta.jalan(5, satu, () => { n++; hasil.isi(satu ? 0 : 1, 1, n, 'baru'); ctx.sound.tap(); });
    sibuk = false; B.forEach((b) => { b.disabled = false; });
  };
  const B = [button('▶ Satu per satu', mulai(true)), button('▶ Bersamaan', mulai(false))];
  return dua(peta, kolom(el('div', { class: 'row' }, B), hasil.node));
};

// ---------- question 5: switch 1–2 in row 5 is broken ----------
const relRusak = (masuk, nama, teks, ok) => lengkapi({
  teks,
  adegan: (ctx) => {
    const peta = rel(5, { rusak: RUSAK }).pasang(masuk);
    const jalan = button('▶ Jalankan sampai baris 4', () => { if (jalan.disabled) return; jalan.disabled = true; ctx.sound.hop(); peta.jalan(4).then(() => peta.sorot(5)); }, 'primary');
    return { peta, jalan, node: dua(peta, kolom(jalan, panel(`Urutan keluar ${nama}`, el('div', { class: 'wsl-keluar' }, [1, 2, 3, 4, 5].map((r) => el('span', null, el('small', null, `Rel ${r}`), lubang(r))))))) };
  },
  opsi: [1, 2, 3, 4, 5],
  jawab: Object.fromEntries(masuk === TERBALIK ? [[1, 2], [2, 1], [3, 3], [4, 4], [5, 5]] : [1, 2, 3, 4, 5].map((r) => [r, r])),
  salah: 'Jalankan keretanya sampai baris 4. Pada baris 5, pos 3–4 masih bekerja, tetapi pos 1–2 tidak dapat menukar gerbong.',
  ok,
  sesudah: async (a, lanjut) => { a.jalan.remove(); while (a.peta.stasiun() < 4 && a.jalan.disabled) await nanti(a.peta, 200); await a.peta.jalan(); lanjut(); },
});

// ---------- extra modes ----------
const petaRel = (root, ctx) => {
  const wrap = el('div', { class: 'act pk sl rel-kereta' });
  root.append(wrap); pas(wrap);
  const pesan = kabar(), hitung = { on: 0, off: 0 };
  let rusak = null, sibuk = false, k = 0, bersih = true;
  const peta = rel(5, { onPos(b, i) {
    if (sibuk) return;
    rusak = rusak && rusak[0] === b && rusak[1] === i ? null : [b, i];
    peta.tandaiRusak(rusak); ctx.sound.tap(); hitung.on = hitung.off = 0; tulis();
    pesan.info(rusak ? `Pos ${i}–${i + 1} di baris ${b} sekarang rusak. Ketuk pos itu lagi untuk memperbaikinya.` : 'Semua pos bekerja lagi.');
  } });
  const antre = el('div', { class: 'wsl-antre' }), catat = tabel(['Keadaan rel', 'Keluar berurutan', 'Tidak berurutan'], [['', '', '']], 'kecil');
  const tulis = () => { [rusak ? `Pos ${rusak[1]}–${rusak[1] + 1}, baris ${rusak[0]} rusak` : 'Semua pos bekerja', `${hitung.on} kali`, `${hitung.off} kali`].forEach((t, i) => catat.isi(0, i, t, '')); };
  const kosong = () => { if (sibuk) return; peta.kosongkan(); k = 0; bersih = true; jalan.disabled = true; antre.replaceChildren(...[1, 2, 3, 4, 5].map((g) => { const x = kartuGerbong(g, () => { if (x.disabled || sibuk) return; x.disabled = true; x.classList.add('hilang'); peta.taruh(g, k++); ctx.sound.tap(); jalan.disabled = k < 5; }); return x; })); };
  const isi = (u) => { if (sibuk) return; kosong(); antre.querySelectorAll('button').forEach((x) => { x.disabled = true; x.classList.add('hilang'); }); peta.pasang(u); k = 5; jalan.disabled = false; ctx.sound.tap(); pesan.hapus(); };
  const jalan = button('▶ Jalankan', async () => {
    if (sibuk || jalan.disabled) return;
    sibuk = true; jalan.disabled = true; pesan.hapus(); ctx.sound.hop();
    if (!bersih) { peta.pasang(awal); await nanti(peta, 300); }
    awal = peta.isi(); bersih = false;
    await peta.jalan();
    const v = peta.isi(), baik = berurutan(v);
    hitung[baik ? 'on' : 'off']++; tulis(); ctx.sound[baik ? 'win' : 'bad']();
    (baik ? pesan.ok : pesan.salah)(baik ? `Kereta ${awal.join(', ')} keluar berurutan.${rusak ? ' Coba urutan lain. Satu contoh yang berhasil belum membuktikan bahwa rel ini benar.' : ''}` : `Kereta ${awal.join(', ')} keluar dengan urutan ${v.join(', ')}. Rel ini tidak dapat dipercaya.`);
    sibuk = false; jalan.disabled = false;
  }, 'primary');
  let awal = [];
  kosong(); tulis();
  wrap.append(tanya('Susun gerbong dengan mengetuknya satu per satu, atau pilih urutan acak. Lalu, jalankan keretanya. Ketuk sebuah pos di peta jika ingin merusaknya.'),
    dua(peta, kolom(antre, el('div', { class: 'row' }, button('🎲 Urutan acak', () => { let u; do u = acak.shuffle([1, 2, 3, 4, 5]); while (berurutan(u)); isi(u); }), button('↩ Kosongkan', () => { kosong(); pesan.hapus(); })), jalan, catat.node)), pesan.node);
};

const relPanjang = (root, ctx) => {
  const wrap = el('div', { class: 'act pk sl rel-kereta' });
  root.append(wrap); pas(wrap);
  const skor = [0, 0];
  let lama = 0;
  const papanSkor = () => el('p', { class: 'pk-skor' }, skor.map((n, i) => el('span', null, `Tim ${i + 1}: ${n} poin`)));
  function pilih() {
    wrap.replaceChildren(tanya('Pilih banyak jalur rel. Lalu, setiap tim menebak banyak baris dan banyak posnya.'), dua(rel(3, { lebar: 30, tinggi: 34 }), kolom(el('b', null, 'Contoh: rel 3 jalur memiliki 3 baris dan 3 pos.'), el('div', { class: 'row' }, [3, 4, 5, 6, 7, 8].filter((n) => n !== lama).map((n) => button(`${n} jalur`, () => tebak(n), 'primary'))))), papanSkor());
  }
  function tebak(n) {
    lama = n; ctx.sound.tap();
    const tim = [0, 1].map(() => ({ baris: stepper({ label: 'Baris', nilai: 1, min: 1, max: 12 }), pos: stepper({ label: 'Pos', nilai: 1, min: 1, max: 40 }) }));
    const kotak = tim.map((t, i) => el('div', { class: `sl-tim tim-${i + 1}` }, el('b', { class: 'sl-judul' }, `Tim ${i + 1}`), t.baris.node, t.pos.node));
    const buka = button('Tampilkan peta relnya', async () => {
      if (buka.disabled) return;
      buka.disabled = true;
      const peta = rel(n, { lebar: 50, tinggi: 60 }), p = banyakPos(n), pesan = kabar();
      const poin = tim.map((t) => (t.baris.nilai === n ? 1 : 0) + (t.pos.nilai === p ? 1 : 0));
      poin.forEach((x, i) => { skor[i] += x; });
      const tebakan = tabel(['', 'Baris', 'Pos', 'Poin'], [['Jawaban', n, p, ''], ...tim.map((t, i) => [`Tim ${i + 1}`, t.baris.nilai, t.pos.nilai, poin[i]])]);
      const lagi = button('Pilih rel lain', pilih, 'primary');
      lagi.disabled = true;
      wrap.replaceChildren(tanya(`Rel ${n} jalur memiliki ${n} baris dan ${p} pos. Lihatlah kereta terbalik melewati semua barisnya.`), dua(peta.pasang(Array.from({ length: n }, (_, i) => n - i)), kolom(tebakan.node, papanSkor(), lagi)), pesan.node);
      ctx.sound.good();
      await nanti(peta, 700); await peta.jalan();
      ctx.sound.win(); pesan.ok('Semua gerbong keluar berurutan.'); lagi.disabled = false;
    }, 'primary');
    wrap.replaceChildren(tanya(`Rel ${n} jalur memakai susunan pos yang sama. Berapa banyak baris dan banyak posnya? Ubah angkanya dengan tombol − dan ＋.`), dua(contohPola(n), ...kotak), buka);
  }
  pilih();
};
// The rule in words, shown while the teams guess.
const contohPola = (n) => el('div', { class: 'wsl-pola' }, el('b', null, 'Aturan susunan pos'), el('span', null, 'Baris ganjil dimulai dengan pos 1–2, lalu pos 3–4, dan seterusnya.'), el('span', null, 'Baris genap dimulai dengan pos 2–3, lalu pos 4–5, dan seterusnya.'), el('span', null, `Banyak rel yang tersedia adalah ${n}.`));

export default {
  id: 'sdl-09-rel-kereta',
  title: 'Rel Kereta Pengurut',
  topic: 'Jaringan pengurutan dan kerja paralel',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '🚃',
  source: { name: 'aktivitas Beat the Clock dalam buku CS Unplugged karya Tim Bell, Ian H. Witten, dan Mike Fellows', url: 'https://www.csunplugged.org/en/topics/sorting-networks/' },
  rounds: 5,
  maxPlayers: 4,
  goal: 'Murid menjalankan gerbong melewati pos wesel, menemukan pola banyaknya pos, lalu menguji rel yang salah satu posnya rusak.',
  extraModes: [
    { id: 'jelajah', icon: '🛤️', label: 'Peta Rel', desc: 'Susun urutan gerbong sendiri atau pilih urutan acak, lalu jalankan keretanya. Kalian juga boleh merusak satu pos dan melihat akibatnya.', create: petaRel },
    { id: 'panjang', icon: '📏', label: 'Rel Panjang', desc: 'Pilih rel dengan 3 sampai 8 jalur. Setiap tim menebak banyak baris dan banyak pos sebelum layar menampilkannya.', create: relPanjang },
  ],
  create: ronde('sl rel-kereta', [
    tahap(keretaPertama,
      (wrap, ctx, next) => { let peta; uji(() => (peta = sudahJalan(PERTAMA)), [
        { teks: 'Pos yang menyala adalah pos yang menukar gerbong. Berapa kali gerbong bertukar rel?', opsi: ['4', '5', '6', '10'], benar: '6', salah: 'Hitung semua pos yang menyala, dari baris 1 sampai baris 5.', ok: 'Benar. Gerbong bertukar rel sebanyak 6 kali.' },
        { teks: 'Setelah baris berapa gerbong pertama kali sudah berurutan?', opsi: ['Baris 2', 'Baris 3', 'Baris 4', 'Baris 5'], benar: 'Baris 4', salah: 'Bacalah nomor gerbong di bawah setiap baris. Cari baris pertama yang isinya 1, 2, 3, 4, 5.', ok: 'Benar. Pada baris 5, tidak ada lagi gerbong yang bertukar.' },
        { teks: 'Di balik setiap gerbong ada satu huruf, yaitu 1-W, 2-E, 3-S, 4-E, dan 5-L. Kata apa yang terbaca di tempat keluar?', opsi: ['LESEW', 'WESEL', 'SEWEL'], benar: 'WESEL', salah: 'Bacalah huruf gerbong dari rel 1 sampai rel 5.', ok: 'Benar. Wesel adalah alat untuk memindahkan kereta ke rel di sebelahnya.', sesudah: () => peta.balik() },
      ], 3600)(wrap, ctx, next); }),
    tahap(ikutiSatu,
      uji(() => sudahJalan(TERBALIK), [
        { teks: 'Setelah baris berapa kereta terbalik baru berurutan?', opsi: ['Baris 3', 'Baris 4', 'Baris 5'], benar: 'Baris 5', salah: 'Bacalah nomor gerbong di bawah baris itu. Apakah urutannya sudah 1, 2, 3, 4, 5?', ok: 'Benar. Kereta terbalik memerlukan semua baris.' },
        { teks: 'Pada setiap baris, gerbong 1 berpindah paling jauh berapa rel?', opsi: ['1 rel', '2 rel', '4 rel'], benar: '1 rel', salah: 'Setiap pos hanya menghubungkan dua rel yang bersebelahan.', ok: 'Benar. Gerbong 1 harus berpindah 4 rel, jadi gerbong itu memerlukan paling sedikit 4 baris.' },
        { teks: 'Bolehkah baris 5 dibuang agar kereta lebih cepat berangkat?', opsi: ['Boleh, karena kereta pertama sudah berurutan setelah baris 4', 'Tidak boleh, karena gerbong 1 baru sampai di rel 1 setelah baris 5', 'Boleh, karena baris 5 sama dengan baris 1'], benar: 'Tidak boleh, karena gerbong 1 baru sampai di rel 1 setelah baris 5', salah: 'Rel itu harus berhasil untuk semua urutan, termasuk kereta terbalik.', ok: 'Benar. Pada baris 1, gerbong 1 belum dapat berpindah, jadi gerbong itu memerlukan 5 baris.' },
      ], 3400)),
    tahap(
      lengkapi({ teks: 'Stasiun lain memakai susunan pos yang sama untuk rel yang lebih pendek atau lebih panjang. Lihat petanya, lalu lengkapi tabel.', adegan: relLain, opsi: (i) => (i[0] === 'b' ? [3, 4, 5, 6, 7] : [4, 6, 8, 10, 12, 15, 18]), jawab: { b4: 4, p4: 6, b5: 5, p5: 10, b6: 6, p6: 15 }, salah: (k) => `Pilih rel ${k[0][1]} jalur, lalu hitung lagi ${k[0][0] === 'b' ? 'barisnya' : 'posnya'} pada peta.`, ok: 'Benar. Banyak baris selalu sama dengan banyak jalur.' }),
      uji(hasilLain, [
        { teks: 'Banyak pos bertambah 3, lalu bertambah 4. Dari rel 5 jalur ke rel 6 jalur, banyak pos bertambah berapa?', opsi: ['4', '5', '6', '10'], benar: '5', salah: 'Rel 5 jalur memiliki 10 pos, dan rel 6 jalur memiliki 15 pos. Hitung selisihnya.', ok: 'Benar. Tambahannya selalu satu lebih banyak daripada tambahan sebelumnya.' },
        { teks: 'Jadi, berapa banyak pos pada rel 7 jalur?', opsi: ['18', '20', '21', '22'], benar: '21', salah: 'Tambahan berikutnya adalah 6. Hitung 15 + 6.', ok: 'Benar. 15 + 6 = 21, jadi rel 7 jalur memiliki 21 pos.' },
      ])),
    (wrap, ctx, next) => uji(() => bersamaan(ctx), [
      { teks: 'Rel 5 jalur memiliki 10 pos. Jika pos bekerja satu per satu, diperlukan 10 langkah. Berapa langkah jika semua pos dalam satu baris bekerja bersamaan?', opsi: ['2 langkah', '5 langkah', '10 langkah'], benar: '5 langkah', salah: 'Tekan tombol Bersamaan, lalu lihat banyak langkahnya. Satu baris memerlukan satu langkah.', ok: 'Benar. Ada 5 baris, dan setiap baris hanya memerlukan satu langkah.' },
      { teks: 'Mengapa dua pos dalam satu baris boleh bekerja bersamaan?', opsi: ['Karena kedua pos itu tidak memakai rel yang sama', 'Karena kedua pos itu selalu menukar gerbong', 'Karena semua gerbong sudah berurutan'], benar: 'Karena kedua pos itu tidak memakai rel yang sama', salah: 'Lihat dua pos di baris 1. Rel mana saja yang dipakai setiap pos?', ok: 'Benar. Kedua pos itu memakai gerbong yang berbeda, jadi tidak perlu saling menunggu.' },
    ], 3200)(wrap, ctx, next),
    tahap(
      relRusak(PERTAMA, 'kereta pertama', 'Pos 1–2 di baris 5 rusak, jadi gerbong yang melewatinya tidak dapat bertukar rel. Jalankan kereta pertama, lalu tulis urutan keluarnya.', 'Benar. Kereta pertama tetap keluar berurutan.'),
      relRusak(TERBALIK, 'kereta terbalik', 'Pos 1–2 di baris 5 masih rusak. Sekarang, jalankan kereta terbalik, lalu tulis urutan keluarnya.', 'Benar. Gerbong 2 keluar di rel 1, jadi kereta terbalik tidak berurutan.'),
      uji(() => ucap(hendra(), 'Kereta pertama keluar berurutan, tetapi kereta terbalik tidak.'), [{ teks: 'Apakah rel yang rusak itu masih dapat dipercaya?', opsi: ['Ya, karena kereta pertama berhasil', 'Tidak, karena satu contoh yang gagal sudah membuktikan bahwa rel itu rusak', 'Ya, karena hanya satu pos yang rusak'], benar: 'Tidak, karena satu contoh yang gagal sudah membuktikan bahwa rel itu rusak', salah: 'Rel yang benar harus mengurutkan semua kereta, bukan hanya satu kereta.', ok: 'Benar. Satu contoh yang berhasil belum membuktikan bahwa sebuah rel benar.' }], 3200),
    ),
  ]),
};
