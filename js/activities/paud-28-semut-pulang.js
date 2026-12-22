// Semut Pulang ke Sarang — PAUD (4–6 tahun), jalan terpendek.
// Follow winding paths, count squares, and find the shortest way home.

import { button, el, gb, kabar, namaPetak, onTap, petak, ronde, shake, tanya } from './paud-kit.js';

const NS = 'http://www.w3.org/2000/svg';
const JALUR = {
  A: { d: 'M150,70 C430,70 400,330 600,310 S740,200 830,200', akhir: 'air' },
  B: { d: 'M150,200 C360,200 380,50 560,80 S700,340 830,340', akhir: 'sarang' },
  C: { d: 'M150,330 C380,330 470,200 640,180 S740,66 830,66', akhir: 'batu' },
};

function jalanBerliku(wrap, ctx, next) {
  const pesan = kabar();
  let sibuk = false;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '60 0 930 410');
  svg.setAttribute('class', 'smt-berliku');
  svg.innerHTML = Object.entries(JALUR).map(([, j]) => `<path d="${j.d}" fill="none" stroke="#b98a4e" stroke-width="40" stroke-linecap="round"/><path d="${j.d}" fill="none" stroke="#f0d9a8" stroke-width="31" stroke-linecap="round"/>`).join('');
  const garis = Object.fromEntries(Object.entries(JALUR).map(([h, j]) => { const g = document.createElementNS(NS, 'path'); g.setAttribute('d', j.d); return [h, g]; }));
  const di = (x, y) => ({ left: `${((x - 60) / 930) * 100}%`, top: `${(y / 410) * 100}%` });
  const semut = el('span', { class: 'smt-mimi', style: di(100, 200) }, gb('mimi'));
  const papan = el('div', { class: 'smt-papan' }, svg,
    el('span', { class: 'smt-tujuan', style: di(900, 60) }, el('i', null, '🪨'), el('b', null, 'batu')),
    el('span', { class: 'smt-tujuan', style: di(900, 200) }, gb('kolam'), el('b', null, 'air')),
    el('span', { class: 'smt-tujuan', style: di(900, 345) }, gb('sarang-semut'), el('b', null, 'sarang')), semut,
    Object.keys(JALUR).map((h, i) => {
      const b = onTap(el('button', { class: 'smt-huruf', type: 'button', style: di(178, [70, 200, 330][i]) }, h), () => {
        if (sibuk || b.disabled) return;
        sibuk = true;
        pesan.info(`Mimi berjalan di jalan ${h}.`);
        const g = garis[h], pj = g.getTotalLength(), awal = performance.now();
        (function gerak(t) {
          const f = Math.min(1, (t - awal) / 2600);
          const p = g.getPointAtLength(pj * f);
          Object.assign(semut.style, di(p.x, p.y));
          if (f < 1) { requestAnimationFrame(gerak); return; }
          const ujung = JALUR[h].akhir;
          if (ujung === 'sarang') { b.classList.add('benar'); pesan.ok('Mimi sampai di sarang!'); next(2000); return; }
          ctx.mistake();
          b.disabled = true;
          pesan.salah(`Jalan ${h} buntu, karena berakhir di ${ujung}.`);
          setTimeout(() => { Object.assign(semut.style, di(100, 200)); sibuk = false; }, 1200);
        }(awal));
      });
      return b;
    }));
  wrap.append(tanya('Telusuri setiap jalan dengan jarimu. Dua jalan buntu. Jalan mana yang sampai ke sarang? Ketuk hurufnya.'), papan, pesan.node);
}

// Lights squares in order while a finger moves or taps along them.
function telusur(node, onSel) {
  const di = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-kotak]');
  const jari = new Set();
  const kena = (e) => { const c = di(e); if (c && node.contains(c)) onSel(c); };
  node.addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); jari.add(e.pointerId); kena(e); });
  node.addEventListener('pointermove', (e) => { if (jari.has(e.pointerId)) kena(e); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) node.addEventListener(t, (e) => jari.delete(e.pointerId));
}

