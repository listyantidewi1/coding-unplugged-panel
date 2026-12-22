// Shared pieces for the PAUD activities 13 to 36: a round runner, picture
// cards, speech bubbles, a two-team frame for the extra modes, and a small
// map with command cards (bee, boat, ant).

import { el, onTap, button, choice, dnd, shake } from '../core/kit.js';
import { gb } from './gambar-buku.js';

export { el, onTap, button, choice, dnd, shake, gb };

// Builds `create` for an activity from a list of rounds. Each round is
// (wrap, ctx, next); `next()` counts the round as solved and moves on.
export function ronde(cls, plan, jeda = 1600) {
  return (root, ctx) => {
    const wrap = el('div', { class: `act pk ${cls}` });
    root.append(wrap);
    let mati = false;
    const next = (t = jeda) => { if (ctx.solved()) setTimeout(() => { if (!mati) render(); }, t); };
    function render() {
      wrap.replaceChildren();
      plan[ctx.round % plan.length](wrap, ctx, next);
    }
    render();
    return { destroy() { mati = true; } };
  };
}

export const tanya = (teks) => el('p', { class: 'prompt' }, teks);

// One line of feedback under the board. Its height is reserved so the board
// does not jump when a message appears.
export function kabar() {
  const node = el('p', { class: 'reveal pk-kabar' });
  const tulis = (teks, cls) => { node.className = `reveal pk-kabar ${cls}`; node.textContent = teks; };
  return { node, ok: (t) => tulis(t, ''), salah: (t) => tulis(t, 'bad'), info: (t) => tulis(t, 'info'), hapus: () => tulis('', '') };
}

// A card that can be tapped: a picture with an optional label below it.
export function kartu(isi, label, onKetuk, cls = '') {
  const b = el('button', { class: `pk-kartu ${cls}`, type: 'button' }, isi, label ? el('b', null, label) : null);
  return onKetuk ? onTap(b, () => { if (!b.disabled) onKetuk(b); }) : b;
}

export const balon = (teks, cls = '') => el('div', { class: `pk-balon ${cls}` }, teks);
export const nomor = (n) => el('i', { class: 'pk-nomor' }, n);

// Resizes one drawing relative to the others on the same screen.
export function skala(svg, s) {
  svg.style.setProperty('--s', s);
  return svg;
}

