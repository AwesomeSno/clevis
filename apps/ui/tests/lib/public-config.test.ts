import { afterEach, describe, expect, it, vi } from "vitest"

import { badgeUrl } from "@/lib/badge"
import { githubWebUrl } from "@/lib/github-web"
import { apiBase, githubAppSlug } from "@/lib/public-config"

afterEach(() => {
  delete document.documentElement.dataset.apiBase
  delete document.documentElement.dataset.githubWebBase
  delete document.documentElement.dataset.githubAppSlug
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe("runtime UI settings", () => {
  it("uses the page's API prefix for the first request and for public badge links", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE", "https://other.example.test")
    document.documentElement.dataset.apiBase = "https://app.example.test/api/"
    const request = vi.fn().mockResolvedValue(new Response("{}"))
    vi.stubGlobal("fetch", request)
    const { api } = await import("@/lib/api/client")
    await api.auth.setupRequired()
    expect(request.mock.calls[0][0]).toBe("https://app.example.test/api/auth/setup-required")
    expect(badgeUrl("acme")).toBe("https://app.example.test/api/badges/acme/score.svg")
  })

  it("keeps a same-origin API at the root after server-side slash normalization", () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE", "/")
    expect(apiBase()).toBe("")
    document.documentElement.dataset.apiBase = ""
    vi.stubEnv("NEXT_PUBLIC_API_BASE", "")
    expect(badgeUrl("acme")).toBe("/badges/acme/score.svg")
  })

  it("uses the deployment's GitHub Enterprise origin and fallback app slug", () => {
    document.documentElement.dataset.githubWebBase = "https://git.example.test"
    document.documentElement.dataset.githubAppSlug = "local-app"
    expect(githubWebUrl(`apps/${githubAppSlug()}`)).toBe("https://git.example.test/apps/local-app")
  })
})
