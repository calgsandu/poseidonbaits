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
- **Autentificare:** **Neon Auth** (gestionare completă users + sesiuni + OAuth) — un singur sistem unificat
- **Stilizare:** Tailwind CSS 4
- **Imagini/Media:** Cloudinary (upload, transformare, CDN)
- **Email:** Resend (confirmări comenzi, notificări admin)
- **Validare:** Zod (forme + Server Actions + API routes)
- **State Management:** Zustand (coș de cumpărături, UI state)
- **Formulare:** React Hook Form + Zod resolver

### Deployment
- **Hosting:** Vercel (sau VPS cu Coolify dacă e nevoie de IP static pt. integrări viitoare)
- **Variabile de mediu:** Toate cheile/secretele în `.env.local`, niciodată hardcodate

---

## 2. AUTENTIFICARE — NEON AUTH (IMPORTANT — SCHIMBARE MAJORĂ)

### 2.1 Concept Cheie

**Neon Auth gestionează COMPLET utilizatorii.** Nu mai este nevoie de un tabel `users` propriu. Neon Auth sincronizează automat datele utilizatorilor într-un tabel `neon_auth.users_sync` în baza de date Neon, la care te poți referi prin foreign keys din propriile tabele.

Neon Auth oferă:
- **Autentificare Email + Parolă** (gestionată intern de Neon Auth)
- **OAuth cu Google** (activat din Neon Console — fără cod custom)
- **OAuth cu GitHub / Vercel** (opțional)
- **Email OTP / Magic Links**
- **Resetare parolă** (flow complet built-in)
- **Verificare email** (built-in)
- **Gestiune sesiuni** (cookies securizate, JWT)
- **UI Components** (`<SignIn />`, `<SignUp />`, `<UserButton />`, etc.) — pot fi folosite direct
- **Server SDK** pentru verificare sesiuni în Server Components / Server Actions

Rezultat: **cod de autentificare minim**, securitate gestionată de Neon, foc pe dezvoltarea feature-urilor business.

### 2.2 Structura `neon_auth.users_sync` (READ-ONLY — gestionată de Neon)

```
neon_auth.users_sync
├── id (text, PK) — ID-ul utilizatorului din Neon Auth
├── name (text, nullable) — numele afișat
├── email (text, nullable) — email-ul utilizatorului
├── raw_json (jsonb) — date complete din profilul Neon Auth
├── created_at (timestamp with timezone)
├── updated_at (timestamp with timezone)
└── deleted_at (timestamp with timezone, nullable) — soft delete când utilizatorul este șters din Neon Auth
```

În Drizzle, se importă helper-ul `usersSync` direct:

```typescript
import { usersSync } from 'drizzle-orm/neon';
```

### 2.3 Configurare Google OAuth în Neon Auth

**Pași în Neon Console:**
1. Accesează `Project → Branch → Auth → Configuration`
2. **Claim project** (necesar pentru a adăuga OAuth providers custom)
3. Activează provider-ul Google
4. Adaugă Client ID și Client Secret de la Google Cloud Console
5. Setează callback URL în Google Console: `https://[PROJECT_ID].neonauth.[REGION].aws.neon.tech/neondb/auth/oauth/google/callback`

**În aplicație (zero cod custom pentru OAuth):**

```typescript
// app/layout.tsx — Provider global
import { NeonAuthUIProvider } from '@neondatabase/auth/react';
import { authClient } from '@/lib/auth/client';

<NeonAuthUIProvider
  authClient={authClient}
  social={{ providers: ['google'] }}  // Google OAuth activat
  credentials={{ forgotPassword: true }}  // Email + parolă cu resetare
  emailOTP  // Opțional: autentificare cu cod pe email
>
  {children}
</NeonAuthUIProvider>
```

### 2.4 Rolurile (Admin / Customer) — Tabel Separat

Deoarece Neon Auth gestionează profilul de bază al utilizatorilor, **rolurile și metadatele specifice aplicației** merg într-un tabel propriu `user_profiles` legat prin FK de `users_sync.id`:

```
user_profiles (tabelul propriu al aplicației)
├── user_id (text, PK, FK → neon_auth.users_sync.id) — legătură cu Neon Auth
├── role (enum: 'customer', 'admin', 'super_admin', default 'customer')
├── phone (varchar(20), nullable)
├── created_at (timestamp, default now())
└── updated_at (timestamp, default now())
```

La prima autentificare a unui utilizator, se creează automat un rând în `user_profiles` cu rol `customer` (trigger DB sau middleware în aplicație).

### 2.5 Verificare Autentificare & Rol (Server-Side)

```typescript
// lib/auth/server.ts
import { createNeonAuth } from '@neondatabase/auth/next/server';

export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
});

// În Server Components / Server Actions:
const session = await auth.getSession();
if (!session) redirect('/autentificare');

// Verificare rol admin:
const profile = await db
  .select({ role: userProfiles.role })
  .from(userProfiles)
  .where(eq(userProfiles.userId, session.user.id))
  .limit(1);

if (profile[0]?.role !== 'admin' && profile[0]?.role !== 'super_admin') {
  redirect('/');
}
```

### 2.6 Pagini Custom (Autentificare în Limba Română)

Chiar dacă Neon Auth oferă UI Components built-in, vei crea pagini custom în română pentru `/autentificare`, `/inregistrare`, `/resetare-parola` folosind **authClient** pentru metodele de login/register programatic, combinat cu butoane de Google OAuth care triggeruiesc flow-ul Neon Auth.

---

## 3. STRUCTURA BAZEI DE DATE (Drizzle Schema)

