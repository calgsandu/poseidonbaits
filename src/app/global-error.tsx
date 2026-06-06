"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("global error", error);
  }, [error]);

  return (
    <html lang="ro">
      <body
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          fontFamily: "system-ui, sans-serif",
          color: "#023757",
          background: "#f8f9fa",
          textAlign: "center",
          padding: "2rem",
        }}
      >
        <h1 style={{ fontSize: "1.5rem", textTransform: "uppercase" }}>
          A apărut o eroare
        </h1>
        <p style={{ maxWidth: "28rem", opacity: 0.7 }}>
          Ceva nu a funcționat. Reîncarcă pagina, iar dacă problema persistă
          contactează-ne.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            borderRadius: "0.75rem",
            background: "#023757",
            color: "#fff",
            padding: "0.75rem 1.25rem",
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
          }}
        >
          Reîncarcă
        </button>
      </body>
    </html>
  );
}
