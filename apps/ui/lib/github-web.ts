import { githubWebBase } from "@/lib/public-config"

// GitHub's web origin, for links the browser opens (App install pages, profiles). Differs
// from the API base on GitHub Enterprise Server.
export function githubWebUrl(path: string): string {
  return `${githubWebBase()}/${path.replace(/^\/+/, "")}`
}
