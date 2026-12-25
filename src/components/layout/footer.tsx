import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE, type NavCategory } from "@/lib/constants";

export function Footer({ categories }: { categories: NavCategory[] }) {
  return (
    <footer className="mt-20 bg-[var(--color-primary-dark)] text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-4 lg:px-6">
        <div className="flex flex-col items-center sm:items-start">
          <Image
            src="/logosecundar.webp"
            alt="Poseidon Baits"
            width={400}
            height={152}
            className="h-12 w-auto"
          />
          <p className="mt-4 text-sm leading-relaxed">{SITE.tagline}</p>
          <p className="mt-3 text-xs text-white/50">{SITE.legalName}</p>
        </div>

        <div>
          <h3 className="font-display mb-4 text-xl uppercase tracking-wide text-white">
            Navigare
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/" className="hover:text-[var(--color-secondary)]">Acasă</Link></li>
            <li><Link href="/magazin" className="hover:text-[var(--color-secondary)]">Magazin</Link></li>
            <li><Link href="/capturi" className="hover:text-[var(--color-secondary)]">Galerie capturi</Link></li>
            <li><Link href="/blog" className="hover:text-[var(--color-secondary)]">Blog</Link></li>
            <li><Link href="/despre-noi" className="hover:text-[var(--color-secondary)]">Despre noi</Link></li>
            <li><Link href="/magazine-partenere" className="hover:text-[var(--color-secondary)]">Magazine partenere</Link></li>
            <li><Link href="/contact" className="hover:text-[var(--color-secondary)]">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display mb-4 text-xl uppercase tracking-wide text-white">
            Categorii
          </h3>
          <ul className="space-y-2 text-sm">
            {categories.slice(0, 6).map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/categorie/${cat.slug}`}
                  className="hover:text-[var(--color-secondary)]"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display mb-4 text-xl uppercase tracking-wide text-white">
            Contact
          </h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center justify-center gap-2 sm:justify-start">
              <Phone className="h-4 w-4 text-[var(--color-secondary)]" />
              <a href={SITE.phoneHref}>{SITE.phone}</a>
            </li>
            <li className="flex items-center justify-center gap-2 sm:justify-start">
              <MapPin className="h-4 w-4 text-[var(--color-secondary)]" />
              <span>{SITE.address}</span>
            </li>
          </ul>
          <div className="mt-5 flex items-center justify-center gap-3 sm:justify-start">
            <a
              href={SITE.social.facebook}
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-[var(--color-secondary)] hover:text-[var(--color-primary)]"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href={SITE.social.instagram}
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-[var(--color-secondary)] hover:text-[var(--color-primary)]"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href={SITE.social.whatsapp}
              aria-label="WhatsApp"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-[var(--color-secondary)] hover:text-[var(--color-primary)]"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-center text-xs text-white/50 lg:px-6">
          <nav
            aria-label="Linkuri legale"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
          >
            <Link href="/termeni-si-conditii" className="hover:text-[var(--color-secondary)]">
              Termeni si conditii
            </Link>
            <Link href="/politica-de-confidentialitate" className="hover:text-[var(--color-secondary)]">
              Confidentialitate
            </Link>
            <Link href="/politica-cookies" className="hover:text-[var(--color-secondary)]">
              Cookies
            </Link>
            <Link href="/livrare" className="hover:text-[var(--color-secondary)]">
              Livrare
            </Link>
            <Link href="/retururi" className="hover:text-[var(--color-secondary)]">
              Retururi
            </Link>
          </nav>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:text-left">
          <p>© {new Date().getFullYear()} {SITE.legalName}. Toate drepturile rezervate.</p>
          <p>Testate în regim de competiție.</p>
          {/* Creditul studioului care a construit site-ul. Link normal, fara nofollow. */}
          <a
            href="https://tasta.dev"
            className="group inline-flex items-center justify-center gap-1.5 hover:text-white sm:justify-start"
          >
            <span>Site de</span>
            <svg
              width="15"
              height="15"
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="transition-transform duration-150 group-hover:translate-y-[2px]"
            >
              <mask id="tasta-keycap" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
                <rect x="2" y="2" width="96" height="96" rx="18" fill="#fff" />
                <rect x="20" y="20" width="60" height="60" rx="10" stroke="#000" strokeWidth="5" fill="none" />
                <path d="M36 34 H64 V42 H54 V66 H46 V42 H36 Z" fill="#000" />
              </mask>
              <rect x="2" y="2" width="96" height="96" rx="18" fill="currentColor" mask="url(#tasta-keycap)" />
            </svg>
            <span className="border-b border-current pb-px font-semibold">Tasta</span>
          </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
