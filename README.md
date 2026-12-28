# Poseidon Baits

Online store for Poseidon Baits, a producer of professional carp fishing groundbait from Cantemir, Moldova.

**Live:** [poseidonbaits.vercel.app](https://poseidonbaits.vercel.app)

## What it does

- Shop with categories, product variants and a photo gallery
- Cart, favourites and checkout
- Customer accounts with order history
- Admin panel for products, variants, categories, orders, gallery, blog, users and store settings, with Excel export
- Blog and SEO metadata for every page

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Database | Neon Postgres, Drizzle ORM |
| Auth | Neon Auth |
| State and forms | Zustand, React Hook Form, Zod |
| Email | Resend |
| Media | Cloudinary |
| Styling | Tailwind CSS v4 |
| Hosting | Vercel |

## Getting started

```bash
pnpm install
pnpm db:migrate
pnpm db:seed <database host>   # optional sample data; replaces product photos and variants
pnpm dev
```

Create a `.env.local` with `DATABASE_URL` and the Neon Auth, Resend and Cloudinary keys.

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm test` | Run the test suite |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:studio` | Open Drizzle Studio |
