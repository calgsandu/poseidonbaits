import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram, MapPin, MessageCircle } from "lucide-react";
import { Wave } from "@/components/ui/wave";
import { SITE, type NavCategory } from "@/lib/constants";
import { SOCIAL_NETWORKS, type SocialLinks } from "@/lib/social-links";

const ABOUT_LINKS = [
  { href: "/capturi", label: "Capturi" },
  { href: "/blog", label: "Blog" },
  { href: "/despre-noi", label: "Despre noi" },
  { href: "/magazine-partenere", label: "Magazine partenere" },
  { href: "/contact", label: "Contact" },
];

const HELP_LINKS = [
  { href: "/livrare", label: "Livrare" },
  { href: "/retururi", label: "Retururi" },
  { href: "/termeni-si-conditii", label: "Termeni și condiții" },
  { href: "/politica-de-confidentialitate", label: "Confidențialitate" },
  { href: "/politica-cookies", label: "Cookies" },
];

const SOCIAL_ICONS = {
  social_facebook: Facebook,
  social_instagram: Instagram,
  social_whatsapp: MessageCircle,
};

function LinkColumn({
  title,
  links,
  className = "",
}: {
  title: string;
  links: { href: string; label: string }[];
  className?: string;
}) {
  return (
    <nav aria-label={title} className={className}>
      <h2 className="font-display text-xl uppercase tracking-[0.03em] text-[var(--color-secondary)]">
        {title}
      </h2>
      <ul className="mt-2 text-[15px]">
        {links.map((link) => (
          <li key={link.href} className="break-inside-avoid">
            <Link
              href={link.href}
              className="inline-block py-1.5 underline-offset-4 hover:text-white hover:underline"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer({
  categories,
  social,
}: {
  categories: NavCategory[];
  social: SocialLinks;
}) {
  const pages = SOCIAL_NETWORKS.filter(({ key }) => social[key]);
  return (
    <footer className="on-water relative bg-gradient-to-b from-[var(--water-mid)] to-[var(--water-bed)] to-70% text-white/85">
      {/* The page ends at the water line. */}
      <Wave slow className="absolute inset-x-0 bottom-[calc(100%-1px)] h-9 text-[var(--water-top)] opacity-45 sm:h-12" />
      <Wave className="absolute inset-x-0 bottom-[calc(100%-1px)] h-6 text-[var(--water-mid)] sm:h-9" />

      <div className="mx-auto grid max-w-7xl gap-x-8 gap-y-10 px-4 pb-12 pt-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1.7fr_1fr_1fr] lg:px-6 lg:pt-14">
        <div>
          <Image
            src="/logosecundar.webp"
            alt="Poseidon Baits"
            width={400}
            height={152}
            className="h-14 w-auto"
          />
          <a
            href={SITE.phoneHref}
            className="font-display mt-6 block w-fit text-[2.75rem] leading-none text-white hover:text-[var(--color-secondary)]"
          >
            {SITE.phone}
          </a>
          <p className="mt-2 flex items-center gap-1.5 text-[15px]">
            <MapPin aria-hidden className="h-4 w-4 text-[var(--color-secondary)]" />
            {SITE.address}
          </p>
          {pages.length > 0 && (
            <ul className="mt-5 flex gap-2">
              {pages.map(({ key, label }) => {
                const Icon = SOCIAL_ICONS[key];
                return (
                <li key={key}>
                  <a
                    href={social[key]}
                    aria-label={label}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-primary-dark)]"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                </li>
                );
              })}
            </ul>
          )}
        </div>

        <LinkColumn
          title="Nadă"
          links={categories.map((cat) => ({
            href: `/categorie/${cat.slug}`,
            label: cat.name,
          }))}
          className="[&_ul]:columns-2 [&_ul]:gap-6"
        />
        <LinkColumn title="Poseidon Baits" links={ABOUT_LINKS} />
        <LinkColumn title="Ajutor" links={HELP_LINKS} />
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-white/10 px-4 py-5 text-sm text-white/65 sm:flex-row sm:justify-between lg:px-6">
        <p>
          © {new Date().getFullYear()} {SITE.legalName}
        </p>
        {/* Creditul studioului care a construit site-ul. Link normal, fara nofollow. */}
        <a
          href="https://tasta.dev"
          className="group inline-flex items-center gap-1.5 hover:text-white"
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
    </footer>
  );
}
