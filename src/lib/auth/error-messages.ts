export function getSignInErrorMessage(raw?: string | null): string {
  const message = (raw ?? "").toLowerCase();
  if (!message) return "Emailul sau parola sunt incorecte.";

  if (
    message.includes("invalid") ||
    message.includes("credential") ||
    message.includes("password") ||
    message.includes("email") ||
    message.includes("not found") ||
    message.includes("unauthorized") ||
    message.includes("401")
  ) {
    return "Emailul sau parola sunt incorecte.";
  }

  if (message.includes("locked") || message.includes("blocked")) {
    return "Contul este temporar blocat. Încearcă din nou mai târziu.";
  }

  if (message.includes("verify") || message.includes("verification")) {
    return "Contul nu este verificat. Verifică-ți emailul.";
  }

  if (message.includes("rate") || message.includes("too many")) {
    return "Prea multe încercări. Așteaptă câteva minute și încearcă din nou.";
  }

  if (
    message.includes("network") ||
    message.includes("fetch") ||
    message.includes("timeout") ||
    message.includes("failed to fetch")
  ) {
    return "Nu ne putem conecta la server. Verifică conexiunea și reîncearcă.";
  }

  return "Autentificarea a eșuat. Încearcă din nou.";
}

export function getSignUpErrorMessage(raw?: string | null): string {
  const message = (raw ?? "").toLowerCase();
  if (!message) return "Contul nu a putut fi creat. Încearcă din nou.";

  if (
    message.includes("already") ||
    message.includes("exists") ||
    message.includes("taken") ||
    message.includes("duplicate")
  ) {
    return "Există deja un cont asociat acestei adrese de email.";
  }

  if (message.includes("password")) {
    return "Parola nu respectă cerințele minime de securitate.";
  }

  if (message.includes("email")) {
    return "Adresa de email este invalidă.";
  }

  if (message.includes("rate") || message.includes("too many")) {
    return "Prea multe încercări. Așteaptă câteva minute și încearcă din nou.";
  }

  if (
    message.includes("network") ||
    message.includes("fetch") ||
    message.includes("timeout")
  ) {
    return "Nu ne putem conecta la server. Verifică conexiunea și reîncearcă.";
  }

  return "Contul nu a putut fi creat. Încearcă din nou.";
}

export function getGenericAuthErrorMessage(raw?: string | null): string {
  const message = (raw ?? "").toLowerCase();
  if (
    message.includes("network") ||
    message.includes("fetch") ||
    message.includes("timeout")
  ) {
    return "Nu ne putem conecta la server. Verifică conexiunea și reîncearcă.";
  }
  return "A apărut o eroare. Încearcă din nou.";
}
