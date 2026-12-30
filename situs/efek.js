(() => {
  // Tulisan muncul halus satu per satu
  const LAMA = 900;  // lama satu animasi (milidetik)
  const JEDA = 150;  // jarak antar baris (milidetik)
  const NAIK = 18;   // jarak geser dari bawah (px)

  if (!('IntersectionObserver' in window)) return;

  const daftar = [...document.querySelectorAll(
    'header canvas, header p, header h1, header .tombol, section > p, section h2, section .chip, section li, .kartu, figure, footer'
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
