// Next replaces direct NEXT_PUBLIC_* references at build time. Look these three public
// settings up by name on the server, then read the root layout's attributes in the browser.
type PublicSetting = "NEXT_PUBLIC_API_BASE" | "NEXT_PUBLIC_GITHUB_WEB_BASE" | "NEXT_PUBLIC_GITHUB_APP_SLUG"

function setting(name: PublicSetting, attribute: string, fallback: string) {
  const value = typeof document === "undefined" ? null : document.documentElement.getAttribute(attribute)
  return value ?? (process.env[name] || fallback)
}

export function apiBase() {
  return setting("NEXT_PUBLIC_API_BASE", "data-api-base", "http://localhost:8080").replace(/\/+$/, "")
}

export function githubWebBase() {
  return setting("NEXT_PUBLIC_GITHUB_WEB_BASE", "data-github-web-base", "https://github.com").replace(/\/+$/, "")
}

export function githubAppSlug() {
  return setting("NEXT_PUBLIC_GITHUB_APP_SLUG", "data-github-app-slug", "")
}
