import re, json, shutil, pathlib, urllib.request

def baca(p): return pathlib.Path(p).read_text(encoding="utf-8")
def tulis(p, t): pathlib.Path(p).write_text(t, encoding="utf-8")

def ubah(p, pola, baru, flags=re.M | re.S):
    t, n = re.subn(pola, lambda m: baru(m) if callable(baru) else baru, baca(p), count=1, flags=flags)
    tulis(p, t)
    print("OK   " if n else "LEWAT", p, pola[:45])

def array(p, nama, isi):
    ubah(p, rf"((?:export )?const {nama}\b[^\n]*= )\[.*?^\];", lambda m: m.group(1) + isi + ";")

def dua(en, id_): return {"en": en, "id": id_}

# 1. Foto kucing (CC0 / domain publik, dari Wikimedia Commons)
from PIL import Image, ImageOps
asli = pathlib.Path("public/kucing.jpg")
if not asli.exists():
    url = "https://commons.wikimedia.org/wiki/Special:FilePath/Cat_portrait_(Unsplash).jpg?width=1280"
    req = urllib.request.Request(url, headers={"User-Agent": "portofolio-kucing/1.0"})
    asli.write_bytes(urllib.request.urlopen(req, timeout=60).read())
img = Image.open(asli).convert("RGB")
W, H = 114.8, 120.1
kecil = ImageOps.autocontrast(ImageOps.fit(img, (96, 100), centering=(0.5, 0.4)).convert("L"), 2)
# rasio gambar mengikuti tampilan (baris dirapatkan 0.866)
kecil = ImageOps.fit(img, (574, 520), centering=(0.5, 0.4)).resize((96, 100)).convert("L")
kecil = ImageOps.autocontrast(kecil, 2)
titik = []
for j in range(100):
    for i in range(96):
        v = kecil.getpixel((i, j))
        if v > 45:
            titik.append([round(i * W / 96, 1), round(j * H / 100, 1), 1 + round(8 * v / 255)])
tulis("src/data/portrait.ts",
      "export interface PortraitData { w: number; h: number; d: [number, number, number][] }\n\n"
      "export const PORTRAIT: PortraitData = " + json.dumps({"w": W, "h": H, "d": titik}) + ";\n")
ImageOps.fit(img, (512, 512)).save("public/icon.webp")
ImageOps.fit(img, (64, 64)).save("public/favicon.ico")
ImageOps.fit(img, (1200, 630)).save("public/og-image.png")

# 2. Karya, sertifikat, riwayat, testimoni
array("src/data/projects.ts", "rawProjects", json.dumps([{
    "title": dua("The art of napping", "Seni tidur siang"), "category": "Web App", "best": True,
    "description": dua("A long-term study on finding the warmest spot in the house.", "Penelitian panjang mencari tempat paling hangat di rumah."),
    "urlDirect": "", "srcImage": "/kucing.jpg", "images": ["/kucing.jpg"],
    "tags": {"en": ["Nap"], "id": ["Tidur"]}, "icons": []}], indent=2, ensure_ascii=False))
array("src/data/certificates.ts", "rawCertificates", json.dumps([{
    "title": "Nap Champion (just for fun)", "published": "2026", "srcImage": "/kucing.jpg",
    "urlDirect": "", "thisAcademic": True, "tags": ["Cat"], "best": True}], indent=2))
array("src/data/site.ts", "careerRaw", """[
  {
    period: { en: 'Now', id: 'Sekarang', zh: '现在' },
    start: '2026-01',
    end: null,
    role: { en: 'House cat', id: 'Kucing rumahan', zh: '家猫' },
    org: 'R',
    location: { en: 'Indonesia', id: 'Indonesia', zh: '印度尼西亚' },
    website: '',
    logo: '/kucing.jpg',
    desc: { en: 'Sleeping, eating, and knocking things off tables.', id: 'Tidur, makan, dan menjatuhkan barang dari meja.', zh: '睡觉、吃饭、推倒东西。' },
    points: [],
  },
]""")
S = "src/data/site.ts"
ubah(S, r"^  testimonials: \[.*?^  \],", "  testimonials: [],")
ubah(S, r"^  hubs: \[.*?^  \],", "  hubs: [],")

