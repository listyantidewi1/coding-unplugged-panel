// Suit Gajah, Orang, Semut — SD Lanjut (10–12 tahun), percabangan dan tabel keputusan.
// Every referee program is run on all nine cases, so gaps and wide rules show up.

import { button, dua, el, kabar, kolom, langkah, lengkapi, lubang, onTap, program, ronde, shake, tabel, tahap, tanya, uji } from './sdl-kit.js';

const PIL = { gajah: '🐘', orang: '🧍', semut: '🐜' }, P = Object.keys(PIL);
const JARI = { gajah: '👍', orang: '☝️', semut: '🤙' };
const BARU = { harimau: '🐯', kambing: '🐐', rumput: '🌿' };
const MENANG = { gajah: 'orang', orang: 'semut', semut: 'gajah' };
const benar = (z, a) => (z === a ? 'seri' : MENANG[z] === a ? 'Zidan' : 'Alya');
const gbr = (k, d = PIL) => el('span', { class: 'sut-pil' }, el('i', null, d[k]), el('small', null, k));

// Rules are [text, matches(z, a), result]; the first match decides.
const R = {
  seri: ['JIKA {Zidan = Alya} MAKA {SERI}', (z, a) => z === a, 'seri'],
  go: ['JIKA {Zidan = gajah} DAN {Alya = orang} MAKA {ZIDAN MENANG}', (z, a) => z === 'gajah' && a === 'orang', 'Zidan'],
  os: ['JIKA {Zidan = orang} DAN {Alya = semut} MAKA {ZIDAN MENANG}', (z, a) => z === 'orang' && a === 'semut', 'Zidan'],
  sg: ['JIKA {Zidan = semut} DAN {Alya = gajah} MAKA {ZIDAN MENANG}', (z, a) => z === 'semut' && a === 'gajah', 'Zidan'],
  lain: ['SELAIN ITU {ALYA MENANG}', () => true, 'Alya'],
  luas: ['JIKA {Zidan = gajah} MAKA {ZIDAN MENANG}', (z) => z === 'gajah', 'Zidan'],
  gs: ['JIKA {Zidan = gajah} DAN {Alya = semut} MAKA {ZIDAN MENANG}', (z, a) => z === 'gajah' && a === 'semut', 'Zidan'],
};
const wasit = (aturan, z, a) => { const i = aturan.findIndex((r) => R[r][1](z, a)); return { i, hasil: i < 0 ? 'diam' : R[aturan[i]][2] }; };
const kodeWasit = (aturan, judul) => program(aturan.map((r) => `${r === 'lain' ? 'a' : 'm'}|${R[r][0]}`), { judul });
const kisi = (isi, { d = PIL, kiri = 'Zidan', atas = 'Alya' } = {}) => { const k = Object.keys(d); return tabel([el('small', null, `${kiri} ↓  ${atas} →`), ...k.map((x) => gbr(x, d))], k.map((z) => [gbr(z, d), ...k.map((a) => isi(z, a))]), 'sut-kisi'); };
const kunciKisi = (f, d = PIL) => Object.fromEntries(Object.keys(d).flatMap((z) => Object.keys(d).map((a) => [`${z}-${a}`, f(z, a)])));
const aturanSuit = () => el('p', { class: 'sut-aturan' }, ...P.map((k) => el('span', null, `${PIL[k]} ${k} menang atas ${PIL[MENANG[k]]} ${MENANG[k]}`)));

const RONDE = [['gajah', 'orang'], ['semut', 'semut'], ['orang', 'gajah'], ['semut', 'gajah'], ['gajah', 'semut']];
const ZIDAN = ['seri', 'go', 'os', 'sg'];

// Runs a program on all nine cases and marks each cell.
function ujiSembilan(aturan, t, p, sound, done) {
  langkah(t.node, 9, 420, (n) => {
    const z = P[Math.floor(n / 3)], a = P[n % 3], { i, hasil } = wasit(aturan, z, a);
    p?.nyala(i);
    const s = t.sel[Math.floor(n / 3)][n % 3 + 1];
    s.textContent = hasil === 'diam' ? '?' : hasil;
    s.className = hasil === benar(z, a) ? 'betul' : 'galat';
    if (hasil === benar(z, a)) sound.tap(); else sound.bad();
  }, () => { p?.nyala(-1); done(); });
}

