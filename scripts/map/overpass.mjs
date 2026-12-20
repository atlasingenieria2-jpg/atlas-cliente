// Overpass API client for the map scripts: tries several public instances, a few rounds.
const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

export async function overpass(query) {
  for (let round = 0; round < 3; round++) {
    for (const url of ENDPOINTS) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "atlas-map-build" },
          body: "data=" + encodeURIComponent(query),
          signal: AbortSignal.timeout(300_000),
        });
        const text = await res.text();
        if (!res.ok || !text.startsWith("{")) throw new Error(`${res.status} ${text.slice(0, 80)}`);
        const json = JSON.parse(text);
        if (json.remark) throw new Error(json.remark);
        console.log(`  ${json.elements.length} elements from ${new URL(url).host}`);
        return text;
      } catch (error) {
        console.error(`  failed ${new URL(url).host}: ${error.message}`);
      }
    }
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  throw new Error("Every Overpass instance failed");
}
