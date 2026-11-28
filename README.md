# Gulzor — gullar do'koni landing sahifasi

React + TypeScript + Tailwind CSS asosidagi, production darajadagi responsiv landing sahifa.
Buyurtmalar, aloqa formasi va newsletter obunalari serverless API orqali **do'konning Telegram chatiga** keladi.

## Imkoniyatlar

- Hero, kategoriyalar, mahsulotlar katalogi (qidiruv, kategoriya/narx filtri, saralash, "in stock" filtri, "Load more")
- Mahsulot tafsilotlari oynasi (miqdor tanlash, o'xshash mahsulotlar)
- Savatcha (localStorage'da saqlanadi, bepul yetkazib berish progress-bar)
- Checkout: ism, telefon (+998 validatsiya), manzil, sana, vaqt oralig'i, otkritka matni
- Best Sellers / New Arrivals, Why Choose Us, mijoz fikrlari, Instagram galereya, newsletter, aloqa formasi + xarita
- To'liq responsiv (telefon / planshet / kompyuter), klaviatura va screen-reader uchun moslangan
- SEO: meta/OG teglar, Schema.org `Florist`, robots.txt, sitemap.xml

## Xavfsizlik

- Narxlar faqat `src/data/catalog.ts` da. `api/order.ts` jami summani **serverda qayta hisoblaydi** — brauzerdan narxni o'zgartirib bo'lmaydi.
- Telegram bot tokeni faqat serverda (env), brauzerga chiqmaydi.
- Takroriy buyurtmalardan himoya (idempotency key), rate-limit, honeypot (spam bot), HTML escaping.
- `vercel.json` da xavfsizlik headerlari (CSP, HSTS, X-Frame-Options...).

## Ishga tushirish

```bash
npm install
npm run dev        # http://localhost:5173  (faqat frontend)
npm run build      # production build -> dist/
```

API (`/api/order`, `/api/lead`) bilan to'liq lokal test uchun: `npx vercel dev`.

## Deploy (Vercel)

1. Telegram'da **@BotFather** orqali bot yarating, tokenni oling.
2. Botni buyurtmalar keladigan guruhga qo'shing va guruh ID'sini oling
   (masalan, guruhga xabar yozib, `https://api.telegram.org/bot<TOKEN>/getUpdates` ni oching).
3. Loyihani GitHub'ga yuklab, Vercel'ga import qiling.
4. Vercel → Settings → Environment Variables:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`
5. Redeploy qiling. Test buyurtma bering — xabar guruhga kelishi kerak.

Agar env sozlanmagan bo'lsa, sayt buyurtma o'rniga "qo'ng'iroq qiling / Telegram" variantini ko'rsatadi.

## Ishga tushirishdan oldin o'zgartiring

| Nima | Qayerda |
|---|---|
| Do'kon nomi, telefon, manzil, ish vaqti, ijtimoiy tarmoqlar, yetkazib berish narxi | `src/data/site.ts` |
| Mahsulotlar, narxlar, rasmlar, kategoriyalar | `src/data/catalog.ts` |
| Mijoz fikrlari (hozir namuna) | `src/components/Sections.tsx` → `TESTIMONIALS` |
| Reyting / "12 000+ mijoz" / "10+ yil" raqamlari | `src/components/Hero.tsx`, `Sections.tsx` |
| Domen, SEO matnlari, JSON-LD | `index.html`, `public/robots.txt`, `public/sitemap.xml` |

Rasmlar Unsplash'dan (bepul litsenziya). O'z rasmlaringizni ishlatish uchun `catalog.ts` dagi `image` maydonini o'zgartiring
(yoki `Img` komponentini mahalliy fayllarga moslang).
