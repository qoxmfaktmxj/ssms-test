import { describe, expect, it, vi } from "vitest";

import { resolveSeedPassword } from "@/lib/seed-password";

describe("resolveSeedPassword", () => {
  it("returns the configured seed password when provided", () => {
    expect(
      resolveSeedPassword({
        seedPassword: "local-secret",
        logger: { warn: vi.fn() },
      }),
    ).toBe("local-secret");
  });

  it("generates a local-only password when env is missing in local mode", () => {
    const warn = vi.fn();

    const password = resolveSeedPassword({
      seedPassword: "",
      nextAuthUrl: "http://localhost:3000",
      nodeEnv: "development",
      logger: { warn },
    });

    expect(password).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(password.length).toBeGreaterThanOrEqual(16);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it("throws when the password is missing outside local environments", () => {
    expect(() =>
      resolveSeedPassword({
        seedPassword: "",
        nextAuthUrl: "https://shared.example.com",
        nodeEnv: "production",
        logger: { warn: vi.fn() },
      }),
    ).toThrow(
      "SEED_PASSWORD must be set before seeding non-local environments.",
    );
  });
});
