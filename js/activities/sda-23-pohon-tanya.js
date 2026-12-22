// Pohon Tanya Daun — SD Awal (7–9 tahun), pohon keputusan.
// Follow a yes/no tree to name leaves, add a question for an unknown leaf, then
// build a tree for six classroom objects.

import { beruntun, button, dnd, duaTim, el, gb, kabar, onTap, ronde, shake, tanya, tombol } from './sda-kit.js';

// A tree node is a name (leaf) or [question, yes, no, hint for yes, hint for no].
const DAUN = ['Apakah daunnya terbagi seperti jari tangan?',
  ['Apakah tepi setiap jarinya berlekuk-lekuk?', 'pepaya', 'singkong'],
  ['Apakah daunnya lebih panjang daripada penggaris 30 cm?', ['Apakah daunnya sempit seperti pita?', 'pandan', 'pisang'], ['Apakah tepinya bergerigi?', 'kembang sepatu', 'sirih']]];
const BENDA = ['Apakah bendanya panjang dan lurus seperti tongkat?',
  ['Apakah bendanya memiliki angka?', 'penggaris', ['Apakah bendanya terbungkus kayu?', 'pensil', 'krayon']],
  ['Apakah bendanya dapat memotong?', 'gunting', ['Apakah bendanya terbuat dari kertas?', 'buku', 'penghapus']]];
const KARTU = { singkong: ['A', 15], pandan: ['B', 60], 'kembang sepatu': ['C', 8], pepaya: ['D', 50], sirih: ['E', 12], pisang: ['F', 200], 'jambu biji': ['G', 10] };
const EMOJI = { pensil: '✏️', krayon: '🖍️', buku: '📕', penggaris: '📏', gunting: '✂️' };

const nama = (x) => typeof x === 'string';
const jalur = (pohon, target, pre = []) => (nama(pohon) ? (pohon === target ? pre : null) : jalur(pohon[1], target, [...pre, 1]) ?? jalur(pohon[2], target, [...pre, 0]));
const di = (pohon, p) => p.reduce((t, j) => t[j ? 1 : 2], pohon);
const gambarDaun = (d) => gb(`daun-${d.replace(' ', '-')}`);
const gambarBenda = (b) => (EMOJI[b] ? el('span', { class: 'pht-emoji' }, EMOJI[b]) : gb('penghapus'));
const kartuDaun = (d, bernama) => el('div', { class: 'pht-daun' }, el('i', { class: 'pk-nomor' }, KARTU[d][0]), gambarDaun(d), el('b', null, bernama ? `daun ${d}` : `panjang ${KARTU[d][1]} cm`));

// The drawn tree. nyala(path) lights the branches of the answers so far.
function pohon(akar, gambar) {
  const simpul = {};
  const buat = (t, p) => {
    const kepala = el('div', { class: nama(t) ? 'pht-nama' : 'pht-tanya' }, nama(t) ? [gambar?.(t), el('b', null, t)] : t[0]);
    const node = el('div', { class: 'pht-simpul' }, kepala, nama(t) ? null : el('div', { class: 'pht-anak' }, [1, 0].map((j) => el('div', { class: `pht-cabang ${j ? 'ya' : 'tidak'}` }, el('b', null, j ? 'ya' : 'tidak'), buat(t[j ? 1 : 2], [...p, j])))));
    simpul[p.join('')] = kepala;
    return node;
  };
  const node = el('div', { class: 'pht-pohon' }, buat(akar, []));
  return { node, nyala(p) { Object.entries(simpul).forEach(([k, n]) => { const kini = p.join(''); n.classList.toggle('nyala', k === kini); n.classList.toggle('lewat', k !== kini && kini.startsWith(k)); n.parentNode.parentNode.classList.toggle('dilalui', kini.startsWith(k)); }); } };
}

// Asks the questions of a tree about one thing. `target` gives the right answers.
function telusuri(ctx, { akar, t, p, tombolYa, pesan, target, salah, selesai }) {
  let path = [];
  const benar = target && jalur(akar, target);
  const tampil = () => {
    t.nyala(path);
    const kini = di(akar, path);
    p.textContent = nama(kini) ? '' : `${kini[0]} Ketuk ya atau tidak.`;
    if (nama(kini)) selesai(kini, path.length);
  };
  tombolYa.replaceChildren(...[1, 0].map((j) => {
    const b = button(j ? 'Ya' : 'Tidak', () => {
      if (nama(di(akar, path))) return;
      if (benar && benar[path.length] !== j) { ctx.mistake?.(); ctx.sound.bad(); shake(b); pesan.salah(salah(di(akar, path)[0], !j)); return; }
      path = [...path, j];
      pesan.hapus();
      ctx.sound.tap();
      tampil();
    }, j ? 'pht-ya' : 'pht-tidak');
    return b;
  }));
  tampil();
}

