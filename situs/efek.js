(() => {
  // Tampilan khusus layar lebar (laptop / HP dimiringkan)
  // bagi tiap bagian jadi sisi kiri dan sisi kanan
  document.querySelectorAll('section').forEach(bagian => {
    const anak = [...bagian.children];
    // "Tentang" dibelah di judul Keahlian, bagian lain setelah judulnya
    const belah = bagian.id === 'tentang'
      ? anak.findIndex((e, i) => i > 1 && e.tagName === 'H2')
      : anak.findIndex(e => e.tagName === 'H2') + 1;
    if (belah < 1) return;
    const kiri = document.createElement('div'), kanan = document.createElement('div');
    kiri.className = 'kiri';
    kanan.className = 'kanan';
    kiri.append(...anak.slice(0, belah));
    kanan.append(...anak.slice(belah));
    bagian.append(kiri, kanan);
  });

  const gaya = document.createElement('style');
  gaya.textContent = `
  @media (min-width:700px) and (orientation:landscape){
    header,section{max-width:1500px;padding-left:5vw;padding-right:5vw}
    nav{justify-content:flex-start;padding-left:5vw;padding-right:5vw}
    header{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr auto auto auto auto 1fr;column-gap:48px;text-align:left}
    header canvas{grid-column:1;grid-row:1/-1;place-self:center;width:min(100%,460px,75vh);height:auto}
    header .kecil{grid-row:2}
    header h1{grid-row:3;font-size:clamp(44px,5.5vw,68px)}
    header h1+p{grid-row:4;margin-bottom:20px}
    header .tombol{grid-row:5}
    header>:not(canvas){grid-column:2;justify-self:start}
    section{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);column-gap:6vw;align-items:start}
    #tentang{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
    .kiri{position:sticky;top:90px}
    #tentang .kanan h2{margin-top:0!important}
    .grid{grid-template-columns:repeat(2,1fr)}
    .galeri{grid-template-columns:repeat(4,1fr)}
  }`;
  document.head.appendChild(gaya);
})();

