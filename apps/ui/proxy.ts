import { apiBase, githubWebBase } from "@/lib/public-config"
import { NextResponse, type NextRequest } from "next/server"

// Where a page may load from and talk to. Only scripts carrying this request's nonce run (and what they load), so
// markup injected into a page cannot execute or pull in a script. Next puts the nonce on its own scripts, which it
// can only do for pages rendered per request (the root layout reads the nonce).

// A relative API base (a same-origin proxy) is already covered by 'self'.
const origin = (url: string) => (/^https?:\/\//i.test(url) ? new URL(url).origin : "")

export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID())
  const dev = process.env.NODE_ENV === "development"
  const api = origin(apiBase())
  const githubWeb = origin(githubWebBase())
  // GitHub Enterprise with subdomain isolation serves avatars from avatars.<host>.
  const avatars = githubWeb === "https://github.com" ? "" : githubWeb.replace("://", "://avatars.")
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${api} ${githubWeb} ${avatars} https://*.githubusercontent.com`,
    "font-src 'self' data:",
    `connect-src 'self' ${api}${dev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'none'",
    // The App manifest form posts to GitHub.
    `form-action 'self' ${githubWeb}`,
    "frame-ancestors 'none'",
  ].join("; ")

  // Next reads the nonce for its own scripts from the policy on the request.
  const headers = new Headers(request.headers)
  headers.set("x-nonce", nonce)
  headers.set("Content-Security-Policy", csp)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set("Content-Security-Policy", csp)
  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
}