# 3. Halaman depan
H = "src/components/home/HomeSections.tsx"
def sembunyi(m): return m.group(1) + "{S.testimonials.length > 0 && " + m.group(2) + "}"
for tag in ["KeyFacts", "Testimonials", "Pricing", "Heatmap"]:
    ubah(H, rf"^( +)(<{tag} />)$", sembunyi)
for sid in ["how", "live"]:
    ubah(H, rf'^( +)<Section(?:(?!</Section>).)*?id="{sid}".*?</Section>$',
         lambda m: m.group(1) + "{S.testimonials.length > 0 && (\n" + m.group(0) + "\n" + m.group(1) + ")}")

# Tentang saya
ubah(H, r"\{t\(\s*', previously known as ',.*?(?=</p>)", "{t('. I am a cat.', '. Saya seekor kucing.', '。我是一只猫。')}\n            ")
ubah(H, r'<p className="about-aka rv">.*?</p>\n', "")
# Kartu "Pendiri IARTY"
ubah(H, r'^( +)<div className="role rv">\s*<h4>\s*\{t\(\'Founder, \'.*?</p>\s*</div>',
     lambda m: m.group(1) + "{S.testimonials.length > 0 && (\n" + m.group(0) + "\n" + m.group(1) + ")}")
ubah(H, r"'Web 应用, AI 集成和业务平台[^']*'", "'一只爱睡觉的猫。'")
ubah(H, r"t\('Got a project\?', 'Punya proyek\?', '[^']*'\)", "t('Hello!', 'Halo!', '你好!')")
ubah(H, r"t\('Let\\'s build it\.', 'Kita bangun\.', '[^']*'\)", "t('Nice to meet you.', 'Salam kenal.', '很高兴认识你.')")

# 4. Matikan chatbot AI dan alamat lama
ubah("vercel.json", r'"VITE_DOMAIN": "[^"]*"', '"VITE_DOMAIN": "portofolio-saya-azure.vercel.app"')
ubah("vercel.json", r'"VITE_ENABLE_AI": "TRUE"', '"VITE_ENABLE_AI": "FALSE"')
ubah("src/config/Identity.ts", r"SITE_ORIGIN = '[^']*'", "SITE_ORIGIN = 'https://portofolio-saya-azure.vercel.app'")

# 4b. Ganti tema jadi kucing
ubah("src/config/Identity.ts", r"JOB_TITLE = '[^']*'", "JOB_TITLE = 'Kucing'")
ubah("src/config/Identity.ts", r"HEADLINE = '[^']*'", "HEADLINE = 'R adalah seekor kucing rumahan dari Indonesia.'")
ubah(S, r"^  headlineRotator: \{.*?^  \},", """  headlineRotator: {
    en: ['long naps', 'warm boxes', 'small chaos'],
    id: ['tidur panjang', 'kardus hangat', 'kekacauan kecil'],
    zh: ['长长的午睡', '温暖的纸箱', '小小的混乱'],
  },""")
C = "src/components/home/Hero.tsx"
ubah(C, r"t\('I build', 'Saya membangun', '[^']*'\)", "t('I love', 'Saya suka', '我喜欢')")
ubah(C, r"t\('From idea', 'Dari ide', '[^']*'\)", "t('From nap', 'Dari tidur', '从午睡')")
for f in [H, C, "src/config/Seo.ts"]:
    tulis(f, baca(f).replace("Pelajar", "Kucing")
          .replace("A student who is still learning and trying new things.", "A cat who sleeps a lot and is curious about everything.")
          .replace("Seorang pelajar yang masih belajar dan mencoba hal baru.", "Kucing yang banyak tidur dan penasaran pada segalanya."))

# 5. Hapus file pribadi pemilik lama
for folder in ["public/pdf", "public/img/projects", "public/img/certificates", "public/img/testimonials", "public/img/career"]:
    shutil.rmtree(folder, ignore_errors=True)
for f in pathlib.Path("public").glob("google*.html"):
    f.unlink()
print("SELESAI")
