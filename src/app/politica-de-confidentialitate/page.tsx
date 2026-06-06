import type { Metadata } from "next";
import { LegalList, LegalPage } from "@/components/legal/legal-page";
import { SITE } from "@/lib/constants";
import { canonical, openGraph, twitter } from "@/lib/seo";

const description =
  "Informatii despre prelucrarea datelor cu caracter personal de catre Poseidon Baits.";

export const metadata: Metadata = {
  title: "Politica de confidentialitate",
  description,
  alternates: canonical("/politica-de-confidentialitate"),
  openGraph: openGraph("/politica-de-confidentialitate", {
    title: "Politica de confidentialitate Poseidon Baits",
    description,
  }),
  twitter: {
    ...twitter,
    title: "Politica de confidentialitate Poseidon Baits",
    description,
  },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Politica de confidentialitate"
      description="Aceasta politica explica ce date personale prelucram, in ce scopuri, cui le transmitem si ce drepturi ai."
      updatedAt="5 iunie 2026"
      sections={[
        {
          title: "1. Operatorul de date",
          body: (
            <>
              <p>
                Operatorul datelor este {SITE.legalName}. Pentru intrebari
                privind datele personale ne poti contacta la:
              </p>
              <LegalList
                items={[
                  <>Telefon: {SITE.phone}</>,
                  <>Adresa: {SITE.address}</>,
                  <>Email: contact@poseidonbaits.md sau adresa oficiala configurata</>,
                ]}
              />
            </>
          ),
        },
        {
          title: "2. Date colectate",
          body: (
            <LegalList
              items={[
                "date de identificare: nume, prenume",
                "date de contact: telefon, email",
                "date de livrare: adresa, localitate, regiune, cod postal",
                "date despre comanda: produse, cantitati, preturi, status, note",
                "date de cont: identificator utilizator, rol, telefon, adrese salvate",
                "date tehnice strict necesare: sesiune, securitate, preferinte cookie, loguri tehnice",
              ]}
            />
          ),
        },
        {
          title: "3. Scopuri si temeiuri",
          body: (
            <LegalList
              items={[
                "preluarea si executarea comenzilor: executarea contractului sau demersuri precontractuale",
                "livrare si contactare client: executarea contractului",
                "cont client si wishlist/cos sincronizat: executarea serviciului solicitat",
                "facturare, evidenta contabila si obligatii legale: obligatie legala",
                "securitate, prevenirea abuzului si rate limiting: interes legitim",
                "emailuri tranzactionale: executarea comenzii sau interes legitim",
                "cookies neesentiale/analytics, daca vor fi activate: consimtamant",
              ]}
            />
          ),
        },
        {
          title: "4. Furnizori si destinatari",
          body: (
            <>
              <p>
                Pentru operarea magazinului folosim servicii tehnice care pot
                prelucra date in numele nostru:
              </p>
              <LegalList
                items={[
                  "Neon: baza de date si Neon Auth pentru autentificare",
                  "Vercel sau furnizorul de hosting configurat: gazduire aplicatie",
                  "Cloudinary: stocare si livrare imagini",
                  "Resend: trimitere emailuri tranzactionale",
                  "curieri/servicii de livrare: livrarea comenzilor",
                  "autoritati publice, daca exista o obligatie legala",
                ]}
              />
            </>
          ),
        },
        {
          title: "5. Transferuri internationale",
          body: (
            <p>
              Unii furnizori tehnici pot procesa date in afara Republicii
              Moldova sau a Uniunii Europene. In aceste cazuri folosim furnizori
              cu masuri contractuale si tehnice rezonabile pentru protejarea
              datelor.
            </p>
          ),
        },
        {
          title: "6. Durata pastrarii",
          body: (
            <LegalList
              items={[
                "datele de comanda se pastreaza pe durata necesara executarii comenzii si conform termenelor legale contabile/fiscale",
                "datele de cont se pastreaza cat timp contul este activ sau pana la solicitarea stergerii, cu exceptia datelor ce trebuie pastrate legal",
                "logurile tehnice si rate limit se pastreaza pe perioade scurte, necesare pentru securitate si diagnostic",
                "consimtamantul cookie se pastreaza local in browser pana la modificare sau stergere",
              ]}
            />
          ),
        },
        {
          title: "7. Drepturile tale",
          body: (
            <>
              <p>
                In conditiile legii aplicabile, poti solicita acces, rectificare,
                stergere, restrictionare, opozitie, portabilitate si retragerea
                consimtamantului unde prelucrarea se bazeaza pe consimtamant.
              </p>
              <p>
                De asemenea, poti depune o plangere la autoritatea competenta
                pentru protectia datelor, inclusiv Centrul National pentru
                Protectia Datelor cu Caracter Personal din Republica Moldova,
                dupa caz.
              </p>
            </>
          ),
        },
        {
          title: "8. Securitate",
          body: (
            <p>
              Aplicam masuri tehnice si organizatorice rezonabile: autentificare
              securizata, control de roluri pentru admin, rate limiting,
              conexiuni criptate si limitarea accesului la datele strict
              necesare.
            </p>
          ),
        },
      ]}
    />
  );
}
