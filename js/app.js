// Shell: hash router, activity list, start screen and toolbar.
// Routes (the QR code on each worksheet points at #/<id>):
//   #/                          daftar aktivitas (?jenjang=paud&kategori=coding untuk menyaring)
//   #/<id>                      layar mulai satu aktivitas
//   #/<id>?mode=sendiri         langsung main sendiri / satu kelas
//   #/<id>?mode=giliran-3       3 tim bergiliran di satu papan
//   #/<id>?mode=lomba-2         2 pemain berlomba, layar dibagi
//   #/<id>?mode=<extra>         mode khusus aktivitas (kreasi, pasangan, …)
//   …&waktu=tanpa               main tanpa jam (lomba dinilai dari jumlah salah)
//   #/tentang                   tentang & lisensi

import { activities, findActivity, JENJANG } from './activities/registry.js';
import { el, button, onTap, newSeed } from './core/util.js';
import { runSession, PLAYER_COLORS } from './core/session.js';
import { sound } from './core/sound.js';
import { PENGANTAR, KATEGORI, PENGAYAAN } from './activities/meta.js';
import { KONTEKS } from './activities/konteks.js';
import { ALOKASI } from './activities/alokasi.js';

// The teacher's last choice of clock or no clock is remembered on this panel.
const simpanWaktu = {
  get() { try { return localStorage.getItem('cu-waktu') !== 'tanpa'; } catch { return true; } },
  set(v) { try { localStorage.setItem('cu-waktu', v ? 'dengan' : 'tanpa'); } catch { /* storage blocked */ } },
};

// Book categories; the third label is shown only once an activity uses it.
const KATS = [
  { id: 'coding', label: 'Coding', icon: '⌨️' },
  { id: 'ct', label: 'Computational Thinking', icon: '🧠' },
  { id: 'literasi', label: 'Literasi Digital & KA', icon: '🛡️' },
];
const katOf = (a) => KATS.find((k) => k.id === KATEGORI[a.id]);
// "Pengayaan": the topic comes from CS Unplugged and is not in the Indonesian curriculum.
const katBadge = (a) => {
  const k = katOf(a);
  const badges = [k ? el('span', { class: `kat kat-${k.id}` }, `${k.icon} ${k.label}`) : null,
    PENGAYAAN.includes(a.id) ? el('span', { class: 'kat kat-pengayaan', title: 'Topik ini berasal dari CS Unplugged dan tidak ada di kurikulum nasional' }, '✨ Pengayaan') : null].filter(Boolean);
  return badges.length ? el('span', { class: 'kat-baris' }, badges) : null;
};

const app = document.getElementById('app');
let current = null;