### 3.1 Schema Neon Auth (import helper, NU se creează manual)

```typescript
import { usersSync } from 'drizzle-orm/neon';
// usersSync = neon_auth.users_sync (read-only, gestionat de Neon)
```

### 3.2 Tabelele Aplicației

```
user_profiles (completează users_sync cu date specifice aplicației)
├── user_id (text, PK, FK → neon_auth.users_sync.id, ON DELETE CASCADE)
├── role (enum: 'customer', 'admin', 'super_admin', default 'customer')
├── phone (varchar(20), nullable)
├── created_at (timestamp, default now())
└── updated_at (timestamp, default now())

addresses
├── id (uuid, PK, default gen_random_uuid())
├── user_id (text, FK → neon_auth.users_sync.id, ON DELETE CASCADE)
├── label (varchar(100)) — ex: "Acasă", "Birou"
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
├── image_url (text, nullable) — Cloudinary URL
├── image_public_id (text, nullable) — pentru ștergere din Cloudinary
├── parent_id (integer, nullable, FK → categories.id) — subcategorii
├── sort_order (integer, default 0)
├── is_visible (boolean, default true)
├── seo_title (varchar(255), nullable)
├── seo_description (text, nullable)
├── created_at (timestamp)
└── updated_at (timestamp)

products
├── id (uuid, PK, default gen_random_uuid())
├── name (varchar(255), not null)
├── slug (varchar(255), unique, not null)
├── description (text, nullable)
├── category_id (integer, FK → categories.id)
├── base_price (decimal(10,2), not null)
├── compare_at_price (decimal(10,2), nullable)
├── is_active (boolean, default true)
├── is_featured (boolean, default false) — "Cele mai vândute"
├── is_new (boolean, default false) — badge "Nou"
├── is_promotion (boolean, default false) — card promoțional
├── promotion_label (varchar(100), nullable) — ex: "Bestseller", "-20%"
├── promotion_description (text, nullable)
├── weight (varchar(50), nullable) — ex: "22 gr", "1 kg"
├── seo_title (varchar(255), nullable)
├── seo_description (text, nullable)
├── sort_order (integer, default 0)
├── created_at (timestamp)
└── updated_at (timestamp)

product_images
├── id (uuid, PK)
├── product_id (uuid, FK → products.id, ON DELETE CASCADE)
├── url (text, not null)
├── public_id (text, not null)
├── alt_text (varchar(255), nullable)
├── sort_order (integer, default 0)
├── is_primary (boolean, default false)
├── created_at (timestamp)
└── updated_at (timestamp)
```

### 3.3 Sistem de Variante (CRITIC — vezi Pricelist)

Produsele au variante diferite în funcție de categorie. Exemple:
- **Pop-ups** → Diametru (8mm, 10mm, 12mm) + Varianta (Rotund, Dumbells)
- **Wafters** → Diametru (5-7mm bandum, 8mm dumbels, 10mm dumbells)
- **Boilies de cârlig** → Tip (TARE, TARE GLAZURATE, HALF-HALF, SOLUBILE) + Diametru (10mm, 14mm, 16mm, 20mm)
- **Tigernuts** → Dimensiune (Standard, Mixed, Large) + Gramaj
- **Boilies pentru nădit** → Tip + Diametru + Gramaj (0.8kg, 3kg)
- **Pelete** → Dimensiune (2-3mm, 4-6mm) + Gramaj
- **Aditivi lichizi** → Volum (250ml, 500ml) + Aromă
- **Alune tigrate pentru cârlig** → Aromă (Natural, Scopex, Ananas, Mango, Prună)

Sistem flexibil de opțiuni:

```
variant_option_types (tipuri de opțiuni — Diametru, Gramaj, etc.)
├── id (serial, PK)
├── name (varchar(100), not null) — ex: "Diametru", "Gramaj", "Tip", "Aromă"
├── slug (varchar(100), unique, not null)
├── created_at (timestamp)
└── updated_at (timestamp)

variant_option_values (valori pentru fiecare tip)
├── id (serial, PK)
├── option_type_id (integer, FK → variant_option_types.id)
├── value (varchar(100), not null) — ex: "8 mm", "TARE", "0.8 kg"
├── sort_order (integer, default 0)
├── created_at (timestamp)
└── updated_at (timestamp)

category_option_types (care tipuri sunt disponibile per categorie)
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

### 3.4 Comenzi

```
orders
├── id (uuid, PK)
├── order_number (varchar(20), unique, not null) — ex: "PB-2026-00001"
├── user_id (text, nullable, FK → neon_auth.users_sync.id) — null pentru guest checkout
├── guest_email (varchar(255), nullable) — pentru guest checkout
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
├── notes (text, nullable)
├── admin_notes (text, nullable)
├── created_at (timestamp)
├── updated_at (timestamp)
└── completed_at (timestamp, nullable)

order_items
├── id (uuid, PK)
├── order_id (uuid, FK → orders.id, ON DELETE CASCADE)
├── product_id (uuid, FK → products.id)
├── variant_id (uuid, FK → product_variants.id, nullable)
├── product_name (varchar(255)) — snapshot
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
├── changed_by (text, nullable, FK → neon_auth.users_sync.id)
├── note (text, nullable)
└── created_at (timestamp)
```

### 3.5 Blog & Galerie de Capturi

```
blog_posts
├── id (uuid, PK)
├── title (varchar(255), not null)
├── slug (varchar(255), unique, not null)
├── excerpt (text, nullable)
├── content (text, not null)
├── cover_image_url (text, nullable)
├── cover_image_public_id (text, nullable)
├── author_id (text, FK → neon_auth.users_sync.id) — autorul este un admin autentificat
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

