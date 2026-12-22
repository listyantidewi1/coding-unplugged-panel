// Shared pieces for the SD Awal activities 17 to 32. Builds on paud-kit.js and
// adds the drawings of those sheets and a series of questions under one scene.

import { el, onTap, shake, tanya, kabar } from './paud-kit.js';
import './gambar-sda.js';

export * from './paud-kit.js';

// One answer button. `isi` may be a node or an emoji shown above the label.
export function tombol(isi, label, onKetuk, cls = '') {
  const b = el('button', { class: `sd-pilih ${cls}`, type: 'button', 'aria-label': label || null }, isi, label ? el('b', null, label) : null);
  return onTap(b, () => { if (!b.disabled) onKetuk(b); });
}

// Questions under a scene that stays on screen. `soal` is a list of
// {teks, opsi, benar, salah, ok, sesudah, jeda}: opsi holds labels or
// [picture, label] pairs, benar is the right label, and salah is a hint or a
// function that gives one per wrong label. selesai() runs after the last one.
export function beruntun(wrap, ctx, adegan, soal, selesai, cls = '') {
  const p = tanya(''), opsi = el('div', { class: `sd-opsi ${cls}` }), pesan = kabar();
  let i = 0;
  function muat() {
    const s = soal[i];
    let beres = false;
    p.textContent = s.teks;
    s.mulai?.();
    opsi.classList.toggle('panjang', s.opsi.some((o) => (Array.isArray(o) ? o[1] : String(o)).length > 24));
    opsi.replaceChildren(...s.opsi.map((o) => {
      const [isi, label] = Array.isArray(o) ? o : [null, String(o)];
      return tombol(isi, label, (b) => {
        if (beres) return;
        if (label !== String(s.benar)) {
          b.disabled = true;
          shake(b);
          ctx.mistake();
          pesan.salah(typeof s.salah === 'function' ? s.salah(label) : s.salah);
          return;
        }
        beres = true;
        b.classList.add('benar');
        pesan.ok(s.ok);
        s.sesudah?.(b);
        i++;
        if (i === soal.length) { selesai(); return; }
        ctx.sound.good();
        setTimeout(() => { if (p.isConnected) { pesan.hapus(); muat(); } }, s.jeda ?? 2000);
      });
    }));
  }
  wrap.append(...[p, adegan, opsi, pesan.node].filter(Boolean));
  muat();
}
