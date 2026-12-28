/**
 * .env points at the live shop, so a script that wipes data runs only when the
 * database is named: `pnpm db:reset <host>`.
 */
export function confirmTarget(url = process.env.DATABASE_URL, answer = process.argv[2]) {
  if (!url) throw new Error("DATABASE_URL is not set");
  const { hostname } = new URL(url);
  if (answer !== hostname) {
    throw new Error(
      `This deletes data in ${hostname}. If that is really the one, add its name to the command.`,
    );
  }
}