function duaJalan(pilih) {
  return (wrap, ctx, next) => {
    const { atas, bawah } = pilih(ctx);
    const pesan = kabar();
    const panjang = { merah: atas, biru: bawah };
    const n = { merah: 0, biru: 0 };
    let selesai = false;
    const tanyaan = tanya('Telusuri kotak di jalan merah dan di jalan biru dengan jarimu, mulai dari Mimi. Kotaknya akan terhitung.');
    const angka = {};
    const baris = Object.keys(panjang).map((w) => {
      const kotak = Array.from({ length: panjang[w] }, (_, i) => el('i', { class: 'smt-kotak', 'data-kotak': w, 'data-i': i }));
      angka[w] = el('b', { class: 'smt-angka' }, '0');
      // The longer path bends around, so both paths join the same two ends.
      return el('div', { class: `smt-jalan ${w}` }, el('div', { class: 'smt-deret' }, kotak), el('span', { class: 'smt-hitung' }, `Jalan ${w}: `, angka[w], ' kotak'));
    });
    const papan = el('div', { class: 'smt-dua', style: { '--maks': Math.max(atas, bawah) } }, el('span', { class: 'smt-ujung' }, gb('mimi')), el('div', { class: 'smt-tengah' }, baris), el('span', { class: 'smt-ujung' }, gb('sarang-semut')));
    const jawab = el('div', { class: 'pk-baris smt-jawab' });
    telusur(papan, (c) => {
      const w = c.dataset.kotak, i = Number(c.dataset.i);
      if (i !== n[w]) { if (i > n[w]) pesan.info('Mulailah dari kotak yang paling dekat dengan Mimi, lalu jangan ada yang terlewat.'); return; }
      n[w]++;
      c.classList.add('nyala');
      angka[w].textContent = n[w];
      ctx.sound.tap();
      if (n.merah < atas || n.biru < bawah || jawab.childElementCount) return;
      tanyaan.textContent = 'Jalan mana yang lebih pendek? Ketuk nama jalannya.';
      pesan.hapus();
      jawab.append(...Object.keys(panjang).map((x) => onTap(el('button', { class: `pk-kartu smt-pilih ${x}`, type: 'button' }, el('b', null, `Jalan ${x}`)), (e) => {
        const b = e.currentTarget;
        if (selesai || b.disabled) return;
        if (panjang[x] !== Math.min(atas, bawah)) { ctx.mistake(); b.disabled = true; shake(b); pesan.salah('Jalan yang lebih pendek memiliki kotak yang lebih sedikit.'); return; }
        selesai = true;
        b.classList.add('benar');
        pesan.ok(`Benar. Jalan ${x} hanya ${panjang[x]} kotak.`);
        next(2200);
      })));
    });
    wrap.append(tanyaan, papan, jawab, pesan.node);
  };
}

const KOL = 5, BAR = 4;
const tetangga = (k) => { const [x, y] = petak(k); return [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < KOL && b < BAR).map(namaPetak); };
// Number of squares between start and nest on the shortest way, or null.
function terpendek(dari, ke, batu) {
  const jarak = { [dari]: 0 };
  const antre = [dari];
  while (antre.length) {
    const k = antre.shift();
    if (k === ke) return jarak[k] - 1;
    for (const t of tetangga(k)) if (!(t in jarak) && !batu.includes(t)) { jarak[t] = jarak[k] + 1; antre.push(t); }
  }
  return null;
}