catches_gallery
├── id (uuid, PK)
├── image_url (text, not null)
├── image_public_id (text, not null)
├── fish_type (varchar(100))
├── weight (varchar(50))
├── description (text, nullable)
├── caught_by (varchar(255), nullable) — numele pescarului (text liber, nu FK)
├── caught_at (date, nullable)
├── location (varchar(255), nullable)
├── is_featured (boolean, default false)
├── sort_order (integer, default 0)
├── created_at (timestamp)
└── updated_at (timestamp)

wishlist_items
├── id (uuid, PK)
├── user_id (text, FK → neon_auth.users_sync.id, ON DELETE CASCADE)
├── product_id (uuid, FK → products.id, ON DELETE CASCADE)
├── created_at (timestamp)
└── UNIQUE(user_id, product_id)
```

### 3.6 Setări Generale

```
site_settings
├── id (serial, PK)
├── key (varchar(100), unique, not null)
├── value (text, not null)
├── type (enum: 'string', 'number', 'boolean', 'json')
└── updated_at (timestamp)

-- Chei predefinite:
-- 'shipping_cost_default' → '50' (MDL)
-- 'free_shipping_threshold' → '500' (MDL)
-- 'phone' → '0790 41 210'
-- 'address' → 'Cantemir, Moldova'
-- 'social_facebook' → url
-- 'social_instagram' → url
-- 'social_whatsapp' → url
-- 'hero_banners' → JSON array cu imagine + link
-- 'contact_email' → 'contact@poseidonbaits.md'
```

### 3.7 Exemplu Drizzle Schema (schema.ts)

```typescript
import { pgTable, text, timestamp, uuid, integer, serial, decimal, boolean, varchar, pgEnum, jsonb, primaryKey, unique } from 'drizzle-orm/pg-core';
import { usersSync } from 'drizzle-orm/neon';

// Re-export helper-ul Neon Auth pentru join-uri
export { usersSync };

export const userRoleEnum = pgEnum('user_role', ['customer', 'admin', 'super_admin']);

