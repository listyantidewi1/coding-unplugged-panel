// Papan Permainan Buatanku — SD Awal (7–9 tahun), aturan ULANGI dan JIKA–MAKA.
// A path of numbered squares with special squares. The screen follows every
// rule exactly as written, also when a pawn keeps going back and forth.

import { beruntun, button, duaTim, el, gb, kabar, langkah, onTap, ronde, shake, tanya } from './sda-kit.js';

const TITIK = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const dadu = (n) => el('span', { class: 'ppm-dadu', 'aria-label': `mata dadu ${n}` }, Array.from({ length: 9 }, (_, i) => el('i', { class: TITIK[n].includes(i + 1) ? 'isi' : '' })));

const JEMBATAN = { gambar: () => gb('petak-jembatan'), nama: 'jembatan', arah: 1, n: 2 }, LUMPUR = { gambar: () => gb('petak-lumpur'), nama: 'lumpur', arah: -1, n: 3 };
const emoji = (e) => () => el('span', { class: 'ppm-emoji' }, e);
const ROKET = { gambar: emoji('🚀'), nama: 'roket', arah: 1, n: 2 }, ANGIN = { gambar: emoji('💨'), nama: 'angin', arah: -1, n: 2 };

// The board: start, squares 1 to n-1, and the finish at n, in a winding path.
function papan({ n, kolom, khusus = {}, pion = ['seno', 'titi'], onPetak }) {
  const sel = [];
  const node = el('div', { class: 'ppm-papan', style: { '--kol': kolom } });
  for (let i = 0; i <= n; i++) {
    const baris = Math.floor(i / kolom), x = i % kolom;
    const c = el('div', { class: `ppm-petak ${i === 0 ? 'mulai' : i === n ? 'akhir' : ''}`, style: { gridRow: baris + 1, gridColumn: (baris % 2 ? kolom - 1 - x : x) + 1 }, 'data-petak': i }, el('i', null, i === 0 ? 'MULAI' : i === n ? 'SELESAI' : i), el('span', { class: 'ppm-khusus' }));
    if (onPetak) onTap(c, () => onPetak(i, c));
    sel.push(c);
    node.append(c);
  }
  const orang = pion.map((p) => el('span', { class: 'ppm-pion' }, gb(`pion-${p}`)));
  const api = {
    node, sel, n, khusus, di: pion.map(() => 0),
    taruh(t, i) { api.di[t] = i; sel[i].append(orang[t]); },
    gambar() { sel.forEach((c, i) => { const k = khusus[i]; c.classList.toggle('khusus', Boolean(k)); c.querySelector('.ppm-khusus').replaceChildren(...(k ? [k.gambar()] : [])); }); },
    tandai(daftar) { sel.forEach((c, i) => c.classList.toggle('sorot', daftar.includes(i))); },
    // Moves by the dice, then follows the special squares. done(ring) gets the
    // squares of an endless loop, or null; a rule without a number stops too.
    jalan(t, maju, sound, done) {
      const langkahKe = (ke, lalu) => {
        const dari = api.di[t], s = Math.sign(ke - dari);
        langkah(node, Math.abs(ke - dari), 260, () => { api.taruh(t, api.di[t] + s); sound.hop?.(); }, lalu);
      };
      const lewat = [];
      const aturan = () => {
        const i = api.di[t], k = khusus[i];
        if (!k || i === n) { done(null); return; }
        if (!k.n) { api.tandai([i]); done(null, k); return; }
        lewat.push(i);
        if (lewat.filter((x) => x === i).length > 2) { const ring = [...new Set(lewat)]; api.tandai(ring); done(ring); return; }
        const ke = Math.max(0, Math.min(n, i + k.arah * k.n));
        setTimeout(() => { if (node.isConnected) langkahKe(ke, aturan); }, 450);
      };
      langkahKe(Math.max(0, Math.min(n, api.di[t] + maju)), aturan);
    },
  };
  api.gambar();
  pion.forEach((_, t) => api.taruh(t, 0));
  return api;
}
const bunyi = (k) => `${k.arah > 0 ? 'maju' : 'mundur'} ${k.n || 'beberapa'} petak`;
const aturanKartu = (k) => el('div', { class: 'ppm-aturan' }, el('small', null, 'JIKA'), k.gambar(), el('b', null, `berhenti di petak ${k.nama},`), el('small', null, 'MAKA'), el('b', null, `pion ${bunyi(k)}.`));

