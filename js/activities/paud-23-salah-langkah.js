// Robi Salah Langkah — PAUD (4–6 tahun), memperbaiki urutan.
// Run Robi, see where the order fails, move one card, and run again.

import { balon, button, dnd, el, gb, kabar, ronde, shake, tanya } from './paud-kit.js';

// Each step lists what must be done before it, with the mishap otherwise.
const L = {
  gelas: { teks: 'ambil gelas', g: 'l-gelas' },
  tuang: { teks: 'tuang susu', g: 'l-tuang', perlu: { gelas: 'Gelasnya belum ada, jadi susunya tumpah!' } },
  minum: { teks: 'minum susu', g: 'l-minum', perlu: { tuang: 'Belum ada susu yang bisa diminum!' } },
  gembor: { teks: 'ambil gembor', g: 'l-gembor' },
  isi: { teks: 'isi air', g: 'l-isi', perlu: { gembor: 'Gembornya belum diambil, jadi airnya terbuang!' } },
  siram: { teks: 'siram tanaman', g: 'l-siram', perlu: { gembor: 'Gembornya belum diambil!', isi: 'Gembornya masih kosong, jadi airnya tidak keluar!' } },
  tulis: { teks: 'tulis surat', g: 'l-tulis' },
  amplop: { teks: 'masukkan ke amplop', g: 'l-amplop', perlu: { tulis: 'Suratnya belum ditulis, jadi amplopnya kosong!' } },
  nenek: { teks: 'beri kepada Nenek', g: 'l-nenek', perlu: { amplop: 'Suratnya belum dimasukkan ke amplop!' } },
  buka: { teks: 'ambil kotak bekal', g: 'l-bekal-buka' },
  roti: { teks: 'isi roti', g: 'l-roti', perlu: { buka: 'Kotak bekalnya belum diambil!' }, sebelum: { tutup: 'Kotaknya sudah ditutup, jadi rotinya tidak bisa masuk!' } },
  tutup: { teks: 'tutup kotak', g: 'l-bekal-tutup', perlu: { buka: 'Kotak bekalnya belum diambil!' } },
  tas: { teks: 'masukkan ke tas', g: 'l-tas', perlu: { buka: 'Kotak bekalnya belum diambil!', tutup: 'Kotaknya belum ditutup, jadi isinya bisa tumpah!' } },
  basah: { teks: 'basahi tangan', g: 'l-basah' },
  sabun: { teks: 'gosok dengan sabun', g: 'l-sabun', perlu: { basah: 'Tangannya masih kering, jadi sabunnya tidak berbusa!' } },
  bilas: { teks: 'bilas sampai bersih', g: 'l-bilas', perlu: { sabun: 'Tangannya belum digosok dengan sabun, jadi belum bersih!' } },
  kering: { teks: 'keringkan', g: 'l-kering', perlu: { bilas: 'Tangannya belum dibilas, jadi busanya masih menempel!' } },
  kaus: { teks: 'pakai kaus kaki', e: '🧦' },
  sepatu: { teks: 'pakai sepatu', e: '👟', perlu: { kaus: 'Kaus kakinya belum dipakai, jadi kakinya bisa lecet!' } },
  tali: { teks: 'ikat tali sepatu', e: '🎀', perlu: { sepatu: 'Sepatunya belum dipakai!' } },
  sikat: { teks: 'ambil sikat gigi', e: '🪥' },
  odol: { teks: 'beri pasta gigi', e: '🧴', perlu: { sikat: 'Sikat giginya belum diambil, jadi pasta giginya jatuh!' } },
  gosok: { teks: 'gosok gigi', e: '😁', perlu: { sikat: 'Sikat giginya belum diambil!', odol: 'Sikat giginya belum diberi pasta gigi!' } },
  kumur: { teks: 'berkumur', e: '💦', perlu: { gosok: 'Giginya belum digosok!' } },
};

// Index of the first step that fails and why, or null.
function periksa(urut) {
  for (let i = 0; i < urut.length; i++) {
    const l = L[urut[i]], sudah = urut.slice(0, i);
    for (const [p, t] of Object.entries(l.perlu ?? {})) if (!sudah.includes(p)) return { i, teks: t };
    for (const [p, t] of Object.entries(l.sebelum ?? {})) if (sudah.includes(p)) return { i, teks: t };
  }
  return null;
}

