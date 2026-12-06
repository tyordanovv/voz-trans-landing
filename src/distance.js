// Road distance and days on the road between two places. Shared by the quote form in the
// browser and by the build (route cards), so both always show the same numbers.

const R = 6371;
const rad = (d) => (d * Math.PI) / 180;

export function straightKm(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * @param {{lat:number,lon:number}} from
 * @param {{lat:number,lon:number}} to
 * @param {{roadFactor:number,kmPerDay:number}} P
 * @returns {{km:number, days:[number, number]}}
 */
export function routeInfo(from, to, P) {
  const km = Math.round((straightKm(from, to) * P.roadFactor) / 10) * 10;
  const d = Math.max(1, Math.ceil(km / P.kmPerDay));
  return { km, days: [d, d + 1] };
}
