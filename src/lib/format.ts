export function formatDateTimeDMY(isoOrLocal: string): string {
  if (!isoOrLocal) return "";
  const trimmed = isoOrLocal.trim();
  // Match YYYY-MM-DDTHH:mm(:ss)?
  const m = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    const [, y, mo, d, hh = "00", mm = "00", ss = "00"] = m;
    return `${d}/${mo}/${y} ${hh}:${mm}:${ss}`;
  }
  return trimmed;
}

export function formatDateDMY(isoOrLocal: string): string {
  if (!isoOrLocal) return "";
  const trimmed = isoOrLocal.trim();
  const m = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const [, y, mo, d] = m;
    return `${d}/${mo}/${y}`;
  }
  return trimmed;
}

export function formatSalaryDisplay(value: string): string {
  const clean = String(value ?? "").trim();
  if (!clean) return "0";
  const num = Number(clean.replace(/,/g, ""));
  if (Number.isFinite(num) && /^\d[\d,]*(\.\d+)?$/.test(clean)) {
    return num.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }
  return clean;
}

export function escapeHtml(input: string | number | null | undefined): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeCodeSlug(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function isExpiringSoon(periodTo: string, days = 45): boolean {
  if (!periodTo) return false;
  const end = new Date(periodTo);
  if (Number.isNaN(end.getTime())) return false;
  const now = new Date();
  const diffDays = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= days;
}

export function resolveRequestOrigin(req: Request): string {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const host = forwardedHost || req.headers.get("host") || "127.0.0.1:3000";
  const forwardedProto = req.headers.get("x-forwarded-proto");
  const proto = forwardedProto || (host.includes("localhost") || host.includes("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}
