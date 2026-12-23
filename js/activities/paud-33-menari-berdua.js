// Menari Berdua — PAUD (4–6 tahun), dua program berjalan bersamaan.
// Two rows of dance cards, read column by column on the same beat.

import { button, el, gb, kabar, kartu, langkah, onTap, pilihAngka, ronde, shake, tanya } from './paud-kit.js';

const GERAK = { tepuk: ['👏', 'tepuk'], lompat: ['⬆️', 'lompat'], putar: ['🔄', 'putar'], tos: ['✋', 'tos'] };
const KERJA = { tepuk: 'bertepuk', lompat: 'melompat', putar: 'berputar', tos: 'melakukan tos' };
const TEMPO = 1000;

// The stage: both dancers above, both rows of cards below, columns are beats.
// atur(siapa, i, gerak) changes a card; onKartu(siapa, i) makes cards tappable.
function panggung(nala, tegar, { onKartu, onKolom } = {}) {
  const deret = { nala: nala.slice(), tegar: tegar.slice() };
  const penari = Object.fromEntries(['nala', 'tegar'].map((s) => [s, el('span', { class: `tri-penari ${s}` }, gb(`${s}-diam`))]));
  const kisi = el('div', { class: 'tri-kisi', style: { '--n': nala.length } });
  const kolom = nala.map((_, i) => {
    const k = el('div', { class: 'tri-kolom', style: { gridColumn: i + 2 } });
    return onKolom ? onTap(k, () => onKolom(i, k)) : k;
  });
  const sel = { nala: [], tegar: [] };
  const isiKartu = (g) => (g ? [el('i', null, GERAK[g][0]), el('small', null, GERAK[g][1])] : '?');
  function kartuGerak(s, i) {
    const b = el(onKartu ? 'button' : 'div', { class: `tri-kartu ${s} ${deret[s][i] ? '' : 'kosong'}`, type: onKartu ? 'button' : null, 'aria-label': `kartu ${s} ketukan ${i + 1}`, style: { gridColumn: i + 2, gridRow: s === 'nala' ? 2 : 3 } }, isiKartu(deret[s][i]));
    sel[s][i] = onKartu ? onTap(b, () => onKartu(s, i)) : b;
    return sel[s][i];
  }
  kisi.append(...kolom, el('b', { class: 'tri-nama nala' }, 'Nala'), el('b', { class: 'tri-nama tegar' }, 'Tegar'),
    ...nala.map((_, i) => el('b', { class: 'tri-ketuk', style: { gridColumn: i + 2, gridRow: 1 } }, i + 1)),
    ...nala.map((_, i) => kartuGerak('nala', i)), ...nala.map((_, i) => kartuGerak('tegar', i)));
  const tampil = (s, g) => penari[s].replaceChildren(gb(`${s}-${g ?? 'diam'}`));
  return {
    deret, sel, kolom,
    node: el('div', { class: 'tri-papan' }, el('div', { class: 'tri-panggung' }, penari.nala, penari.tegar), kisi),
    atur(s, i, g) { deret[s][i] = g; const lama = sel[s][i]; lama.replaceWith(kartuGerak(s, i)); },
    menari(ctx, done) {
      langkah(kisi, nala.length, TEMPO, (i) => {
        kolom.forEach((k, j) => k.classList.toggle('nyala', j === i));
        for (const s of ['nala', 'tegar']) tampil(s, deret[s][i]);
        ctx.sound.dug();
        if (deret.nala[i] === 'tos' && deret.tegar[i] === 'tos') ctx.sound.clap();
      }, () => { kolom.forEach((k) => k.classList.remove('nyala')); tampil('nala'); tampil('tegar'); done?.(); });
    },
  };
}

function tombolMulai(p, ctx, sesudah) {
  let sibuk = false;
  const b = button('▶ Mulai', () => { if (sibuk) return; sibuk = true; b.disabled = true; p.menari(ctx, () => { sibuk = false; b.disabled = false; sesudah?.(); }); }, 'primary');
  return b;
}

