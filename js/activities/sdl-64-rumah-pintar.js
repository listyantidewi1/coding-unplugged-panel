// Pameran Rumah Pintar — SD Lanjut (10–12 tahun), proyek sensor, kejadian, variabel, dan logika.
// A cardboard house reacts to events; children test its rules and write their own.

import { button, dua, duaTim, el, isian, jika, kabar, ketika, kolom, langkah, lengkapi, lubang, lukis, panel, program, ronde, simpanan, tabel, tahap, tanya, uji } from './sdl-kit.js';

// ---- Genta's house ----
const bola = (x, y, k) => `<g class="rpt-lampu ${k}"><circle class="sinar" cx="${x}" cy="${y}" r="42"/><circle class="kaca" cx="${x}" cy="${y}" r="15"/></g>`;
const no = (n, x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#2b5797"/><text x="${x}" y="${y}" font-size="17" style="fill:#fff">${n}</text>`;
function rumah({ nomor = false, tinggi = 46, lebar = 52 } = {}) {
  const d = lukis(700, 420, `<rect class="langit" width="700" height="420" rx="14"/><rect y="378" width="700" height="42" fill="#a7cf8b"/>
    <path d="M20,212L150,188V378H34V212" fill="#f3e2c4" stroke="#8b5a2b" stroke-width="4"/><path d="M150,150H620V378H150Z" fill="#fdf3dd" stroke="#8b5a2b" stroke-width="5"/><path d="M120,156L385,30L650,156Z" fill="#d99a57" stroke="#8b5a2b" stroke-width="5"/><path d="M430,154V290" stroke="#8b5a2b" stroke-width="4"/>
    <path d="M150,250L196,262V378H150Z" fill="#c98b4a" stroke="#7a4d1f" stroke-width="3"/><circle cx="186" cy="322" r="4" fill="#7a4d1f"/><rect x="520" y="330" width="70" height="48" fill="#a8b4c4" stroke="#64748b" stroke-width="3"/><rect x="534" y="308" width="42" height="22" rx="4" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>
    <path d="M85,200V222M300,152V182" stroke="#64748b" stroke-width="3"/>${bola(85, 236, 'teras')}${bola(300, 196, 'ruang')}
    <rect x="452" y="62" width="30" height="18" rx="4" fill="#64748b"/><rect x="160" y="232" width="34" height="14" rx="4" fill="#64748b"/><rect x="500" y="154" width="54" height="12" rx="5" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><rect x="376" y="222" width="34" height="34" rx="6" fill="#fff" stroke="#64748b" stroke-width="2"/><circle cx="393" cy="239" r="11" fill="#dc2626"/>
    <g class="rpt-asap" font-size="40"><text x="556" y="282">💨</text></g><g class="rpt-alarm" font-size="44"><text x="654" y="206">🔔</text></g>
    <rect x="232" y="280" width="130" height="66" rx="8" fill="#1e293b"/><text x="297" y="294" font-size="18" style="fill:#fff">OTAK RUMAH</text><rect x="238" y="306" width="118" height="34" rx="6" fill="#fde7bd"/><text class="rpt-orang" x="297" y="324" font-size="22">orang</text><g class="rpt-anak" font-size="40"></g>
    ${nomor ? no(1, 502, 58) + no(2, 214, 236) + no(3, 574, 178) + no(4, 393, 204) + no(5, 122, 240) + no(6, 338, 200) + no(7, 654, 246) : ''}`, { cls: 'rpt-rumah', tinggi, lebar });
  d.atur = (s) => { d.classList.toggle('gelap', s.gelap); d.classList.toggle('t', s.teras); d.classList.toggle('r', s.ruang); d.classList.toggle('a', s.alarm); d.classList.toggle('s', s.asap); d.querySelector('.rpt-orang').textContent = `orang = ${s.orang}`; d.querySelector('.rpt-anak').innerHTML = Array.from({ length: s.orang }, (_, i) => `<text x="${222 + i * 42}" y="252">🧒</text>`).join(''); };
  return d;
}
const AWAL = { orang: 0, gelap: false, teras: false, ruang: false, alarm: false, asap: false };
// Genta's program; baik adds the two repaired rules.
function kejadian(s, k, baik) {
  const n = { ...s };
  if (k === 'orang masuk') { n.orang++; if (baik && n.gelap) n.ruang = true; }
  if (k === 'orang keluar') { n.orang--; if (baik && !n.orang) n.ruang = false; }
  if (k === 'hari menjadi gelap') { n.gelap = n.teras = true; if (n.orang > 0) n.ruang = true; }
  if (k === 'hari menjadi terang') n.gelap = n.teras = n.ruang = false;
  if (k === 'ada asap') n.asap = n.alarm = true;
  return n;
}
const PROG = (a2 = [], a3 = []) => el('div', { class: 'rpt-prog' }, [
  ketika('KETIKA {rumah dinyalakan}', 'o|ATUR {orang} MENJADI {0}'), ketika('KETIKA {orang masuk}', 'o|TAMBAH {orang} {1}', ...a2), ketika('KETIKA {orang keluar}', 'o|KURANGI {orang} {1}', ...a3),
  ketika('KETIKA {hari menjadi gelap}', 'b|NYALAKAN {lampu teras}', 'u|JIKA {orang > 0} MAKA NYALAKAN {lampu ruang}'), ketika('KETIKA {hari menjadi terang}', 'b|MATIKAN {lampu teras}', 'b|MATIKAN {lampu ruang}'), ketika('KETIKA {ada asap} ATAU {tombol darurat ditekan}', 'b|BUNYIKAN {alarm}'),
].map((a, i) => el('div', null, el('b', null, i + 1), program([a], { nomor: false }).node)));
const KARTU = [['orang masuk', 2], ['orang masuk', 2], ['hari menjadi gelap', 4], ['orang keluar', 3], ['hari menjadi terang', 5], ['ada asap', 6]];
const URUT = KARTU.reduce((a, [k]) => [...a, kejadian(a.at(-1), k)], [AWAL]);
const kata = (s) => [s.teras ? 'nyala' : 'mati', s.ruang ? 'nyala' : 'mati', s.alarm ? 'bunyi' : 'diam'];
const tabelK = (isi) => tabel(['Kartu kejadian', 'Aturan', 'orang', 'Lampu teras', 'Lampu ruang', 'Alarm'], [['Mulai: rumah dinyalakan', 1, 0, 'mati', 'mati', 'diam'], ...KARTU.map(([k, a], i) => [`K${i + 1}: ${k}`, isi ? a : `?a${i}`, isi ? URUT[i + 1].orang : `?o${i}`, ...(isi ? kata(URUT[i + 1]) : ['', '', ''])])], 'kecil');

const UJI = [['A', ['hari menjadi gelap', 'orang masuk'], 'lampu ruang menyala'], ['B', ['orang masuk', 'hari menjadi gelap', 'orang keluar'], 'lampu ruang mati'], ['C', ['orang masuk', 'ada asap'], 'alarm berbunyi']];
const kartuUji = ([h, k, harap], ...isi) => panel(`Kartu uji ${h}`, el('ol', { class: 'smb-buku' }, k.map((x) => el('li', null, x))), el('span', null, 'Harapan: ', el('b', null, harap)), isi);
const T2 = 'u|JIKA {hari gelap} MAKA NYALAKAN {lampu ruang}', T3 = 'u|JIKA {orang = 0} MAKA MATIKAN {lampu ruang}';
const PERBAIKAN = ['JIKA hari gelap MAKA NYALAKAN lampu ruang', 'JIKA hari terang MAKA NYALAKAN lampu ruang', 'JIKA orang = 0 MAKA MATIKAN lampu ruang', 'JIKA orang > 0 MAKA MATIKAN lampu ruang'];
function ujiUlang(a, selesai, ctx, pesan) {
  const r = rumah({ tinggi: 56, lebar: 66 }), ket = el('b', { class: 'rpt-ket' }, '');
  (a.node ?? a).replaceChildren(kolom(r, ket));
  const alur = UJI.slice(0, 2).flatMap(([h, k]) => [[h, null], ...k.map((x) => [h, x])]);
  let s = AWAL;
  langkah(r, alur.length, 1000, (i) => { const [h, k] = alur[i]; s = k ? kejadian(s, k, true) : AWAL; r.atur(s); ket.textContent = k ? `Kartu uji ${h}: ${k}` : `Kartu uji ${h}: rumah dinyalakan`; ctx.sound.tap(); }, () => { pesan.ok('Kedua kartu uji sekarang lulus.'); selesai(1600); });
}

// ---- The group's own house ----
const SENSOR = { 'sensor cahaya': ['hari menjadi gelap', 'hari menjadi terang'], 'sensor pintu': ['orang masuk', 'orang keluar'], 'sensor asap': ['ada asap', 'asap hilang'], 'sensor hujan': ['hujan turun', 'hujan reda'], 'sensor suhu': ['udara menjadi panas', 'udara menjadi sejuk'], 'sensor tanah': ['tanah menjadi kering', 'tanah menjadi basah'] };
const KEJADIAN = Object.values(SENSOR).flat(), sensorDari = (k) => Object.keys(SENSOR).find((s) => SENSOR[s].includes(k));
const ALAT = { lampu: ['💡', 'mati', 'nyala'], alarm: ['🔔', 'diam', 'bunyi'], kipas: ['🌀', 'mati', 'nyala'], jendela: ['🪟', 'tertutup', 'terbuka'], 'atap jemuran': ['⛱️', 'terbuka', 'tertutup'], 'penyiram tanaman': ['🚿', 'mati', 'nyala'] };
const PERINTAH = { 'NYALAKAN lampu': ['lampu', 1], 'MATIKAN lampu': ['lampu', 0], 'BUNYIKAN alarm': ['alarm', 1], 'MATIKAN alarm': ['alarm', 0], 'NYALAKAN kipas': ['kipas', 1], 'MATIKAN kipas': ['kipas', 0], 'BUKA jendela': ['jendela', 1], 'TUTUP jendela': ['jendela', 0], 'TUTUP atap jemuran': ['atap jemuran', 1], 'BUKA atap jemuran': ['atap jemuran', 0], 'NYALAKAN penyiram tanaman': ['penyiram tanaman', 1], 'MATIKAN penyiram tanaman': ['penyiram tanaman', 0] };
const SYARAT = { 'tanpa syarat': () => true, 'orang > 0': (f) => f.orang > 0, 'BUKAN hujan': (f) => !f.hujan, 'gelap DAN orang > 0': (f) => f.gelap && f.orang > 0, 'gelap ATAU hujan': (f) => f.gelap || f.hujan };
const LOGIKA = /DAN|ATAU|BUKAN/;
const rumahku = simpanan([{ e: 'udara menjadi panas', s: 'BUKAN hujan', p: 'BUKA jendela' }, { e: 'hujan turun', s: 'tanpa syarat', p: 'TUTUP jendela' }, { e: 'hari menjadi gelap', s: 'orang > 0', p: 'NYALAKAN lampu' }]);
const mulai = () => ({ orang: 0, gelap: false, hujan: false, alat: Object.fromEntries(Object.keys(ALAT).map((a) => [a, 0])) });
function jalankan(aturan, s, k) {
  const n = { ...s, alat: { ...s.alat } }, kena = [];
  if (k === 'orang masuk') n.orang++; if (k === 'orang keluar') n.orang = Math.max(0, n.orang - 1);
  if (sensorDari(k) === 'sensor cahaya') n.gelap = k.endsWith('gelap'); if (sensorDari(k) === 'sensor hujan') n.hujan = k === 'hujan turun';
  aturan.forEach((r, i) => { if (r.e === k && SYARAT[r.s](n)) { const [a, v] = PERINTAH[r.p]; n.alat[a] = v; kena.push(i); } });
  return [n, kena];
}
const alatDari = (aturan) => [...new Set(aturan.map((r) => PERINTAH[r.p][0]))];
const tulisAturan = (aturan) => el('div', { class: 'rpt-aturan' }, aturan.map((r, i) => el('div', null, el('b', null, `${i + 1}.`), el('span', null, 'KETIKA ', el('i', null, r.e), r.s === 'tanpa syarat' ? '' : [' JIKA ', el('i', null, r.s)], ' MAKA ', el('i', { class: 'p' }, r.p)))));
const papanAlat = (aturan) => { const d = el('div', { class: 'rpt-alat' }); d.atur = (s, baru) => d.replaceChildren(...alatDari(aturan).map((a) => el('div', { class: `${s.alat[a] ? 'on' : ''}` }, el('span', { class: 'sl-emoji' }, ALAT[a][0]), el('b', null, a), el('span', null, ALAT[a][1 + s.alat[a]]))), ...(aturan.some((r) => r.s.includes('orang') || r.e.startsWith('orang')) ? [el('div', { class: 'var' }, el('span', { class: 'sl-emoji' }, '🧒'), el('b', null, 'orang'), el('span', null, s.orang))] : [])); d.atur(mulai()); return d; };
const FORM = () => tabel(['Aturan', 'KETIKA', 'JIKA', 'MAKA'], [1, 2, 3].map((i) => [i, `?e${i}`, `?s${i}`, `?p${i}`]), 'rpt-form').node;
const OPSIF = (i) => (i[0] === 'e' ? KEJADIAN : i[0] === 's' ? Object.keys(SYARAT) : Object.keys(PERINTAH));
const baca = (n) => [1, 2, 3].map((i) => ({ e: n[`e${i}`], s: n[`s${i}`], p: n[`p${i}`] }));
function masalah(a) {
  if (new Set(a.map((r) => sensorDari(r.e))).size < 2) return ['Pakailah kejadian dari paling sedikit dua sensor yang berbeda.', ['e2', 'e3']];
  if (alatDari(a).length < 2) return ['Pakailah paling sedikit dua alat yang berbeda.', ['p2', 'p3']];
  if (!a.some((r) => LOGIKA.test(r.s))) return ['Satu aturan harus memakai DAN, ATAU, atau BUKAN pada syaratnya.', ['s1', 's2', 's3']];
  return null;
}

// Three test cards for one's own house.
function ujiRumah(wrap, ctx, next) {
  let aturan = rumahku.ambil(ctx), lulus = 0, no1 = 1;
  function kartu() {
    const pesan = kabar(), alur = [], alat = alatDari(aturan), papan = papanAlat(aturan), tulisan = el('b', { class: 'rpt-alur' }, 'Ketuk kejadian untuk menyusun kartu uji.');
    const kj = [...new Set(aturan.flatMap((r) => [r.e, ...(r.s.includes('orang') ? ['orang masuk'] : []), ...(r.s.includes('gelap') ? ['hari menjadi gelap'] : []), ...(r.s.includes('hujan') ? ['hujan turun'] : [])]))];
    let kunci = false, h = [alat[0], 1];
    const harap = button('', () => { if (kunci) return; h = h[1] ? [h[0], 0] : [alat[(alat.indexOf(h[0]) + 1) % alat.length], 1]; tulis(); ctx.sound.tap(); });
    const tulis = () => { harap.textContent = `${ALAT[h[0]][0]} ${h[0]} ${ALAT[h[0]][1 + h[1]]}`; tulisan.textContent = alur.length ? alur.map((x, i) => `${i + 1}. ${x}`).join('   ') : 'Ketuk kejadian untuk menyusun kartu uji.'; };
    const pilih = el('div', { class: 'sd-opsi' }, kj.map((k) => button(k, () => { if (kunci || alur.length === 3) return; alur.push(k); ctx.sound.tap(); pesan.hapus(); tulis(); })), button('⌫ Hapus', () => { if (kunci) return; alur.pop(); tulis(); }));
    const jalan = button('▶ Jalankan uji', () => {
      if (kunci) return;
      if (!alur.length) { pesan.info('Pilih paling sedikit satu kejadian.'); return; }
      kunci = true; pilih.hidden = true; jalan.hidden = true;
      let s = mulai(); papan.atur(s);
      langkah(papan, alur.length, 900, (i) => { let kena; [s, kena] = jalankan(aturan, s, alur[i]); papan.atur(s); pesan.info(`Kejadian: ${alur[i]}. ${kena.length ? `Aturan ${kena.map((x) => x + 1).join(' dan ')} dijalankan.` : 'Tidak ada aturan yang dijalankan.'}`); ctx.sound.hop(); }, () => {
        const ok = s.alat[h[0]] === h[1];
        if (ok) { lulus++; no1++; ctx.sound.good(); pesan.ok(`Lulus. Hasilnya sama dengan harapanmu, yaitu ${h[0]} ${ALAT[h[0]][1 + h[1]]}.`); } else { ctx.sound.bad(); pesan.salah(`Gagal. Harapanmu ${h[0]} ${ALAT[h[0]][1 + h[1]]}, tetapi hasilnya ${ALAT[h[0]][1 + s.alat[h[0]]]}. Periksa lagi aturanmu atau kartu ujimu.`); }
        wrap.insertBefore(el('div', { class: 'sd-opsi' }, lulus >= 3 ? button('Pamerkan rumah kami', () => { wrap.replaceChildren(); label(); }, 'primary') : button(ok ? 'Buat kartu uji berikutnya' : 'Ulangi kartu uji ini', () => { wrap.replaceChildren(); kartu(); }, 'primary'), ok ? null : button('Perbaiki aturan', () => { wrap.replaceChildren(); perbaiki(); })), pesan.node);
      });
    }, 'primary');
    tulis();
    wrap.append(tanya(`Buat kartu uji ${no1} dari 3 untuk rumahmu. Susun urutan kejadiannya, pilih harapannya, lalu jalankan.`), dua(tulisAturan(aturan), kolom(tulisan, el('span', { class: 'rpt-harap' }, 'Harapan: ', harap), papan)), pilih, jalan, pesan.node);
  }
  function perbaiki() {
    lengkapi({ teks: 'Perbaiki aturan rumahmu, lalu uji lagi.', adegan: () => kolom(tulisAturan(aturan), FORM()), opsi: OPSIF, jawab: (n) => { const m = masalah(baca(n)); if (!m) { aturan = baca(n); rumahku.taruh(ctx, aturan); } return m ? m[1] : []; }, salah: (k, n) => masalah(baca(n))[0], ok: 'Aturannya sudah diperbarui.', jeda: 900 })(wrap, ctx, () => { setTimeout(() => { if (wrap.isConnected) { wrap.replaceChildren(); kartu(); } }, 900); });
  }
  function label() {
    const NM = ['Rumah Siaga', 'Rumah Hemat', 'Rumah Teduh', 'Rumah Ceria'], pesan = kabar();
    let i = 0, beres = false;
    const j = el('h3', null, NM[0]);
    wrap.append(tanya('Rumahmu lulus uji. Pilih namanya, lalu jelaskan rumahmu kepada pengunjung dengan label pameran ini.'), el('div', { class: 'pst-poster' }, j, tabel(null, [['Sensor', [...new Set(aturan.map((r) => sensorDari(r.e)))].join(', ')], ['Alat', alatDari(aturan).join(', ')]]).node, tulisAturan(aturan), el('small', null, 'Sudah diuji dengan 3 kartu uji')), el('div', { class: 'sd-opsi' }, button('Ganti nama', () => { if (beres) return; i = (i + 1) % NM.length; j.textContent = NM[i]; ctx.sound.tap(); }), button('Selesai', () => { if (beres) return; beres = true; pesan.ok('Selamat. Rumah pintarmu siap dipamerkan.'); next(2400); }, 'primary')), pesan.node);
  }
  kartu();
}

const perancang = duaTim('rumahpintar', {
  tirai: false,
  sembunyi(wrap, t) {
    const pesan = kabar(), f = FORM(), x = isian(f, OPSIF, { sound: t.ctx.sound, onUbah: () => pesan.hapus() });
    wrap.append(tanya(`${t.a}, rancang tiga aturan untuk rumah pintar kalian. Satu aturan harus memakai DAN, ATAU, atau BUKAN.`), f, x.strip, button('Rumah kami siap diuji', () => { if (!x.penuh()) { pesan.info('Masih ada kotak aturan yang kosong.'); return; } const a = baca(x.nilai), m = masalah(a); if (m) { pesan.info(m[0]); return; } t.siap(a); }, 'primary'), pesan.node);
  },
  tebak(wrap, t) {
    const a = t.rahasia, alat = alatDari(a), pesan = kabar(), alur = [], papan = papanAlat(a), p = tanya(`${t.b}, pilih tiga kejadian untuk menguji rumah ini. Kejadian yang sama boleh dipilih lagi.`), tulisan = el('b', { class: 'rpt-alur' }, '…');
    const pilih = el('div', { class: 'sd-opsi rpt-banyak' }, KEJADIAN.map((k) => button(k, () => {
      if (alur.length === 3) return;
      alur.push(k); t.ctx.sound.tap(); tulisan.textContent = alur.map((x, i) => `${i + 1}. ${x}`).join('   ');
      if (alur.length < 3) return;
      p.textContent = `${t.b}, tebaklah keadaan setiap alat sesudah ketiga kejadian itu. Semua alat mula-mula ${alat.map((x) => `${ALAT[x][1]} (${x})`).join(', ')}.`;
      const f = tabel(['Alat', 'Keadaan akhir'], alat.map((x, i) => [`${ALAT[x][0]} ${x}`, `?${i}`])).node, x = isian(f, (i) => ALAT[alat[i]].slice(1), { sound: t.ctx.sound });
      pilih.replaceWith(f); papan.hidden = true;
      const b = button('Jalankan uji', () => {
        if (!x.penuh() || b.main) return;
        b.main = true; b.remove(); x.kunci(); papan.hidden = false;
        let s = mulai(); papan.atur(s);
        langkah(papan, 3, 1000, (i) => { [s] = jalankan(a, s, alur[i]); papan.atur(s); pesan.info(`Kejadian ${i + 1}: ${alur[i]}.`); t.ctx.sound.hop(); }, () => { const salah = alat.map((n, i) => [i, ALAT[n][1 + s.alat[n]]]).filter(([i, j]) => x.nilai[i] !== j).map(([i]) => i); x.tandai(salah); t.selesai(alat.length - salah.length, `Tebakan yang tepat ada ${alat.length - salah.length} dari ${alat.length} alat.`); });
      }, 'primary');
      f.after(x.strip, b);
    })));
    wrap.append(p, dua(tulisAturan(a), papan), tulisan, pilih, pesan.node);
  },
});

const BAGIAN = ['sensor cahaya', 'sensor pintu', 'sensor asap', 'tombol darurat', 'lampu teras', 'lampu ruang', 'alarm'];
export default {
  id: 'sdl-64-rumah-pintar',
  title: 'Pameran Rumah Pintar',
  topic: 'Proyek rumah pintar',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🏠',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menjalankan dan menguji program rumah pintar, lalu merancang rumah sendiri.',
  extraModes: [{ id: 'perancang-penguji', icon: '🧪', label: 'Perancang dan Penguji', desc: 'Satu tim merancang aturan rumah. Tim lain mengujinya dengan kartu kejadian dan menebak hasilnya.', create: perancang }],
  create: ronde('sl rumahpintar', [
    tahap(lengkapi({ teks: 'Bagian masukan mengirim kabar kepada otak rumah. Bagian keluaran menjalankan perintah dari otak rumah. Kelompokkan ketujuh bagian rumah Genta.', adegan: () => dua(rumah({ nomor: true }), tabel(['Bagian', 'Masukan atau keluaran?'], BAGIAN.map((b, i) => [`${i + 1}. ${b}`, `?${i}`]), 'kecil').node), opsi: ['masukan', 'keluaran'], jawab: Object.fromEntries(BAGIAN.map((_, i) => [i, i < 4 ? 'masukan' : 'keluaran'])), salah: 'Apakah bagian itu memberi kabar, atau melakukan perintah?', ok: 'Benar. Ada 4 bagian masukan dan 3 bagian keluaran.' }),
      uji(() => rumah({ nomor: true }), [
        { teks: 'Bagian nomor berapa yang mengetahui bahwa hari menjadi gelap?', opsi: [1, 3, 5], benar: 1, salah: 'Cari sensor yang memeriksa cahaya.', ok: 'Benar. Sensor cahaya berada di atap.' },
        { teks: 'Apa yang disimpan otak rumah dalam variabel orang?', opsi: ['Jumlah orang di dalam rumah', 'Nama pemilik rumah', 'Jumlah lampu yang menyala'], benar: 'Jumlah orang di dalam rumah', salah: 'Lihat nama variabelnya.', ok: 'Benar. Angkanya berubah saat orang masuk atau keluar.' },
        { teks: 'Tombol darurat bukan sensor. Mengapa tombol itu tetap termasuk masukan?', opsi: ['Tombol itu mengirim kabar kepada otak rumah saat ditekan', 'Tombol itu berwarna merah', 'Tombol itu membunyikan dirinya sendiri'], benar: 'Tombol itu mengirim kabar kepada otak rumah saat ditekan', salah: 'Apa yang terjadi saat tombol itu ditekan?', ok: 'Benar. Otak rumah yang kemudian membunyikan alarm.' }], 2800)),
    tahap(lengkapi({ teks: 'Jalankan enam kartu kejadian satu per satu. Isi nomor aturan yang dijalankan dan nilai variabel orang sesudahnya.', adegan: () => { const t = tabelK(); return { node: dua(PROG(), t.node), t }; }, opsi: (i) => (i[0] === 'a' ? [1, 2, 3, 4, 5, 6] : [0, 1, 2, 3]), jawab: Object.fromEntries(KARTU.flatMap(([, a], i) => [[`a${i}`, a], [`o${i}`, URUT[i + 1].orang]])), salah: 'Cari aturan dengan kejadian yang sama, lalu lihat apakah nilai orang berubah.', ok: 'Benar. Sekarang, lihat keadaan rumahnya.', tombol: 'Periksa dan jalankan',
      sesudah: ({ node, t }, selesai, ctx) => { const r = rumah({ tinggi: 56, lebar: 60 }); node.firstElementChild.replaceWith(r); langkah(r, 7, 1000, (i) => { r.atur(URUT[i]); if (i) { kata(URUT[i]).forEach((w, c) => t.isi(i, 3 + c, w)); ctx.sound.hop(); } }, () => selesai(1800)); } }),
      uji(() => dua(PROG(), tabelK(true).node), [
        { teks: 'Mengapa lampu ruang menyala pada kartu K3?', opsi: ['Hari menjadi gelap, dan ada 2 orang di dalam rumah', 'Ada asap di dapur', 'Orang selalu menyalakan lampu sendiri'], benar: 'Hari menjadi gelap, dan ada 2 orang di dalam rumah', salah: 'Baca syarat JIKA pada aturan 4.', ok: 'Benar. Syarat orang > 0 terpenuhi.' },
        { teks: 'Aturan 6 memakai kata ATAU. Kapan alarm berbunyi?', opsi: ['Hanya jika kedua kejadian terjadi bersamaan', 'Jika ada asap, atau jika tombol darurat ditekan', 'Hanya jika tombol darurat ditekan'], benar: 'Jika ada asap, atau jika tombol darurat ditekan', salah: 'ATAU berarti salah satu kejadian saja sudah cukup.', ok: 'Benar. Satu kejadian saja sudah membunyikan alarm.' }], 2800)),
    tahap(lengkapi({ teks: 'Kelompok Anisa menguji rumah itu dengan tiga kartu uji. Jalankan program Genta mulai dari rumah dinyalakan. Tulis hasilnya, lalu tentukan apakah ujinya lulus.', adegan: () => kolom(PROG(), el('div', { class: 'sl-dua' }, UJI.map((u, i) => kartuUji(u, el('span', null, 'Hasil: ', lubang(`h${i}`)), lubang(`l${i}`))))), opsi: (i) => (i[0] === 'l' ? ['lulus', 'gagal'] : i === 'h2' ? ['bunyi', 'diam'] : ['nyala', 'mati']), jawab: { h0: 'mati', l0: 'gagal', h1: 'nyala', l1: 'gagal', h2: 'bunyi', l2: 'lulus' }, salah: 'Jalankan hanya perintah yang tertulis. Adakah perintah untuk lampu ruang pada aturan 2 dan aturan 3?', ok: 'Benar. Dua kartu uji menemukan kesalahan pada program Genta.' }),
      lengkapi({ teks: 'Tambahkan satu perintah pada aturan 2 dan satu perintah pada aturan 3 supaya kartu uji A dan B lulus.', adegan: () => dua(kolom(panel('Aturan 2', program([ketika('KETIKA {orang masuk}', 'o|TAMBAH {orang} {1}')], { nomor: false }).node, lubang('a')), panel('Aturan 3', program([ketika('KETIKA {orang keluar}', 'o|KURANGI {orang} {1}')], { nomor: false }).node, lubang('b'))), kolom(kartuUji(UJI[0]), kartuUji(UJI[1]))), opsi: PERBAIKAN, jawab: { a: PERBAIKAN[0], b: PERBAIKAN[2] }, salah: 'Pada uji A, orang masuk saat hari sudah gelap. Pada uji B, orang terakhir keluar saat lampu masih menyala.', ok: 'Benar. Jalankan lagi kedua kartu uji itu.', tombol: 'Periksa dan jalankan', sesudah: ujiUlang }),
      uji(() => PROG([T2], [T3]), [{ teks: 'Mengapa program sebaiknya diuji oleh kelompok lain?', opsi: ['Mereka memikirkan urutan kejadian yang tidak terpikir oleh perancangnya', 'Mereka lebih pandai', 'Supaya perancangnya tidak perlu bekerja'], benar: 'Mereka memikirkan urutan kejadian yang tidak terpikir oleh perancangnya', salah: 'Siapa yang menemukan kesalahan pada rumah Genta?', ok: 'Benar. Orang lain melihat hal yang terlewat.' }], 2800)),
    tahap(lengkapi({ teks: 'Anisa ingin atap jemuran menutup saat hujan turun. Atap itu juga harus menutup saat hari menjadi gelap. Lengkapi aturannya.', adegan: () => program([ketika('KETIKA {hujan turun} {?0} {hari menjadi gelap}', 'b|TUTUP {atap jemuran}')], { nomor: false }).node, opsi: ['DAN', 'ATAU', 'BUKAN'], jawab: { 0: 'ATAU' }, salah: 'Atap harus menutup walaupun hanya satu kejadian yang terjadi.', ok: 'Benar. Salah satu kejadian saja sudah cukup.' }),
      lengkapi({ teks: 'Sekarang, tulis tiga aturan untuk rumah pintarmu. Pakailah paling sedikit dua sensor dan dua alat. Satu aturan harus memakai DAN, ATAU, atau BUKAN.', adegan: FORM, opsi: OPSIF, jawab: Object.assign((n, ctx) => { const a = baca(n), m = masalah(a); if (!m) rumahku.taruh(ctx, a); return m ? m[1] : []; }, { contoh: { e1: 'udara menjadi panas', s1: 'BUKAN hujan', p1: 'BUKA jendela', e2: 'hujan turun', s2: 'tanpa syarat', p2: 'TUTUP jendela', e3: 'hari menjadi gelap', s3: 'orang > 0', p3: 'NYALAKAN lampu' } }), salah: (k, n) => masalah(baca(n))[0], ok: 'Bagus. Rumahmu sudah memiliki tiga aturan. Pada soal berikutnya, rumah itu akan diuji.' })),
    ujiRumah,
  ]),
};
