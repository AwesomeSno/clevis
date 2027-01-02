import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

vi.mock("@/app/globals.css", () => ({}));

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "--font-sans" }),
  JetBrains_Mono: () => ({ variable: "--font-jetbrains-mono" }),
}));

describe("RootLayout module", () => {
  it(
    "configures the Geist and JetBrains Mono fonts at import time",
    // Importing the full root layout can take >150s under suite CPU contention (~1s standalone);
    // 180s plus one retry gives headroom without masking a real hang.
    { timeout: 180000, retry: 1 },
    async () => {
      const mod = await import("@/app/layout");

      expect(mod.default).toBeInstanceOf(Function);
    },
  );

  afterEach(() => vi.unstubAllEnvs());

  it("renders only the public deployment settings as data attributes", async () => {
    const { default: RootLayout } = await import("@/app/layout");
    vi.stubEnv("NEXT_PUBLIC_API_BASE", "https://clevis.example.test/api/");
    vi.stubEnv("NEXT_PUBLIC_GITHUB_WEB_BASE", "https://git.example.test");
    vi.stubEnv("NEXT_PUBLIC_GITHUB_APP_SLUG", "test-app");
    vi.stubEnv("AUTH_SECRET", "server-only");
    const html = await RootLayout({ children: null });
    expect(html.props["data-api-base"]).toBe("https://clevis.example.test/api");
    expect(html.props["data-github-web-base"]).toBe("https://git.example.test");
    expect(html.props["data-github-app-slug"]).toBe("test-app");
    expect(Object.values(html.props)).not.toContain("server-only");
  });
});