const SENO = { 3: JEMBATAN, 9: JEMBATAN, 7: LUMPUR, 13: LUMPUR };
const kartuSeno = () => el('ol', { class: 'ppm-ulang' }, el('b', null, 'ULANGI sampai ada pion yang tiba di SELESAI'),
  el('li', null, 'Lempar dadu.'), el('li', null, 'Majukan pion sebanyak mata dadu.'), el('li', null, 'JIKA berhenti di jembatan, MAKA maju 2 petak.'), el('li', null, 'JIKA berhenti di lumpur, MAKA mundur 3 petak.'), el('li', null, 'Ganti giliran.'));

function bacaAturan(wrap, ctx, next) {
  const p = papan({ n: 15, kolom: 8, khusus: SENO });
  const contoh = (i) => () => { p.tandai([i]); p.taruh(0, i); };
  beruntun(wrap, ctx, el('div', { class: 'ppm-dua' }, p.node, kartuSeno()), [
    { teks: 'Baca kartu aturan Seno. Pion Seno berhenti di petak 3. Pion itu pindah ke petak berapa?', mulai: contoh(3), opsi: [1, 4, 5, 6], benar: 5, salah: 'Petak 3 adalah petak jembatan. Pion maju 2 petak.', ok: 'Benar. 3 + 2 = 5.', sesudah: () => p.taruh(0, 5) },
    { teks: 'Pion Seno berhenti di petak 7. Pion itu pindah ke petak berapa?', mulai: contoh(7), opsi: [4, 5, 9, 10], benar: 4, salah: 'Petak 7 adalah petak lumpur. Pion mundur 3 petak.', ok: 'Benar. 7 − 3 = 4.', sesudah: () => p.taruh(0, 4) },
    { teks: 'Pion Seno berhenti di petak 6. Apa yang terjadi?', mulai: contoh(6), opsi: ['Pion tetap di petak 6.', 'Pion pindah ke petak 8.', 'Pion pindah ke petak 3.'], benar: 'Pion tetap di petak 6.', salah: 'Lihat petak 6. Adakah gambar jembatan atau lumpur?', ok: 'Benar. Petak 6 bukan petak khusus, jadi tidak ada aturan yang dijalankan.' },
    { teks: 'Langkah 1 sampai 5 diulang terus. Kapan permainan berhenti?', mulai: () => { p.tandai([]); p.taruh(0, 0); }, opsi: ['Setelah lima kali giliran.', 'Setelah ada pion yang tiba di SELESAI.', 'Setelah ada pion yang terkena lumpur.'], benar: 'Setelah ada pion yang tiba di SELESAI.', salah: 'Baca kalimat di samping kata ULANGI.', ok: 'Benar. Itulah syarat berhenti permainan Seno.' },
  ], () => next(2600));
}

