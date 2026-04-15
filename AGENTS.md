# POSEIDON BAITS — Prompt Detaliat pentru Proiectul Next.js

## CONTEXT GENERAL

Construiește un site e-commerce complet pentru **SRL POSEIDON BAITS** — magazin online de nadă profesională pentru pescuit (carp fishing), bazat în **Cantemir, Moldova**. Site-ul va fi construit în **Next.js 15 (App Router)** cu un admin panel complet. Toate textele UI vor fi în **limba română** (excepție: denumirile categoriilor și produselor care rămân așa cum sunt — ex: "POP-UP DUCHESSE", "WAFTERS MULBERRY", etc.).

**Contact:** 0790 41 210 | Cantemir, Moldova
**Brand tagline:** "Magazin de nadă pentru pescuit profesional și amator. Testate în regim de competiție."
**Entitate juridică:** SRL POSEIDON BAITS

---

## 1. STACK TEHNIC

### Core
- **Framework:** Next.js 15 (App Router, Server Components, Server Actions)
- **Limbaj:** TypeScript (strict mode)
- **Bază de date:** Neon (PostgreSQL serverless)
- **ORM:** Drizzle ORM (cu drizzle-kit pentru migrații)
- **Autentificare:** Neon Auth (neon-authorize) + Credentials (email/parolă) — hybrid approach
- **Stilizare:** Tailwind CSS 4
- **Imagini/Media:** Cloudinary (upload, transformare, CDN)
- **Email:** Resend (confirmări comenzi, notificări admin, resetare parolă)
- **Validare:** Zod (forme + Server Actions + API routes)
- **State Management:** Zustand (coș de cumpărături, UI state)
- **Formulare:** React Hook Form + Zod resolver

### Deployment
- **Hosting:** Vercel (sau VPS cu Coolify dacă e nevoie de IP static pt. integrări viitoare)
- **Variabile de mediu:** Toate cheile/secretele în `.env.local`, niciodată hardcodate

---

## 2. STRUCTURA BAZEI DE DATE (Drizzle Schema)

### 2.1 Tabele Principale

```
users
├── id (uuid, PK, default gen_random_uuid())
├── email (varchar(255), unique, not null)
├── password_hash (varchar(255), nullable — null dacă e auth social)
├── name (varchar(255))
├── phone (varchar(20))
├── role (enum: 'customer', 'admin', 'super_admin', default 'customer')
├── email_verified (boolean, default false)
├── email_verified_at (timestamp)
├── avatar_url (text, nullable)
├── auth_provider (enum: 'credentials', 'neon_auth', default 'credentials')
├── neon_auth_id (varchar(255), nullable, unique)
├── created_at (timestamp, default now())
├── updated_at (timestamp, default now())
└── deleted_at (timestamp, nullable — soft delete)

addresses
├── id (uuid, PK)
├── user_id (uuid, FK → users.id)
├── label (varchar(100) — ex: "Acasă", "Birou")
├── full_name (varchar(255))
├── phone (varchar(20))
├── street (text)
├── city (varchar(100))
├── region (varchar(100))
├── postal_code (varchar(20))
├── country (varchar(100), default 'Moldova')
├── is_default (boolean, default false)
├── created_at (timestamp)
└── updated_at (timestamp)

categories
├── id (serial, PK)
├── name (varchar(255), not null) — ex: "Pop-ups", "Wafters", "Boilies", etc.
├── slug (varchar(255), unique, not null)
├── description (text, nullable)
├── image_url (text, nullable — Cloudinary URL)
├── parent_id (integer, nullable, FK → categories.id) — subcategorii
├── sort_order (integer, default 0)
├── is_visible (boolean, default true)
├── seo_title (varchar(255), nullable)
├── seo_description (text, nullable)
├── created_at (timestamp)
└── updated_at (timestamp)

products
├── id (uuid, PK)
├── name (varchar(255), not null) — ex: "POP-UP DUCHESSE"
├── slug (varchar(255), unique, not null)
├── description (text, nullable)
├── category_id (integer, FK → categories.id)
├── base_price (decimal(10,2), not null) — prețul de bază
├── compare_at_price (decimal(10,2), nullable) — preț vechi pt. promoții
├── is_active (boolean, default true)
├── is_featured (boolean, default false) — "Cele mai vândute"
├── is_new (boolean, default false) — badge "Nou"
├── is_promotion (boolean, default false) — card promoțional (bestseller card)
├── promotion_label (varchar(100), nullable) — ex: "Bestseller", "-20%"
├── promotion_description (text, nullable) — text scurt pt. cardul promoțional
├── weight (varchar(50), nullable) — ex: "22 gr", "1 kg", "250 ml"
├── seo_title (varchar(255), nullable)
├── seo_description (text, nullable)
├── sort_order (integer, default 0)
├── created_at (timestamp)
└── updated_at (timestamp)

product_images
├── id (uuid, PK)
├── product_id (uuid, FK → products.id, ON DELETE CASCADE)
├── url (text, not null) — Cloudinary URL
├── public_id (text, not null) — Cloudinary public_id (pt. ștergere)
├── alt_text (varchar(255), nullable)
├── sort_order (integer, default 0)
├── is_primary (boolean, default false)
├── created_at (timestamp)
└── updated_at (timestamp)
```

### 2.2 Sistem de Variante (CRITIC — vezi Pricelist)

Produsele au variante diferite în funcție de categorie. Exemplu:
- **Pop-ups** au variante după: diametru (8mm, 10mm, 12mm) + formă (rotund, dumbells)
- **Wafters** au variante după: diametru (5-7mm bandum, 8mm dumbels, 10mm dumbells)
- **Boilies de cârlig** au variante după: tip (TARE, TARE GLAZURATE, HALF-HALF, SOLUBILE) + diametru (10mm, 14mm, 16mm, 20mm)
- **Tigernuts** au variante după: dimensiune (Standard, Mixed, Large) + gramaj (1kg, 20kg/box)
- **Boilies pentru nădit** au variante după: tip (Solubil, Semi-solubil, Tare, Tare Melci) + diametru (16mm, 20mm, 24mm) + gramaj (0.8kg, 3kg)
- **Pelete** au variante după: dimensiune (2-3mm, 4-6mm) + gramaj (0.8kg, 1kg)
- **Aditivi lichizi** au variante după: volum (250ml, 500ml)
- **Arome spray** — o singură variantă (30ml)
- **Alune tigrate pentru cârlig** au variante după: aromă (Natural, Scopex, Ananas, Mango, Prună)

