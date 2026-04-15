import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import { NAV_CATEGORIES, SITE } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-20 bg-[#01243b] text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        <div>
          <Image
            src="/logo.png"
            alt="Poseidon Baits"
            width={200}
            height={60}
            className="h-12 w-auto"
          />
          <p className="mt-4 text-sm leading-relaxed">{SITE.tagline}</p>
          <p className="mt-3 text-xs text-white/50">{SITE.legalName}</p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            Navigare
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/" className="hover:text-[var(--color-secondary)]">Acasă</Link></li>
            <li><Link href="/magazin" className="hover:text-[var(--color-secondary)]">Magazin</Link></li>
            <li><Link href="/capturi" className="hover:text-[var(--color-secondary)]">Galerie capturi</Link></li>
            <li><Link href="/blog" className="hover:text-[var(--color-secondary)]">Blog</Link></li>
            <li><Link href="/despre-noi" className="hover:text-[var(--color-secondary)]">Despre noi</Link></li>
            <li><Link href="/contact" className="hover:text-[var(--color-secondary)]">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            Categorii
          </h3>
          <ul className="space-y-2 text-sm">
            {NAV_CATEGORIES.slice(0, 6).map((cat) => (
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
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            Contact
          </h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[var(--color-secondary)]" />
              <a href={SITE.phoneHref}>{SITE.phone}</a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[var(--color-secondary)]" />
              <span>{SITE.address}</span>
            </li>
          </ul>
          <div className="mt-5 flex items-center gap-3">
            <a
              href={SITE.social.facebook}
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-[var(--color-secondary)] hover:text-[#023757]"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href={SITE.social.instagram}
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-[var(--color-secondary)] hover:text-[#023757]"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href={SITE.social.whatsapp}
              aria-label="WhatsApp"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-[var(--color-secondary)] hover:text-[#023757]"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-white/50 sm:flex-row sm:justify-between lg:px-6">
          <p>© {new Date().getFullYear()} {SITE.legalName}. Toate drepturile rezervate.</p>
          <p>Testate în regim de competiție.</p>
        </div>
      </div>
    </footer>
  );
}