function jalankan(wrap, ctx, next) {
  const LEMPAR = [3, 2, 4, 5, 2, 1, 5];
  const nama = ['Seno', 'Titi'], pesan = kabar(), t = tanya(''), kotak = el('div', { class: 'ppm-giliran' });
  const riwayat = LEMPAR.map((d, i) => el('div', { class: `ppm-lempar ${i % 2 ? 'titi' : 'seno'}` }, el('small', null, nama[i % 2]), dadu(d), el('b', null, '?')));
  kotak.append(...riwayat);
  let g = 0, sibuk = false;
  const p = papan({ n: 15, kolom: 8, khusus: SENO, onPetak(i, c) {
    if (sibuk || g === LEMPAR.length) return;
    const w = g % 2, turun = p.di[w] + LEMPAR[g], k = SENO[turun], akhir = k ? turun + k.arah * k.n : turun;
    if (i !== akhir) {
      ctx.mistake();
      shake(c);
      pesan.salah(i === turun ? `Petak ${turun} adalah petak ${k.nama}. Jalankan juga aturannya, yaitu ${bunyi(k)}.` : `Pion ${nama[w]} berada di petak ${p.di[w] || 'MULAI'}. Majukan ${LEMPAR[g]} petak dahulu.`);
      return;
    }
    sibuk = true;
    pesan.hapus();
    p.jalan(w, LEMPAR[g], ctx.sound, () => {
      riwayat[g].lastChild.textContent = akhir === 15 ? '🏁' : akhir;
      riwayat[g].classList.add('beres');
      pesan.ok(k ? `Benar. Pion berhenti di petak ${turun}, lalu ${bunyi(k)}.` : `Benar. Pion ${nama[w]} berada di ${akhir === 15 ? 'SELESAI' : `petak ${akhir}`}.`);
      g++;
      ctx.sound.good();
      setTimeout(() => {
        if (!p.node.isConnected) return;
        pesan.hapus();
        sibuk = false;
        if (g < LEMPAR.length) { tulis(); return; }
        riwayat.forEach((r) => r.classList.remove('nyala'));
        wrap.replaceChildren();
        beruntun(wrap, ctx, el('div', { class: 'ppm-susun' }, kotak, p.node), [
          { teks: 'Permainan selesai. Siapa pemenangnya?', opsi: nama, benar: 'Seno', salah: 'Lihat pion yang berada di SELESAI.', ok: 'Benar. Pion Seno tiba lebih dulu.' },
          { teks: 'Berapa kali Seno melempar dadu?', opsi: [3, 4, 5, 7], benar: 4, salah: 'Hitung giliran milik Seno saja.', ok: 'Benar. Seno mendapat giliran 4 kali.' },
        ], () => next(2400));
      }, 1500);
    });
  } });
  const tulis = () => {
    riwayat.forEach((r, i) => r.classList.toggle('nyala', i === g));
    t.textContent = `Giliran ${nama[g % 2]}. Mata dadunya ${LEMPAR[g]}. Jalankan aturan Seno, lalu ketuk petak tempat pion ${nama[g % 2]} berhenti.`;
  };
  tulis();
  wrap.append(t, el('div', { class: 'ppm-susun' }, kotak, p.node), el('p', { class: 'ppm-ingat' }, 'Jembatan membuat pion maju 2 petak. Lumpur membuat pion mundur 3 petak.'), pesan.node);
}

