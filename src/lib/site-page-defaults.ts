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
    <p>Informații despre procesarea, confirmarea și livrarea comenzilor plasate în magazin.</p>
    <h2>1. Zona de livrare</h2>
    <p>Livrăm comenzile pe teritoriul Republicii Moldova, în funcție de disponibilitatea serviciilor de curierat sau a altor modalități de livrare confirmate telefonic.</p>
    <h2>2. Cost livrare</h2>
    <ul>
      <li><p>Cost standard livrare: ${shipping.defaultCost} MDL</p></li>
      <li><p>Livrare gratuită pentru comenzi de minimum ${shipping.freeThreshold} MDL, dacă nu se comunică altfel în checkout</p></li>
      <li><p>Costul final este afișat sau confirmat înainte de expediere</p></li>
    </ul>
    <h2>3. Confirmarea comenzii</h2>
    <p>După plasarea comenzii, te putem contacta la numărul indicat pentru confirmarea produselor, adresei și intervalului de livrare. Comenzile cu date incomplete pot fi amânate până la clarificare.</p>
    <h2>4. Termene</h2>
    <p>Termenele de livrare sunt estimative și depind de destinație, program, stoc și curier. În cazul unor întârzieri semnificative, vom încerca să te informăm prin telefon sau email.</p>
    <h2>5. Verificarea coletului</h2>
    <p>La primire, verifică integritatea coletului. Dacă observi deteriorări vizibile sau produse lipsă, contactează-ne cât mai rapid la ${SITE.phone}.</p>
  `,
  retururi: `
    <p>Această pagină descrie modul în care poți semnala o problemă cu o comandă și condițiile generale de retur.</p>
    <h2>1. Contact pentru retur sau reclamație</h2>
    <p>Pentru orice problemă legată de comandă, contactează-ne la ${SITE.phone} sau la emailul oficial al magazinului. Include numărul comenzii, numele, telefonul și fotografii relevante, dacă produsul este deteriorat.</p>
    <h2>2. Produse deteriorate, greșite sau incomplete</h2>
    <p>Dacă ai primit un produs deteriorat, greșit sau incomplet, contactează-ne cât mai rapid după primire. Vom analiza situația și putem propune înlocuire, completare, reducere sau rambursare, potrivit situației și legii aplicabile.</p>
    <h2>3. Condiția produselor returnate</h2>
    <ul>
      <li><p>produsul trebuie returnat, pe cât posibil, în ambalajul original</p></li>
      <li><p>produsul nu trebuie să fie folosit, deteriorat de client sau contaminat</p></li>
      <li><p>produsele sigilate trebuie returnate cu sigiliul intact, dacă natura produsului impune acest lucru</p></li>
      <li><p>trebuie furnizate datele comenzii pentru identificare</p></li>
    </ul>
    <h2>4. Excepții posibile</h2>
    <p>Anumite produse pot fi exceptate de la retur dacă au fost desigilate sau folosite și nu mai pot fi revândute din motive de igienă, siguranță, contaminare sau natura produsului. Aceste excepții se aplică doar în măsura permisă de legislația aplicabilă.</p>
    <h2>5. Rambursare</h2>
    <p>Dacă returul este acceptat, rambursarea se face prin metoda agreată cu clientul, după verificarea produselor returnate. Costurile de transport pot fi suportate de client sau comerciant, în funcție de motivul returului și legea aplicabilă.</p>
  `,
  "termeni-si-conditii": `
    <p>Acest document stabilește regulile de utilizare a site-ului și condițiile aplicabile comenzilor plasate în magazinul online Poseidon Baits.</p>
    <h2>1. Identitatea comerciantului</h2>
    <p>Site-ul este operat de ${SITE.legalName}, comerciant din Republica Moldova.</p>
    <ul>
      <li><p>Denumire: ${SITE.legalName}</p></li>
      <li><p>IDNO: de completat înainte de lansare</p></li>
      <li><p>Sediu juridic: de completat înainte de lansare</p></li>
      <li><p>Punct de contact: ${SITE.address}</p></li>
      <li><p>Telefon: ${SITE.phone}</p></li>
      <li><p>Email: contact@poseidonbaits.md sau adresa oficială configurată</p></li>
    </ul>
    <h2>2. Produse și informații afișate</h2>
    <p>Poseidon Baits comercializează produse pentru pescuit, inclusiv nadă, boilies, pop-up-uri, wafters, pelete, lichide atractante și produse conexe.</p>
    <p></p>
    <p>Depunem eforturi rezonabile ca descrierile, imaginile, prețurile și stocurile să fie corecte. Pot exista diferențe minore între imaginea produsului și produsul livrat, în funcție de lot, ambalaj sau setările ecranului.</p>
    <h2>3. Comenzi</h2>
    <p>Comanda este înregistrată după completarea formularului de checkout. Primirea confirmării automate nu înseamnă acceptarea definitivă a comenzii dacă produsul nu mai este disponibil sau datele furnizate sunt incomplete.</p>
    <p></p>
    <p>Putem contacta clientul telefonic pentru confirmarea detaliilor comenzii și livrării.</p>
    <h2>4. Prețuri și plata</h2>
    <p>Prețurile sunt afișate în MDL. Costul livrării este calculat și afișat înainte de finalizarea comenzii.</p>
    <p></p>
    <p>Dacă se vor activa plati online, metoda de plată, procesatorul și condițiile suplimentare vor fi afișate în checkout înainte de plată.</p>
    <h2>5. Livrare</h2>
    <p>Condițiile de livrare sunt descrise în pagina „Livrare”. Termenele comunicate sunt estimative și pot varia în funcție de destinație, curier, program sau situații independente de comerciant.</p>
    <h2>6. Retururi și reclamații</h2>
    <p>Condițiile de retur sunt descrise în pagina „Retururi”. Clientul trebuie să ne contacteze cât mai rapid dacă produsul ajunge deteriorat, greșit sau incomplet.</p>
    <h2>7. Utilizare interzisă</h2>
    <ul>
      <li><p>folosirea site-ului pentru fraude, comenzi false sau activități ilegale</p></li>
      <li><p>încercarea de acces neautorizat la conturi, admin sau infrastructură</p></li>
      <li><p>copierea conținutului, imaginilor sau materialelor fără acord</p></li>
      <li><p>transmiterea de date false ori care aparțin altei persoane fără drept</p></li>
    </ul>
    <h2>8. Răspundere</h2>
    <p>În limita permisă de lege, răspunderea noastra este limitată la valoarea comenzii afectate. Această limitare nu exclude drepturile consumatorului prevăzute de legislația aplicabilă.</p>
    <h2>9. Legea aplicabilă</h2>
    <p>Acești termeni sunt guvernați de legislația Republicii Moldova, fără a exclude drepturile obligatorii ale consumatorilor care se aplică potrivit legii.</p>
  `,
  "politica-de-confidentialitate": `
    <p>Această politică explică ce date personale prelucrăm, în ce scopuri, cui le transmitem și ce drepturi ai.</p>
    <h2>1. Operatorul de date</h2>
    <p>Operatorul datelor este ${SITE.legalName}. Pentru întrebări privind datele personale ne poți contacta la:</p>
    <ul>
      <li><p>Telefon: ${SITE.phone}</p></li>
      <li><p>Adresa: ${SITE.address}</p></li>
      <li><p>Email: contact@poseidonbaits.md sau adresa oficială configurată</p></li>
    </ul>
    <h2>2. Date colectate</h2>
    <ul>
      <li><p>date de identificare: nume, prenume</p></li>
      <li><p>date de contact: telefon, email</p></li>
      <li><p>date de livrare: adresă, localitate, regiune, cod poștal</p></li>
      <li><p>date despre comandă: produse, cantități, prețuri, status, note</p></li>
      <li><p>date de cont: identificator utilizator, rol, telefon, adrese salvate</p></li>
      <li><p>date tehnice strict necesare: sesiune, securitate, preferințe cookie, loguri tehnice</p></li>
    </ul>
    <h2>3. Scopuri și temeiuri</h2>
    <ul>
      <li><p>preluarea și executarea comenzilor: executarea contractului sau demersuri precontractuale</p></li>
      <li><p>livrare și contactare client: executarea contractului</p></li>
      <li><p>cont client și wishlist/coș sincronizat: executarea serviciului solicitat</p></li>
      <li><p>facturare, evidență contabilă și obligații legale: obligație legală</p></li>
      <li><p>securitate, prevenirea abuzului și rate limiting: interes legitim</p></li>
      <li><p>emailuri tranzacționale: executarea comenzii sau interes legitim</p></li>
      <li><p>cookies neesențiale/analytics, dacă vor fi activate: consimțământ</p></li>
    </ul>
    <h2>4. Furnizori și destinatari</h2>
    <p>Pentru operarea magazinului folosim servicii tehnice care pot prelucra date în numele nostru:</p>
    <ul>
      <li><p>Neon: baza de date și Neon Auth pentru autentificare</p></li>
      <li><p>Vercel sau furnizorul de hosting configurat: găzduire aplicație</p></li>
      <li><p>Cloudinary: stocare și livrare imagini</p></li>
      <li><p>Resend: trimitere emailuri tranzacționale</p></li>
      <li><p>curieri/servicii de livrare: livrarea comenzilor</p></li>
      <li><p>autorități publice, dacă există o obligație legală</p></li>
    </ul>
    <h2>5. Transferuri internaționale</h2>
    <p>Unii furnizori tehnici pot procesa date în afara Republicii Moldova sau a Uniunii Europene. În aceste cazuri folosim furnizori cu măsuri contractuale și tehnice rezonabile pentru protejarea datelor.</p>
    <h2>6. Durata păstrării</h2>
    <ul>
      <li><p>datele de comanda se păstrează pe durata necesară executării comenzii și conform termenelor legale contabile/fiscale</p></li>
      <li><p>datele de cont se păstrează cât timp contul este activ sau până la solicitarea ștergerii, cu excepția datelor ce trebuie păstrate legal</p></li>
      <li><p>logurile tehnice și rate limit se păstrează pe perioade scurte, necesare pentru securitate și diagnostic</p></li>
      <li><p>consimțământul cookie se păstrează local în browser până la modificare sau ștergere</p></li>
    </ul>
    <h2>7. Drepturile tale</h2>
    <p>În condițiile legii aplicabile, poți solicita acces, rectificare, ștergere, restricționare, opoziție, portabilitate și retragerea consimțământului unde prelucrarea se bazează pe consimțământ.</p>
    <p></p>
    <p>De asemenea, poți depune o plângere la autoritatea competentă pentru protecția datelor, inclusiv Centrul Național pentru Protecția Datelor cu Caracter Personal din Republica Moldova, după caz.</p>
    <h2>8. Securitate</h2>
    <p>Aplicăm măsuri tehnice și organizatorice rezonabile: autentificare securizată, control de roluri pentru admin, rate limiting, conexiuni criptate și limitarea accesului la datele strict necesare.</p>
  `,
  "politica-cookies": `
    <p>Această pagină explică ce cookies și tehnologii similare folosim și cum îți poți gestiona preferințele.</p>
    <h2>1. Ce sunt cookies</h2>
    <p>Cookies sunt fișiere mici sau identificatori stocați pe dispozitiv de browser. Tehnologii similare includ localStorage și sessionStorage.</p>
    <h2>2. Cookies strict necesare</h2>
    <p>Acestea sunt necesare pentru funcționarea magazinului și nu pot fi dezactivate din banner fără a afecta serviciul.</p>
    <ul>
      <li><p>sesiune și autentificare prin Neon Auth</p></li>
      <li><p>securitate, prevenirea abuzului și rate limiting</p></li>
      <li><p>coș de cumpărături și sincronizare cont</p></li>
      <li><p>preferința de consimțământ cookie</p></li>
    </ul>
    <h2>3. Cookies opționale</h2>
    <p>În prezent, magazinul nu are analytics sau marketing activat în codul aplicației. Dacă vor fi activate servicii precum analytics, remarketing sau pixeli publicitari, acestea trebuie pornite doar după consimțământul tău.</p>
    <ul>
      <li><p>Analitice: măsurarea traficului și îmbunătățirea magazinului</p></li>
      <li><p>Marketing: campanii, remarketing sau personalizare publicitară</p></li>
    </ul>
    <h2>4. Administrarea preferințelor</h2>
    <p>Poți accepta toate cookie-urile opționale, le poți respinge sau poți alege pe categorii. Preferința se salvează local în browser.</p>
    <h2>5. Setări browser</h2>
    <p>Poți șterge sau bloca cookies și din setările browserului. Dacă blochezi cookies strict necesare, autentificarea, coșul sau alte părți ale magazinului pot funcționa incorect.</p>
  `,
});