const PETUNJUK = {
  [DAUN[0]]: ['Daun ini terbagi seperti jari tangan.', 'Daun ini hanya satu lembar dan tidak terbagi.'],
  [DAUN[1][0]]: ['Tepi jari-jarinya berlekuk-lekuk.', 'Tepi jari-jarinya rata.'],
  [DAUN[2][0]]: (d) => `Panjang daun ini ${KARTU[d][1]} cm. Bandingkan dengan 30 cm.`,
  [DAUN[2][1][0]]: ['Daun ini sempit dan memanjang seperti pita.', 'Daun ini lebar, tidak seperti pita.'],
  [DAUN[2][2][0]]: ['Tepi daun ini bergerigi seperti gergaji.', 'Tepi daun ini rata, tidak bergerigi.'],
};
const salahDaun = (d) => (q, ya) => { const x = PETUNJUK[q]; return `Lihat lagi gambarnya. ${typeof x === 'function' ? x(d) : x[ya ? 0 : 1]}`; };

const kenali = (daftar, akhir) => (wrap, ctx, next) => {
  const pesan = kabar(), p = tanya(''), ya = el('div', { class: 'pk-baris' }), kartu = el('div', { class: 'pht-kartu' });
  const t = pohon(DAUN);
  let i = 0;
  const mulai = () => {
    const d = daftar[i];
    kartu.replaceChildren(kartuDaun(d));
    telusuri(ctx, { akar: DAUN, t, p, tombolYa: ya, pesan, target: d, salah: salahDaun(d), selesai(x, n) {
      kartu.replaceChildren(kartuDaun(d, true));
      p.textContent = `Daun ${KARTU[d][0]} adalah daun ${x}.`;
      pesan.ok(`Namanya ditemukan dengan ${n} pertanyaan.`);
      ya.replaceChildren();
      ctx.sound.good();
      if (++i < daftar.length) { setTimeout(() => { if (kartu.isConnected) { pesan.hapus(); mulai(); } }, 2200); return; }
      if (!akhir) { next(2600); return; }
      setTimeout(() => { if (!kartu.isConnected) return; wrap.replaceChildren(); t.nyala([]); beruntun(wrap, ctx, t.node, akhir, () => next(2800)); }, 2200);
    } });
  };
  mulai();
  wrap.append(p, el('div', { class: 'pht-papan' }, el('div', { class: 'pk-sisi' }, kartu, ya), t.node), pesan.node);
};

function daunBaru(wrap, ctx, next) {
  const pesan = kabar(), p = tanya(''), ya = el('div', { class: 'pk-baris' }), kartu = el('div', { class: 'pht-kartu' }, kartuDaun('jambu biji'));
  const t = pohon(DAUN);
  const SOAL = 'Apakah bentuknya seperti hati?';
  telusuri(ctx, { akar: DAUN, t, p, tombolYa: ya, pesan, target: 'sirih', salah: salahDaun('jambu biji'), selesai() {
    ctx.sound.good();
    ya.replaceChildren();
    p.textContent = 'Menurut pohon tanya, daun G adalah daun sirih. Padahal, daun G adalah daun jambu biji! Pertanyaan apa yang dapat membedakan kedua daun itu? Ketuk pertanyaannya.';
    kartu.replaceChildren(kartuDaun('sirih', true), kartuDaun('jambu biji', true));
    ya.className = 'sd-opsi panjang';
    ya.append(...ctx.rand.shuffle([[SOAL], ['Apakah daunnya berwarna hijau?', 'Kedua daun itu berwarna hijau, jadi jawabannya sama.'], ['Apakah tepinya bergerigi?', 'Tepi kedua daun itu rata, jadi jawabannya sama.']]).map(([q, salah]) => tombol(null, q, (b) => {
      if (salah) { b.disabled = true; ctx.mistake(); shake(b); pesan.salah(salah); return; }
      ya.replaceChildren();
      p.textContent = 'Sekarang pohon tanya mengenal tujuh daun.';
      const baru = structuredClone(DAUN);
      baru[2][2][2] = [SOAL, 'sirih', 'jambu biji'];
      const t2 = pohon(baru);
      t.node.replaceWith(t2.node);
      t2.nyala([0, 0, 0, 0]);
      pesan.ok('Benar. Jawabannya ya untuk daun sirih dan tidak untuk daun jambu biji.');
      next(4000);
    })));
  } });
  wrap.append(p, el('div', { class: 'pht-papan' }, el('div', { class: 'pk-sisi' }, kartu, ya), t.node), pesan.node);
}