function papanTiti(wrap, ctx, next) {
  const khusus = { 4: { ...ROKET }, 6: { ...ANGIN } };
  const p = papan({ n: 10, kolom: 11, khusus, pion: ['titi'] });
  const kartu = el('div', { class: 'ppm-kartu2' }, aturanKartu(ROKET), aturanKartu(ANGIN));
  p.taruh(0, 4);
  beruntun(wrap, ctx, el('div', { class: 'ppm-susun' }, p.node, kartu), [
    { teks: 'Titi membuat papan Jelajah Langit. Pionnya berhenti di petak roket. Menurut kartu roket, pion pindah ke petak berapa?', opsi: [2, 5, 6, 8], benar: 6, salah: 'Pion berada di petak 4 dan maju 2 petak.', ok: 'Benar. 4 + 2 = 6.', sesudah: () => p.taruh(0, 6) },
    { teks: 'Petak 6 adalah petak angin. Menurut kartu angin, pion pindah ke petak berapa?', opsi: [4, 5, 7, 8], benar: 4, salah: 'Pion berada di petak 6 dan mundur 2 petak.', ok: 'Benar. 6 − 2 = 4.', sesudah: () => p.taruh(0, 4) },
    { teks: 'Pion berada di petak roket lagi. Apa yang terjadi jika kedua kartu dijalankan terus?', opsi: ['Pion tiba di SELESAI.', 'Pion kembali ke MULAI.', 'Pion bolak-balik tanpa henti.'], benar: 'Pion bolak-balik tanpa henti.', salah: 'Jalankan kartu roket sekali lagi, lalu kartu angin.', ok: 'Benar. Pada program komputer, kejadian ini disebut perulangan tanpa akhir.', jeda: 2800, sesudah: () => p.tandai([4, 6]) },
  ], () => setTimeout(() => { if (p.node.isConnected) { ctx.sound.good(); perbaiki(); } }, 2600));
  function perbaiki() {
    const pesan = kabar();
    let sibuk = false;
    const baris = [4, 6].map((i) => {
      const k = khusus[i], angka = el('b', { class: 'ppm-angka' }, k.n);
      const ubah = (d) => () => { if (sibuk) return; const lain = khusus[i === 4 ? 6 : 4]; if (lain.n !== 2) { pesan.info('Ubah satu kartu saja. Kembalikan angka kartu yang lain menjadi 2.'); shake(angka); return; } k.n = Math.max(1, Math.min(4, k.n + d)); angka.textContent = k.n; ctx.sound.tap(); pesan.hapus(); };
      return el('div', { class: 'ppm-aturan' }, el('small', null, 'JIKA'), k.gambar(), el('b', null, `berhenti di petak ${k.nama},`), el('small', null, 'MAKA'), el('b', null, `pion ${k.arah > 0 ? 'maju' : 'mundur'}`), button('−', ubah(-1), 'kecil'), angka, button('＋', ubah(1), 'kecil'), el('b', null, 'petak.'));
    });
    const coba = button('▶ Jalankan', () => {
      if (sibuk) return;
      sibuk = true;
      coba.disabled = true;
      p.tandai([]);
      p.taruh(0, 1);
      p.jalan(0, 3, ctx.sound, (ring) => {
        sibuk = false;
        coba.disabled = false;
        if (ring) { ctx.mistake(); pesan.salah('Pion masih bolak-balik tanpa henti. Ubah satu angka pada kartu aturan.'); return; }
        sibuk = true;
        coba.disabled = true;
        pesan.ok(`Pion berhenti di petak ${p.di[0]}. Satu angka yang diubah sudah memperbaiki papan Titi.`);
        next(3200);
      });
    }, 'primary');
    wrap.replaceChildren(tanya('Bantu Titi memperbaiki papannya. Ubah satu angka pada salah satu kartu dengan tombol − atau ＋, lalu tekan Jalankan.'), el('div', { class: 'ppm-susun' }, p.node, el('div', { class: 'ppm-kartu2' }, baris)), coba, pesan.node);
  }
}

// ---------- own board ----------
const BENTUK = [['bunga', '🌼', 1, 1], ['bintang', '⭐', 1, 2], ['batu', '🪨', -1, 2]];
// Editor for three rules. With `kabur`, a rule may also say "beberapa petak".
function perancang({ ctx, rancangan, kabur, onUbah }) {
  const aturan = rancangan ?? BENTUK.map(([nama, e, arah, n]) => ({ nama, gambar: emoji(e), arah, n, di: null }));
  let pilih = aturan.find((a) => !a.di) ?? aturan[0];
  const khusus = {};
  const p = papan({ n: 12, kolom: 7, khusus, pion: [], onPetak(i, c) {
    if (i === 0 || i === 12) { shake(c); return; }
    const lain = aturan.find((a) => a.di === i);
    if (lain) { pilih = lain; gambar(); return; }
    pilih.di = i;
    pilih = aturan.find((a) => !a.di) ?? pilih;
    ctx.sound.tap();
    gambar();
  } });
  const daftar = el('div', { class: 'ppm-rancang' });
  function gambar() {
    Object.keys(khusus).forEach((k) => delete khusus[k]);
    aturan.forEach((a) => { if (a.di) khusus[a.di] = a; });
    p.gambar();
    p.node.querySelectorAll('.sorot').forEach((x) => x.classList.remove('sorot'));
    if (pilih.di) p.tandai([pilih.di]);
    daftar.replaceChildren(...aturan.map((a) => {
      const pakai = (f) => () => { f(); pilih = a; ctx.sound.tap(); gambar(); };
      const putaran = kabur ? [1, 2, 3, 4, 0] : [1, 2, 3, 4];
      const k = el('div', { class: `ppm-aturan ${a === pilih ? 'pilih' : ''}` }, onTap(el('button', { class: 'ppm-ambil', type: 'button', 'aria-label': `Pilih petak ${a.nama}` }, a.gambar(), el('small', null, a.di ? `petak ${a.di}` : 'belum ada')), () => { pilih = a; ctx.sound.tap(); gambar(); }),
        el('b', null, `JIKA berhenti di petak ${a.nama}, MAKA pion`),
        onTap(el('button', { class: 'ppm-ganti', type: 'button' }, a.arah > 0 ? 'maju ➜' : 'mundur ⬅'), pakai(() => { a.arah *= -1; })),
        onTap(el('button', { class: 'ppm-ganti', type: 'button' }, a.n || 'beberapa'), pakai(() => { a.n = putaran[(putaran.indexOf(a.n) + 1) % putaran.length]; })), el('b', null, 'petak.'));
      return k;
    }));
    onUbah?.(aturan.every((a) => a.di));
  }
  gambar();
  return { node: el('div', { class: 'ppm-dua' }, p.node, daftar), aturan };
}