function petaBatu(pilih) {
  return (wrap, ctx, next) => {
    const { dari, ke, batu } = pilih(ctx);
    const target = terpendek(dari, ke, batu);
    const pesan = kabar();
    const catatan = el('ol', { class: 'smt-catatan' });
    let jejak = [dari], selesai = false;
    const coba = [];
    const sel = {};
    const kisi = el('div', { class: 'smt-kisi' });
    for (let y = BAR - 1; y >= 0; y--) {
      kisi.append(el('b', null, y + 1));
      for (let x = 0; x < KOL; x++) {
        const k = namaPetak([x, y]);
        sel[k] = el('div', { class: `smt-petak ${batu.includes(k) ? 'batu' : ''}`, 'data-kotak': k }, k === dari ? gb('mimi') : k === ke ? gb('sarang-semut') : batu.includes(k) ? '🪨' : null, el('small'));
        kisi.append(sel[k]);
      }
    }
    kisi.append(el('b'), ...'ABCDE'.split('').map((h) => el('b', null, h)));
    const hitung = el('p', { class: 'smt-hitung besar' }, 'Kotak yang dilewati: 0');
    const gambar = () => {
      Object.entries(sel).forEach(([k, c]) => {
        const i = jejak.indexOf(k);
        c.classList.toggle('jejak', i > 0 && k !== ke);
        c.lastChild.textContent = i > 0 && k !== ke ? i : '';
      });
      hitung.textContent = `Kotak yang dilewati: ${jejak.filter((k) => k !== dari && k !== ke).length}`;
    };
    const ulang = () => { jejak = [dari]; gambar(); };
    telusur(kisi, (c) => {
      if (selesai) return;
      const k = c.dataset.kotak;
      if (jejak.at(-1) === ke) { if (k !== dari && !tetangga(dari).includes(k)) return; ulang(); }
      if (k === jejak.at(-1)) return;
      const lama = jejak.indexOf(k);
      if (lama >= 0) { jejak = jejak.slice(0, lama + 1); gambar(); return; }
      if (batu.includes(k)) { pesan.salah('Mimi tidak bisa melewati batu.'); return; }
      if (!tetangga(jejak.at(-1)).includes(k)) return;
      jejak.push(k);
      ctx.sound.tap();
      gambar();
      if (k !== ke) return;
      const n = jejak.length - 2;
      coba.push(n);
      const pendek = Math.min(...coba);
      catatan.replaceChildren(...coba.map((x, i) => el('li', { class: x === pendek ? 'pendek' : '' }, `Jalan ${i + 1}: ${x} kotak${x === pendek ? ' ⭐' : ''}`)));
      catatan.scrollTop = catatan.scrollHeight;
      if (n === target) { selesai = true; pesan.ok(`Hebat! Dengan ${n} kotak, ini jalan yang paling pendek.`); next(2800); return; }
      ctx.sound.good();
      pesan.info(`Mimi sampai di sarang setelah ${n} kotak. Masih ada jalan yang lebih pendek. Coba lagi dari Mimi!`);
    });
    gambar();
    wrap.append(tanya('Telusuri kotak dengan jarimu dari Mimi sampai ke sarang. Mimi tidak bisa melewati batu. Cari jalan dengan kotak paling sedikit!'),
      el('div', { class: 'pk-dua' }, kisi, el('div', { class: 'pk-sisi' }, hitung, el('b', { class: 'smt-judul' }, 'Jalan yang sudah dicoba'), catatan, button('↩️ Mulai lagi dari Mimi', () => { if (!selesai) { pesan.hapus(); ulang(); } }))), pesan.node);
  };
}

function petaAcak(ctx) {
  for (;;) {
    const semua = [];
    for (let x = 0; x < KOL; x++) for (let y = 0; y < BAR; y++) semua.push(namaPetak([x, y]));
    const dari = ctx.rand.pick(['A1', 'A2', 'A3', 'A4']), ke = ctx.rand.pick(['E1', 'E2', 'E3', 'E4']);
    const batu = ctx.rand.shuffle(semua.filter((k) => k !== dari && k !== ke)).slice(0, 5);
    const n = terpendek(dari, ke, batu);
    const [, y1] = petak(dari), [, y2] = petak(ke);
    // At least one detour, so the straight way does not work.
    if (n !== null && n > 3 + Math.abs(y1 - y2) && n <= 7) return { dari, ke, batu };
  }
}

export default {
  id: 'paud-28-semut-pulang',
  title: 'Semut Pulang ke Sarang',
  topic: 'Jalan terpendek',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🐜',
  source: null,
  rounds: 4,
  maxPlayers: 4,
  goal: 'Anak menelusuri jalan, menghitung kotak yang dilewati, lalu memilih jalan yang paling pendek.',
  create: ronde('semut-pulang', [
    jalanBerliku, duaJalan(() => ({ atas: 8, bawah: 6 })),
    petaBatu(() => ({ dari: 'A2', ke: 'E2', batu: ['B2', 'B3', 'C3', 'D1'] })),
    petaBatu(petaAcak),
  ]),
};