function perbaiki(pilih) {
  return (wrap, ctx, next) => {
    const { judul, urut, hore } = pilih(ctx);
    let kini = urut.slice();
    let sibuk = false, sudahJalan = false, berubah = false;
    const pesan = kabar();
    const kata = balon(`Aku siap ${judul}.`, 'robi');
    const robi = gb('robi');
    const deret = el('div', { class: 'slk-deret', style: { '--n': kini.length } });
    const kartu = Object.fromEntries(urut.map((k) => [k, el('div', { class: 'slk-kartu', 'data-drag': '', 'data-k': k, 'data-drop': k },
      el('i', { class: 'pk-nomor' }), el('span', { class: 'slk-gambar' }, L[k].g ? gb(L[k].g) : L[k].e), el('b', null, L[k].teks))]));
    function gambar() {
      deret.replaceChildren(...kini.flatMap((k, i) => [el('div', { class: 'slk-celah', 'data-drop': `#${i}` }), kartu[k]]), el('div', { class: 'slk-celah', 'data-drop': `#${kini.length}` }));
      kini.forEach((k, i) => { kartu[k].firstChild.textContent = i + 1; kartu[k].classList.remove('jalan', 'gagal', 'beres'); });
    }
    gambar();
    dnd(deret, (item, target) => {
      if (sibuk) return;
      if (!sudahJalan) { pesan.info('Ketuk "Jalankan" dulu untuk melihat langkah yang salah.'); return; }
      const k = item.dataset.k, d = target.dataset.drop;
      if (k === d) return;
      const dari = kini.indexOf(k);
      let ke = d[0] === '#' ? Number(d.slice(1)) : kini.indexOf(d) + (kini.indexOf(d) > dari ? 1 : 0);
      if (ke > dari) ke--;
      if (ke === dari) return;
      kini.splice(dari, 1);
      kini.splice(ke, 0, k);
      berubah = true;
      ctx.sound.tap();
      gambar();
      kata.textContent = 'Urutannya sudah diubah. Ayo, coba lagi!';
      kata.className = 'pk-balon robi';
      pesan.hapus();
    });
    const jalan = button('▶ Jalankan', () => {
      if (sibuk) return;
      sibuk = true;
      pesan.hapus();
      gambar();
      const gagal = periksa(kini);
      const akhir = gagal ? gagal.i : kini.length - 1;
      for (let i = 0; i <= akhir; i++) {
        setTimeout(() => {
          const c = kartu[kini[i]];
          if (i) { kartu[kini[i - 1]].classList.remove('jalan'); kartu[kini[i - 1]].classList.add('beres'); }
          kata.textContent = L[kini[i]].teks.replace(/^./, (h) => h.toUpperCase());
          kata.className = 'pk-balon robi';
          if (gagal?.i !== i) { c.classList.add('jalan'); ctx.sound.tap(); return; }
          c.classList.add('gagal');
          shake(c);
          shake(robi);
          kata.textContent = gagal.teks;
          kata.className = 'pk-balon robi salah';
          if (berubah) ctx.mistake(); else ctx.sound.bad();
          pesan.salah(sudahJalan ? 'Urutannya masih salah. Pindahkan kartunya, lalu jalankan lagi.' : 'Robi gagal karena ada langkah yang salah tempat. Seret kartu itu ke tempat yang benar.');
          sudahJalan = true;
          berubah = false;
          sibuk = false;
        }, i * 950);
      }
      if (gagal) return;
      setTimeout(() => {
        kartu[kini.at(-1)].classList.replace('jalan', 'beres');
        kata.textContent = 'Berhasil!';
        kata.className = 'pk-balon robi benar';
        pesan.ok(hore);
        next(2400);
      }, (akhir + 1) * 950);
    }, 'primary');
    wrap.append(tanya(`Robi akan ${judul}. Ketuk "Jalankan" dan lihat langkah yang salah. Lalu, seret kartunya ke tempat yang benar dan jalankan lagi.`),
      el('div', { class: 'slk-atas' }, robi, kata, jalan), deret, pesan.node);
  };
}

const TAMBAHAN = [
  { judul: 'memakai sepatu', urut: ['sepatu', 'kaus', 'tali'], hore: 'Sepatunya terpasang dengan rapi!' },
  { judul: 'menggosok gigi', urut: ['sikat', 'gosok', 'odol', 'kumur'], hore: 'Giginya bersih karena urutannya benar!' },
  { judul: 'menggosok gigi', urut: ['odol', 'sikat', 'gosok', 'kumur'], hore: 'Giginya bersih karena urutannya benar!' },
];

export default {
  id: 'paud-23-salah-langkah',
  title: 'Robi Salah Langkah',
  topic: 'Memperbaiki urutan',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🥛',
  source: null,
  rounds: 6,
  maxPlayers: 4,
  goal: 'Anak menemukan langkah yang dikerjakan terlalu cepat, memindahkannya ke tempat yang benar, lalu memeriksa hasilnya.',
  create: ronde('salah-langkah', [
    perbaiki(() => ({ judul: 'menyiapkan susu', urut: ['tuang', 'gelas', 'minum'], hore: 'Susunya tidak tumpah lagi, karena gelasnya diambil lebih dulu.' })),
    perbaiki(() => ({ judul: 'menyiram tanaman', urut: ['gembor', 'siram', 'isi'], hore: 'Tanamannya sudah disiram, karena gembornya diisi air lebih dulu.' })),
    perbaiki(() => ({ judul: 'mengirim surat', urut: ['amplop', 'tulis', 'nenek'], hore: 'Nenek menerima surat, karena suratnya ditulis lebih dulu.' })),
    perbaiki(() => ({ judul: 'menyiapkan bekal Naya', urut: ['buka', 'tutup', 'tas', 'roti'], hore: 'Bekal Naya siap, karena rotinya diisi sebelum kotaknya ditutup.' })),
    perbaiki(() => ({ judul: 'mencuci tangan', urut: ['basah', 'bilas', 'sabun', 'kering'], hore: 'Tangannya bersih, karena digosok dengan sabun sebelum dibilas.' })),
    perbaiki((ctx) => ctx.rand.pick(TAMBAHAN)),
  ]),
};