// Which objects answer yes. null means the question has no clear answer.
const CEK = {
  'Apakah bendanya memiliki angka?': ['penggaris'],
  'Apakah bendanya terbungkus kayu?': ['pensil'],
  'Apakah bendanya dapat memotong?': ['gunting'],
  'Apakah bendanya terbuat dari kertas?': ['buku'],
  'Apakah bendanya ada di kelas?': ['pensil', 'krayon', 'penggaris', 'buku', 'gunting', 'penghapus'],
  'Apakah bendanya bagus?': null,
};

function buatPohon(wrap, ctx, next) {
  const pesan = kabar();
  const p = tanya(`Pertanyaan pertama adalah "${BENDA[0]}" Seret setiap benda ke cabang ya atau tidak.`);
  let sisa = 6;
  const cabang = (j) => el('div', { class: `pht-kelompok ${j ? 'ya' : 'tidak'}`, 'data-drop': j }, el('b', null, j ? 'Ya' : 'Tidak'), el('div', { class: 'pht-benda-isi' }));
  const kiri = cabang(1), kanan = cabang(0);
  const benda = (b) => el('div', { class: 'pht-benda', 'data-drag': '', 'data-b': b }, gambarBenda(b), el('b', null, b));
  const tray = el('div', { class: 'pht-benda-isi tray' }, ctx.rand.shuffle(['pensil', 'krayon', 'penggaris', 'buku', 'gunting', 'penghapus']).map(benda));
  const papan = el('div', { class: 'pht-buat' }, tray, el('div', { class: 'pht-tanya akar' }, BENDA[0]), el('div', { class: 'pht-dua' }, kiri, kanan));
  dnd(papan, (item, target) => {
    const b = item.dataset.b, ya = jalur(BENDA, b)[0];
    if (Number(target.dataset.drop) !== ya) { ctx.mistake(); shake(item); pesan.salah(`Benda itu ${b}. ${ya ? 'Bentuknya panjang dan lurus.' : 'Bentuknya tidak panjang dan lurus seperti tongkat.'}`); return; }
    item.classList.add('locked');
    target.querySelector('.pht-benda-isi').append(item);
    ctx.sound.tap();
    pesan.hapus();
    if (--sisa) return;
    pesan.ok('Pertanyaan pertama membagi enam benda menjadi tiga dan tiga.');
    ctx.sound.good();
    setTimeout(() => { if (tray.isConnected) bagi([[kiri, ['pensil', 'krayon', 'penggaris']], [kanan, ['buku', 'gunting', 'penghapus']]]); }, 1800);
  });
  // Split each group with a question until every object stands alone.
  function bagi(antre) {
    if (!antre.length) {
      tray.replaceChildren();
      p.textContent = 'Pohon tanyamu sudah selesai!';
      pesan.ok('Setiap benda dapat ditemukan dengan 2 atau 3 pertanyaan.');
      next(3200);
      return;
    }
    const [[tempat, grup], ...lain] = antre;
    papan.querySelectorAll('.pht-kelompok').forEach((k) => k.classList.toggle('nyala', k === tempat));
    p.textContent = `Ketuk pertanyaan yang dapat membagi ${grup.length === 3 ? grup.slice(0, 2).join(', ') + ', dan ' + grup[2] : grup.join(' dan ')}.`;
    tray.className = 'sd-opsi pht-daftar';
    tray.replaceChildren(...Object.entries(CEK).map(([q, ya]) => tombol(null, q, (b) => {
      const a = ya && grup.filter((x) => ya.includes(x)), c = ya && grup.filter((x) => !ya.includes(x));
      if (!ya || !a.length || !c.length) {
        b.disabled = true;
        ctx.mistake();
        shake(b);
        pesan.salah(!ya ? 'Setiap orang bisa menjawab berbeda, jadi pertanyaan itu tidak jelas.' : `Jawabannya ${a.length ? 'ya' : 'tidak'} untuk semua benda di kelompok ini, jadi bendanya tidak terbagi.`);
        return;
      }
      ctx.sound.good();
      pesan.ok('Benar. Pertanyaan itu membagi kelompoknya.');
      const isi = (g) => el('div', { class: 'pht-kelompok kecil' }, el('div', { class: 'pht-benda-isi' }, g.map((x) => { const n = benda(x); n.classList.add('locked'); return n; })));
      const na = isi(a), nc = isi(c);
      na.classList.add('ya'); nc.classList.add('tidak');
      na.prepend(el('b', null, 'Ya')); nc.prepend(el('b', null, 'Tidak'));
      tempat.querySelector('.pht-benda-isi').replaceWith(el('div', { class: 'pht-bagian' }, el('div', { class: 'pht-tanya' }, q), el('div', { class: 'pht-dua' }, na, nc)));
      bagi([...[[na, a], [nc, c]].filter(([, g]) => g.length > 1), ...lain]);
    })));
  }
  wrap.append(p, papan, pesan.node);
}