Acest lucru necesită un **sistem flexibil de opțiuni de variante**:

```
variant_option_types
├── id (serial, PK)
├── name (varchar(100), not null) — ex: "Diametru", "Gramaj", "Tip", "Aromă", "Volum"
├── slug (varchar(100), unique, not null)
├── created_at (timestamp)
└── updated_at (timestamp)

variant_option_values
├── id (serial, PK)
├── option_type_id (integer, FK → variant_option_types.id)
├── value (varchar(100), not null) — ex: "8 mm", "10 mm", "TARE", "0.8 kg"
├── sort_order (integer, default 0)
├── created_at (timestamp)
└── updated_at (timestamp)

category_option_types (care opțiuni sunt disponibile per categorie)
├── id (serial, PK)
├── category_id (integer, FK → categories.id)
├── option_type_id (integer, FK → variant_option_types.id)
├── sort_order (integer, default 0)
└── UNIQUE(category_id, option_type_id)

product_variants
├── id (uuid, PK)
├── product_id (uuid, FK → products.id, ON DELETE CASCADE)
├── sku (varchar(100), unique, nullable)
├── price (decimal(10,2), not null)
├── compare_at_price (decimal(10,2), nullable)
├── stock (integer, default 0)
├── is_active (boolean, default true)
├── sort_order (integer, default 0)
├── created_at (timestamp)
└── updated_at (timestamp)

product_variant_options (M2M — leagă variantele de valorile opțiunilor)
├── id (serial, PK)
├── variant_id (uuid, FK → product_variants.id, ON DELETE CASCADE)
├── option_type_id (integer, FK → variant_option_types.id)
├── option_value_id (integer, FK → variant_option_values.id)
└── UNIQUE(variant_id, option_type_id)
```

### 2.3 Comenzi

```
orders
├── id (uuid, PK)
├── order_number (varchar(20), unique, not null) — ex: "PB-2026-00001"
├── user_id (uuid, FK → users.id, nullable — guest checkout)
├── status (enum: 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')
├── subtotal (decimal(10,2))
├── shipping_cost (decimal(10,2), default 0)
├── discount_amount (decimal(10,2), default 0)
├── total (decimal(10,2))
├── currency (varchar(3), default 'MDL')
├── shipping_name (varchar(255))
├── shipping_phone (varchar(20))
├── shipping_street (text)
├── shipping_city (varchar(100))
├── shipping_region (varchar(100))
├── shipping_postal_code (varchar(20))
├── shipping_country (varchar(100))
├── notes (text, nullable) — note de la client
├── admin_notes (text, nullable) — note interne
├── created_at (timestamp)
├── updated_at (timestamp)
└── completed_at (timestamp, nullable)

order_items
├── id (uuid, PK)
├── order_id (uuid, FK → orders.id, ON DELETE CASCADE)
├── product_id (uuid, FK → products.id)
├── variant_id (uuid, FK → product_variants.id, nullable)
├── product_name (varchar(255)) — snapshot la momentul comenzii
├── variant_info (jsonb, nullable) — snapshot opțiuni variante
├── quantity (integer, not null)
├── unit_price (decimal(10,2), not null)
├── total_price (decimal(10,2), not null)
├── created_at (timestamp)
└── updated_at (timestamp)

order_status_history
├── id (uuid, PK)
├── order_id (uuid, FK → orders.id)
├── old_status (varchar(50))
├── new_status (varchar(50))
├── changed_by (uuid, FK → users.id, nullable)
├── note (text, nullable)
└── created_at (timestamp)
```

### 2.4 Blog & Galerie de Capturi

```
blog_posts
├── id (uuid, PK)
├── title (varchar(255), not null)
├── slug (varchar(255), unique, not null)
├── excerpt (text, nullable) — rezumat scurt
├── content (text, not null) — conținut complet (Markdown sau HTML)
├── cover_image_url (text, nullable) — Cloudinary URL
├── cover_image_public_id (text, nullable)
├── author_id (uuid, FK → users.id)
├── status (enum: 'draft', 'published', 'archived', default 'draft')
├── published_at (timestamp, nullable)
├── seo_title (varchar(255), nullable)
├── seo_description (text, nullable)
├── created_at (timestamp)
└── updated_at (timestamp)

blog_tags
├── id (serial, PK)
├── name (varchar(100), not null)
├── slug (varchar(100), unique, not null)
└── created_at (timestamp)

blog_post_tags (M2M)
├── post_id (uuid, FK → blog_posts.id, ON DELETE CASCADE)
├── tag_id (integer, FK → blog_tags.id, ON DELETE CASCADE)
└── PRIMARY KEY(post_id, tag_id)

catches_gallery (Galeria de capturi — secțiune separată de blog)
├── id (uuid, PK)
├── image_url (text, not null) — Cloudinary URL
├── image_public_id (text, not null)
├── fish_type (varchar(100)) — ex: "Crap comun"
├── weight (varchar(50)) — ex: "12.4 kg"
├── description (text, nullable)
├── caught_by (varchar(255), nullable) — numele pescarului
├── caught_at (date, nullable) — data capturii
├── location (varchar(255), nullable)
├── is_featured (boolean, default false) — apare pe homepage
├── sort_order (integer, default 0)
├── created_at (timestamp)
└── updated_at (timestamp)
```

### 2.5 Setări Generale

```
site_settings
├── id (serial, PK)
├── key (varchar(100), unique, not null)
├── value (text, not null)
├── type (enum: 'string', 'number', 'boolean', 'json')
└── updated_at (timestamp)

-- Exemple de setări:
-- 'shipping_cost_default' → '50' (MDL)
-- 'free_shipping_threshold' → '500' (MDL)
-- 'phone' → '0790 41 210'
-- 'address' → 'Cantemir, Moldova'
-- 'social_facebook' → 'url'
-- 'social_instagram' → 'url'
-- 'social_whatsapp' → 'url'
-- 'hero_banners' → JSON array cu imagine + link
```

---

## 3. AUTENTIFICARE & SECURITATE

### 3.1 Autentificare Hibridă

**Neon Auth (neon-authorize)** — pentru autentificare socială (Google, Facebook) + JWT-uri verificate la nivel de bază de date.

**Credentials** — email + parolă hashuită cu **bcrypt** (cost factor 12).

Fluxul:
1. Utilizatorul se poate înregistra cu email + parolă SAU cu cont social (Google)
2. La înregistrare cu email: se trimite email de verificare prin Resend
3. La login cu credentials: verificare parolă cu bcrypt, generare sesiune/JWT
4. La login cu Neon Auth: flow-ul OAuth standard, salvare `neon_auth_id` în users
5. Dacă un utilizator are ambele metode (credentials + social), ambele funcționează cu același cont (merge după email)

