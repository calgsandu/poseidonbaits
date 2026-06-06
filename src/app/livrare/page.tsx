import type { Metadata } from "next";
import { LegalList, LegalPage } from "@/components/legal/legal-page";
import { SHIPPING, SITE } from "@/lib/constants";
import { canonical, openGraph, twitter } from "@/lib/seo";

const description = "Informatii despre livrarea comenzilor Poseidon Baits.";

export const metadata: Metadata = {
  title: "Livrare",
  description,
  alternates: canonical("/livrare"),
  openGraph: openGraph("/livrare", {
    title: "Livrare Poseidon Baits",
    description,
  }),
  twitter: {
    ...twitter,
    title: "Livrare Poseidon Baits",
    description,
  },
};

export default function DeliveryPage() {
  return (
    <LegalPage
      title="Livrare"
      description="Informatii despre procesarea, confirmarea si livrarea comenzilor plasate in magazin."
      updatedAt="5 iunie 2026"
      sections={[
        {
          title: "1. Zona de livrare",
          body: (
            <p>
              Livram comenzile pe teritoriul Republicii Moldova, in functie de
              disponibilitatea serviciilor de curierat sau a altor modalitati de
              livrare confirmate telefonic.
            </p>
          ),
        },
        {
          title: "2. Cost livrare",
          body: (
            <LegalList
              items={[
                `Cost standard livrare: ${SHIPPING.defaultCost} MDL`,
                `Livrare gratuita pentru comenzi de minimum ${SHIPPING.freeThreshold} MDL, daca nu se comunica altfel in checkout`,
                "Costul final este afisat sau confirmat inainte de expediere",
              ]}
            />
          ),
        },
        {
          title: "3. Confirmarea comenzii",
          body: (
            <p>
              Dupa plasarea comenzii, te putem contacta la numarul indicat
              pentru confirmarea produselor, adresei si intervalului de livrare.
              Comenzile cu date incomplete pot fi amanate pana la clarificare.
            </p>
          ),
        },
        {
          title: "4. Termene",
          body: (
            <p>
              Termenele de livrare sunt estimative si depind de destinatie,
              program, stoc si curier. In cazul unor intarzieri semnificative,
              vom incerca sa te informam prin telefon sau email.
            </p>
          ),
        },
        {
          title: "5. Verificarea coletului",
          body: (
            <p>
              La primire, verifica integritatea coletului. Daca observi deteriorari
              vizibile sau produse lipsa, contacteaza-ne cat mai rapid la{" "}
              {SITE.phone}.
            </p>
          ),
        },
      ]}
    />
  );
}
