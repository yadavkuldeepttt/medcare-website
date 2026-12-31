/** Owner-supplied Google Maps / Business link if present, otherwise a Maps search for the address. */
export function directionsUrl(p) {
  if (p.mapsUrl && /^https:\/\//i.test(p.mapsUrl)) return p.mapsUrl;
  const q = [p.name, ...p.address.lines, p.address.city, p.address.state, p.address.pin].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