### 3.2 Sesiuni & Middleware

- Folosește **JWT-uri semnate** (jose library) stocate în **httpOnly, secure, sameSite=strict cookies**
- Token-uri cu expirare (access: 15 min, refresh: 7 zile)
- Middleware Next.js pentru protejarea rutelor `/admin/*`, `/cont/*`
- Verificare rol admin la nivel de Server Action + middleware

### 3.3 Măsuri de Securitate

```
SECURITATE CRITICĂ — IMPLEMENTEAZĂ TOATE:

1. INPUT VALIDATION
   - Validare Zod pe TOATE Server Actions și API routes
   - Sanitizare HTML input (DOMPurify pe server) pentru conținut blog
   - Parametrizare completă a query-urilor (Drizzle face asta automat)
   - Validare și limitare dimensiune fișiere upload (max 5MB imagini)

2. AUTENTIFICARE & AUTORIZARE
   - bcrypt cu cost factor 12 pentru parole
   - Rate limiting pe login (5 încercări / 15 min per IP) — implementat cu upstash/ratelimit sau custom cu Neon
   - Rate limiting pe înregistrare (3 conturi / oră per IP)
   - Rate limiting pe resetare parolă (3 cereri / oră per email)
   - CSRF protection pe toate formularele (Next.js Server Actions au built-in, dar adaugă și token explicit pe API routes)
   - Verificare autoritate pe FIECARE Server Action (nu doar la nivel de middleware)

3. HEADERS DE SECURITATE (next.config.js)
   - Content-Security-Policy (CSP) strict
   - X-Frame-Options: DENY
   - X-Content-Type-Options: nosniff
   - Referrer-Policy: strict-origin-when-cross-origin
   - Permissions-Policy: camera=(), microphone=(), geolocation=()
   - Strict-Transport-Security: max-age=63072000

4. PROTECȚIE DATE
   - NICIODATĂ nu expune password_hash, neon_auth_id, sau alte date sensibile în response-uri
   - Folosește DTO-uri/select-uri specifice pentru a trimite doar câmpurile necesare
   - Logs fără date sensibile (masking pe email-uri, parole)
   - Soft delete pe useri (nu ștergere fizică)

5. UPLOAD SECURIZAT (Cloudinary)
   - Validare MIME type pe server (nu doar extensie)
   - Semnare upload-uri cu Cloudinary signed uploads
   - Limitare dimensiune (5MB imagini)
   - Transformare automată (resize, optimizare) prin Cloudinary transformations
   - Folder-e separate: 'poseidon/products/', 'poseidon/blog/', 'poseidon/gallery/', 'poseidon/categories/'

6. PROTECȚIE COMENZI
   - Recalculare preț pe server la plasare comandă (nu te baza pe prețul trimis din client)
   - Validare stoc pe server înainte de confirmare
   - Order number generat server-side (format: PB-YYYY-NNNNN)
   - Logging complet al schimbărilor de status (order_status_history)

7. PROTECȚIE API
   - Rate limiting global (100 req/min per IP)
   - Rate limiting pe checkout (10 req/min per IP)
   - Validare Content-Type pe toate request-urile
   - Erori generice (nu expune stack traces sau detalii DB în producție)

8. ENVIRONMENT VARIABLES
   - DATABASE_URL (Neon connection string cu SSL)
   - NEON_AUTH_* (client ID, secret, etc.)
   - CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
   - RESEND_API_KEY
   - JWT_SECRET (minim 256 biți, generat cu crypto.randomBytes)
   - ADMIN_SETUP_KEY (pt. crearea primului admin)
   - NEXT_PUBLIC_SITE_URL
```

---

## 4. STRUCTURA PROIECTULUI

