import { randomBytes } from "node:crypto";

type SeedPasswordOptions = {
  seedPassword?: string | undefined;
  nextAuthUrl?: string | undefined;
  nodeEnv?: string | undefined;
  logger?: Pick<typeof console, "warn">;
};

function isLocalNextAuthUrl(nextAuthUrl?: string) {
  if (!nextAuthUrl) {
    return true;
  }

  try {
    const url = new URL(nextAuthUrl);
    return url.hostname === "localhost" || url.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

export function resolveSeedPassword({
  seedPassword = process.env.SEED_PASSWORD,
  nextAuthUrl = process.env.NEXTAUTH_URL,
  nodeEnv = process.env.NODE_ENV,
  logger = console,
}: SeedPasswordOptions = {}) {
  const configured = seedPassword?.trim();
  if (configured) {
    return configured;
  }

  if (nodeEnv === "production" || !isLocalNextAuthUrl(nextAuthUrl)) {
    throw new Error(
      "SEED_PASSWORD must be set before seeding non-local environments.",
    );
  }

  const generated = randomBytes(12).toString("base64url");
  logger.warn(
    "[seed] SEED_PASSWORD is not set. Generated a one-time local password.",
  );
  logger.warn(`[seed] Generated local seed password: ${generated}`);
  return generated;
}
