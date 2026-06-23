# 🧠 Arda — Akıllı Not Defteri

AI destekli, tamamen kişisel, tarayıcı tabanlı bir not defteri. Dağınık
düşüncelerini Claude ile düzenli notlara dönüştür, etiketle, ara ve notların
arasında **beyin ağı** ör.

## ✨ Özellikler

- **AI ile not alma** — Ham metni yapıştır, Claude bunu metaforik başlıklı,
  düzenli Markdown bir nota dönüştürsün ve etiketler önersin.
- **Markdown editör** — Canlı önizlemeli (yaz / bölünmüş / önizleme modları).
- **Etiketler & arama** — Notları etiketle, anlık full-text arama yap.
- **Beyin ağı** — Notlar arası bağlantıları interaktif bir bilgi grafiğinde
  görselleştir. Claude ilgili notları da önerebilir.
- **Karanlık / aydınlık tema** — Sistem tercihini de takip eder.
- **Yerel & gizli** — Tüm veriler tarayıcının `localStorage`'ında. Sunucu yok.
- **Dışa / içe aktarma** — Notları JSON olarak yedekle veya geri yükle.

## 🚀 Başlangıç

```bash
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır.

### AI özelliğini etkinleştirme

1. [Anthropic Console](https://console.anthropic.com/settings/keys)'tan bir API
   anahtarı al.
2. Uygulamada **Ayarlar** (⚙️) → **Anthropic API anahtarı** alanına yapıştır.
3. Artık **AI** butonuyla metinleri nota dönüştürebilir, beyin görünümünde
   bağlantı önerileri alabilirsin.

> Anahtarın yalnızca senin tarayıcında saklanır ve doğrudan Anthropic'e gider.
> Paylaşılan bir bilgisayarda kullanma.

## ⌨️ Klavye kısayolları

| Kısayol | İşlev |
|---|---|
| `Ctrl/Cmd + N` | Yeni not |
| `Ctrl/Cmd + K` | AI dönüştürücü |
| `Ctrl/Cmd + ,` | Ayarlar |

## 🛠️ Teknolojiler

React + TypeScript · Vite · Tailwind CSS · Zustand · marked + DOMPurify ·
react-force-graph-2d · @anthropic-ai/sdk

## 📂 Yapı

```
src/
├── store/useNoteStore.ts     # Zustand store (notlar, ayarlar) + localStorage
├── lib/ai.ts                 # Claude API: dönüştürme + bağlantı önerisi
├── lib/markdown.ts           # marked + DOMPurify (güvenli render)
├── hooks/                    # useAI, useFilteredNotes
└── components/
    ├── layout/               # Sidebar, not listesi, etiket filtresi
    ├── editor/               # Editör, önizleme, etiket & bağlantı yönetimi
    ├── ai/                   # AI dönüştürme modalı
    ├── brain/                # Beyin ağı görünümü
    └── settings/             # API anahtarı, tema, veri yönetimi
```

## 🔒 Üretim derlemesi

```bash
npm run build    # tip kontrolü + Vite build → dist/
npm run preview  # dist/ önizlemesi
```