function papanSendiri(wrap, ctx, next) {
  let rancangan;
  function buat(catatan) {
    const pesan = kabar();
    const main = button('🎲 Mainkan papanku', () => mainkan(), 'primary');
    const r = perancang({ ctx, rancangan, onUbah: (siap) => { main.disabled = !siap; if (siap && !catatan) pesan.info('Papanmu siap. Ketuk kata maju atau angkanya jika ingin mengubah aturan.'); } });
    rancangan = r.aturan;
    if (catatan) pesan.salah(catatan);
    wrap.replaceChildren(tanya(catatan ? 'Perbaiki satu aturan papanmu. Ketuk arah atau angkanya untuk mengubahnya.' : 'Buat papanmu sendiri. Ketuk tiga petak untuk menaruh bunga, bintang, dan batu. Setelah itu, tulis aturan setiap petak.'), r.node, main, pesan.node);
  }
  function mainkan() {
    const pesan = kabar(), t = tanya(''), hasil = el('span', { class: 'ppm-hasil' });
    const p = papan({ n: 12, kolom: 7, khusus: Object.fromEntries(rancangan.map((a) => [a.di, a])) });
    const nama = ['Seno', 'Titi'];
    let g = 0;
    const tulis = () => { t.textContent = `Giliran pion ${nama[g % 2]}. Ketuk tombol dadu. Layar menjalankan aturanmu apa adanya.`; };
    const lempar = button('🎲 Lempar dadu', () => {
      const w = g % 2, d = 1 + Math.floor(ctx.rand.next() * 6);
      lempar.disabled = true;
      pesan.hapus();
      hasil.replaceChildren(dadu(d));
      ctx.sound.tap();
      p.jalan(w, d, ctx.sound, (ring) => {
        if (ring) { ctx.sound.bad(); setTimeout(() => { if (p.node.isConnected) buat(`Pion bolak-balik tanpa henti antara petak ${ring.sort((a, b) => a - b).join(' dan ')}.`); }, 2600); pesan.salah(`Pion bolak-balik tanpa henti antara petak ${ring.join(' dan ')}!`); return; }
        if (p.di[w] === 12) { pesan.ok(`Pion ${nama[w]} tiba di SELESAI. Permainan buatanmu berhasil dimainkan!`); next(3200); return; }
        g++;
        lempar.disabled = false;
        tulis();
      });
    }, 'primary');
    tulis();
    wrap.replaceChildren(t, el('div', { class: 'ppm-dua' }, p.node, el('div', { class: 'ppm-kartu2' }, rancangan.map(aturanKartu))), el('div', { class: 'pk-baris' }, hasil, lempar), el('p', { class: 'ppm-ingat' }, 'Jika mata dadu lebih besar daripada sisa petak, pion berhenti di SELESAI.'), pesan.node);
  }
  buat();
}

