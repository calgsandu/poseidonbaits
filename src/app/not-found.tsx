import Link from "next/link";
import { MessagePage } from "@/components/ui/message-page";

export default function NotFound() {
  return (
    <MessagePage
      title="Pagina nu există"
      action={
        <>
          <Link href="/magazin" className="btn btn-neon">
            Mergi la magazin
          </Link>
          <Link href="/" className="btn btn-line">
            Prima pagină
          </Link>
        </>
      }
    >
      A fost mutată sau adresa e greșită. Verifică adresa ori caută produsul sus,
      în bara de căutare.
    </MessagePage>
  );
}