// Reads a sentence aloud when the device has an Indonesian voice. The text is
// always on screen too, so nothing is lost without a voice.
export function bacakan(teks, sound) {
  try {
    if (sound.muted || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(teks);
    u.lang = 'id-ID';
    u.rate = 0.9;
    const suara = speechSynthesis.getVoices().find((v) => /^id\b|^id[-_]/i.test(v.lang));
    if (suara) u.voice = suara;
    speechSynthesis.speak(u);
  } catch { /* no speech on this device */ }
}

export function pengeras(teks, sound) {
  return onTap(el('button', { class: 'pk-suara', type: 'button', 'aria-label': 'Dengarkan petunjuk' }, el('span', null, '🔊'), el('b', null, teks)),
    () => bacakan(teks, sound));
}

// Frame for "one team hides, the other team guesses". `sembunyi(wrap, t)` calls
// t.siap(rahasia); `tebak(wrap, t)` calls t.selesai(poin, pesan).
// With tirai = false nothing is hidden and the second team starts right away.
export function duaTim(cls, { sembunyi, tebak, tirai = true }) {
  return (root, ctx) => {
    const wrap = el('div', { class: `act pk ${cls}` });
    root.append(wrap);
    const skor = [0, 0];
    let giliran = 0;
    const papanSkor = () => el('p', { class: 'pk-skor' }, el('span', null, `Tim 1: ${skor[0]} poin`), el('span', null, `Tim 2: ${skor[1]} poin`));
    function mulai() {
      const a = giliran % 2, b = 1 - a;
      const t = { a: `Tim ${a + 1}`, b: `Tim ${b + 1}`, ctx };
      wrap.replaceChildren();
      t.siap = (rahasia) => {
        t.rahasia = rahasia;
        if (!tirai) { wrap.replaceChildren(); tebak(wrap, t); wrap.append(papanSkor()); return; }
        wrap.replaceChildren(
          el('div', { class: 'pk-tirai' }, '🙈'),
          tanya(`Sudah disembunyikan. ${t.b}, sekarang kalian boleh melihat layar.`),
          button(`${t.b} siap menebak`, () => { wrap.replaceChildren(); tebak(wrap, t); wrap.append(papanSkor()); }, 'primary'));
      };
      t.selesai = (poin, pesan) => {
        skor[b] += poin;
        if (poin) ctx.sound.win(); else ctx.sound.bad();
        // The question is answered, so its text makes room for the result.
        for (const x of wrap.querySelectorAll(':scope > .prompt, :scope > .pk-kabar, :scope > .pk-skor')) x.remove();
        wrap.append(el('p', { class: `reveal ${poin ? '' : 'info'}` }, `${pesan} ${t.b} mendapat ${poin} poin.`), papanSkor(),
          button('🔁 Tukar peran', () => { giliran++; mulai(); }, 'primary'));
      };
      sembunyi(wrap, t);
      wrap.append(papanSkor());
    }
    mulai();
  };
}

// ---------- maps and command cards ----------
export const ARAH = { atas: [0, 1], kanan: [1, 0], bawah: [0, -1], kiri: [-1, 0] };
const PUTAR = { atas: 0, kanan: 90, bawah: 180, kiri: 270 };
const NAMA = { atas: 'panah ke atas', kanan: 'panah ke kanan', bawah: 'panah ke bawah', kiri: 'panah ke kiri' };
export const petak = (nama) => ['ABCDEFGH'.indexOf(nama[0]), Number(nama.slice(1)) - 1];
export const namaPetak = ([x, y]) => `${'ABCDEFGH'[x]}${y + 1}`;

export function gambarPanah(arah) {
  const s = el('span', { class: 'pk-panah', style: { '--putar': `${PUTAR[arah]}deg` } });
  s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 12.5h-4.6V21H8.6v-8.5H4z"/></svg>';
  return s;
}

// A map with lettered columns and numbered rows. `isi` maps a cell name to
// {gambar, label, cls}. The walker moves with taruh(nama).
export function peta({ kolom, baris, isi = {}, pion, onPetak, cls = '' }) {
  const sel = {};
  const node = el('div', { class: `pk-peta ${cls}`, style: { '--kol': kolom, '--bar': baris } });
  for (let y = baris - 1; y >= 0; y--) {
    node.append(el('b', null, y + 1));
    for (let x = 0; x < kolom; x++) {
      const nama = namaPetak([x, y]);
      const p = isi[nama];
      const c = el('div', { class: `pk-petak ${p?.cls ?? ''}`, 'data-petak': nama }, p?.gambar ? el('span', { class: 'pk-isi' }, p.gambar()) : null, p?.label ? el('small', null, p.label) : null);
      if (onPetak) onTap(c, () => onPetak(nama, c));
      sel[nama] = c;
      node.append(c);
    }
  }
  node.append(el('b'), ...'ABCDEFGH'.slice(0, kolom).split('').map((h) => el('b', null, h)));
  const orang = el('span', { class: 'pk-pion' }, pion?.());
  return {
    node, sel,
    di: null,
    taruh(nama, suasana = '') {
      this.di = nama;
      orang.className = `pk-pion ${suasana}`;
      sel[nama].append(orang);
    },
    geleng() { orang.classList.remove('geleng'); void orang.offsetWidth; orang.classList.add('geleng'); },
    jejak(nama) { sel[nama].classList.add('jejak'); },
    bersih() { Object.values(sel).forEach((c) => c.classList.remove('jejak')); },
    pion: orang,
  };
}

// Next cell in one direction, or null outside the map.
export function maju(nama, arah, kolom, baris) {
  const [x, y] = petak(nama), [dx, dy] = ARAH[arah];
  const p = [x + dx, y + dy];
  return p[0] < 0 || p[1] < 0 || p[0] >= kolom || p[1] >= baris ? null : namaPetak(p);
}

// A row of numbered command cards. `lain` holds cards that are not arrows,
// e.g. {isap: {gambar, label}}. Tapping a card calls onKartu(i, node).
export function kartuPerintah(program, { lain = {}, onKartu, kosong = 0 } = {}) {
  const node = el('div', { class: 'pk-program' });
  let isi = program.slice();
  let menyala = -1;
  function gambar() {
    node.replaceChildren(...isi.map((a, i) => {
      const k = el('button', { class: `pk-perintah ${lain[a] ? `lain ${a}` : ''} ${i === menyala ? 'nyala' : ''}`, type: 'button', 'aria-label': lain[a]?.label ?? NAMA[a] },
        lain[a] ? [lain[a].gambar(), el('small', null, lain[a].label)] : gambarPanah(a), el('i', null, i + 1));
      return onKartu ? onTap(k, () => onKartu(i, k)) : k;
    }), ...Array.from({ length: Math.max(0, kosong - isi.length) }, (_, i) => el('span', { class: 'pk-perintah kosong' }, el('i', null, isi.length + i + 1))));
  }
  gambar();
  return {
    node,
    get isi() { return isi; },
    atur(p) { isi = p.slice(); menyala = -1; gambar(); },
    nyala(i) { menyala = i; gambar(); },
  };
}

export function papanPanah(pilihan, onPilih, lain = {}) {
  return el('div', { class: 'pk-pilih-panah' }, pilihan.map((a) => onTap(el('button', { class: `pk-perintah ${lain[a] ? `lain ${a}` : ''}`, type: 'button', 'aria-label': lain[a]?.label ?? NAMA[a] },
    lain[a] ? [lain[a].gambar(), el('small', null, lain[a].label)] : gambarPanah(a)), () => onPilih(a))));
}

// Number buttons. benar(n, b) runs on the right one, salah(n, b) on the others.
export function pilihAngka(daftar, jawaban, { benar, salah }) {
  let selesai = false;
  return el('div', { class: 'pk-angka' }, daftar.map((n) => onTap(el('button', { class: 'pk-tombol-angka', type: 'button' }, n), (e) => {
    const b = e.currentTarget;
    if (selesai || b.disabled) return;
    if (n !== jawaban) { b.disabled = true; shake(b); salah(n, b); return; }
    selesai = true;
    b.classList.add('benar');
    benar(n, b);
  })));
}

// Runs step(0…n-1) every `ms`, then done(). Stops when `node` leaves the page.
export function langkah(node, n, ms, step, done) {
  let i = 0;
  (function maju() {
    if (!node.isConnected) return;
    if (i === n) { done?.(); return; }
    step(i++);
    setTimeout(maju, ms);
  }());
}