function aturanBingung(wrap, ctx, next) {
  const p = papan({ n: 12, kolom: 7, pion: ['seno'] });
  p.taruh(0, 10);
  const kartu = [
    el('div', { class: 'ppm-bingung' }, emoji('⭐')(), el('b', null, 'JIKA pion berhenti di petak bintang, MAKA pion maju beberapa petak.')),
    el('div', { class: 'ppm-bingung' }, dadu(5), el('b', null, 'JIKA mata dadumu besar, MAKA lempar dadu lagi.')),
    el('div', { class: 'ppm-bingung papan' }, p.node, dadu(5))];
  const adegan = el('div', { class: 'ppm-adegan' }, kartu[0]);
  beruntun(wrap, ctx, adegan, [
    { teks: 'Aturan ini membuat pemain bingung. Mana perbaikan yang jelas?', opsi: ['Pion maju sedikit saja.', 'Pion maju 2 petak.', 'Pion maju banyak petak.'], benar: 'Pion maju 2 petak.', salah: 'Setiap pemain dapat mengartikan kata itu dengan berbeda. Cari aturan yang menyebut angka.', ok: 'Benar. Semua pemain tahu arti 2 petak.' },
    { teks: 'Berapa mata dadu yang disebut besar? Pilih perbaikan yang jelas.', mulai: () => adegan.replaceChildren(kartu[1]), opsi: ['JIKA mata dadumu 6, MAKA lempar dadu lagi.', 'JIKA mata dadumu bagus, MAKA lempar dadu lagi.', 'JIKA mata dadumu agak besar, MAKA lempar dadu lagi.'], benar: 'JIKA mata dadumu 6, MAKA lempar dadu lagi.', salah: 'Kata itu tidak menyebut angka yang pasti.', ok: 'Benar. Aturan itu menyebut angka yang pasti.' },
    { teks: 'Pion berada di petak 10, dan mata dadunya 5. Berapa petak lagi menuju SELESAI?', mulai: () => adegan.replaceChildren(kartu[2]), opsi: [1, 2, 3, 5], benar: 2, salah: 'Hitung petak sesudah petak 10.', ok: 'Benar. Mata dadunya lebih besar daripada sisa petak.' },
    { teks: 'Kejadian itu belum ada dalam aturan. Mana aturan tambahan yang jelas? JIKA mata dadu lebih besar daripada sisa petak, MAKA ...', opsi: ['pion bergerak semaunya.', 'pion berhenti di petak SELESAI.', 'para pemain berdebat dulu.'], benar: 'pion berhenti di petak SELESAI.', salah: 'Cari aturan yang membuat semua pemain bergerak dengan cara yang sama.', ok: 'Benar. Pemain juga boleh memakai aturan "pion tetap di petaknya", asalkan semua pemain sepakat.' },
  ], () => next(3000));
}

