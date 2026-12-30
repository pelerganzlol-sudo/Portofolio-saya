import re, pathlib

def ubah(path, pola, baru):
    p = pathlib.Path(path)
    t = p.read_text(encoding="utf-8")
    t, n = re.subn(pola, lambda m: baru, t, flags=re.M)
    p.write_text(t, encoding="utf-8")
    print("OK  " if n else "LEWAT", path, pola[:40])

ID = "src/config/Identity.ts"
for nama in ["LEGAL_NAME", "OWNER_NAME", "BRAND_NAME", "OWNER_ALIAS"]:
    ubah(ID, rf"(?<=export const ){nama} = '[^']*'", f"{nama} = 'R'")
for nama in ["CONTACT_EMAIL", "BUSINESS_EMAIL", "CONTACT_PHONE", "WHATSAPP_NUMBER",
             "TWITTER_HANDLE", "GA_MEASUREMENT_ID", "FOUNDER_OF",
             "GITHUB_USERNAME", "WAKATIME_USERNAME"]:
    ubah(ID, rf"(?<=export const ){nama} = '[^']*'", f"{nama} = ''")
ubah(ID, r"(?<=export const )JOB_TITLE = '[^']*'", "JOB_TITLE = 'Pelajar'")
ubah(ID, r"(?<=export const )HEADLINE =\s*'[^']*'", "HEADLINE = 'R adalah seorang pelajar dari Indonesia.'")
ubah(ID, r"(?<=export const )YEARS_OF_EXPERIENCE = \d+", "YEARS_OF_EXPERIENCE = 0")
ubah(ID, r"(?<=export const )CLIENTS_SATISFIED = \d+", "CLIENTS_SATISFIED = 0")
for s in ["instagram", "tiktok", "youtube", "linkedin", "github", "threads"]:
    ubah(ID, rf"^  {s}: 'https://[^']*'", f"  {s}: ''")

# Sembunyikan deretan ikon kontak
ubah("src/data/site.ts", r"socialLinks: \[\n(?:    \{ icon: .*\n)+  \],", "socialLinks: [],")

for f in ["src/config/Seo.ts", "src/components/home/HomeSections.tsx"]:
    ubah(f, r"AI & Software Engineer(, Full Stack Developer)?|AI 与软件工程师", "Pelajar")
    ubah(f, r"Taufiiqul Hakim", "R")

HS = "src/components/home/HomeSections.tsx"
ubah(HS, r"'Web apps, AI integrations, and business platforms\.[^']*'", "'A student who is still learning and trying new things.'")
ubah(HS, r"'Aplikasi web, integrasi AI, dan platform bisnis\.[^']*'", "'Seorang pelajar yang masih belajar dan mencoba hal baru.'")
ubah("src/components/home/Hero.tsx", r"'Full stack web, AI automation, and business systems, built from a first sketch to production\.'", "'A student who is still learning and trying new things.'")