// Arrange rule cards into a referee program and test the nine cases.
function susunWasit({ teks, awal = [], kartu, maks, ctx, onCoba }) {
  const isi = awal.slice(), wadah = el('div'), pesan = kabar();
  const t = kisi(() => '');
  let sibuk = false, p;
  const palet = el('div', { class: 'sl-palet sut-palet' }, kartu.map((k) => el('span', { 'data-k': k }, program([`${k === 'lain' ? 'a' : 'm'}|${R[k][0]}`], { nomor: false }).node)));
  palet.querySelectorAll('[data-k]').forEach((s) => onTap(s, () => { if (sibuk) return; if (isi.length >= maks || isi.includes(s.dataset.k)) { shake(s); return; } isi.push(s.dataset.k); ctx.sound.tap(); gambar(); }));
  function gambar() {
    p = kodeWasit(isi, 'Program wasit');
    p.baris.forEach((b, i) => { b.classList.add('hapus'); onTap(b, () => { if (sibuk) return; isi.splice(i, 1); ctx.sound.tap(); gambar(); }); });
    if (!isi.length) p.node.append(el('small', null, 'Ketuk kartu aturan untuk menaruhnya di sini.'));
    wadah.replaceChildren(p.node);
    palet.querySelectorAll('[data-k]').forEach((s) => s.classList.toggle('sut-pakai', isi.includes(s.dataset.k)));
    t.sel.forEach((b) => b.slice(1).forEach((s) => { s.textContent = ''; s.className = ''; }));
    b.disabled = !isi.length;
  }
  const b = button('▶ Uji sembilan kemungkinan', () => {
    if (sibuk) return;
    sibuk = true; b.disabled = true; pesan.hapus();
    ujiSembilan(isi, t, p, ctx.sound, () => { sibuk = false; b.disabled = false; const s = P.flatMap((z) => P.map((a) => [wasit(isi, z, a).hasil, benar(z, a)])); onCoba({ isi, diam: s.filter((x) => x[0] === 'diam').length, keliru: s.filter((x) => x[0] !== 'diam' && x[0] !== x[1]).length, pesan, selesai() { sibuk = true; b.remove(); palet.remove(); } }); });
  }, 'primary');
  gambar();
  return [tanya(teks), dua(kolom(wadah, palet), t.node), b, pesan.node];
}
const susun = (o) => (wrap, ctx, next) => wrap.append(...susunWasit({ ...o, ctx, onCoba: ({ diam, keliru, pesan, selesai }) => {
  if (!diam && !keliru) { selesai(); pesan.ok(o.ok); next(3000); return; }
  ctx.mistake();
  pesan.salah(diam ? `Program diam pada ${diam} kemungkinan yang ditandai "?". Tambahkan aturan untuk kemungkinan itu.` : `Ada ${keliru} kotak yang hasilnya keliru. Aturan yang di atas selalu diperiksa lebih dulu, jadi perhatikan urutannya.`);
} }));

// Suit against the screen: the child predicts what the referee program says.
function mainSuit(wrap, ctx, next) {
  const A = ['seri', 'go', 'os', 'sg', 'lain'], p = kodeWasit(A, 'Program Zidan yang sudah lengkap'), pesan = kabar();
  const t = tabel(['Ronde', 'Pilihanmu', 'Pilihan layar', 'Aturan', 'Hasil'], [1, 2, 3].map((i) => [i, '', '', '', '']), 'kecil'), opsi = el('div', { class: 'sd-opsi' }), q = tanya('');
  let r = 0;
  function pilih() {
    if (!wrap.isConnected) return;
    pesan.hapus(); p.nyala(-1);
    q.textContent = `Ronde ${r + 1}. Kamu bermain sebagai Zidan melawan layar. Pilih gajah, orang, atau semut.`;
    opsi.replaceChildren(...P.map((k) => button(`${PIL[k]} ${k}`, () => {
      const a = ctx.rand.pick(P), { i, hasil } = wasit(A, k, a);
      ctx.sound.tap();
      t.isi(r, 1, k); t.isi(r, 2, a);
      q.textContent = `Kamu memilih ${k}, dan layar memilih ${a}. Aturan nomor berapa yang cocok lebih dulu?`;
      let salah = false;
      opsi.replaceChildren(...[1, 2, 3, 4, 5].map((n) => { const b = button(n, () => {
        if (b.disabled) return;
        if (n !== i + 1) { b.disabled = true; shake(b); if (!salah) ctx.mistake(); salah = true; pesan.salah('Periksa aturan satu per satu dari atas. Berhentilah pada aturan pertama yang cocok.'); return; }
        t.isi(r, 3, n); t.isi(r, 4, hasil === 'seri' ? 'seri' : `${hasil} menang`);
        p.nyala(i);
        opsi.replaceChildren();
        pesan.ok(`Benar. Aturan ${n} cocok, jadi hasilnya ${hasil === 'seri' ? 'seri' : hasil === 'Zidan' ? 'Zidan menang' : 'Alya menang'}.`);
        if (++r === 3) { next(2800); return; }
        ctx.sound.good();
        setTimeout(pilih, 2300);
      }); return b; }));
    })));
  }
  wrap.append(q, dua(p.node, t.node), opsi, pesan.node);
  pilih();
}

