import { SITE } from "@/lib/constants";
import type { ShippingRates } from "@/lib/shipping";
import type { SitePageSlug } from "@/lib/site-pages";

// Shown until the admin saves their own version of a page.
export const getSitePageDefaults = (
  shipping: ShippingRates,
): Record<SitePageSlug, string> => ({
  "despre-noi": `
    <p>${SITE.legalName} este un magazin online de nadă pentru pescuit profesional și amator, din ${SITE.address}.</p>
    <p></p>
    <p>Produsele noastre sunt testate în regim de competiție.</p>
  `,
  contact: `
    <p>Ai o întrebare despre un produs sau despre o comandă? Sună-ne.</p>
    <p></p>
    <p><strong>Telefon:</strong> ${SITE.phone}</p>
    <p><strong>Adresă:</strong> ${SITE.address}</p>
  `,
  "magazine-partenere": `
    <p>Găsești nada Poseidon Baits și în magazinele partenerilor noștri.</p>
  `,
  livrare: `
    <p>Informatii despre procesarea, confirmarea si livrarea comenzilor plasate in magazin.</p>
    <h2>1. Zona de livrare</h2>
    <p>Livram comenzile pe teritoriul Republicii Moldova, in functie de disponibilitatea serviciilor de curierat sau a altor modalitati de livrare confirmate telefonic.</p>
    <h2>2. Cost livrare</h2>
    <ul>
      <li><p>Cost standard livrare: ${shipping.defaultCost} MDL</p></li>
      <li><p>Livrare gratuita pentru comenzi de minimum ${shipping.freeThreshold} MDL, daca nu se comunica altfel in checkout</p></li>
      <li><p>Costul final este afisat sau confirmat inainte de expediere</p></li>
    </ul>
    <h2>3. Confirmarea comenzii</h2>
    <p>Dupa plasarea comenzii, te putem contacta la numarul indicat pentru confirmarea produselor, adresei si intervalului de livrare. Comenzile cu date incomplete pot fi amanate pana la clarificare.</p>
    <h2>4. Termene</h2>
    <p>Termenele de livrare sunt estimative si depind de destinatie, program, stoc si curier. In cazul unor intarzieri semnificative, vom incerca sa te informam prin telefon sau email.</p>
    <h2>5. Verificarea coletului</h2>
    <p>La primire, verifica integritatea coletului. Daca observi deteriorari vizibile sau produse lipsa, contacteaza-ne cat mai rapid la ${SITE.phone}.</p>
  `,
  retururi: `
    <p>Aceasta pagina descrie modul in care poti semnala o problema cu o comanda si conditiile generale de retur.</p>
    <h2>1. Contact pentru retur sau reclamatie</h2>
    <p>Pentru orice problema legata de comanda, contacteaza-ne la ${SITE.phone} sau la emailul oficial al magazinului. Include numarul comenzii, numele, telefonul si fotografii relevante, daca produsul este deteriorat.</p>
    <h2>2. Produse deteriorate, gresite sau incomplete</h2>
    <p>Daca ai primit un produs deteriorat, gresit sau incomplet, contacteaza-ne cat mai rapid dupa primire. Vom analiza situatia si putem propune inlocuire, completare, reducere sau rambursare, potrivit situatiei si legii aplicabile.</p>
    <h2>3. Conditia produselor returnate</h2>
    <ul>
      <li><p>produsul trebuie returnat, pe cat posibil, in ambalajul original</p></li>
      <li><p>produsul nu trebuie sa fie folosit, deteriorat de client sau contaminat</p></li>
      <li><p>produsele sigilate trebuie returnate cu sigiliul intact, daca natura produsului impune acest lucru</p></li>
      <li><p>trebuie furnizate datele comenzii pentru identificare</p></li>
    </ul>
    <h2>4. Exceptii posibile</h2>
    <p>Anumite produse pot fi exceptate de la retur daca au fost desigilate sau folosite si nu mai pot fi revandute din motive de igiena, siguranta, contaminare sau natura produsului. Aceste exceptii se aplica doar in masura permisa de legislatia aplicabila.</p>
    <h2>5. Rambursare</h2>
    <p>Daca returul este acceptat, rambursarea se face prin metoda agreata cu clientul, dupa verificarea produselor returnate. Costurile de transport pot fi suportate de client sau comerciant, in functie de motivul returului si legea aplicabila.</p>
  `,
  "termeni-si-conditii": `
    <p>Acest document stabileste regulile de utilizare a site-ului si conditiile aplicabile comenzilor plasate in magazinul online Poseidon Baits.</p>
    <h2>1. Identitatea comerciantului</h2>
    <p>Site-ul este operat de ${SITE.legalName}, comerciant din Republica Moldova.</p>
    <ul>
      <li><p>Denumire: ${SITE.legalName}</p></li>
      <li><p>IDNO: de completat inainte de lansare</p></li>
      <li><p>Sediu juridic: de completat inainte de lansare</p></li>
      <li><p>Punct de contact: ${SITE.address}</p></li>
      <li><p>Telefon: ${SITE.phone}</p></li>
      <li><p>Email: contact@poseidonbaits.md sau adresa oficiala configurata</p></li>
    </ul>
    <h2>2. Produse si informatii afisate</h2>
    <p>Poseidon Baits comercializeaza produse pentru pescuit, inclusiv nada, boilies, pop-up-uri, wafters, pelete, lichide atractante si produse conexe.</p>
    <p></p>
    <p>Depunem eforturi rezonabile ca descrierile, imaginile, preturile si stocurile sa fie corecte. Pot exista diferente minore intre imaginea produsului si produsul livrat, in functie de lot, ambalaj sau setarile ecranului.</p>
    <h2>3. Comenzi</h2>
    <p>Comanda este inregistrata dupa completarea formularului de checkout. Primirea confirmarii automate nu inseamna acceptarea definitiva a comenzii daca produsul nu mai este disponibil sau datele furnizate sunt incomplete.</p>
    <p></p>
    <p>Putem contacta clientul telefonic pentru confirmarea detaliilor comenzii si livrarii.</p>
    <h2>4. Preturi si plata</h2>
    <p>Preturile sunt afisate in MDL. Costul livrarii este calculat si afisat inainte de finalizarea comenzii.</p>
    <p></p>
    <p>Daca se vor activa plati online, metoda de plata, procesatorul si conditiile suplimentare vor fi afisate in checkout inainte de plata.</p>
    <h2>5. Livrare</h2>
    <p>Conditiile de livrare sunt descrise in pagina „Livrare”. Termenele comunicate sunt estimative si pot varia in functie de destinatie, curier, program sau situatii independente de comerciant.</p>
    <h2>6. Retururi si reclamatii</h2>
    <p>Conditiile de retur sunt descrise in pagina „Retururi”. Clientul trebuie sa ne contacteze cat mai rapid daca produsul ajunge deteriorat, gresit sau incomplet.</p>
    <h2>7. Utilizare interzisa</h2>
    <ul>
      <li><p>folosirea site-ului pentru fraude, comenzi false sau activitati ilegale</p></li>
      <li><p>incercarea de acces neautorizat la conturi, admin sau infrastructura</p></li>
      <li><p>copierea continutului, imaginilor sau materialelor fara acord</p></li>
      <li><p>transmiterea de date false ori care apartin altei persoane fara drept</p></li>
    </ul>
    <h2>8. Raspundere</h2>
    <p>In limita permisa de lege, raspunderea noastra este limitata la valoarea comenzii afectate. Aceasta limitare nu exclude drepturile consumatorului prevazute de legislatia aplicabila.</p>
    <h2>9. Legea aplicabila</h2>
    <p>Acesti termeni sunt guvernati de legislatia Republicii Moldova, fara a exclude drepturile obligatorii ale consumatorilor care se aplica potrivit legii.</p>
  `,
  "politica-de-confidentialitate": `
    <p>Aceasta politica explica ce date personale prelucram, in ce scopuri, cui le transmitem si ce drepturi ai.</p>
    <h2>1. Operatorul de date</h2>
    <p>Operatorul datelor este ${SITE.legalName}. Pentru intrebari privind datele personale ne poti contacta la:</p>
    <ul>
      <li><p>Telefon: ${SITE.phone}</p></li>
      <li><p>Adresa: ${SITE.address}</p></li>
      <li><p>Email: contact@poseidonbaits.md sau adresa oficiala configurata</p></li>
    </ul>
    <h2>2. Date colectate</h2>
    <ul>
      <li><p>date de identificare: nume, prenume</p></li>
      <li><p>date de contact: telefon, email</p></li>
      <li><p>date de livrare: adresa, localitate, regiune, cod postal</p></li>
      <li><p>date despre comanda: produse, cantitati, preturi, status, note</p></li>
      <li><p>date de cont: identificator utilizator, rol, telefon, adrese salvate</p></li>
      <li><p>date tehnice strict necesare: sesiune, securitate, preferinte cookie, loguri tehnice</p></li>
    </ul>
    <h2>3. Scopuri si temeiuri</h2>
    <ul>
      <li><p>preluarea si executarea comenzilor: executarea contractului sau demersuri precontractuale</p></li>
      <li><p>livrare si contactare client: executarea contractului</p></li>
      <li><p>cont client si wishlist/cos sincronizat: executarea serviciului solicitat</p></li>
      <li><p>facturare, evidenta contabila si obligatii legale: obligatie legala</p></li>
      <li><p>securitate, prevenirea abuzului si rate limiting: interes legitim</p></li>
      <li><p>emailuri tranzactionale: executarea comenzii sau interes legitim</p></li>
      <li><p>cookies neesentiale/analytics, daca vor fi activate: consimtamant</p></li>
    </ul>
    <h2>4. Furnizori si destinatari</h2>
    <p>Pentru operarea magazinului folosim servicii tehnice care pot prelucra date in numele nostru:</p>
    <ul>
      <li><p>Neon: baza de date si Neon Auth pentru autentificare</p></li>
      <li><p>Vercel sau furnizorul de hosting configurat: gazduire aplicatie</p></li>
      <li><p>Cloudinary: stocare si livrare imagini</p></li>
      <li><p>Resend: trimitere emailuri tranzactionale</p></li>
      <li><p>curieri/servicii de livrare: livrarea comenzilor</p></li>
      <li><p>autoritati publice, daca exista o obligatie legala</p></li>
    </ul>
    <h2>5. Transferuri internationale</h2>
    <p>Unii furnizori tehnici pot procesa date in afara Republicii Moldova sau a Uniunii Europene. In aceste cazuri folosim furnizori cu masuri contractuale si tehnice rezonabile pentru protejarea datelor.</p>
    <h2>6. Durata pastrarii</h2>
    <ul>
      <li><p>datele de comanda se pastreaza pe durata necesara executarii comenzii si conform termenelor legale contabile/fiscale</p></li>
      <li><p>datele de cont se pastreaza cat timp contul este activ sau pana la solicitarea stergerii, cu exceptia datelor ce trebuie pastrate legal</p></li>
      <li><p>logurile tehnice si rate limit se pastreaza pe perioade scurte, necesare pentru securitate si diagnostic</p></li>
      <li><p>consimtamantul cookie se pastreaza local in browser pana la modificare sau stergere</p></li>
    </ul>
    <h2>7. Drepturile tale</h2>
    <p>In conditiile legii aplicabile, poti solicita acces, rectificare, stergere, restrictionare, opozitie, portabilitate si retragerea consimtamantului unde prelucrarea se bazeaza pe consimtamant.</p>
    <p></p>
    <p>De asemenea, poti depune o plangere la autoritatea competenta pentru protectia datelor, inclusiv Centrul National pentru Protectia Datelor cu Caracter Personal din Republica Moldova, dupa caz.</p>
    <h2>8. Securitate</h2>
    <p>Aplicam masuri tehnice si organizatorice rezonabile: autentificare securizata, control de roluri pentru admin, rate limiting, conexiuni criptate si limitarea accesului la datele strict necesare.</p>
  `,
  "politica-cookies": `
    <p>Aceasta pagina explica ce cookies si tehnologii similare folosim si cum iti poti gestiona preferintele.</p>
    <h2>1. Ce sunt cookies</h2>
    <p>Cookies sunt fisiere mici sau identificatori stocati pe dispozitiv de browser. Tehnologii similare includ localStorage si sessionStorage.</p>
    <h2>2. Cookies strict necesare</h2>
    <p>Acestea sunt necesare pentru functionarea magazinului si nu pot fi dezactivate din banner fara a afecta serviciul.</p>
    <ul>
      <li><p>sesiune si autentificare prin Neon Auth</p></li>
      <li><p>securitate, prevenirea abuzului si rate limiting</p></li>
      <li><p>cos de cumparaturi si sincronizare cont</p></li>
      <li><p>preferinta de consimtamant cookie</p></li>
    </ul>
    <h2>3. Cookies optionale</h2>
    <p>In prezent, magazinul nu are analytics sau marketing activat in codul aplicatiei. Daca vor fi activate servicii precum analytics, remarketing sau pixeli publicitari, acestea trebuie pornite doar dupa consimtamantul tau.</p>
    <ul>
      <li><p>Analitice: masurarea traficului si imbunatatirea magazinului</p></li>
      <li><p>Marketing: campanii, remarketing sau personalizare publicitara</p></li>
    </ul>
    <h2>4. Administrarea preferintelor</h2>
    <p>Poti accepta toate cookie-urile optionale, le poti respinge sau poti alege pe categorii. Preferinta se salveaza local in browser.</p>
    <h2>5. Setari browser</h2>
    <p>Poti sterge sau bloca cookies si din setarile browserului. Daca blochezi cookies strict necesare, autentificarea, cosul sau alte parti ale magazinului pot functiona incorect.</p>
  `,
});
