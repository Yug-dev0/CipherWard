function parseUtcIso(iso: string): number {
  if (!iso) return Number.NaN;
  const normalized = iso.endsWith("Z") || /[+-]\d{2}:?\d{2}$/.test(iso) ? iso : `${iso}Z`;
  return new Date(normalized).getTime();
}

export function ago(iso: string) {
  const t = parseUtcIso(iso);
  if (Number.isNaN(t)) return "–";
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export function stamp(iso: string) {
  const t = parseUtcIso(iso);
  if (Number.isNaN(t)) return "–";
  return new Date(t).toLocaleString(undefined, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function bytes(n: number) {
  const safe = Number.isFinite(n) && n > 0 ? n : 0;
  if (safe < 1024) return `${Math.round(safe)} B`;
  if (safe < 1024 * 1024) return `${(safe / 1024).toFixed(1)} KB`;
  return `${(safe / 1024 / 1024).toFixed(1)} MB`;
}

export function pct(v: number | null | undefined, digits = 1) {
  return v === null || v === undefined || !Number.isFinite(v) ? "–" : `${(v * 100).toFixed(digits)}%`;
}

export function short(hash: string, n = 10) {
  if (!hash) return "";
  return hash.length <= n ? hash : `${hash.slice(0, n)}…`;
}

export const KIND_LABEL: Record<string, string> = {
  text: "Text", csv: "CSV", xlsx: "Excel", json: "JSON / FHIR", hl7: "HL7 v2", pdf: "PDF", image: "Image",
};