// Extra mode: two teams choose secretly one after another; one team's program judges.
function suitBerprogram(root, ctx) {
  const wrap = el('div', { class: 'act pk sl suit dua-tim' });
  root.append(wrap);
  const skor = [0, 0];
  let pemilik = 0;
  const papan = () => el('p', { class: 'pk-skor' }, el('span', null, `Tim 1: ${skor[0]} poin`), el('span', null, `Tim 2: ${skor[1]} poin`));
  function tulis() {
    wrap.replaceChildren(...susunWasit({ teks: `Tim ${pemilik + 1} menulis program wasit. Zidan mewakili Tim 1, dan Alya mewakili Tim 2. Uji programnya, lalu mulai bermain.`, kartu: ['lain', 'gs', 'sg', 'seri', 'luas', 'os', 'go'], maks: 6, ctx, onCoba: ({ isi, diam, keliru, pesan }) => {
      pesan.info(diam || keliru ? `Program diam pada ${diam} kemungkinan dan keliru pada ${keliru} kemungkinan. Kalian boleh memperbaikinya dulu.` : 'Program itu benar untuk kesembilan kemungkinan.');
      wrap.querySelector('.sut-main')?.remove();
      wrap.append(button('Pakai program ini dan mulai bermain', () => main(isi.slice()), 'primary sut-main'));
    } }), papan());
  }
  function main(aturan) {
    let r = 0;
    const p = kodeWasit(aturan, `Program wasit Tim ${pemilik + 1}`), pesan = kabar(), arena = el('div', { class: 'sut-arena' }), q = tanya('');
    wrap.replaceChildren(q, dua(p.node, arena), pesan.node, papan());
    function babak() {
      const pilih = [null, null];
      p.nyala(-1);
      q.textContent = `Ronde ${r + 1} dari 5. Setiap tim memilih satu tangan. Pilihan baru terlihat setelah kedua tim memilih.`;
      arena.replaceChildren(...[0, 1].map((i) => { const k = el('div', { class: `sl-tim tim-${i + 1}` }, el('b', null, `Tim ${i + 1}`), el('div', { class: 'sd-opsi' }, P.map((x) => button(`${JARI[x]} ${x}`, () => { if (pilih[i]) return; pilih[i] = x; ctx.sound.tap(); k.replaceChildren(el('b', null, `Tim ${i + 1}`), el('span', { class: 'sut-besar' }, '✊')); if (pilih[0] && pilih[1]) nilai(pilih); })))); return k; }));
    }
    function nilai([z, a]) {
      const { i, hasil } = wasit(aturan, z, a), b = benar(z, a);
      [...arena.children].forEach((k, x) => k.replaceChildren(el('b', null, `Tim ${x + 1}`), el('span', { class: 'sut-besar' }, [PIL[z], PIL[a]][x]), el('b', null, [z, a][x])));
      p.nyala(i);
      const kata = { seri: 'seri', Zidan: 'Tim 1 menang', Alya: 'Tim 2 menang' };
      if (hasil !== b) { skor[1 - pemilik]++; ctx.sound.bad(); pesan.salah(`Program ${hasil === 'diam' ? 'diam' : `berkata ${kata[hasil]}`}, padahal seharusnya ${kata[b]}. Poinnya untuk Tim ${2 - pemilik}.`); } else { if (b === 'Zidan') skor[0]++; if (b === 'Alya') skor[1]++; ctx.sound.good(); pesan.ok(`Aturan ${i + 1} cocok. Hasilnya ${kata[b]}.`); }
      wrap.lastChild.replaceWith(papan());
      if (++r < 5) { setTimeout(() => { if (wrap.isConnected) { pesan.hapus(); babak(); } }, 3200); return; }
      setTimeout(() => { if (!wrap.isConnected) return; ctx.sound.win(); wrap.append(button(`🔁 Tim ${2 - pemilik} menulis program`, () => { pemilik = 1 - pemilik; tulis(); }, 'primary')); }, 1500);
    }
    babak();
  }
  tulis();
}