```
poseidon-baits/
├── .env.local
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── drizzle.config.ts
├── package.json
├── tsconfig.json
│
├── public/
│   ├── logo.svg (logo-ul Poseidon Baits)
│   ├── favicon.ico
│   └── og-image.jpg
│
├── src/
│   ├── app/
│   │   ├── layout.tsx (root layout — font-uri, metadata globală)
│   │   ├── page.tsx (homepage)
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   │
│   │   ├── (shop)/ (group — layout cu navbar + footer public)
│   │   │   ├── layout.tsx
│   │   │   ├── magazin/
│   │   │   │   ├── page.tsx (toate produsele, cu filtrare)
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx (pagină produs individual)
│   │   │   ├── categorie/
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx (produse filtrate per categorie)
│   │   │   ├── cos/
│   │   │   │   └── page.tsx (coș de cumpărături)
│   │   │   ├── checkout/
│   │   │   │   └── page.tsx (finalizare comandă)
│   │   │   ├── capturi/
│   │   │   │   └── page.tsx (galerie de capturi — toate)
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx (lista articole)
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx (articol individual)
│   │   │   ├── despre-noi/
│   │   │   │   └── page.tsx
│   │   │   └── contact/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (auth)/ (group — layout fără navbar, centrat)
│   │   │   ├── layout.tsx
│   │   │   ├── autentificare/
│   │   │   │   └── page.tsx (login)
│   │   │   ├── inregistrare/
│   │   │   │   └── page.tsx (register)
│   │   │   ├── resetare-parola/
│   │   │   │   └── page.tsx
│   │   │   └── verificare-email/
│   │   │       └── page.tsx
│   │   │
│   │   ├── cont/ (zonă autentificată — client)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx (dashboard cont)
│   │   │   ├── comenzi/
│   │   │   │   ├── page.tsx (lista comenzi)
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx (detaliu comandă)
│   │   │   ├── adrese/
│   │   │   │   └── page.tsx
│   │   │   └── setari/
│   │   │       └── page.tsx
│   │   │
│   │   ├── admin/ (zonă admin — protejată)
│   │   │   ├── layout.tsx (sidebar admin, verificare rol)
│   │   │   ├── page.tsx (dashboard — statistici, comenzi recente)
│   │   │   ├── produse/
│   │   │   │   ├── page.tsx (lista produse — tabel cu căutare, filtre, paginare)
│   │   │   │   ├── nou/
│   │   │   │   │   └── page.tsx (formular creare produs + variante)
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx (editare produs + variante)
│   │   │   ├── categorii/
│   │   │   │   ├── page.tsx (lista/tree categorii)
│   │   │   │   ├── nou/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   ├── variante/
│   │   │   │   └── page.tsx (gestiune tipuri opțiuni + valori — Diametru, Gramaj, etc.)
│   │   │   ├── comenzi/
│   │   │   │   ├── page.tsx (lista comenzi — toate statusurile, filtre, export)
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx (detaliu comandă — schimbare status, note)
│   │   │   ├── utilizatori/
│   │   │   │   ├── page.tsx (lista utilizatori)
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx (detaliu utilizator, comenzile lui)
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx (lista articole — draft/publicat)
│   │   │   │   ├── nou/
│   │   │   │   │   └── page.tsx (editor blog — rich text, upload imagini)
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx (editare articol)
│   │   │   ├── galerie/
│   │   │   │   └── page.tsx (gestiune galerie capturi — upload, editare, sortare)
│   │   │   └── setari/
│   │   │       └── page.tsx (setări site — informații contact, social, livrare, hero banners)
│   │   │
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── login/route.ts
│   │       │   ├── register/route.ts
│   │       │   ├── logout/route.ts
│   │       │   ├── refresh/route.ts
│   │       │   ├── verify-email/route.ts
│   │       │   ├── reset-password/route.ts
│   │       │   └── neon-callback/route.ts
│   │       ├── upload/
│   │       │   └── route.ts (Cloudinary signed upload endpoint)
│   │       └── webhook/
│   │           └── route.ts (webhook-uri externe dacă e nevoie)
│   │
│   ├── components/
│   │   ├── ui/ (componente de bază reutilizabile)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── spinner.tsx
│   │   │   ├── pagination.tsx
│   │   │   ├── breadcrumb.tsx
│   │   │   ├── dropdown.tsx
│   │   │   ├── skeleton.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/
│   │   │   ├── navbar.tsx (navigare principală — vezi secțiunea Design)
│   │   │   ├── mobile-menu.tsx (meniu hamburger pe mobil)
│   │   │   ├── footer.tsx
│   │   │   ├── category-nav.tsx (bara de categorii sub navbar)
│   │   │   └── search-bar.tsx
│   │   │
│   │   ├── shop/
│   │   │   ├── product-card.tsx (cardul de produs — identic cu designul)
│   │   │   ├── product-card-promo.tsx (cardul promoțional/bestseller mare)
│   │   │   ├── product-gallery.tsx (galeria de imagini pe pagina de produs)
│   │   │   ├── variant-selector.tsx (selectoare dinamice pt. variante)
│   │   │   ├── add-to-cart-button.tsx
│   │   │   ├── quantity-selector.tsx
│   │   │   ├── category-grid.tsx (grid "Descoperă Categoriile")
│   │   │   ├── product-grid.tsx
│   │   │   ├── filter-sidebar.tsx (filtrare pe pagina de categorii)
│   │   │   ├── price-range-slider.tsx
│   │   │   └── cart-drawer.tsx (side drawer cu coșul)
│   │   │
│   │   ├── home/
│   │   │   ├── hero-section.tsx (slider/banners — vezi Design)
│   │   │   ├── best-sellers.tsx ("Cele mai vândute produse")
│   │   │   ├── category-showcase.tsx ("Descoperă Categoriile")
│   │   │   ├── catches-gallery.tsx ("Galerie de Capturi")
│   │   │   └── promo-card.tsx (cardul promoțional dintre produse)
│   │   │
│   │   ├── blog/
│   │   │   ├── blog-card.tsx
│   │   │   ├── blog-content.tsx
│   │   │   └── related-posts.tsx
│   │   │
│   │   ├── auth/
│   │   │   ├── login-form.tsx
│   │   │   ├── register-form.tsx
│   │   │   └── social-login-buttons.tsx
│   │   │
│   │   └── admin/
│   │       ├── sidebar.tsx
│   │       ├── stats-cards.tsx
│   │       ├── data-table.tsx (tabel reutilizabil cu sortare, filtre, paginare)
│   │       ├── image-uploader.tsx (Cloudinary upload cu preview, drag & drop)
│   │       ├── rich-text-editor.tsx (editor pt. blog — TipTap sau similar)
│   │       ├── variant-manager.tsx (gestiune variante per produs — complex!)
│   │       ├── order-status-badge.tsx
│   │       └── order-timeline.tsx
│   │
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts (conexiune Neon + Drizzle instance)
│   │   │   ├── schema.ts (toate tabelele Drizzle)
│   │   │   └── migrations/ (generate de drizzle-kit)
│   │   │
│   │   ├── auth/
│   │   │   ├── session.ts (creare/verificare JWT, cookie management)
│   │   │   ├── password.ts (bcrypt hash/verify)
│   │   │   ├── neon-auth.ts (integrare Neon Auth)
│   │   │   └── middleware.ts (verificare auth, role check)
│   │   │
│   │   ├── cloudinary.ts (configurare, funcții upload/delete)
│   │   ├── resend.ts (configurare, template-uri email)
│   │   ├── rate-limit.ts (implementare rate limiting)
│   │   ├── utils.ts (funcții utilitare generale)
│   │   ├── constants.ts (constante — statusuri, roluri, etc.)
│   │   └── validations/
│   │       ├── auth.ts (scheme Zod pt. login, register, etc.)
│   │       ├── product.ts (scheme Zod pt. produse, variante)
│   │       ├── order.ts (scheme Zod pt. comenzi)
│   │       ├── blog.ts (scheme Zod pt. blog posts)
│   │       └── common.ts (scheme comune — paginare, etc.)
│   │
│   ├── actions/ (Server Actions)
│   │   ├── auth.ts
│   │   ├── products.ts
│   │   ├── categories.ts
│   │   ├── variants.ts
│   │   ├── orders.ts
│   │   ├── blog.ts
│   │   ├── gallery.ts
│   │   ├── users.ts
│   │   ├── upload.ts
│   │   └── settings.ts
│   │
│   ├── hooks/
│   │   ├── use-cart.ts (Zustand store pt. coș)
│   │   ├── use-auth.ts
│   │   ├── use-toast.ts
│   │   └── use-debounce.ts
│   │
│   ├── types/
│   │   └── index.ts (TypeScript types/interfaces)
│   │
│   └── emails/ (template-uri Resend cu React Email)
│       ├── order-confirmation.tsx
│       ├── order-status-update.tsx
│       ├── welcome.tsx
│       ├── verify-email.tsx
│       └── reset-password.tsx
│
└── drizzle/ (output drizzle-kit)
    └── migrations/
```

---

## 5. DESIGN & UI — SPECIFICAȚII DETALIATE

