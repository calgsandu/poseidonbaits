import Link from "next/link";
import { WaterMessage } from "@/components/ui/water-message";

export default function NotFound() {
  return (
    <WaterMessage
      title="Aici nu e niciun pește"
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
      Pagina nu există sau a fost mutată. Verifică adresa ori caută produsul sus,
      în bara de căutare.
    </WaterMessage>
  );
}
