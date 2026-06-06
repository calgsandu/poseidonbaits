import type { Metadata } from "next";
import { CookieSettingsButton } from "@/components/legal/cookie-settings-button";
import { LegalList, LegalPage } from "@/components/legal/legal-page";
import { canonical, openGraph, twitter } from "@/lib/seo";

const description =
  "Informatii despre cookies si preferintele de consimtamant pe Poseidon Baits.";

export const metadata: Metadata = {
  title: "Politica cookies",
  description,
  alternates: canonical("/politica-cookies"),
  openGraph: openGraph("/politica-cookies", {
    title: "Politica cookies Poseidon Baits",
    description,
  }),
  twitter: {
    ...twitter,
    title: "Politica cookies Poseidon Baits",
    description,
  },
};

export default function CookiesPage() {
  return (
    <LegalPage
      title="Politica cookies"
      description="Aceasta pagina explica ce cookies si tehnologii similare folosim si cum iti poti gestiona preferintele."
      updatedAt="5 iunie 2026"
      sections={[
        {
          title: "1. Ce sunt cookies",
          body: (
            <p>
              Cookies sunt fisiere mici sau identificatori stocati pe dispozitiv
              de browser. Tehnologii similare includ localStorage si sessionStorage.
            </p>
          ),
        },
        {
          title: "2. Cookies strict necesare",
          body: (
            <>
              <p>
                Acestea sunt necesare pentru functionarea magazinului si nu pot
                fi dezactivate din banner fara a afecta serviciul.
              </p>
              <LegalList
                items={[
                  "sesiune si autentificare prin Neon Auth",
                  "securitate, prevenirea abuzului si rate limiting",
                  "cos de cumparaturi si sincronizare cont",
                  "preferinta de consimtamant cookie",
                ]}
              />
            </>
          ),
        },
        {
          title: "3. Cookies optionale",
          body: (
            <>
              <p>
                In prezent, magazinul nu are analytics sau marketing activat in
                codul aplicatiei. Daca vor fi activate servicii precum analytics,
                remarketing sau pixeli publicitari, acestea trebuie pornite doar
                dupa consimtamantul tau.
              </p>
              <LegalList
                items={[
                  "Analitice: masurarea traficului si imbunatatirea magazinului",
                  "Marketing: campanii, remarketing sau personalizare publicitara",
                ]}
              />
            </>
          ),
        },
        {
          title: "4. Administrarea preferintelor",
          body: (
            <>
              <p>
                Poti accepta toate cookie-urile optionale, le poti respinge sau
                poti alege pe categorii. Preferinta se salveaza local in browser.
              </p>
              <CookieSettingsButton />
            </>
          ),
        },
        {
          title: "5. Setari browser",
          body: (
            <p>
              Poti sterge sau bloca cookies si din setarile browserului. Daca
              blochezi cookies strict necesare, autentificarea, cosul sau alte
              parti ale magazinului pot functiona incorect.
            </p>
          ),
        },
      ]}
    />
  );
}