### 5.1 Paleta de Culori (EXACTĂ — din design)

```css
:root {
  /* Culorile principale — PĂSTREAZĂ EXACT */
  --primary-dark: #0B2545;      /* Navy închis — navbar, footer, fundal secțiuni */
  --primary: #134074;           /* Navy — text principal, hover */
  --primary-light: #1B5BA3;     /* Albastru — accente, link-uri */
  --accent: #4DA8DA;            /* Albastru deschis — CTA-uri, highlight-uri */
  --accent-light: #8ECAE6;      /* Albastru pal — fundal subtil */

  /* Neutrale */
  --white: #FFFFFF;
  --off-white: #F8F9FA;         /* Fundal pagină */
  --gray-light: #E9ECEF;        /* Borders, separatoare */
  --gray: #6C757D;              /* Text secundar */
  --gray-dark: #343A40;         /* Text body */

  /* Funcționale */
  --success: #28A745;           /* Stoc disponibil, confirmare */
  --warning: #FFC107;           /* Atenție */
  --danger: #DC3545;            /* Erori, reduceri, ștergere */
  --info: #17A2B8;              /* Informativ */

  /* Promoții */
  --promo-red: #DC3545;         /* Badge "-20%" */
  --promo-green: #28A745;       /* Badge "Nou" */
  --bestseller-bg: #134074;     /* Fundal card bestseller */
}
```

### 5.2 Tipografie

```css
/* Font principal — similar cu designul (sans-serif bold, condensat pt. headings) */
--font-heading: 'Oswald', 'Barlow Condensed', sans-serif;  /* Titluri mari, CAPS */
--font-body: 'Source Sans 3', 'Open Sans', sans-serif;      /* Text body, descrieri */
--font-price: 'Oswald', sans-serif;                          /* Prețuri — bold, mare */

/* Heading-uri folosesc UPPERCASE cu letter-spacing */
h1, h2, h3 secțiuni: text-transform: uppercase; letter-spacing: 0.05em;
```

### 5.3 Navbar (DETALII CRITICE)

**Desktop (≥1024px):**
```
┌──────────────────────────────────────────────────────────┐
│ [🔍 Caută un produs...] [LOGO POSEIDON BAITS] 📞0790 41 210 ♥ 🛒 👤 │
├──────────────────────────────────────────────────────────┤
│ Pop-ups ▾ | Wafters ▾ | Boilies ▾ | Groundbait ▾ | MIX p-u PVA ▾ | Pelete ▾ | Semințe ▾ | Toate categoriile ▾ │
└──────────────────────────────────────────────────────────┘
```