export const userProfiles = pgTable('user_profiles', {
  userId: text('user_id').primaryKey().references(() => usersSync.id, { onDelete: 'cascade' }),
  role: userRoleEnum('role').default('customer').notNull(),
  phone: varchar('phone', { length: 20 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ... restul tabelelor urmează același pattern
```

---

## 4. SECURITATE

### 4.1 Delegat către Neon Auth
- **Hashuire parole:** gestionată intern de Neon Auth (nu mai e nevoie de bcrypt manual)
- **Rate limiting pe autentificare:** built-in în Neon Auth
- **Verificare email:** built-in
- **Resetare parolă:** built-in cu token securizat
- **Gestiune sesiuni:** JWT + cookies httpOnly/secure gestionate de Neon Auth
- **CSRF protection pe flow-urile de auth:** built-in

### 4.2 Responsabilitățile Tale (cele care rămân)

```
CHECKLIST SECURITATE APLICAȚIE:

1. INPUT VALIDATION
   - Validare Zod pe TOATE Server Actions și API routes
   - Sanitizare HTML input (DOMPurify pe server) pentru conținut blog
   - Validare și limitare dimensiune fișiere upload (max 5MB imagini)
   - Drizzle parametrizează automat query-urile (safe by default)

2. AUTORIZARE
   - Verificare rol pe FIECARE Server Action sensibilă (nu doar middleware)
   - Helper reutilizabil: `requireAdmin()`, `requireAuth()`, `getCurrentUserWithRole()`
   - Verificare că user-ul are voie să acceseze propriile resurse (ex: adresele proprii, comenzile proprii)

3. HEADERS DE SECURITATE (next.config.ts)
   - Content-Security-Policy (CSP) strict, cu whitelist pentru Cloudinary și Neon Auth
   - X-Frame-Options: DENY
   - X-Content-Type-Options: nosniff
   - Referrer-Policy: strict-origin-when-cross-origin
   - Permissions-Policy: camera=(), microphone=(), geolocation=()
   - Strict-Transport-Security: max-age=63072000; includeSubDomains

4. PROTECȚIE DATE
   - Nu expune date din neon_auth.users_sync decât ce e strict necesar (id, name, email)
   - DTO-uri/select-uri specifice pentru a limita câmpurile returnate
   - Logs fără date sensibile (masking pe email-uri)

5. UPLOAD SECURIZAT (Cloudinary)
   - Signed uploads (nu unsigned) — semnare pe server înainte de upload
   - Validare MIME type pe server (nu doar extensie)
   - Limitare dimensiune (5MB imagini)
   - Transformare automată: f_auto, q_auto, resize
   - Folder-e: 'poseidon/products/', 'poseidon/blog/', 'poseidon/gallery/', 'poseidon/categories/'
   - Endpoint upload protejat cu verificare rol admin

6. PROTECȚIE COMENZI
   - RECALCULARE PREȚ pe server la plasare comandă (niciodată nu te baza pe prețul din client)
   - Verificare stoc pe server înainte de confirmare + lock pe tranzacție DB
   - Order number generat server-side: PB-YYYY-NNNNN
   - Tranzacții DB atomice (Drizzle transactions) pentru: creare comandă + order_items + decrementare stoc

7. PROTECȚIE API
   - Rate limiting global (ex: upstash/ratelimit) — 100 req/min per IP
   - Rate limiting pe checkout — 10 req/min per IP
   - Validare Content-Type pe toate request-urile
   - Erori generice în producție (fără stack traces)

8. ENVIRONMENT VARIABLES
   DATABASE_URL — Neon connection string cu SSL
   NEON_AUTH_BASE_URL — din Neon Console (ex: https://ep-xxx.neonauth.us-east-1.aws.neon.tech/neondb/auth)
   NEON_AUTH_COOKIE_SECRET — generat cu `openssl rand -base64 32` (min. 32 caractere)
   CLOUDINARY_CLOUD_NAME
   CLOUDINARY_API_KEY
   CLOUDINARY_API_SECRET
   RESEND_API_KEY
   NEXT_PUBLIC_SITE_URL
   ADMIN_EMAIL — email-ul principal al adminului pentru notificări comenzi

9. ROW-LEVEL SECURITY (RLS) — Opțional dar recomandat
   - Neon suportă RLS integrat cu Neon Auth via `auth.user_id()`
   - Exemplu: utilizatorii pot citi doar propriile comenzi/adrese
   - Drizzle oferă helper-uri: `authUid()`, `authenticatedRole`, `pgPolicy`
```

---

## 5. STRUCTURA PROIECTULUI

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
│   ├── logo.svg
│   ├── favicon.ico
│   └── og-image.jpg
│
├── src/
│   ├── app/
│   │   ├── layout.tsx (root layout — NeonAuthUIProvider, font-uri, metadata globală)
│   │   ├── page.tsx (homepage)
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   │
│   │   ├── (shop)/ (group — layout public cu navbar + footer)
│   │   │   ├── layout.tsx
│   │   │   ├── magazin/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx (pagină produs)
│   │   │   ├── categorie/[slug]/page.tsx
│   │   │   ├── cos/page.tsx
│   │   │   ├── checkout/page.tsx
│   │   │   ├── checkout/confirmare/[orderNumber]/page.tsx
│   │   │   ├── capturi/page.tsx
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── despre-noi/page.tsx
│   │   │   └── contact/page.tsx
│   │   │
│   │   ├── (auth)/ (group — layout centrat, fără navbar complet)
│   │   │   ├── layout.tsx
│   │   │   ├── autentificare/page.tsx
│   │   │   ├── inregistrare/page.tsx
│   │   │   ├── resetare-parola/page.tsx
│   │   │   └── callback/page.tsx (pentru redirectul după OAuth)
│   │   │
│   │   ├── cont/ (zonă autentificată — client)
│   │   │   ├── layout.tsx (verificare session cu auth.getSession())
│   │   │   ├── page.tsx
│   │   │   ├── comenzi/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── adrese/page.tsx
│   │   │   ├── favorite/page.tsx
│   │   │   └── setari/page.tsx
│   │   │
│   │   ├── admin/ (zonă admin)
│   │   │   ├── layout.tsx (verificare session + rol admin)
│   │   │   ├── page.tsx (dashboard)
│   │   │   ├── produse/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── nou/page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── categorii/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── nou/page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── variante/page.tsx
│   │   │   ├── comenzi/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── utilizatori/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── nou/page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── galerie/page.tsx
│   │   │   └── setari/page.tsx
│   │   │
│   │   └── api/
│   │       ├── auth/[...auth]/route.ts (proxy pentru Neon Auth — un singur handler)
│   │       ├── upload/route.ts (Cloudinary signed upload — protejat cu rol admin)
│   │       └── webhooks/
│   │           └── neon-auth/route.ts (webhook pt. evenimente auth, ex: user creat → creare user_profile)
│   │
│   ├── components/
│   │   ├── ui/ (componente de bază: button, input, select, badge, modal, toast, etc.)
│   │   ├── layout/
│   │   │   ├── navbar.tsx
│   │   │   ├── mobile-menu.tsx
│   │   │   ├── footer.tsx
│   │   │   ├── category-nav.tsx
│   │   │   └── search-bar.tsx
│   │   ├── shop/
│   │   │   ├── product-card.tsx
│   │   │   ├── product-card-promo.tsx
│   │   │   ├── product-gallery.tsx
│   │   │   ├── variant-selector.tsx
│   │   │   ├── add-to-cart-button.tsx
│   │   │   ├── quantity-selector.tsx
│   │   │   ├── category-grid.tsx
│   │   │   ├── product-grid.tsx
│   │   │   ├── filter-sidebar.tsx
│   │   │   ├── price-range-slider.tsx
│   │   │   └── cart-drawer.tsx
│   │   ├── home/
│   │   │   ├── hero-section.tsx
│   │   │   ├── best-sellers.tsx
│   │   │   ├── category-showcase.tsx
│   │   │   ├── catches-gallery.tsx
│   │   │   └── promo-card.tsx
│   │   ├── blog/
│   │   │   ├── blog-card.tsx
│   │   │   ├── blog-content.tsx
│   │   │   └── related-posts.tsx
│   │   ├── auth/
│   │   │   ├── login-form.tsx (formular custom în română + buton Google OAuth)
│   │   │   ├── register-form.tsx
│   │   │   ├── google-sign-in-button.tsx (declanșează flow-ul Neon Auth Google)
│   │   │   ├── forgot-password-form.tsx
│   │   │   └── user-menu.tsx (dropdown în navbar — folosește session)
│   │   └── admin/
│   │       ├── sidebar.tsx
│   │       ├── stats-cards.tsx
│   │       ├── data-table.tsx
│   │       ├── image-uploader.tsx
│   │       ├── rich-text-editor.tsx (TipTap)
│   │       ├── variant-manager.tsx
│   │       ├── order-status-badge.tsx
│   │       └── order-timeline.tsx
│   │
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts (conexiune Neon + Drizzle)
│   │   │   ├── schema.ts (toate tabelele Drizzle + import usersSync)
│   │   │   └── migrations/
│   │   ├── auth/
│   │   │   ├── server.ts (createNeonAuth pentru Server Components/Actions)
│   │   │   ├── client.ts (authClient pentru Client Components)
│   │   │   ├── helpers.ts (requireAuth, requireAdmin, getCurrentUserWithProfile)
│   │   │   └── middleware.ts (verificare pe /admin și /cont)
│   │   ├── cloudinary.ts
│   │   ├── resend.ts
│   │   ├── rate-limit.ts
│   │   ├── utils.ts
│   │   ├── constants.ts
│   │   └── validations/
│   │       ├── product.ts
│   │       ├── order.ts
│   │       ├── blog.ts
│   │       └── common.ts
│   │
│   ├── actions/ (Server Actions — verificare auth + Zod în fiecare)
│   │   ├── products.ts
│   │   ├── categories.ts
│   │   ├── variants.ts
│   │   ├── orders.ts
│   │   ├── blog.ts
│   │   ├── gallery.ts
│   │   ├── users.ts (gestiune user_profiles — schimbare rol, etc.)
│   │   ├── addresses.ts
│   │   ├── wishlist.ts
│   │   ├── upload.ts
│   │   └── settings.ts
│   │
│   ├── hooks/
│   │   ├── use-cart.ts (Zustand)
│   │   ├── use-session.ts (wrapper peste authClient)
│   │   ├── use-toast.ts
│   │   └── use-debounce.ts
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   └── emails/ (template-uri React Email pentru Resend)
│       ├── order-confirmation.tsx
│       ├── order-status-update.tsx
│       └── admin-new-order.tsx
│
├── middleware.ts (Next.js — rute protejate)
│
└── drizzle/
    └── migrations/
```

---

## 6. DESIGN & UI — SPECIFICAȚII DETALIATE

### 6.1 Paleta de Culori (din design)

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
  --off-white: #F8F9FA;
  --gray-light: #E9ECEF;
  --gray: #6C757D;
  --gray-dark: #343A40;

  /* Funcționale */
  --success: #28A745;
  --warning: #FFC107;
  --danger: #DC3545;
  --info: #17A2B8;

  /* Promoții */
  --promo-red: #DC3545;
  --promo-green: #28A745;
  --bestseller-bg: #134074;
}
```

### 6.2 Tipografie

```css
--font-heading: 'Oswald', 'Barlow Condensed', sans-serif;  /* Titluri CAPS */
--font-body: 'Source Sans 3', 'Open Sans', sans-serif;
--font-price: 'Oswald', sans-serif;

/* Heading-uri: text-transform: uppercase; letter-spacing: 0.05em; */
```

### 6.3 Navbar (DETALII CRITICE)

**Desktop (≥1024px):**
```
┌──────────────────────────────────────────────────────────┐
│ [🔍 Caută un produs...] [LOGO] 📞0790 41 210  ♥ 🛒 👤    │
├──────────────────────────────────────────────────────────┤
│ Pop-ups ▾ | Wafters ▾ | Boilies ▾ | Groundbait ▾ | MIX p-u PVA ▾ | Pelete ▾ | Semințe ▾ | Toate categoriile ▾ │
└──────────────────────────────────────────────────────────┘
```

- Fundal: `--primary-dark`
- Logo centrat sus
- Bara de căutare în stânga
- Telefon + icoane (favorite, coș cu badge, cont/userMenu) în dreapta
- Bara de categorii sub logo:
  - Afișează TOATE categoriile care încap pe lățimea ecranului
  - Dacă nu încap → ultimele în dropdown "Toate categoriile"
  - Fiecare categorie cu dropdown la hover
  - Text alb pe navy, hover: `--accent-light`
  - Font: uppercase, ~14px

**Mobil (<1024px):**
```
┌────────────────────────────────┐
│ ☰  [LOGO]          ♥ 🛒(2)    │
├────────────────────────────────┤
│ [🔍 Caută un produs...]        │
└────────────────────────────────┘
```

- Hamburger → drawer lateral cu TOATE categoriile (accordion expandabil)
- Link-uri: cont, favorite, contact — în drawer

### 6.4 Hero Section (Homepage)

Layout pe 2 coloane desktop, stacked mobil:
- **Banner stânga mare (60%):** imagine produse + text overlay "PRODUSE DE CEA MAI ÎNALTĂ CALITATE" (fundal semi-transparent navy)
- **Coloana dreapta (40%):** 2 bannere mici stacked:
  - "POP-UP DUMBELLS" cu imagine produs
  - "LOCUL 1 LA COMPETIȚIA X" cu imagine echipă

Bannerele gestionate din admin via `site_settings.hero_banners` (JSON array).
Fiecare banner: imagine (Cloudinary), titlu, subtitlu, link.

### 6.5 Cardul de Produs (IDENTIC CU DESIGNUL)

```
┌─────────────────────┐
│ [♥]           [Nou] │
│   [IMAGINE PRODUS]  │
├─────────────────────┤
│ Categorie           │
│ Numele Produsului   │
│ Detalii variante    │
│ 49 lei  2̶5̶ l̶e̶i̶      │
│ [🛒 Adaugă în coș]  │
└─────────────────────┘
```

Specificații:
- Fundal alb, shadow subtil, hover: shadow + translateY(-2px)
- Imagine: `object-fit: cover`, `aspect-ratio: 1/1`
- Badge ♥ (wishlist): colț dreapta sus, click → adaugă în wishlist
- Badge Nou/Promo: colț stânga sus, verde/roșu
- Buton "Adaugă în coș": `--primary-dark`, text alb, icon coș, full width
- Preț: Oswald bold, navy
- Preț vechi: strikethrough, gri

### 6.6 Cardul Promoțional / Bestseller

```
┌──────────────────────────────────────────────────┐
│ [Bestseller]                                     │
│ Boilies de Cârlig / Squid & Pruna                │
│ Aroma de squid si pruna pentru...                │
│ 35 lei  5̶0̶ l̶e̶i̶                 [IMAGINE PRODUS]  │
└──────────────────────────────────────────────────┘
```

- Fundal navy cu texture/gradient
- Text alb, badge "Bestseller" galben/portocaliu
- Imagine produs parțial overflow pt. efect vizual
- Click → pagina produsului
- Apare între rândurile de produse, gestionat prin `is_promotion = true`

### 6.7 Secțiunea "Descoperă Categoriile"

Grid 3x2 desktop, 2x3 mobil. Fiecare card: imagine full-bleed + overlay gradient + text categorie centrat jos. Hover: scale(1.05) + overlay mai vizibil.

### 6.8 Galeria de Capturi (Homepage)

Slider/carusel. Imagini mari cu overlay text stânga jos ("CRAP COMUN - 12.4 KG"). Dots pt. navigare. Desktop: 1-2 imagini vizibile. Mobil: swipe.

### 6.9 Pagina Produs

- Breadcrumb: Acasă > Pop-ups > Pop-up Duchesse
- Galeria imagini (thumb-uri sub imagine principală)
- Selectoare variante: **butoane/chips** (nu dropdown), click schimbă preț + imagine
- Combinații invalide → disabled
- Butoane mari: `- 1 +` + "Adaugă în coș"
- Descriere completă + secțiune "PRODUSE RECOMANDATE" (4 cards)

### 6.10 Pagina Categorie (cu Filtrare)

- Desktop: sidebar stânga (filtre) + grid 3-4 coloane
- Mobil: filtre în drawer/bottom sheet + grid 2 coloane
- Filtre: preț (range slider), categorii (checkbox), diametru, tip
- Filtrarea via URL params (searchParams) + Server Components

### 6.11 Footer

4 coloane desktop, stacked mobil:
- **Coloana 1:** Logo + descriere + "SRL POSEIDON BAITS"
- **Coloana 2:** Navigare (Acasă, Magazin, Capturi, Blog, Contact)
- **Coloana 3:** Categorii populare (Pop-ups, Wafters, Boilies, Groundbait)
- **Coloana 4:** Contact (📞 telefon, 📍 adresă, email, icoane social Facebook/Instagram/WhatsApp)

Fundal: `--primary-dark`, text alb, link-uri hover: `--accent-light`.

---

## 7. ADMIN PANEL — SPECIFICAȚII

### 7.1 Layout Admin

- Sidebar stânga (collapsible mobil): Dashboard, Produse, Categorii, Variante, Comenzi, Utilizatori, Blog, Galerie, Setări
- Header: căutare, notificări, profil admin (`<UserButton />` din Neon Auth)
- Design clean, alb + accente navy, tabele responsive

### 7.2 Gestiune Produse (COMPLEX)

**Listă:** tabel cu imagine, nume, categorie, preț, variante (count), stoc total, status, acțiuni. Căutare, filtrare per categorie, sortare, paginare (20/pagină). Acțiuni: editare, duplicare, activ/inactiv, ștergere soft.

**Formular:**

```
Informații de bază:
- Nume
- Slug (auto din nume, editabil)
- Categorie (select — la selectare → se încarcă tipurile de variante asociate)
- Descriere (rich text — TipTap)
- Preț de bază
- Preț comparativ (opțional)
- Status: Activ / Inactiv
- Flag-uri: Featured, Nou, Promoție
- Label + Descriere promoție (dacă is_promotion)
- Weight/Cantitate text

Imagini:
- Upload multiple (drag & drop)
- Reordonare drag & drop
- Setare imagine principală
- Preview + ștergere (cu confirmare, șterge și din Cloudinary)

Variante (DINAMIC):
- Pe baza categoriei → se afișează tipurile de opțiuni
- Ex: Pop-ups → Diametru + Varianta
- Ex: Boilies cârlig → Tip + Diametru
- Admin bifează valorile disponibile pentru fiecare tip
- Generare automată matrice combinații (3 diametre × 4 tipuri = 12 variante)
- Per variantă: preț (pre-completat cu base_price), stoc, SKU, activ/inactiv
- Editare individuală preț (pt. cazuri ca HALF-HALF 52 lei vs TARE 50 lei)
- Buton "Aplică preț de bază la toate"
```

### 7.3 Gestiune Categorii

Tree view cu drag & drop reordonare. CRUD: nume, slug, descriere, imagine, parent, vizibilitate, asociere tipuri de opțiuni variante.

### 7.4 Gestiune Tipuri de Variante

- Lista tipuri: Diametru, Gramaj, Tip, Aromă, Volum, Varianta
- Per tip: lista valorilor cu drag & drop sortare
- Asociere la categorii

### 7.5 Gestiune Comenzi

- Tabel: nr. comandă, client, total, status (badge), dată
- Filtrare per status/dată/client, export CSV
- Detaliu: produse (cu variante), adresa, note
- Schimbare status cu notă → salvare în `order_status_history` + email automat către client

### 7.6 Gestiune Utilizatori

**Important:** utilizatorii vin din `neon_auth.users_sync` (JOIN cu `user_profiles`).

- Tabel: nume, email, rol, comenzi (count), înregistrat, acțiuni
- Schimbare rol (customer ↔ admin) — doar `super_admin`
- Vizualizare istoric comenzi per utilizator
- Dezactivarea utilizatorilor se face din Neon Auth (Console) sau prin flag intern în `user_profiles`

### 7.7 Blog Admin

TipTap editor: headings, bold, liste, upload imagini inline (Cloudinary), embed YouTube, preview. Status: draft/publicat/arhivat. Tag-uri, cover image, SEO meta, dată publicare (schedulabilă).

### 7.8 Gestiune Galerie Capturi

Grid imagini cu overlay. Upload Cloudinary. Câmpuri: tip pește, greutate, descriere, pescar, data, locație. Flag "afișare homepage". Drag & drop sortare.

### 7.9 Setări Site

Contact, social media, setări livrare (cost, prag gratuit), hero banners (JSON array editabil), logo.

---

## 8. FUNCȚIONALITĂȚI E-COMMERCE

### 8.1 Coș de Cumpărături

Zustand + localStorage. Side drawer la "Adaugă în coș". Modificare cantitate, ștergere. Subtotal + cost livrare + total. Buton "Finalizează comanda". La autentificare: opțional sync cu server.

### 8.2 Checkout

- **Pas 1:** Informații livrare (Zod validation). Dacă autentificat: selectare adresă salvată sau adresă nouă. Dacă guest: formular complet + email pentru urmărire comandă.
- **Pas 2:** Sumar comandă
- **Pas 3:** Confirmare & plasare

La plasare (tranzacție DB atomică):
1. Recalculare prețuri pe server (SECURITATE!)
2. Verificare stoc + lock
3. Creare `orders` + `order_items`
4. Decrementare stoc
5. Email confirmare către client (Resend)
6. Email notificare către admin (Resend)
7. Redirect la `/checkout/confirmare/[orderNumber]`

### 8.3 Favorite (Wishlist)

- **Neautentificat:** localStorage
- **Autentificat:** `wishlist_items` în DB
- Icon heart pe card-uri și pagina produs
- Pagină `/cont/favorite` cu lista
- Badge pe icon navbar

---

## 9. EMAIL-URI (Resend + React Email)

Template-uri custom (Neon Auth se ocupă de email-urile de auth — verificare, resetare parolă):

1. **Confirmare comandă** — către client
2. **Actualizare status comandă** — la fiecare schimbare
3. **Notificare comandă nouă** — către admin (`ADMIN_EMAIL`)

Design branded: logo Poseidon Baits, culori navy, responsive.

---

## 10. SEO & PERFORMANȚĂ

### SEO
- Metadata dinamică (`generateMetadata`)
- Open Graph + Twitter Cards
- `sitemap.ts` + `robots.ts`
- Schema.org: Product, BreadcrumbList, Organization
- URL-uri cu slug-uri curate
- Canonical URLs
- Alt text pe toate imaginile

### Performanță
- `next/image` + Cloudinary loader (f_auto, q_auto)
- ISR pe pagini produse și categorii
- Server Components default, Client Components doar pt. interactivitate
- `next/font` cu preload
- Skeleton loaders
- Prefetch pe link-uri vizibile

---

## 11. RESPONSIVE BREAKPOINTS

```
Mobile:     < 640px    — 2 coloane produse tight, hamburger menu
Tablet:     640-1023px — 2-3 coloane produse, navbar adaptat
Desktop:    ≥ 1024px   — 3-4 coloane produse, sidebar filtre
Large:      ≥ 1280px   — max-width container, spațiere optimă
```

**IMPORTANT:** Minimizează spațiul gol! Grid-uri compacte, gap mic (12-16px), conținutul umple ecranul eficient.

---

## 12. CATEGORII COMPLETE DIN PRICELIST

### Categorii principale (navbar):

1. **Pop-ups** (produse 1-15) — Variante: Diametru (8mm, 10mm, 12mm), Varianta (Rotund, 10mm dumbells)
2. **Wafters** (produse 16-30) — Variante: Diametru (5-7mm bandum, 8mm dumbels, 10mm dumbells)
3. **Boilies** (subdivizat):
   - Boilies de Cârlig Competition (33-36) — Tip (TARE, GLAZURATE, HALF-HALF, SOLUBILE) + Diametru (10, 14, 16, 20mm)
   - Boilies pentru Nădit Solubil 24mm (39)
   - Boilies pentru Nădit Semi-Solubil 20mm (40)
   - Boilies pentru Nădit Semi-Solubil 24mm (41)
   - Boilies pentru Nădit Tare 16mm (42)
   - Boilies pentru Nădit Tare 16mm Melci (43)
   - Boilies pentru Nădit Tare 20mm (44)
   - Boilies pentru Nădit Tare 20mm Melci (45)
   - Boilies pentru Nădit Tare 24mm (46)
   - Variante: Aromă + Gramaj (0.8kg, 3kg)
4. **Groundbait** — pastă solubilă (49)
5. **MIX p-u PVA** (38) — Aromă + Gramaj (0.8kg, 1.3kg)
6. **Pelete** (47-48) — Aromă + Gramaj (0.8kg, 1kg)
7. **Semințe:**
   - Tigernuts (31) — Tip (Standard/Mixed/Large) + Gramaj
   - Alune pentru cârlig (32) — Tip (Normal/Sălbatică XXL) + Aromă
   - Cânepă (37) — Tip (simplă, preparată, preparată Cili, făină prăjită)
8. **Aditivi** (50-51):
   - Melasă, CSL, Sirop porumb, Aditivi lichizi — Aromă + Volum (250ml, 500ml)
   - Arome spray 30ml — doar Aromă

### Arome (valori pt. variante):

**Pop-ups/Wafters:** Duchesse, Mulberry, Mango, Tutti Frutti, Ananas & Banana, Squid&Cranberry, Krill, Usturoi, Piersic&Piper Negru, Trandafir Duo Roz/Orange, Porumb, Bubble Gum Duo Roș/Alb, Fructe de Pădure Duo Roș/Galben, Amur&Novac Flumino, Căpșună Flumino

**Boilies Competition:** Squid&Cranberry, Squid&Prună&Piper Negru, Monster Crab, Tiger Nuts

**Boilies Nădit:** Căpșună, Trandafir, Mango, Porumb, Scopex, Frankfurther, Squid&Fructe de Pădure, Krill, + cele 4 Competition

---

## 13. PRIORITĂȚI DE IMPLEMENTARE

### Faza 1 — Fundație
1. Setup Next.js 15 + TypeScript + Tailwind
2. Setup Neon + activare Neon Auth + configurare Google OAuth în Console
3. Setup Drizzle (import `usersSync` helper, creare `user_profiles` + restul tabelelor)
4. Integrare Neon Auth în aplicație (NeonAuthUIProvider, authClient, server auth)
5. Pagini custom de autentificare în română (login, register, forgot password) cu Google button
6. Layout public (navbar, footer)
7. Layout admin (sidebar, verificare `requireAdmin`)

### Faza 2 — Catalog
1. CRUD categorii (admin)
2. Sistem variante (tipuri opțiuni + valori)
3. CRUD produse cu variante (admin)
4. Integrare Cloudinary (signed uploads)
5. Pagini publice: homepage, listing categorii, pagină produs

### Faza 3 — E-commerce
1. Coș (Zustand)
2. Checkout flow
3. Sistem comenzi (creare, gestiune admin)
4. Integrare Resend
5. Pagini cont (comenzi, adrese, favorite)

### Faza 4 — Conținut & Polish
1. Blog (CRUD admin, pagini publice)
2. Galerie capturi
3. Setări site
4. SEO complet
5. Optimizare performanță

### Faza 5 — Extra
1. Row-Level Security (RLS) cu Neon
2. Search avansat (full-text)
3. Analytics dashboard
4. Integrare MAIB (când se rezolvă IP static)

---

## 14. COMENZI SETUP

```bash
# Creare proiect
npx create-next-app@latest poseidon-baits --typescript --tailwind --app --src-dir --use-pnpm

# Dependențe principale
pnpm add @neondatabase/auth @neondatabase/serverless
pnpm add drizzle-orm
pnpm add -D drizzle-kit
pnpm add zod zustand
pnpm add cloudinary resend @react-email/components
pnpm add react-hook-form @hookform/resolvers
pnpm add lucide-react
pnpm add @tiptap/react @tiptap/starter-kit @tiptap/extension-image
pnpm add slugify
pnpm add @upstash/ratelimit @upstash/redis  # pt. rate limiting (opțional)
```

---

## 15. NOTE IMPORTANTE FINALE

1. **Neon Auth = sursa unică de adevăr pentru utilizatori.** Nu crea tabel `users` propriu. Folosește `usersSync` din `drizzle-orm/neon` pentru join-uri. Pentru date specifice aplicației (rol, telefon), folosește `user_profiles` cu FK spre `usersSync.id`.

2. **Google OAuth se configurează în Neon Console.** Zero cod custom pt. flow-ul OAuth — doar activezi provider-ul și furnizezi Client ID/Secret.

3. **Creare user_profile la primul login:** implementează un webhook Neon Auth sau un middleware care detectează autentificarea și creează rândul în `user_profiles` dacă nu există (rol default: `customer`).

4. **Primul admin:** creează manual în DB (UPDATE `user_profiles` SET role='super_admin' WHERE user_id='<id-ul tău>') după ce te autentifici pentru prima dată. Alternativ, folosește `ADMIN_EMAIL` env var — la autentificarea unui user cu acel email, rolul devine automat admin.

5. **Limba:** Toată interfața în ROMÂNĂ. Excepție: denumirile produselor/categoriilor (POP-UP DUCHESSE etc.).

6. **Monedă:** LEI (MDL). Format: "45 lei".

7. **Spațiu gol:** MINIMIZEAZĂ. Grid-uri compacte, gap mic. Pe mobil 2 coloane tight.

8. **Design fidel:** Navy/albastru din design. Navbar, card-uri produs, footer — vizual identice cu PoseidonBaits.pdf.

9. **Variante = partea cea mai complexă.** Investește timp în variant_manager.tsx — UX-ul pt. admin trebuie să fie smooth (bulk edit, generare automată matrice).

10. **Prețuri 0 din pricelist:** Multe produse au preț 0 — acestea se completează ulterior de admin. Sistemul trebuie să gestioneze produsele cu preț 0 (ascunse sau "Preț la cerere").

11. **Performanță Cloudinary:** Transformări pe server (f_auto, q_auto, resize). Nu trimite 5MB la client.

12. **Securitate:** Fiecare Server Action = verificare session + rol + Zod validation. Nu te baza doar pe middleware.

---

*Acest prompt este gata de folosit ca referință principală pentru întreaga implementare. Neon Auth simplifică drastic partea de autentificare — focus pe business logic și UX.*