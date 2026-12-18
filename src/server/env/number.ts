/** A non-negative number setting; anything else falls back to the default, loudly, so a typo neither turns a pass off nor lifts its limits. */
export function envCount(name: string, raw: string | undefined, fallback: number, label: string): number {
  if (raw === undefined || raw.trim() === "") return fallback;
  const n = Number(raw);
  if (Number.isFinite(n) && n >= 0) return n;
  console.warn(`${label} — ${name}=${JSON.stringify(raw)} is not a non-negative number; using ${fallback}`);
  return fallback;
}