- Fundal: `--primary-dark` (#0B2545)
- Logo-ul centrat sus
- Bara de căutare în stânga sus
- Telefon + icoane (favorite, coș cu badge cantitate, cont) în dreapta sus
- **Bara de categorii** sub logo — afișează TOATE categoriile care încap pe lățimea ecranului
  - Dacă nu încap toate → ultimele se mută într-un dropdown "Toate categoriile"
  - Fiecare categorie cu dropdown la hover (subcategorii sau arome principale)
  - Text alb pe fundal navy, hover: accent-light
  - Font: uppercase, spacing, ~14px

**Mobil (<1024px):**
```
┌────────────────────────────────┐
│ ☰  [LOGO]          ♥ 🛒(2)    │
├────────────────────────────────┤
│ [🔍 Caută un produs...]        │
└────────────────────────────────┘
```

- Hamburger menu: deschide drawer lateral cu TOATE categoriile listate
- Fiecare categorie expandabilă (accordion) cu subcategorii/arome
- Buton cont, favorite, contact — în meniul hamburger

### 5.4 Hero Section (Homepage)

Pe baza designului — secțiune cu 2-3 bannere/slide-uri:
- **Banner stânga (mare):** imagine produse cu text overlay "PRODUSE DE CEA MAI ÎNALTĂ CALITATE" — fundal semi-transparent navy, text alb
- **Bannere dreapta (2 mici stacked):**
  - "POP-UP DUMBELLS" cu imagine produs
  - "LOCUL 1 LA COMPETIȚIA X" cu imagine echipă

Layout: CSS Grid — pe desktop 2 coloane (mare stânga 60%, 2 mici dreapta 40%), pe mobil stacked vertical.
Bannerele sunt gestionate din admin (hero_banners în site_settings).
Fiecare banner are: imagine (Cloudinary), titlu, subtitlu, link.

### 5.5 Cardul de Produs (IDENTIC CU DESIGNUL)

```
┌─────────────────────┐
│ [♥]           [Nou] │  ← badge opțional (Nou, -20%)
│                     │
│   [IMAGINE PRODUS]  │  ← aspect ratio pătrat, border-radius mic
│                     │
├─────────────────────┤
│ Categorie           │  ← text mic, gri, categorie
│ Numele Produsului   │  ← bold, navy, 2 linii max (line-clamp)
│ Detalii variante    │  ← text mic gri (ex: "12 mm · 220 ml")
│                     │
│ 49 lei  2̶5̶ l̶e̶i̶      │  ← preț actual (bold, mare) + preț vechi (tăiat, gri)
│ [🛒 Adaugă în coș]  │  ← buton plin, accent color
└─────────────────────┘
```

Specificații card:
- Fundal alb, shadow subtil, hover: shadow mai pronunțat + translateY(-2px)
- Imaginea produs: `object-fit: cover`, `aspect-ratio: 1/1`
- Badge ♥ (wishlist): colț dreapta sus pe imagine, icon heart outline, hover: fill
- Badge Nou/Promo: colț stânga sus, fundal verde (Nou) sau roșu (-20%)
- Buton "Adaugă în coș": fundal `--primary-dark`, text alb, icon coș, full width
- Prețul: font Oswald/bold, dimensiune mare, culoare navy
- Prețul vechi: strikethrough, gri, dimensiune mai mică, la dreapta prețului actual

### 5.6 Cardul Promoțional / Bestseller

Apare între rândurile de produse pe homepage (full width sau 2 coloane):
```
┌──────────────────────────────────────────────────┐
│ [Bestseller]                                     │
│ Boilies de Cârlig                                │
│ Squid & Pruna                                    │
│ Aroma de squid si pruna pentru...                │
│ 35 lei  5̶0̶ l̶e̶i̶                 [IMAGINE PRODUS]  │
└──────────────────────────────────────────────────┘
```

- Fundal: gradient sau imagine de fundal navy cu textura
- Text alb, badge "Bestseller" cu fundal galben/portocaliu
- Imaginea produsului suprapusă parțial (overflow) — efect vizual dinamic
- Click → navighează la pagina produsului
- Gestionat din admin: orice produs poate fi marcat ca `is_promotion = true`

### 5.7 Secțiunea "Descoperă Categoriile"

Grid 3x2 pe desktop, 2x3 pe mobil:
```
┌──────────┬──────────┬──────────┐
│ Pop-ups  │ Wafters  │ Boilies  │
│ [IMAGINE]│ [IMAGINE]│ [IMAGINE]│
├──────────┼──────────┼──────────┤
│Groundbait│ Pelete   │Mix PVA   │
│ [IMAGINE]│ [IMAGINE]│ [IMAGINE]│
└──────────┴──────────┴──────────┘
```

- Fiecare card: imagine categorie full-bleed, overlay gradient de jos, text categorie centrat jos
- Hover: zoom imagine (scale 1.05), overlay mai vizibil
- Border-radius: 8-12px

### 5.8 Galeria de Capturi (Homepage)

Slider/carusel cu imaginile capturilor:
- Imagini mari, text overlay în colțul stânga jos: "CRAP COMUN - 12.4 KG"
- Dots/indicators de navigare
- Pe desktop: 1 imagine mare vizibilă (sau 2 side by side)
- Pe mobil: 1 imagine, swipe

### 5.9 Pagina de Produs Individual

```
┌──────────────────────────────────────────────────┐
│ [Breadcrumb: Acasă > Pop-ups > Pop-up Duchesse]  │
├──────────────┬───────────────────────────────────┤
│              │ Pop-ups (categorie, link)          │
│   [GALERIE   │ POP-UP ANANAS & BANANA (h1, CAPS)│
│    IMAGINI   │                                   │
│    4 thumbs] │ Diametru: [8mm] [10mm] [12mm]    │
│              │ Gramaj:   [22 gr]                 │
│              │ Varianta: [Rotund] [Dumbells]     │
│              │                                   │
│              │ 49 LEI                            │
│              │ [- 1 +]  [🛒 Adaugă în coș]      │
├──────────────┴───────────────────────────────────┤
│ Descrierea produsului (text complet, formatat)    │
├──────────────────────────────────────────────────┤
│ PRODUSE RECOMANDATE                              │
│ [Card] [Card] [Card] [Card]                      │
└──────────────────────────────────────────────────┘
```

- Galeria: thumbnail-uri sub imaginea principală, click pentru schimbare
- Selectoarele de variante: butoane/chips (nu dropdown), selectarea schimbă prețul și imaginea
- Combinațiile invalide de variante → disabled
- Buton "Adaugă în coș": mare, plin, cu animație la adăugare

### 5.10 Pagina de Categorie (Filtrare)

```
┌────────┬─────────────────────────────────────────┐
│FILTRARE│ POP-UPS (titlu, CAPS)                   │
│        │                                         │
│Preț:   │ [Card] [Card] [Card] [Card]             │
│[slider]│ [Card] [Card] [Card] [Card]             │
│        │ [Card] [Card] [Card] [Card]             │
│Categ.: │                                         │
│☑ Pop-up│ [Paginare: 1 2 3 ... 10]               │
│☐ Wafter│                                         │
│☐ Boilie│                                         │
│        │                                         │
│Diam.:  │                                         │
│☐ 10mm  │                                         │
│☐ 20mm  │                                         │
└────────┴─────────────────────────────────────────┘
```

- Desktop: sidebar stânga cu filtre, grid 3-4 coloane
- Mobil: filtrele ascunse într-un drawer/bottom sheet, grid 2 coloane
- Filtre: preț (range slider), categorii (checkbox), diametru (checkbox), tip (checkbox)
- Filtrarea se face client-side cu URL params (searchParams) + Server Components

### 5.11 Footer

```
┌──────────────────────────────────────────────────┐
│ Fundal: --primary-dark                           │
│                                                  │
│ [LOGO]          NAVIGARE    CATEGORII   CONTACT  │
│ Magazin de      Acasă       Pop-ups     📞 0790..│
│ nadă...         Magazin     Wafters     📍 Cante.│
│ SRL POSEIDON    Capturi     Boilies              │
│ BAITS           Contact     Groundbait  [f][ig][w]│
└──────────────────────────────────────────────────┘
```

- 4 coloane pe desktop, stacked pe mobil
- Icoane social: Facebook, Instagram, WhatsApp
- Link-uri albe, hover: accent-light

---

## 6. ADMIN PANEL — SPECIFICAȚII

### 6.1 Layout Admin

- Sidebar stânga (collapsible pe mobil): Dashboard, Produse, Categorii, Variante, Comenzi, Utilizatori, Blog, Galerie, Setări
- Header cu search, notificări, profil admin
- Design: clean, alb cu accente navy, tabele responsive

### 6.2 Gestiune Produse (COMPLEX)

**Lista produse:**
- Tabel cu: imagine, nume, categorie, preț de bază, variante (count), stoc total, status, acțiuni
- Căutare, filtrare per categorie, sortare, paginare (20/pagină)
- Acțiuni: editare, duplicare, activare/dezactivare, ștergere (soft)

**Formular produs:**
```
Informații de bază:
- Nume produs
- Slug (auto-generat din nume, editabil)
- Categorie (select — la selectare, se încarcă tipurile de variante disponibile)
- Descriere (rich text editor)
- Preț de bază
- Preț comparativ (opțional, pt. reduceri)
- Status: Activ / Inactiv
- Flag-uri: Este recomandat, Este nou, Este promoție
- Label promoție + Descriere promoție (dacă is_promotion = true)
- Greutate/Cantitate text

Imagini:
- Upload multiple (drag & drop, click)
- Reordonare (drag & drop)
- Setare imagine principală
- Previzualizare
- Ștergere (cu confirmare — șterge și din Cloudinary)

Variante (SECȚIUNE DINAMICĂ):
- La selectarea categoriei → se afișează tipurile de opțiuni asociate categoriei
- Ex: pentru Pop-ups → Diametru + Varianta (Rotund/Dumbells)
- Ex: pentru Boilies de cârlig → Tip (TARE, GLAZURATE, HALF-HALF, SOLUBILE) + Diametru
- Admin selectează valorile disponibile pentru fiecare tip de opțiune
- Se generează automat matricea de variante (combinații)
- Pentru fiecare variantă: preț (pre-completat cu prețul de bază), stoc, SKU, activ/inactiv
- Editare individuală a prețului per variantă (important — vezi pricelist: HALF-HALF 52 lei vs TARE 50 lei)
- Buton "Aplică prețul de bază la toate" pentru variante identice
```

### 6.3 Gestiune Categorii

- Vizualizare arborescentă (tree view) cu drag & drop pt. reordonare
- Creare/editare: nume, slug, descriere, imagine (Cloudinary), categorie părinte, vizibilitate
- Asociere tipuri de opțiuni variante (critical pt. sistemul de variante)

### 6.4 Gestiune Tipuri de Variante

Pagina dedicată pentru configurarea tipurilor de opțiuni:
- Lista tipuri: Diametru, Gramaj, Tip, Aromă, Volum, Varianta, etc.
- Pentru fiecare tip → lista valorilor posibile (cu sortare drag & drop)
- Asociere la categorii (care categorii folosesc care tipuri)

### 6.5 Gestiune Comenzi

- Tabel cu: nr. comandă, client, total, status (badge colorat), dată, acțiuni
- Filtrare per status, dată, client
- Detaliu comandă: produsele comandate (cu variantele), adresa, note
- Schimbare status cu dropdown + notă opțională → salvare în order_status_history
- La schimbare status → email automat către client prin Resend
- Export CSV/Excel

### 6.6 Gestiune Utilizatori

- Tabel cu: nume, email, rol, comenzi (count), înregistrat la, acțiuni
- Schimbare rol (customer ↔ admin) — doar super_admin
- Vizualizare istoric comenzi per utilizator
- Dezactivare cont (soft delete)

### 6.7 Blog Admin

- Editor rich text (recomandare: TipTap) cu:
  - Headings, bold, italic, liste
  - Upload imagini inline (Cloudinary)
  - Embed video (YouTube, etc.)
  - Preview înainte de publicare
- Status: draft / publicat / arhivat
- Tag-uri (creare/selectare existente)
- Imagine de copertă (cover)
- SEO: titlu SEO, meta description
- Data publicării (schedulable)

### 6.8 Gestiune Galerie Capturi

- Grid de imagini cu overlay informații
- Upload imagine (Cloudinary)
- Câmpuri: tip pește, greutate, descriere, pescar, data capturii, locație
- Flag "afișare pe homepage" (is_featured)
- Reordonare drag & drop
- Ștergere cu confirmare

### 6.9 Setări Site

- Informații contact: telefon, adresă, email
- Link-uri social media
- Setări livrare: cost livrare, prag livrare gratuită
- Hero banners: listă editabilă (imagine, titlu, subtitlu, link, ordine)
- Logo (upload Cloudinary)

---

## 7. FUNCȚIONALITĂȚI E-COMMERCE

### 7.1 Coș de Cumpărături

- Stocat în Zustand (client-side) + localStorage persistence
- La autentificare: sincronizare cu server (opțional — fază ulterioară)
- Side drawer care se deschide la "Adaugă în coș"
- Modificare cantitate, ștergere produse
- Afișare subtotal, cost livrare estimat, total
- Buton "Finalizează comanda"

### 7.2 Checkout

- Pas 1: Informații livrare (formular cu validare Zod)
  - Dacă autentificat: selectare adresă salvată sau adresă nouă
  - Dacă neautentificat: formular complet (guest checkout)
- Pas 2: Sumar comandă (produse, prețuri, livrare, total)
- Pas 3: Confirmare & plasare
- La plasare:
  - Recalculare prețuri pe server (SECURITATE!)
  - Verificare stoc
  - Creare comandă + order_items
  - Decrementare stoc
  - Email confirmare către client (Resend)
  - Email notificare către admin (Resend)
  - Redirect la pagina de confirmare cu nr. comandă

### 7.3 Favorite (Wishlist)

- Stocat în localStorage (neautentificat) sau în DB (autentificat — tabel `wishlist_items`)
- Icon heart pe card-uri și pagini de produs
- Pagină dedicată cu lista de favorite
- Badge pe iconul din navbar

---

## 8. EMAIL-URI (Resend + React Email)

Template-uri necesare:
1. **Bun venit** — după înregistrare
2. **Verificare email** — link de verificare cu token (expirare 24h)
3. **Resetare parolă** — link cu token (expirare 1h)
4. **Confirmare comandă** — detalii comandă, produse, total, adresă
5. **Actualizare status comandă** — la fiecare schimbare de status
6. **Notificare admin** — comandă nouă plasată

Design email-uri: branded (logo Poseidon Baits, culori navy), responsive, text simplu fallback.

---

## 9. SEO & PERFORMANȚĂ

### SEO
- Metadata dinamică pe toate paginile (generateMetadata)
- Open Graph + Twitter Cards
- Sitemap.xml generat automat (/app/sitemap.ts)
- robots.txt
- Schema.org structured data (Product, BreadcrumbList, Organization)
- URL-uri curate cu slug-uri (categorii, produse, blog)
- Canonical URLs
- Alt text pe toate imaginile

### Performanță
- Imagini: next/image cu Cloudinary loader, lazy loading, responsive sizes
- ISR (Incremental Static Regeneration) pentru pagini de produse și categorii
- Server Components by default, Client Components doar unde e interactivitate
- Bundle splitting automat (Next.js)
- Compresie Gzip/Brotli
- Font-uri: `next/font` cu preload
- Skeleton loaders pe încărcare
- Prefetch pe link-uri vizibile

---

## 10. RESPONSIVE BREAKPOINTS

```
Mobile:     < 640px   — 1-2 coloane produse, meniu hamburger, stacked layout
Tablet:     640-1023px — 2-3 coloane produse, navbar adaptat
Desktop:    ≥ 1024px   — 3-4 coloane produse, navbar complet, sidebar filtre
Large:      ≥ 1280px   — max-width container, spațiere optimă
```

IMPORTANT: Minimizează spațiul gol! Conținutul trebuie să umple ecranul eficient — pe mobil grid 2 coloane tight, pe desktop 4 coloane cu gap mic (12-16px).

---

## 11. CATEGORII COMPLETE DIN PRICELIST

Pe baza price list-ului, iată structura completă de categorii și produse:

### Categorii principale (navigare):
1. **Pop-ups** (produse 1-15) — variante: Diametru (8mm, 10mm, 12mm), Varianta (rotund, 10mm dumbells)
2. **Wafters** (produse 16-30) — variante: Diametru (5-7mm bandum, 8mm dumbels, 10mm dumbells)
3. **Boilies** (subdivizat):
   - Boilies de Cârlig Competition (produse 33-36) — variante: Tip (TARE, TARE GLAZURATE, HALF-HALF, SOLUBILE), Diametru (10mm, 14mm, 16mm, 20mm)
   - Boilies pentru Nădit Solubil 24mm (produs 39)
   - Boilies pentru Nădit Semi-Solubil 20mm (produs 40)
   - Boilies pentru Nădit Semi-Solubil 24mm (produs 41)
   - Boilies pentru Nădit Tare 16mm (produs 42)
   - Boilies pentru Nădit Tare 16mm Melci (produs 43)
   - Boilies pentru Nădit Tare 20mm (produs 44)
   - Boilies pentru Nădit Tare 20mm Melci (produs 45)
   - Boilies pentru Nădit Tare 24mm (produs 46)
   — variante: aromă + gramaj (0.8kg, 3kg)
4. **Groundbait** (pastă solubilă — produs 49)
5. **MIX p-u PVA** (produs 38) — variante: aromă + gramaj (0.8kg, 1.3kg)
6. **Pelete** (produse 47-48) — variante: aromă + gramaj (0.8kg, 1kg)
7. **Semințe** (alune tigrate, cânepă):
   - Tigernuts (produs 31) — variante: tip (Standard, Mixed, Large) + gramaj
   - Alune pentru cârlig (produs 32) — variante: tip (Normal, Sălbatică XXL) + aromă
   - Cânepă (produs 37) — variante: tip (simplă, preparată, preparată Cili, făină prăjită)
8. **Aditivi** (produse 50-51):
   - Melasă, CSL, Sirop de porumb, Aditivi lichizi — variante: aromă + volum (250ml, 500ml)
   - Arome concentrate spray 30ml — fără variante de volum, doar aromă

### Arome disponibile (valori pentru variante):
Pop-ups/Wafters: Duchesse, Mulberry, Mango, Tutti Frutti, Ananas & Banana, Squid&Cranberry, Krill, Usturoi, Piersic&Piper Negru, Trandafir Duo Roz/Orange, Porumb, Bubble Gum Duo Roș/Alb, Fructe de Pădure Duo Roș/Galben, Amur&Novac Flumino, Căpșună Flumino

Boilies Competition: Squid&Cranberry, Squid&Prună&Piper Negru, Monster Crab, Tiger Nuts

Boilies Nădit: Căpșună, Trandafir, Mango, Porumb, Scopex, Frankfurther, Squid&Fructe de Pădure, Krill, + cele 4 Competition

---

## 12. PRIORITĂȚI DE IMPLEMENTARE (ORDINEA FAZELOR)

### Faza 1 — Fundație
1. Setup Next.js 15 + TypeScript + Tailwind
2. Setup Neon + Drizzle (schema + migrații)
3. Sistem autentificare (Credentials + Neon Auth)
4. Layout public (navbar, footer, routing)
5. Layout admin (sidebar, auth guard)

### Faza 2 — Catalog
1. CRUD categorii (admin)
2. Sistem variante (tipuri opțiuni, valori)
3. CRUD produse cu variante (admin)
4. Integrare Cloudinary (upload imagini)
5. Pagini publice: homepage, listing categorii, pagină produs

### Faza 3 — E-commerce
1. Coș de cumpărături (Zustand)
2. Checkout flow
3. Sistem comenzi (creare, gestiune admin)
4. Integrare Resend (email-uri)
5. Pagini cont client (comenzi, adrese)

### Faza 4 — Conținut & Polish
1. Blog (CRUD admin, pagini publice)
2. Galerie capturi (CRUD admin, secțiune homepage + pagină dedicată)
3. Setări site (admin)
4. SEO (metadata, sitemap, structured data)
5. Optimizare performanță
6. Testing & bugfixing

### Faza 5 — Extra (opțional)
1. Wishlist persistent (DB)
2. Sistem de căutare avansat (full-text search Neon)
3. Notificări push (comenzi admin)
4. Analytics dashboard (admin)
5. Integrare MAIB (când se rezolvă problema IP static)

---

## 13. COMENZI SETUP INIȚIAL

```bash
# Creare proiect
npx create-next-app@latest poseidon-baits --typescript --tailwind --app --src-dir --use-pnpm

# Dependențe principale
pnpm add drizzle-orm @neondatabase/serverless
pnpm add -D drizzle-kit
pnpm add bcryptjs jose zod zustand
pnpm add cloudinary resend @react-email/components
pnpm add react-hook-form @hookform/resolvers
pnpm add @tanstack/react-query # opțional — pt. mutații complexe
pnpm add lucide-react # icoane
pnpm add @tiptap/react @tiptap/starter-kit @tiptap/extension-image # editor blog
pnpm add slugify # generare slug-uri
pnpm add -D @types/bcryptjs
```

---

## 14. NOTE IMPORTANTE

1. **Limba:** Toată interfața în ROMÂNĂ (butoane, etichete, mesaje de eroare, placeholder-uri). Excepție: denumirile produselor/categoriilor rămân așa cum sunt în pricelist.

2. **Monedă:** Toate prețurile în **LEI (MDL)**. Format: "45 lei" (nu "45.00 MDL").

3. **Spațiu gol:** MINIMIZEAZĂ. Grid-urile de produse trebuie să fie compacte. Pe mobil 2 coloane cu gap mic. Nu lăsa secțiuni goale sau prea mult padding.

4. **Design fidel:** Menține paleta de culori navy/albastru din design. Navbar-ul, card-urile de produs, footer-ul — trebuie să fie vizual identice cu mockup-urile din PoseidonBaits.pdf.

5. **Variante:** Sistemul de variante este cea mai complexă parte. Asigură-te că adminul poate gestiona ușor combinațiile (bulk edit, preț de bază cu override per variantă).

6. **Prețurile din pricelist:** Multe produse au `0.00` ca preț — acestea vor fi completate ulterior de admin. Sistemul trebuie să suporte produse cu preț 0 (ascunse din magazin sau afișate ca "Preț la cerere").

7. **Performanță imagini:** Folosește Cloudinary transformations: auto format (f_auto), auto quality (q_auto), resize pe server. Nu trimite imagini de 5MB la client.

8. **Securitate:** Fiecare Server Action verifică: (a) autentificarea, (b) autorizarea (rol), (c) validarea input-ului cu Zod, (d) rate limiting unde e necesar. Nu te baza doar pe middleware.

---

*Acest prompt acoperă toate specificațiile necesare pentru a construi site-ul Poseidon Baits de la zero. Folosește-l ca referință pe parcursul întregii implementări.*