const MB = { harimau: ['kambing', 'rumput'], kambing: ['rumput'], rumput: [] };
const baruMenang = (z, a) => (z === a ? 'seri' : MB[z].includes(a) ? 'pemain 1' : 'pemain 2');

export default {
  id: 'sdl-39-suit',
  title: 'Suit Gajah, Orang, Semut',
  topic: 'Tabel keputusan',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '🐘',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Murid mengisi tabel keputusan untuk sembilan kemungkinan, lalu menyusun program wasit yang mengatur semuanya.',
  extraModes: [{ id: 'suit', icon: '✊', label: 'Suit Berprogram', desc: 'Dua tim bermain suit, dan program wasit buatan tim menentukan pemenangnya. Program yang keliru memberi poin kepada lawan.', create: suitBerprogram }],
  create: ronde('sl suit', [
    tahap(
      lengkapi({ teks: 'Zidan dan Alya bermain suit. Setiap kotak adalah satu kemungkinan. Isi semua kotak dengan nama pemenangnya atau kata seri.', adegan: () => kolom(aturanSuit(), kisi((z, a) => (z === 'gajah' && a !== 'semut' ? benar(z, a) : lubang(`${z}-${a}`))).node), opsi: ['Zidan', 'Alya', 'seri'], jawab: (() => { const k = kunciKisi(benar); delete k['gajah-gajah']; delete k['gajah-orang']; return k; })(), salah: 'Kotak merah belum tepat. Baca pilihan Zidan di kiri dan pilihan Alya di atas, lalu cocokkan dengan aturan suit.', ok: 'Benar. Sembilan kemungkinan sudah diatur.' }),
      uji(() => kisi(benar).node, [
        { teks: 'Hitung isi tabel ini. Berapa kali Zidan menang, Alya menang, dan seri?', opsi: ['3, 3, dan 3', '4, 3, dan 2', '3, 4, dan 2'], benar: '3, 3, dan 3', salah: 'Hitung setiap kata pada sembilan kotak.', ok: 'Benar. Karena kemungkinan menangnya sama banyak, suit adil bagi kedua pemain.' }]),
    ),
    tahap(
      lengkapi({ teks: 'Program Zidan memeriksa aturan dari atas dan berhenti pada aturan pertama yang cocok. Isi nomor aturan dan hasilnya. Pilih tanda – jika tidak ada aturan yang cocok.', adegan: () => dua(kodeWasit(ZIDAN, 'Program wasit buatan Zidan').node, tabel(['Ronde', 'Zidan', 'Alya', 'Aturan', 'Hasil'], RONDE.map(([z, a], i) => [i + 1, z, a, `?n${i}`, `?h${i}`]), 'kecil').node), opsi: (i) => (i[0] === 'n' ? [1, 2, 3, 4, '–'] : ['Zidan menang', 'seri', '–']), jawab: Object.fromEntries(RONDE.flatMap(([z, a], i) => { const w = wasit(ZIDAN, z, a); return [[`n${i}`, w.i < 0 ? '–' : w.i + 1], [`h${i}`, w.i < 0 ? '–' : w.hasil === 'seri' ? 'seri' : 'Zidan menang']]; })), salah: 'Kotak merah belum tepat. Periksa aturan satu per satu dari nomor 1.', ok: 'Benar. Program Zidan diam pada ronde 3 dan ronde 5.' }),
      uji(() => kodeWasit(ZIDAN, 'Program wasit buatan Zidan').node, [{ teks: 'Dari sembilan kemungkinan, ada tiga kemungkinan yang belum diatur. Siapa yang seharusnya menang pada ketiga kemungkinan itu?', opsi: ['Zidan', 'Alya'], benar: 'Alya', salah: 'Contohnya, Zidan memilih gajah dan Alya memilih semut.', ok: 'Benar. Jadi, program itu memerlukan satu aturan tambahan.' }]),
      susun({ teks: 'Tambahkan satu aturan supaya semua kemungkinan diatur. Ketuk kartu aturan, lalu uji programnya.', awal: ZIDAN, kartu: ['luas', 'gs', 'lain'], maks: 5, ok: 'Hebat! Program wasit sekarang benar untuk kesembilan kemungkinan.' }),
    ),
    tahap(
      lengkapi({ teks: 'Aturan nomor 1 kelompok lain terlalu luas. Isi tabel dengan hasil menurut program ini, walaupun hasilnya keliru.', adegan: () => dua(kodeWasit(['luas', 'seri', 'os', 'sg', 'lain'], 'Program wasit kelompok lain').node, kisi((z, a) => lubang(`${z}-${a}`)).node), opsi: ['Zidan', 'Alya', 'seri'], jawab: kunciKisi((z, a) => wasit(['luas', 'seri', 'os', 'sg', 'lain'], z, a).hasil), salah: 'Kotak merah belum tepat. Jika Zidan memilih gajah, aturan nomor 1 langsung cocok.', ok: 'Benar. Baris gajah semuanya berisi Zidan.' }),
      uji(() => { const t = kisi((z, a) => wasit(['luas', 'seri', 'os', 'sg', 'lain'], z, a).hasil); return dua(kolom(el('b', null, 'Menurut program ini'), t.node), kolom(el('b', null, 'Seharusnya'), kisi(benar).node)); }, [
        { teks: 'Bandingkan kedua tabel. Berapa kotak yang hasilnya berbeda?', opsi: [1, 2, 3], benar: 2, salah: 'Lihat baris gajah pada kedua tabel.', ok: 'Benar. Kotak gajah melawan gajah dan gajah melawan semut berbeda.' }]),
      susun({ teks: 'Susun lagi program wasitnya tanpa aturan yang terlalu luas. Semua kemungkinan harus diatur dengan benar.', kartu: ['lain', 'luas', 'sg', 'go', 'seri', 'os'], maks: 5, ok: 'Hebat! Setiap kemungkinan mendapat hasil yang tepat.' }),
    ),
    mainSuit,
    tahap(
      lengkapi({ teks: 'Alya mengarang permainan baru. Harimau menang atas kambing, kambing menang atas rumput, dan harimau menang atas rumput. Lengkapi tabelnya.', adegan: () => kisi((z, a) => lubang(`${z}-${a}`), { d: BARU, kiri: 'Pemain 1', atas: 'Pemain 2' }).node, opsi: ['pemain 1', 'pemain 2', 'seri'], jawab: kunciKisi(baruMenang, BARU), salah: 'Kotak merah belum tepat. Baca pilihan pemain 1 di kiri dan pilihan pemain 2 di atas.', ok: 'Benar. Tabel permainan Alya sudah lengkap.' }),
      uji(() => kisi(baruMenang, { d: BARU, kiri: 'Pemain 1', atas: 'Pemain 2' }).node, [
        { teks: 'Mengapa permainan ini tidak adil?', opsi: ['Harimau tidak pernah kalah, sedangkan rumput tidak pernah menang', 'Pilihannya hanya tiga', 'Hasil seri terlalu banyak'], benar: 'Harimau tidak pernah kalah, sedangkan rumput tidak pernah menang', salah: 'Bandingkan baris harimau dan baris rumput.', ok: 'Benar. Semua pemain akan memilih harimau.' },
        { teks: 'Satu aturan boleh diubah. Perubahan mana yang membuat permainan ini adil?', opsi: ['Rumput menang atas harimau', 'Kambing menang atas harimau', 'Rumput menang atas kambing'], benar: 'Rumput menang atas harimau', salah: 'Setiap pilihan harus menang satu kali dan kalah satu kali.', ok: 'Benar. Sekarang, setiap pilihan menang satu kali dan kalah satu kali.' },
      ]),
    ),
  ]),
};
