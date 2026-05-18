import { SITE_URL } from "../client";
import { escapeHtml, renderLayout } from "./layout";

export type WelcomeEmailProps = {
  name: string | null;
  email: string;
};

export function renderWelcomeEmail({ name, email }: WelcomeEmailProps) {
  const greeting = name ? `Salut, ${escapeHtml(name)}!` : "Salut, pescar pasionat!";

  const body = `
    <p style="margin:0 0 14px;">${greeting}</p>
    <p style="margin:0 0 14px;">Bine ai venit la <strong>Poseidon Baits</strong> — magazinul de nadă pentru pescuit profesional și amator, testată în regim de competiție.</p>
    <p style="margin:0 0 14px;">Contul tău a fost creat cu succes pentru adresa <strong>${escapeHtml(email)}</strong>. De acum poți:</p>
    <ul style="margin:0 0 14px;padding-left:20px;">
      <li style="margin-bottom:6px;">Plasa comenzi rapid cu adresa ta salvată</li>
      <li style="margin-bottom:6px;">Urmări istoricul comenzilor în contul tău</li>
      <li style="margin-bottom:6px;">Salva produsele preferate pe lista de favorite</li>
    </ul>
    <p style="margin:0 0 14px;">Descoperă gama completă de pop-ups, wafters, boilies și aditivi.</p>
  `;

  return {
    subject: "Bun venit la Poseidon Baits",
    html: renderLayout({
      title: "Cont creat cu succes",
      preheader: "Bine ai venit în echipa Poseidon Baits.",
      body,
      cta: { label: "Intră în magazin", href: `${SITE_URL}/magazin` },
    }),
  };
}
