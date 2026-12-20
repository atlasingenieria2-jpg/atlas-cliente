import { cacheLife } from "next/cache";

// With cacheComponents, the current time cannot be read while prerendering: the year is a cached
// value, refreshed daily (and on every deploy)
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  // The year in Colombia, not in the server's time zone (UTC turns over 5 hours earlier)
  return new Intl.DateTimeFormat("es-CO", { year: "numeric", timeZone: "America/Bogota" }).format(new Date());
}
