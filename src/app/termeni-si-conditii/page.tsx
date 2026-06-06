import type { Metadata } from "next";
import { LegalList, LegalPage } from "@/components/legal/legal-page";
import { SITE } from "@/lib/constants";
import { canonical, openGraph, twitter } from "@/lib/seo";

const description =
  "Conditiile de utilizare si cumparare pentru magazinul online Poseidon Baits.";

export const metadata: Metadata = {
  title: "Termeni si conditii",
  description,
  alternates: canonical("/termeni-si-conditii"),
  openGraph: openGraph("/termeni-si-conditii", {
    title: "Termeni si conditii Poseidon Baits",
    description,
  }),
  twitter: {
    ...twitter,
    title: "Termeni si conditii Poseidon Baits",
    description,
  },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Termeni si conditii"
      description="Acest document stabileste regulile de utilizare a site-ului si conditiile aplicabile comenzilor plasate in magazinul online Poseidon Baits."
      updatedAt="5 iunie 2026"
      sections={[
        {
          title: "1. Identitatea comerciantului",
          body: (
            <>
              <p>
                Site-ul este operat de {SITE.legalName}, comerciant din Republica
                Moldova.
              </p>
              <LegalList
                items={[
                  <>Denumire: {SITE.legalName}</>,
                  <>IDNO: de completat inainte de lansare</>,
                  <>Sediu juridic: de completat inainte de lansare</>,
                  <>Punct de contact: {SITE.address}</>,
                  <>Telefon: {SITE.phone}</>,
                  <>Email: contact@poseidonbaits.md sau adresa oficiala configurata</>,
                ]}
              />
            </>
          ),
        },
        {
          title: "2. Produse si informatii afisate",
          body: (
            <>
              <p>
                Poseidon Baits comercializeaza produse pentru pescuit, inclusiv
                nada, boilies, pop-up-uri, wafters, pelete, lichide atractante si
                produse conexe.
              </p>
              <p>
                Depunem eforturi rezonabile ca descrierile, imaginile, preturile
                si stocurile sa fie corecte. Pot exista diferente minore intre
                imaginea produsului si produsul livrat, in functie de lot,
                ambalaj sau setarile ecranului.
              </p>
            </>
          ),
        },
        {
          title: "3. Comenzi",
          body: (
            <>
              <p>
                Comanda este inregistrata dupa completarea formularului de
                checkout. Primirea confirmarii automate nu inseamna acceptarea
                definitiva a comenzii daca produsul nu mai este disponibil sau
                datele furnizate sunt incomplete.
              </p>
              <p>
                Putem contacta clientul telefonic pentru confirmarea detaliilor
                comenzii si livrarii.
              </p>
            </>
          ),
        },
        {
          title: "4. Preturi si plata",
          body: (
            <>
              <p>
                Preturile sunt afisate in MDL. Costul livrarii este calculat si
                afisat inainte de finalizarea comenzii.
              </p>
              <p>
                Daca se vor activa plati online, metoda de plata, procesatorul si
                conditiile suplimentare vor fi afisate in checkout inainte de
                plata.
              </p>
            </>
          ),
        },
        {
          title: "5. Livrare",
          body: (
            <p>
              Conditiile de livrare sunt descrise in pagina „Livrare”. Termenele
              comunicate sunt estimative si pot varia in functie de destinatie,
              curier, program sau situatii independente de comerciant.
            </p>
          ),
        },
        {
          title: "6. Retururi si reclamatii",
          body: (
            <p>
              Conditiile de retur sunt descrise in pagina „Retururi”. Clientul
              trebuie sa ne contacteze cat mai rapid daca produsul ajunge
              deteriorat, gresit sau incomplet.
            </p>
          ),
        },
        {
          title: "7. Utilizare interzisa",
          body: (
            <LegalList
              items={[
                "folosirea site-ului pentru fraude, comenzi false sau activitati ilegale",
                "incercarea de acces neautorizat la conturi, admin sau infrastructura",
                "copierea continutului, imaginilor sau materialelor fara acord",
                "transmiterea de date false ori care apartin altei persoane fara drept",
              ]}
            />
          ),
        },
        {
          title: "8. Raspundere",
          body: (
            <p>
              In limita permisa de lege, raspunderea noastra este limitata la
              valoarea comenzii afectate. Aceasta limitare nu exclude drepturile
              consumatorului prevazute de legislatia aplicabila.
            </p>
          ),
        },
        {
          title: "9. Legea aplicabila",
          body: (
            <p>
              Acesti termeni sunt guvernati de legislatia Republicii Moldova,
              fara a exclude drepturile obligatorii ale consumatorilor care se
              aplica potrivit legii.
            </p>
          ),
        },
      ]}
    />
  );
}