function sama(pilih) {
  return (wrap, ctx, next) => {
    const { nala, tegar, gerak, ke } = pilih(ctx);
    const pesan = kabar();
    const p = panggung(nala, tegar);
    const teks = tanya('Ketuk "Mulai", lalu lihat Nala dan Tegar menari bersamaan. Kolom yang menyala menunjukkan ketukannya.');
    const bawah = el('div', { class: 'tri-bawah' });
    const mulai = tombolMulai(p, ctx, () => {
      if (bawah.childElementCount) return;
      teks.textContent = `Pada ketukan ke berapa Nala dan Tegar sama-sama ${KERJA[gerak]}? Ketuk angkanya.`;
      bawah.append(pilihAngka(nala.map((_, i) => i + 1), ke, {
        benar() { p.kolom[ke - 1].classList.add('sama'); pesan.ok(`Benar. Pada ketukan ${ke}, keduanya ${KERJA[gerak]}.`); next(2200); },
        salah(n) { ctx.mistake(); pesan.salah(`Pada ketukan ${n}, Nala ${KERJA[nala[n - 1]]} dan Tegar ${KERJA[tegar[n - 1]]}.`); },
      }));
    });
    wrap.append(teks, p.node, mulai, bawah, pesan.node);
  };
}

function lengkapi(wrap, ctx, next) {
  const pesan = kabar();
  const p = panggung(['tepuk', 'putar', 'tos', 'lompat'], ['lompat', 'tepuk', null, 'putar']);
  let selesai = false;
  wrap.append(tanya('Tos memerlukan dua tangan yang bertemu. Kartu apa yang harus ditaruh di kotak kosong Tegar? Ketuk kartunya.'), p.node,
    el('div', { class: 'pk-baris' }, ['tepuk', 'tos', 'lompat'].map((g) => kartu(el('span', { class: 'tri-ikon' }, GERAK[g][0]), GERAK[g][1], (b) => {
      if (selesai) return;
      if (g !== 'tos') { ctx.mistake(); b.disabled = true; shake(b); pesan.salah('Lihat kartu Nala di atas kotak kosong itu. Nala melakukan tos pada ketukan 3.'); return; }
      selesai = true;
      b.classList.add('benar');
      p.atur('tegar', 2, 'tos');
      pesan.info('Kartunya sudah lengkap. Lihat tarian mereka!');
      p.menari(ctx, () => { p.kolom[2].classList.add('sama'); pesan.ok('Benar. Tangan Nala dan Tegar bertemu pada ketukan 3.'); next(2200); });
    }))), pesan.node);
}

// Move Tegar's high five to the beat of Nala's.
function perbaiki(pilih) {
  return (wrap, ctx, next) => {
    const { nala, tegar } = pilih(ctx);
    const tuju = nala.indexOf('tos');
    const pesan = kabar();
    let bisa = false;
    const teks = tanya('Ketuk "Mulai" dan lihat tarian ini. Apakah tangan Nala dan Tegar bertemu saat tos?');
    const p = panggung(nala, tegar, { onKartu(s, i) {
      if (!bisa) { pesan.info('Lihat dulu tariannya. Ketuk "Mulai".'); return; }
      const dari = p.deret.tegar.indexOf('tos');
      if (i !== tuju) { ctx.mistake(); shake(p.sel[s][i]); pesan.salah(`Pada ketukan ${i + 1}, Nala ${KERJA[nala[i]]}, bukan melakukan tos.`); return; }
      bisa = false;
      mulai.remove();
      const ganti = p.deret.tegar[tuju];
      p.atur('tegar', tuju, 'tos');
      p.atur('tegar', dari, ganti);
      pesan.info('Kartu tos Tegar sudah dipindahkan. Lihat tariannya lagi!');
      p.menari(ctx, () => { p.kolom[tuju].classList.add('sama'); pesan.ok(`Benar. Tos mereka bertemu pada ketukan ${tuju + 1}.`); next(2200); });
    } });
    const mulai = tombolMulai(p, ctx, () => {
      bisa = true;
      teks.textContent = 'Tos mereka belum bertemu. Pada ketukan ke berapa Tegar harus melakukan tos? Ketuk kartu Tegar pada ketukan itu.';
    });
    wrap.append(teks, p.node, mulai, pesan.node);
  };
}

function tarianAcak(ctx, tanpaTos) {
  const g = tanpaTos ? ['tepuk', 'lompat', 'putar'] : ['tepuk', 'lompat', 'putar', 'tos'];
  if (!tanpaTos) {
    for (;;) { const nala = ctx.rand.shuffle(g), tegar = ctx.rand.shuffle(g); if (nala.indexOf('tos') !== tegar.indexOf('tos')) return { nala, tegar }; }
  }
  for (;;) {
    const nala = Array.from({ length: 5 }, () => ctx.rand.pick(g)), tegar = Array.from({ length: 5 }, () => ctx.rand.pick(g));
    const s = nala.flatMap((x, i) => (x === tegar[i] ? [i] : []));
    if (s.length === 1 && s[0] > 0 && new Set(nala).size === 3) return { nala, tegar, gerak: nala[s[0]], ke: s[0] + 1 };
  }
}