function go(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

function route() {
  current?.destroy?.();
  current = null;
  app.replaceChildren();
  const [path, query] = (location.hash.slice(1) || '/').split('?');
  const params = new URLSearchParams(query || '');
  const parts = path.split('/').filter(Boolean);

  if (parts[0] === 'tentang') return renderAbout();
  // #/aktivitas/<id> is the older long form; keep it working.
  const id = parts[0] === 'aktivitas' ? parts[1] : parts[0];
  if (id) {
    const a = findActivity(decodeURIComponent(id));
    if (!a) return renderNotFound();
    const mode = parseMode(a, params.get('mode'));
    // ?soal=N opens at question N, so a teacher can go straight to it.
    if (mode) mode.start = Math.max(0, (parseInt(params.get('soal'), 10) || 1) - 1);
    if (mode) mode.timed = params.get('waktu') !== 'tanpa';
    return mode ? renderPlay(a, mode) : renderStart(a);
  }
  renderHome(params.get('jenjang'), params.get('kategori'));
}

function parseMode(a, value) {
  if (!value) return null;
  if (value === 'sendiri') return { mode: 'solo', players: 1 };
  const m = /^(giliran|lomba)-([2-4])$/.exec(value);
  if (m && Number(m[2]) <= a.maxPlayers) return { mode: m[1] === 'giliran' ? 'turns' : 'race', players: Number(m[2]) };
  const extra = a.extraModes?.find((x) => x.id === value);
  return extra ? { mode: 'extra', players: 1, extra } : null;
}

function toolbar(title, backHash, extra = null) {
  const soundBtn = button(sound.muted ? '🔇' : '🔊', () => {
    sound.setMuted(!sound.muted);
    soundBtn.textContent = sound.muted ? '🔇' : '🔊';
  }, 'icon');
  soundBtn.setAttribute('aria-label', 'Suara');
  const fsBtn = button('⛶', toggleFullscreen, 'icon');
  fsBtn.setAttribute('aria-label', 'Layar penuh');
  return el('header', { class: 'toolbar' },
    backHash ? button('← Kembali', () => go(backHash), 'ghost') : el('span', { class: 'logo' }, '🧩'),
    el('h1', null, title),
    extra, soundBtn, fsBtn);
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}

function jenjangOf(a) {
  return JENJANG.find((j) => j.id === a.jenjang);
}

function renderHome(filter, kat) {
  const link = (j, k) => { const q = new URLSearchParams(); if (j) q.set('jenjang', j); if (k) q.set('kategori', k); const t = q.toString(); return t ? `#/?${t}` : '#/'; };
  const tabs = el('nav', { class: 'tabs' },
    [{ id: '', label: 'Semua' }, ...JENJANG].map((j) => {
      const b = button(j.label, () => go(link(j.id, kat)), (filter || '') === j.id ? 'tab on' : 'tab');
      return b;
    }));
  const used = KATS.filter((k) => activities.some((a) => KATEGORI[a.id] === k.id));
  const katTabs = used.length ? el('nav', { class: 'tabs kat-tabs' },
    [{ id: '', label: 'Semua kategori', icon: '' }, ...used].map((k) => button(`${k.icon} ${k.label}`.trim(), () => go(link(filter, k.id)), (kat || '') === k.id ? `tab on ${k.id ? `kat-${k.id}` : ''}` : 'tab'))) : null;
  const list = activities.filter((a) => (!filter || a.jenjang === filter) && (!kat || KATEGORI[a.id] === kat));
  const grid = el('div', { class: 'cards' },
    list.length ? list.map((a) => onTap(el('button', { class: 'card', type: 'button' },
      el('span', { class: 'card-icon' }, a.icon),
      el('span', { class: 'card-title' }, a.title),
      el('span', { class: 'card-topic' }, a.topic),
      el('span', { class: 'badge' }, `${jenjangOf(a).label} · ${a.age}`), katBadge(a)), () => go(`#/${a.id}`)))
      : el('p', { class: 'empty' }, 'Aktivitas untuk jenjang ini sedang disiapkan.'));
  app.append(
    toolbar('Coding & Computational Thinking'),
    el('div', { class: 'page' }, tabs, katTabs, grid,
      el('footer', { class: 'foot' },
        el('a', { href: '#/tentang' }, 'Tentang & lisensi'))));
}

function renderStart(a) {
  let timed = simpanWaktu.get();
  const open = (value) => go(`#/${a.id}?mode=${value}${timed || a.extraModes?.some((x) => x.id === value) ? '' : '&waktu=tanpa'}`);
  // Learning first: the clock is optional. Without it a race is won by the fewest mistakes.
  const waktuBtn = (v, label) => button(label, () => { timed = v; simpanWaktu.set(v); pilihWaktu.replaceChildren(...opsiWaktu()); }, timed === v ? 'small on' : 'small');
  const opsiWaktu = () => [el('span', null, '⏱️ Waktu:'), waktuBtn(true, 'Dengan waktu'), waktuBtn(false, 'Tanpa waktu'),
    el('small', null, timed ? 'Jam baru berjalan setelah tombol Mulai ditekan. Dalam lomba, pemain yang paling cepat selesai akan menjadi juara.' : 'Tidak ada jam yang berjalan. Dalam lomba, pemain yang paling sedikit salah akan menjadi juara.')];
  const pilihWaktu = el('div', { class: 'pilih-waktu' }, opsiWaktu());
  const counts = [2, 3, 4].filter((n) => n <= a.maxPlayers);
  const dots = (n) => el('span', { class: 'mode-dots' }, PLAYER_COLORS.slice(0, n).map((c) => el('i', { style: { background: c } })));
  const pick = (prefix, unit) => el('div', { class: 'mode-pick' },
    counts.map((n) => {
      const b = button(String(n), () => open(`${prefix}-${n}`), 'small');
      b.setAttribute('aria-label', `${n} ${unit}`);
      return b;
    }));

  const modes = [
    onTap(el('button', { class: 'mode', type: 'button' }, dots(1),
      el('b', null, 'Sendiri/Kelas'),
      el('small', null, 'Semua soal dikerjakan di satu layar. Mode ini cocok untuk satu anak, atau untuk satu kelas yang dipandu oleh guru.')), () => open('sendiri')),
    el('div', { class: 'mode' }, dots(4),
      el('b', null, 'Bergiliran'),
      el('small', null, 'Setiap tim mendapat giliran menjawab di layar yang sama dan mengumpulkan poin dari jawabannya. Pilih jumlah timnya:'),
      pick('giliran', 'tim')),
    el('div', { class: 'mode' }, el('span', { class: 'mode-dots split' }, '◧'),
      el('b', null, 'Berlomba'),
      el('small', null, 'Layar dibagi menjadi beberapa bagian, dan setiap pemain mengerjakan soal yang sama di bagiannya masing-masing. Aturan juaranya tertulis di bagian Waktu. Pilih jumlah pemainnya:'),
      pick('lomba', 'pemain')),
    ...(a.extraModes || []).map((x) => onTap(el('button', { class: 'mode free', type: 'button' },
      el('span', { class: 'mode-dots' }, x.icon),
      el('b', null, x.label),
      el('small', null, x.desc)), () => open(x.id))),
  ];
  app.append(
    toolbar(a.title, '#/'),
    el('div', { class: 'page start' },
      el('div', { class: 'start-icon' }, a.icon),
      el('p', { class: 'meta' }, `${jenjangOf(a).label}, usia ${a.age.replace(/ th$/, ' tahun')}. Topik: ${a.topic}`, ' ', katBadge(a)),
      ALOKASI[a.id] && el('p', { class: 'meta alokasi' }, `🕘 Waktu di kelas sekitar ${ALOKASI[a.id]}. Di layar ini ada ${a.rounds} soal.`),
      PENGANTAR[a.id] ? el('div', { class: 'start-isi' }, story(a), el('div', { class: 'modes-kolom' }, pilihWaktu, el('div', { class: 'modes' }, modes)))
        : [el('p', { class: 'goal' }, a.goal), pilihWaktu, el('div', { class: 'modes' }, modes)],
      el('p', { class: 'credit' }, `Kode aktivitas: ${a.id}.`,
        a.source ? [' Konsep aktivitas ini terinspirasi dari ', el('a', { href: a.source.url, target: '_blank', rel: 'noopener' }, a.source.name), '.'] : null)));
}

// The worksheet's introduction: situation, problem and why it matters, the task.
function story(a) {
  const paras = PENGANTAR[a.id];
  if (!paras) return null;
  return el('section', { class: 'pengantar', 'aria-label': 'Pengantar' }, paras.map((p) => el('p', { html: p })));
}

function showStory(a) {
  const close = () => box.remove();
  const box = onTap(el('div', { class: 'pengantar-layar' },
    onTap(el('div', { class: 'pengantar-kartu' }, el('h2', null, `${a.icon} ${a.title}`), story(a),
      el('div', { class: 'pengantar-tombol' }, button('Tutup', close, 'primary'))), (e) => e.stopPropagation())), close);
  document.body.append(box);
}

function renderPlay(a, { mode, players, extra, start: first = 0, timed = true }) {
  const back = `#/${a.id}`;
  const storyBtn = PENGANTAR[a.id] ? button('📖', () => showStory(a), 'icon cerita-ikon') : null;
  storyBtn?.setAttribute('aria-label', 'Baca pengantar');
  // Mulai / Jeda / Lanjutkan: the clock and the boards wait for the teacher.
  const kendali = extra ? null : button('▶ Mulai', () => {
    if (!current) return;
    if (current.phase === 'siap') current.mulai();
    else if (current.phase === 'main') current.jeda();
    else if (current.phase === 'jeda') current.lanjut();
  }, 'primary kendali');
  const onPhase = (p) => {
    if (!kendali) return;
    if (p === 'colek') { kendali.classList.remove('colek'); void kendali.offsetWidth; kendali.classList.add('colek'); return; }
    kendali.hidden = p === 'selesai';
    kendali.textContent = p === 'siap' ? '▶ Mulai' : p === 'main' ? '⏸ Jeda' : '▶ Lanjutkan';
    kendali.classList.toggle('primary', p !== 'main');
  };
  app.append(toolbar(a.title, back, [kendali, storyBtn]));
  // The story stays on screen while playing: who, what the problem is, and what counts as done.
  // Free-play modes add a "how to use" line. Both can be folded away to a single line.
  const k = KONTEKS[a.id];
  if (k || extra?.desc) {
    const isi = el('div', { class: 'konteks-isi' },
      k && el('p', null, el('b', null, '📖 Ceritanya: '), k[0], ' ', el('b', null, '🎯 Tugasmu: '), k[1]),
      extra?.desc && el('p', { class: 'konteks-cara' }, el('b', null, `${extra.icon || 'ℹ️'} ${extra.label}: `), extra.desc));
    const bar = el('section', { class: 'konteks', 'aria-label': 'Cerita dan tugas' }, isi);
    const lipat = button('Sembunyikan', () => {
      const kecil = bar.classList.toggle('dilipat');
      lipat.textContent = kecil ? 'Tampilkan' : 'Sembunyikan';
    }, 'ghost kecil');
    lipat.setAttribute('aria-label', 'Sembunyikan atau tampilkan cerita');
    const tombol = el('div', { class: 'konteks-tombol' }, PENGANTAR[a.id] ? button('Baca cerita lengkap', () => showStory(a), 'ghost kecil') : null, lipat);
    bar.append(tombol);
    // Three or four players share a small screen: start folded to one line.
    if ((players || 1) >= 3) { bar.classList.add('dilipat'); lipat.textContent = 'Tampilkan'; }
    app.append(bar);
  }
  const holder = el('div', { class: 'play' });
  app.append(holder);
  // Replays are fair: "soal yang sama" reuses the seed so every player and team
  // meets the same questions again, and in turn mode the first turn moves on.
  let seed = newSeed();
  let teamOffset = 0;
  const start = (from = first) => {
    current?.destroy?.();
    holder.replaceChildren();
    current = runSession(holder, a, {
      mode, players, extra, first: from, seed, timed, teamOffset, onPhase,
      onExit: () => go(back),
      onReplay: (sama) => {
        if (!sama) seed = newSeed();
        if (mode === 'turns') teamOffset = (teamOffset + 1) % players;
        start(0);
      },
    });
    onPhase(current.phase);
  };
  start();
}

function renderAbout() {
  app.append(
    toolbar('Tentang', '#/'),
    el('div', { class: 'page prose' },
      el('h2', null, 'Coding & Computational Thinking Unplugged'),
      el('p', null, 'Situs ini adalah versi digital lembar kerja dalam buku. Setiap aktivitas dapat dimainkan sendiri, bersama satu kelas, atau oleh 2–4 anak sekaligus di Papan Interaktif Digital (PID) dengan layar yang dibagi.'),
      el('p', null, 'Situs ini berjalan sepenuhnya di peramban, sehingga tidak ada data anak yang dikirim atau disimpan di server. Setelah dibuka sekali, situs ini dapat digunakan tanpa internet.'),
      el('h3', null, 'Atribusi'),
      el('p', null, 'Konsep sebagian aktivitas terinspirasi dari ',
        el('a', { href: 'https://www.csunplugged.org/', target: '_blank', rel: 'noopener' }, 'CS Unplugged'),
        ' (csunplugged.org), karya University of Canterbury, Selandia Baru. Aktivitas di buku dan situs ini dirancang ulang untuk kurikulum Indonesia.')));
}

function renderNotFound() {
  app.append(toolbar('Tidak ditemukan', '#/'),
    el('div', { class: 'page start' }, el('p', { class: 'goal' }, 'Aktivitas ini belum tersedia. Periksa kembali kode QR-nya, atau pilih aktivitas lain dari daftar.')));
}

// Long-press on a panel opens the context menu; it only gets in the way here.
window.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
