import type { Metadata } from "next";
import { LegalList, LegalPage } from "@/components/legal/legal-page";
import { SITE } from "@/lib/constants";
import { canonical, openGraph, twitter } from "@/lib/seo";

const description =
  "Conditiile de retur, schimb si reclamatii pentru comenzile Poseidon Baits.";

export const metadata: Metadata = {
  title: "Retururi si reclamatii",
  description,
  alternates: canonical("/retururi"),
  openGraph: openGraph("/retururi", {
    title: "Retururi si reclamatii Poseidon Baits",
    description,
  }),
  twitter: {
    ...twitter,
    title: "Retururi si reclamatii Poseidon Baits",
    description,
  },
};

export default function ReturnsPage() {
  return (
    <LegalPage
      title="Retururi si reclamatii"
      description="Aceasta pagina descrie modul in care poti semnala o problema cu o comanda si conditiile generale de retur."
      updatedAt="5 iunie 2026"
      sections={[
        {
          title: "1. Contact pentru retur sau reclamatie",
          body: (
            <p>
              Pentru orice problema legata de comanda, contacteaza-ne la{" "}
              {SITE.phone} sau la emailul oficial al magazinului. Include numarul
              comenzii, numele, telefonul si fotografii relevante, daca produsul
              este deteriorat.
            </p>
          ),
        },
        {
          title: "2. Produse deteriorate, gresite sau incomplete",
          body: (
            <p>
              Daca ai primit un produs deteriorat, gresit sau incomplet,
              contacteaza-ne cat mai rapid dupa primire. Vom analiza situatia si
              putem propune inlocuire, completare, reducere sau rambursare,
              potrivit situatiei si legii aplicabile.
            </p>
          ),
        },
        {
          title: "3. Conditia produselor returnate",
          body: (
            <LegalList
              items={[
                "produsul trebuie returnat, pe cat posibil, in ambalajul original",
                "produsul nu trebuie sa fie folosit, deteriorat de client sau contaminat",
                "produsele sigilate trebuie returnate cu sigiliul intact, daca natura produsului impune acest lucru",
                "trebuie furnizate datele comenzii pentru identificare",
              ]}
            />
          ),
        },
        {
          title: "4. Exceptii posibile",
          body: (
            <p>
              Anumite produse pot fi exceptate de la retur daca au fost desigilate
              sau folosite si nu mai pot fi revandute din motive de igiena,
              siguranta, contaminare sau natura produsului. Aceste exceptii se
              aplica doar in masura permisa de legislatia aplicabila.
            </p>
          ),
        },
        {
          title: "5. Rambursare",
          body: (
            <p>
              Daca returul este acceptat, rambursarea se face prin metoda agreata
              cu clientul, dupa verificarea produselor returnate. Costurile de
              transport pot fi suportate de client sau comerciant, in functie de
              motivul returului si legea aplicabila.
            </p>
          ),
        },
      ]}
    />
  );
}