// Extra mode: one team designs a board, the other plays it, marks one rule, and
// the designers repair it.
const tukarPapan = duaTim('papan-main', {
  tirai: false,
  sembunyi(wrap, t) {
    const lanjut = button('Papan kami siap', () => t.siap(r.aturan), 'primary');
    const r = perancang({ ctx: t.ctx, kabur: true, onUbah: (siap) => { lanjut.disabled = !siap; } });
    wrap.append(tanya(`${t.a}, buat papan permainan untuk ${t.b}. Ketuk tiga petak untuk menaruh bunga, bintang, dan batu, lalu tulis aturannya.`), r.node, lanjut);
  },
  tebak(wrap, t) {
    const aturan = t.rahasia, { ctx } = t;
    let lemparan = 0, posisi = 0;
    function main(teks) {
      const pesan = kabar(), hasil = el('span', { class: 'ppm-hasil' });
      const p = papan({ n: 12, kolom: 7, khusus: Object.fromEntries(aturan.map((a) => [a.di, a])), pion: ['titi'] });
      p.taruh(0, posisi);
      let tandai = false;
      const kartu = aturan.map((a) => onTap(el('button', { class: 'ppm-pilihan', type: 'button' }, aturanKartu(a)), () => { if (!tandai) return; perbaiki(a); }));
      const minta = (kalimat) => { tandai = true; lempar.disabled = true; semuaJelas?.remove(); kartu.forEach((k) => k.classList.add('nyala')); judul.textContent = kalimat; };
      const judul = tanya(teks ?? `${t.b}, mainkan papan buatan ${t.a}. Baca aturannya, lalu ketuk tombol dadu.`);
      const lempar = button('🎲 Lempar dadu', () => {
        const d = 1 + Math.floor(ctx.rand.next() * 6);
        lempar.disabled = true;
        lemparan++;
        hasil.replaceChildren(dadu(d));
        p.jalan(0, d, ctx.sound, (ring, kabur) => {
          posisi = p.di[0];
          if (kabur) { pesan.salah('Aturan ini tidak menyebut berapa petak pion harus bergerak.'); ctx.sound.bad(); minta(`${t.b}, layar tidak dapat menjalankan aturan itu. Ketuk aturan yang membingungkan.`); return; }
          if (ring) { pesan.salah(`Pion bolak-balik tanpa henti antara petak ${ring.join(' dan ')}.`); ctx.sound.bad(); minta(`${t.b}, ketuk satu aturan yang harus diperbaiki.`); return; }
          if (posisi === 12) { selesai(); return; }
          lempar.disabled = false;
        });
      }, 'primary');
      const selesai = () => {
        ctx.sound.good();
        judul.textContent = `Pion tiba di SELESAI setelah ${lemparan} lemparan. ${t.b}, ketuk satu aturan yang menurut kalian membingungkan atau perlu diubah.`;
        lempar.remove();
        tandai = true;
        kartu.forEach((k) => k.classList.add('nyala'));
        semuaJelas = button('Semua aturan sudah jelas', () => akhir('Semua aturan papan itu sudah jelas.'));
        pesan.node.before(semuaJelas);
      };
      let semuaJelas = null;
      isi(judul, el('div', { class: 'ppm-dua' }, p.node, el('div', { class: 'ppm-kartu2' }, kartu)), el('div', { class: 'pk-baris' }, hasil, lempar), pesan.node);
    }
    const isi = (...n) => { wrap.querySelectorAll(':scope > :not(.pk-skor)').forEach((x) => x.remove()); wrap.prepend(...n); };
    const akhir = (kalimat) => { isi(el('div', { class: 'ppm-kartu2' }, aturan.map(aturanKartu))); t.selesai(1, `${kalimat} Papan ${t.a} berhasil dimainkan sampai selesai.`); };
    function perbaiki(a) {
      const beres = button('Aturannya sudah diperbaiki', () => { ctx.sound.good(); if (posisi === 12) akhir('Aturan yang membingungkan sudah diperbaiki.'); else main(`${t.b}, aturannya sudah diperbaiki. Lanjutkan permainan dengan mengetuk tombol dadu.`); }, 'primary');
      const gambar = () => {
        beres.disabled = !a.n;
        kotak.replaceChildren(el('div', { class: 'ppm-aturan pilih' }, a.gambar(), el('b', null, `JIKA berhenti di petak ${a.nama}, MAKA pion`),
          onTap(el('button', { class: 'ppm-ganti', type: 'button' }, a.arah > 0 ? 'maju ➜' : 'mundur ⬅'), () => { a.arah *= -1; ctx.sound.tap(); gambar(); }),
          onTap(el('button', { class: 'ppm-ganti', type: 'button' }, a.n || 'beberapa'), () => { a.n = (a.n % 4) + 1; ctx.sound.tap(); gambar(); }), el('b', null, 'petak.')));
      };
      const kotak = el('div', { class: 'ppm-kartu2' });
      gambar();
      isi(tanya(`${t.a}, perbaiki aturan petak ${a.nama}. Ketuk arah atau angkanya sampai aturannya jelas.`), kotak, beres);
    }
    main();
  },
});

export default {
  id: 'sda-30-papan-permainan',
  title: 'Papan Permainan Buatanku',
  topic: 'Perulangan dan jika–maka',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🎲',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak menjalankan aturan ULANGI dan JIKA–MAKA pada papan permainan, lalu membuat papan dengan aturan yang jelas.',
  extraModes: [{ id: 'tukar', icon: '🔄', label: 'Tukar Papan', desc: 'Satu tim membuat papan, lalu tim lain memainkannya dan menandai aturan yang membingungkan.', create: tukarPapan }],
  create: ronde('papan-main', [bacaAturan, jalankan, papanTiti, papanSendiri, aturanBingung]),
};
