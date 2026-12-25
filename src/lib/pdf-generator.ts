import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import QRCode from "qrcode";
import { buildCertificateHtml } from "./pdf-template";
import type { BrandSettings, Certificate } from "./types";

const execFileAsync = promisify(execFile);

function resolveImageToDataUrl(urlOrPath: string, fallbackPublicPath: string): string {
  if (!urlOrPath) {
    urlOrPath = fallbackPublicPath;
  }
  if (urlOrPath.startsWith("data:")) {
    return urlOrPath;
  }
  const cleanRel = urlOrPath.startsWith("/") ? urlOrPath.slice(1) : urlOrPath;
  const fullPath = path.join(process.cwd(), "public", cleanRel);
  const candidate = fs.existsSync(fullPath)
    ? fullPath
    : path.join(process.cwd(), "public", fallbackPublicPath.replace(/^\//, ""));

  if (!fs.existsSync(candidate)) {
    return "";
  }
  const ext = path.extname(candidate).toLowerCase();
  const mime =
    ext === ".png"
      ? "image/png"
      : ext === ".svg"
      ? "image/svg+xml"
      : ext === ".webp"
      ? "image/webp"
      : "image/jpeg";
  const b64 = fs.readFileSync(candidate).toString("base64");
  return `data:${mime};base64,${b64}`;
}

function findWeasyPrintBin(): string | null {
  const candidates = [
    process.env.WEASYPRINT_PATH,
    "/usr/bin/weasyprint",
    "/usr/local/bin/weasyprint",
  ].filter((c): c is string => Boolean(c));
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function findChromeBin(): string | null {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter((c): c is string => Boolean(c));
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

export async function generateCertificatePdf(
  cert: Certificate,
  brand: BrandSettings,
  origin: string
): Promise<Buffer> {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const verificationUrl = `${cleanOrigin}/verify/${encodeURIComponent(cert.verificationCode)}`;

  const qrDataUrl = await QRCode.toDataURL(verificationUrl, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 320,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });

  const logoDataUrl = resolveImageToDataUrl(brand.logoUrl, "/brand/abas-logo.png");
  const stampDataUrl = resolveImageToDataUrl(brand.stampUrl, "/brand/abas-stamp.png");

  const html = buildCertificateHtml(cert, brand, {
    logoDataUrl,
    stampDataUrl,
    qrDataUrl,
    verificationUrl,
  });

  const runId = crypto.randomUUID();
  const tmpDir = path.join(os.tmpdir(), `abas-pdf-${runId}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  const htmlPath = path.join(tmpDir, "certificate.html");
  const pdfPath = path.join(tmpDir, "certificate.pdf");

  try {
    fs.writeFileSync(htmlPath, html, "utf-8");

    const weasyBin = findWeasyPrintBin();
    if (weasyBin) {
      const { stderr } = await execFileAsync(
        weasyBin,
        [htmlPath, pdfPath],
        { timeout: 30000, maxBuffer: 10 * 1024 * 1024 }
      );
      if (!fs.existsSync(pdfPath) || fs.statSync(pdfPath).size === 0) {
        throw new Error(`WeasyPrint finished without producing PDF output. ${stderr || ""}`.trim());
      }
      return fs.readFileSync(pdfPath);
    }

    // Fallback to Chromium only when WeasyPrint is not installed (e.g., local dev box)
    const chromeBin = findChromeBin();
    if (!chromeBin) {
      throw new Error("Neither WeasyPrint nor Chromium is installed on this server.");
    }

    await execFileAsync(
      chromeBin,
      [
        "--headless=new",
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-gpu",
        "--disable-dev-shm-usage",
        "--no-pdf-header-footer",
        `--print-to-pdf=${pdfPath}`,
        `file://${htmlPath}`,
      ],
      { timeout: 30000, maxBuffer: 10 * 1024 * 1024 }
    );

    if (!fs.existsSync(pdfPath) || fs.statSync(pdfPath).size === 0) {
      throw new Error("Chrome finished without producing PDF output.");
    }
    return fs.readFileSync(pdfPath);
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup errors
    }
  }
}