(() => {
  // Tulisan muncul halus satu per satu
  const LAMA = 900;  // lama satu animasi (milidetik)
  const JEDA = 150;  // jarak antar baris (milidetik)
  const NAIK = 18;   // jarak geser dari bawah (px)

  if (!('IntersectionObserver' in window)) return;

  const daftar = [...document.querySelectorAll(
    'header canvas, header p, header h1, header .tombol, section > p, section > div > p, section h2, section .chip, section li, .kartu, figure, footer'
  )];
  daftar.forEach(el => el.style.opacity = '0');

  function mulai() {
    const pengamat = new IntersectionObserver(entri => {
      entri.filter(e => e.isIntersecting).forEach((e, i) => {
        const el = e.target;
        pengamat.unobserve(el);
        el.style.opacity = '';
        el.animate(
          [{ opacity: 0, translate: `0 ${NAIK}px` }, { opacity: 1, translate: '0 0' }],
          { duration: LAMA, delay: i * JEDA, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' }
        );
      });
    });
    daftar.forEach(el => pengamat.observe(el));
  }

  // tunggu layar "Ketuk untuk masuk" ditutup dulu
  const tombol = document.getElementById('mulai');
  if (tombol && !tombol.hidden) tombol.addEventListener('click', mulai, { once: true });
  else mulai();
})();

(() => {
  // Ikon imut buatan sendiri (warna gelap-kalem) pengganti emoji
  const BULU = '#b08968', TUA = '#6f4e37', MUDA = '#d9c3a5', PINK = '#c27c7c', HITAM = '#24170f', BIRU = '#6c8a9e';
  const garis = (d, w = 2.2, c = HITAM) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bulat = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const oval = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
  const kepala = `<path d="M7 20L8 5l10 7h12l10-7 1 15z" fill="${BULU}"/>` + oval(24, 26, 19, 16, BULU) +
    `<path d="M10 14V9l5 4zM38 14V9l-5 4z" fill="${PINK}"/>`;
  const hidung = oval(24, 30, 2.2, 1.6, PINK) + garis('M20 33q2 2 4 0q2 2 4 0', 1.6);
  const pipi = oval(12, 31, 3.5, 2, PINK) + oval(36, 31, 3.5, 2, PINK);
  const merem = garis('M12 25q4 4 8 0M28 25q4 4 8 0');
  const senang = garis('M12 27q4-5 8 0M28 27q4-5 8 0');
  const melek = bulat(16, 25, 3, HITAM) + bulat(32, 25, 3, HITAM) + bulat(17, 24, 1, '#fff') + bulat(33, 24, 1, '#fff');
  const wajah = mata => kepala + pipi + mata + hidung;

  const IKON = {
    '😴': wajah(merem) + garis('M36 3h6l-6 6h6', 2, BIRU),
    '🥺': kepala + pipi + bulat(16, 26, 6, HITAM) + bulat(32, 26, 6, HITAM) + bulat(18, 23, 2.3, '#fff') + bulat(34, 23, 2.3, '#fff') + bulat(14, 29, 1, '#fff') + bulat(30, 29, 1, '#fff') + oval(24, 34, 2, 1.4, PINK),
    '📦': wajah(melek) + `<path d="M5 31h38v15H5z" fill="${TUA}"/>` + garis('M5 31h38M24 31v15', 2, MUDA) + oval(13, 31, 4, 3, MUDA) + oval(35, 31, 4, 3, MUDA),
    '🐭': garis('M38 34q9 2 6 10', 2.5, PINK) + bulat(13, 17, 9, '#8d8580') + bulat(35, 17, 9, '#8d8580') + bulat(13, 17, 5, PINK) + bulat(35, 17, 5, PINK) + oval(24, 29, 15, 13, '#8d8580') + melek + oval(24, 33, 2.4, 1.8, PINK),
    '🧗': `<path d="M31 2h13v44H31z" fill="${TUA}"/>` + garis('M36 8v10M40 26v12', 2, MUDA) + oval(22, 33, 8, 11, BULU) + garis('M22 43q-12 3-12-8', 4, BULU) + garis('M25 27l9-7M27 39l7 2', 4, BULU) + '<g transform="translate(3 1) scale(.65)">' + wajah(senang) + '</g>',
    '🧼': wajah(senang) + `<g fill="#9fbccd">${'<circle cx="8" cy="40" r="6"/><circle cx="17" cy="43" r="4"/><circle cx="41" cy="11" r="5"/><circle cx="35" cy="4" r="3"/>'}</g>`,
    '🔊': wajah(senang) + garis('M41 34q4 4 0 9M45 31q6 7 0 15M7 34q-4 4 0 9', 2, BIRU),
    '⌨': '<g transform="translate(7 0) scale(.72)">' + wajah(merem) + '</g>' + `<rect x="3" y="30" width="42" height="15" rx="4" fill="${BIRU}"/>` + garis('M9 35h1M16 35h1M23 35h1M30 35h1M37 35h1M14 40h20', 2.6, MUDA) + oval(12, 30, 4.5, 3.5, MUDA) + oval(36, 30, 4.5, 3.5, MUDA),
    '🐾': oval(24, 33, 12, 10, BULU) + oval(8, 22, 5, 6.5, BULU) + oval(17, 11, 5, 6.5, BULU) + oval(31, 11, 5, 6.5, BULU) + oval(40, 22, 5, 6.5, BULU) + oval(24, 34, 6, 5, PINK),
    'speaker': `<path d="M7 18h9l12-10v32L16 30H7z" fill="${BULU}"/>` + garis('M33 17q5 7 0 14M38 12q9 12 0 24', 3, MUDA),
    '🔇': `<path d="M7 18h9l12-10v32L16 30H7z" fill="${BULU}"/>` + garis('M33 18l11 12M44 18L33 30', 3, PINK)
  };

  const buat = isi => {
    const s = document.createElement('span');
    s.innerHTML = `<svg viewBox="0 0 48 48" width="1.5em" height="1.5em" style="vertical-align:-.4em" aria-hidden="true">${isi}</svg>`;
    return s.firstChild;
  };

  const pola = new RegExp('(' + Object.keys(IKON).filter(k => k !== 'speaker').join('|') + ')\\uFE0F?', 'u');

  function ganti(akar) {
    const pencari = document.createTreeWalker(akar, NodeFilter.SHOW_TEXT);
    const teks = [];
    while (pencari.nextNode()) {
      const n = pencari.currentNode;
      if (!n.parentElement.closest('script, style, svg') && pola.test(n.textContent)) teks.push(n);
    }
    for (const n of teks) {
      const tombolSuara = n.parentElement.id === 'suara';
      const bungkus = document.createElement('span');
      n.textContent.split(new RegExp(pola, 'gu')).forEach((isi, i) => {
        if (i % 2 === 0) return bungkus.append(isi);
        bungkus.append(buat(IKON[tombolSuara && isi === '🔊' ? 'speaker' : isi]));
      });
      n.replaceWith(bungkus);
    }
  }

  ganti(document.body);
  // tombol suara mengganti teksnya saat diketuk, jadi diganti lagi
  const suara = document.getElementById('suara');
  if (suara) new MutationObserver(() => ganti(suara)).observe(suara, { childList: true });
})();