function ujiPohon(wrap, ctx, next) {
  const pesan = kabar(), t = pohon(BENDA, gambarBenda);
  const soal = ctx.rand.shuffle(['pensil', 'krayon', 'penggaris', 'buku', 'gunting', 'penghapus']).slice(0, 3);
  const p = tanya(''), jawab = el('div', { class: 'pht-jawab' });
  let i = 0;
  const mulai = () => {
    const path = jalur(BENDA, soal[i]);
    p.textContent = `Teman ${i + 1} memilih satu benda rahasia. Ikuti jawabannya di pohon tanya, lalu ketuk nama bendanya.`;
    jawab.replaceChildren(...path.map((j, k) => el('span', { class: j ? 'ya' : 'tidak' }, `${k + 1}. ${j ? 'ya' : 'tidak'}`)));
  };
  for (const n of t.node.querySelectorAll('.pht-nama')) onTap(n, () => {
    if (i >= soal.length || pesan.node.classList.contains('kunci')) return;
    const x = n.textContent.replace(/[^a-z]/g, '');
    if (x !== soal[i]) { ctx.mistake(); shake(n); pesan.salah(`Mulai lagi dari pertanyaan paling atas. Jawaban pertamanya ${jalur(BENDA, soal[i])[0] ? 'ya' : 'tidak'}.`); return; }
    t.nyala(jalur(BENDA, soal[i]));
    pesan.ok(`Benar. Benda rahasianya adalah ${x}.`);
    i++;
    if (i === soal.length) { next(2600); return; }
    ctx.sound.good();
    setTimeout(() => { if (p.isConnected) { t.nyala(['x']); pesan.hapus(); mulai(); } }, 1900);
  });
  t.node.classList.add('ketuk');
  mulai();
  wrap.append(p, jawab, t.node, pesan.node);
}

const tebakBenda = duaTim('pohon-tanya', {
  sembunyi(wrap, t) {
    wrap.append(tanya(`${t.a}, ketuk satu benda rahasia. ${t.b} tidak boleh melihat layar.`), el('div', { class: 'pht-benda-isi besar' }, Object.keys({ ...EMOJI, penghapus: 1 }).map((b) => onTap(el('button', { class: 'pk-kartu', type: 'button' }, gambarBenda(b), el('b', null, b)), () => t.siap(b)))));
  },
  tebak(wrap, t) {
    const pesan = kabar(), p = tanya(''), ya = el('div', { class: 'pk-baris' }), tr = pohon(BENDA, gambarBenda);
    wrap.append(p, el('p', { class: 'pht-aturan' }, `${t.b} membacakan pertanyaannya. ${t.a} menjawab ya atau tidak dengan suara keras. ${t.b} mengetuk jawaban itu.`), ya, tr.node, pesan.node);
    telusuri(t.ctx, { akar: BENDA, t: tr, p, tombolYa: ya, pesan, selesai(x, n) {
      ya.remove();
      wrap.querySelector('.pht-aturan').remove();
      const cocok = x === t.rahasia;
      t.selesai(cocok ? 2 : 0, cocok ? `Benda rahasianya adalah ${x}, dan ditemukan dengan ${n} pertanyaan.` : `Pohon tanya sampai di ${x}, padahal benda rahasianya ${t.rahasia}. Ada jawaban yang keliru.`);
    } });
  },
});

export default {
  id: 'sda-23-pohon-tanya',
  title: 'Pohon Tanya Daun',
  topic: 'Pohon keputusan',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🍃',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak mengikuti pohon tanya dengan jawaban ya atau tidak untuk mengenali daun, lalu membuat pohon tanya sendiri.',
  extraModes: [{ id: 'benda', icon: '✏️', label: 'Tebak Benda Kelas', desc: 'Satu tim memilih benda rahasia, lalu tim lain menemukannya dengan pohon tanya.', create: tebakBenda }],
  create: ronde('pohon-tanya', [kenali(['singkong', 'pisang']), kenali(['kembang sepatu', 'pandan', 'pepaya'], [
    { teks: 'Daun singkong ditemukan dengan berapa pertanyaan? Hitung di pohon tanya.', opsi: [1, 2, 3], benar: 2, salah: 'Mulai dari pertanyaan paling atas, lalu ikuti cabangnya sampai singkong.', ok: 'Benar, yaitu 2 pertanyaan.' },
    { teks: 'Pohon tanya ini mengenal 6 daun. Paling banyak berapa pertanyaan yang diperlukan untuk setiap daun?', opsi: [2, 3, 6], benar: 3, salah: 'Cari jalur yang paling panjang, lalu hitung pertanyaannya.', ok: 'Benar. Setiap pertanyaan membagi daun yang tersisa menjadi dua kelompok.' },
  ]), daunBaru, buatPohon, ujiPohon]),
};
