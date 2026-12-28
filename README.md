# nfhsealing.com — HEJI SEALS export website

Static website for **Guangzhou Nanfang Heji Seals Co., Ltd.** (广州市南方和记密封件有限公司), served free of charge by **GitHub Pages** at <https://nfhsealing.com>.

No framework, no build step, no database: plain HTML, one CSS file, one small JS file. Edit a file, push to `main`, and the site updates in about a minute.

## Pages

| File | URL | Content |
| --- | --- | --- |
| `index.html` | `/` | Home: hero, key figures, six featured product families, why HEJI, quality numbers, four-step process, CTA |
| `products.html` | `/products.html` | Ten product families with designs, material codes, temperature tables and reference standards |
| `applications.html` | `/applications.html` | Nine industries, three sealing points, selection guide, common field issues |
| `quality.html` | `/quality.html` | ISO 9001, production licence, material system, key control parameters, documents |
| `company.html` | `/company.html` | Company profile, key facts, timeline, five capabilities, principles |
| `contact.html` | `/contact.html` | Address and contact details, quotation form (email / WhatsApp / copy), what to include, FAQ |
| `privacy.html` | `/privacy.html` | Privacy notice (static site, no tracking, no server-side form) |
| `404.html` | any missing URL | Custom not-found page |

Supporting files: `CNAME` (custom domain), `.nojekyll` (serve files as-is), `robots.txt`, `sitemap.xml`, `favicon.svg`, `assets/` (CSS, JS, self-hosted fonts, photographs).

## Local preview

```bash
cd nfhsealing
python -m http.server 8000
# open http://localhost:8000
```

## How to edit common things

All contact data is plain text in the HTML. Search for the value and replace it everywhere:

```bash
grep -rn "sales@nfhejiseals.com" .   # email: page footers, contact page, privacy, JSON-LD, main.js
grep -rn "17728715052" .             # phone / WhatsApp links
```

- **Quotation email address** — `assets/js/main.js`, variable `salesEmail` (currently `sales@nfhejiseals.com`).
- **WhatsApp number** — `assets/js/main.js`, variable `whatsappNumber` (currently `8617728715052`, shown as `@Lske22`).
- **Navigation / footer** — repeated in every `.html` file; keep the `aria-current="page"` on the current page's link.
- **Product data** — each family is a `<section class="product" id="...">` in `products.html`; the sticky sub-navigation lists all ten anchors.
- **Images** — `assets/img/*.webp` (photographs of the company's own products). Keep the `width` / `height` attributes when swapping files.
- **New page** — copy the header/footer from an existing page, add the file to `sitemap.xml`, and link it from the footer.

## Deployment (GitHub Pages, free)

1. Repository must be **public**.
2. **Settings → Pages → Build and deployment**: Source `Deploy from a branch`, Branch `main`, folder `/ (root)`.
3. **Custom domain** (Settings → Pages → Custom domain): `nfhsealing.com` — the `CNAME` file in the repo already holds this value.
4. After DNS resolves, tick **Enforce HTTPS**.

### DNS at Spaceship (domain `nfhsealing.com`)

Replace the parked `A` records on the apex (`34.216.117.25`, `54.149.79.189`) with GitHub Pages' four addresses, and add a `CNAME` for `www`:

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `XXXkuo.github.io` |

## Content rules

- The English site presents the **non-asbestos export range** only. Asbestos gaskets are not listed and must not be added to these pages.
- Certifications stated are limited to what the company holds: **ISO 9001** (since August 2000) and a **production licence for pressure piping components**. Manufacturing "to ASME / EN / JIS" refers to dimensions and design, not to certification.
- Product images are photographs of the company's own products and contain no third-party trademarks.
- The quotation form has no back end by design: it opens the visitor's email app or WhatsApp, or copies the text.

## Template credit

Layout and visual direction were developed for this project, with structure inspired by the open-source small-manufacturer template [`J0821/biz-site-template`](https://github.com/J0821/biz-site-template) (author permits free modification for client delivery). No third-party code, fonts or images are loaded at runtime.
