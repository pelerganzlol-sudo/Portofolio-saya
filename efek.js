(() => {
  const JUMLAH = 25;   // banyaknya semut
  const JEDA = 700;    // jeda muncul (milidetik)
  const UKURAN = 28;   // besar semut (px)
  const LAJU = 60;     // kecepatan (px per detik)

  const gambar = `<svg viewBox="0 0 40 24" width="${UKURAN}" fill="#1a1008" stroke="#1a1008" stroke-width="1.5">
    <path fill="none" d="M17 12L11 3M20 12V2M23 12L29 3M17 12L11 21M20 12V22M23 12L29 21M33 10L38 5M33 14L38 19"/>
    <ellipse cx="10" cy="12" rx="8" ry="5.5"/><ellipse cx="21" cy="12" rx="5" ry="3"/><circle cx="31" cy="12" r="4.5"/></svg>`;

  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  // pointer-events:none supaya semut tidak menghalangi klik
  layer.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483647';
  document.body.appendChild(layer);

  const semut = [];

  function tambah() {
    const el = document.createElement('div');
    el.innerHTML = gambar;
    el.style.cssText = 'position:absolute;left:0;top:0;filter:drop-shadow(0 0 1px #fff)';
    layer.appendChild(el);
    // muncul memudar pelan-pelan
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1500, easing: 'ease-in-out' });

    // masuk dari salah satu tepi layar
    const sisi = Math.floor(Math.random() * 4);
    const x = sisi === 0 ? -UKURAN : sisi === 1 ? innerWidth : Math.random() * innerWidth;
    const y = sisi === 2 ? -UKURAN : sisi === 3 ? innerHeight : Math.random() * innerHeight;
    const arah = Math.atan2(innerHeight / 2 - y, innerWidth / 2 - x);
    semut.push({ el, x, y, arah, belok: 0 });

    if (semut.length < JUMLAH) setTimeout(tambah, JEDA);
  }

  let lalu = performance.now();
  function jalan(kini) {
    const dt = Math.min((kini - lalu) / 1000, 0.05);
    lalu = kini;
    for (const s of semut) {
      // belok sedikit demi sedikit supaya gerakannya mulus
      s.belok = Math.max(-1, Math.min(1, s.belok + (Math.random() - 0.5) * dt * 4));
      s.arah += s.belok * dt;
      // kalau keluar layar, putar balik ke tengah
      if (s.x < -40 || s.x > innerWidth + 40 || s.y < -40 || s.y > innerHeight + 40) {
        s.arah = Math.atan2(innerHeight / 2 - s.y, innerWidth / 2 - s.x);
      }
      s.x += Math.cos(s.arah) * LAJU * dt;
      s.y += Math.sin(s.arah) * LAJU * dt;
      s.el.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${s.arah}rad)`;
    }
    requestAnimationFrame(jalan);
  }

  tambah();
  requestAnimationFrame(jalan);
})();

(() => {
  // Atur di sini: makin kecil angkanya, makin gelap / makin pudar
  const GELAP = 0.7;   // kecerahan (1 = asli)
  const WARNA = 0.65;  // kepekatan warna (1 = asli)
  const HANGAT = 0.25; // nuansa kecokelatan (0 = tidak ada)

  const pola = /((?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic}\uFE0F?)*)/gu;

  const pencari = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const teks = [];
  while (pencari.nextNode()) {
    const n = pencari.currentNode;
    if (!n.parentElement.closest('script, style, textarea, option, svg')) teks.push(n);
  }

  for (const n of teks) {
    const bagian = n.textContent.split(pola);
    if (bagian.length === 1) continue;
    // bungkus jadi satu span supaya tata letak tombol/kartu tidak berubah
    const bungkus = document.createElement('span');
    bagian.forEach((isi, i) => {
      if (i % 2 === 0) return bungkus.append(isi);
      const emoji = document.createElement('span');
      emoji.textContent = isi;
      emoji.style.filter = `sepia(${HANGAT}) saturate(${WARNA}) brightness(${GELAP})`;
      bungkus.append(emoji);
    });
    n.replaceWith(bungkus);
  }
})();