// Both teams fill their own row at the same time; the screen then marks the
// beats where the two dancers move alike.
function duaTarian(root, ctx) {
  const wrap = el('div', { class: 'act pk menari-berdua dua-tim' });
  root.append(wrap);
  const N = 4;
  let tarian = 0;
  function mulaiBaru() {
    tarian++;
    const pesan = kabar();
    let jalan = false;
    const hapus = (s, i) => { if (!jalan) { p.atur(s, i, null); cek(); } };
    const p = panggung(Array(N).fill(null), Array(N).fill(null), { onKartu: hapus });
    const main = button('▶ Mulai', () => {
      if (jalan || main.disabled) return;
      jalan = true;
      main.hidden = true;
      p.menari(ctx, () => {
        const cocok = p.kolom.filter((k, i) => { const x = p.deret.nala[i] === p.deret.tegar[i]; k.classList.toggle('sama', x); return x; }).length;
        const lepas = p.deret.nala.some((g, i) => (g === 'tos') !== (p.deret.tegar[i] === 'tos'));
        (cocok ? ctx.sound.win : ctx.sound.bad)();
        const teks = cocok ? `Gerakan kedua penari sama pada ${cocok} ketukan.` : 'Belum ada gerakan yang sama.';
        pesan[cocok ? 'ok' : 'info'](`${teks}${lepas ? ' Ada tos yang belum bertemu.' : ''}`);
        wrap.append(el('div', { class: 'row' }, button('Perbaiki tarian ini', (e) => { e.currentTarget.parentNode.remove(); p.kolom.forEach((k) => k.classList.remove('sama')); pesan.hapus(); jalan = false; main.hidden = false; }), button('Buat tarian baru', mulaiBaru, 'primary')));
      });
    }, 'primary');
    const cek = () => { main.disabled = [...p.deret.nala, ...p.deret.tegar].some((x) => !x); };
    const sisi = (s, judul) => el('div', { class: `tri-tim ${s}` }, el('b', null, judul), el('div', { class: 'pk-baris' }, Object.keys(GERAK).map((g) => kartu(el('span', { class: 'tri-ikon' }, GERAK[g][0]), GERAK[g][1], () => {
      const i = p.deret[s].indexOf(null);
      if (jalan || i < 0) return;
      ctx.sound.tap();
      p.atur(s, i, g);
      cek();
    }))));
    cek();
    wrap.replaceChildren(tanya(tarian === 1 ? 'Setiap tim menyusun empat kartu untuk penarinya. Usahakan gerakan kedua penari sama pada beberapa ketukan. Ketuk kartu di deret untuk menghapusnya.' : 'Susun tarian baru bersama-sama. Buat lebih banyak gerakan yang sama.'),
      el('div', { class: 'tri-dua' }, sisi('nala', 'Tim 1 untuk Nala'), p.node, sisi('tegar', 'Tim 2 untuk Tegar')), main, pesan.node);
  }
  mulaiBaru();
}

export default {
  id: 'paud-33-menari-berdua',
  title: 'Menari Berdua',
  topic: 'Dua program bersamaan',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '💃',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak membaca dua deret kartu yang dijalankan bersamaan dan menemukan ketukan saat gerakannya bertemu.',
  extraModes: [
    { id: 'tarian', icon: '🤝', label: 'Tarian Dua Tim', desc: 'Setiap tim menyusun kartu untuk satu penari. Setelah itu, kedua penari menari bersamaan dan layar menandai gerakan yang sama.', create: duaTarian },
  ],
  create: ronde('menari-berdua', [
    sama(() => ({ nala: ['tepuk', 'lompat', 'putar', 'lompat'], tegar: ['putar', 'tepuk', 'tepuk', 'lompat'], gerak: 'lompat', ke: 4 })),
    lengkapi,
    perbaiki(() => ({ nala: ['putar', 'tos', 'tepuk', 'lompat'], tegar: ['tepuk', 'lompat', 'putar', 'tos'] })),
    sama((ctx) => tarianAcak(ctx, true)),
    perbaiki((ctx) => tarianAcak(ctx)),
  ]),
};
