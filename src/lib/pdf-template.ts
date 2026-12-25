import { escapeHtml, formatDateDMY, formatDateTimeDMY, formatSalaryDisplay } from "./format";
import type { BrandSettings, Certificate } from "./types";

export interface PdfRenderAssets {
  logoDataUrl: string;
  stampDataUrl: string;
  qrDataUrl: string;
  verificationUrl: string;
}

function buildHeaderHtml(brand: BrandSettings, assets: PdfRenderAssets, showQr: boolean): string {
  return `
  <div class="doc-header">
    <div class="header-logo-row">
      <img src="${assets.logoDataUrl}" alt="${escapeHtml(brand.shortNameEn)}" class="header-logo" />
    </div>
    <div class="header-meta-grid">
      <div class="header-en">
        <div class="capital-line">${escapeHtml(brand.paidUpCapitalEn)}</div>
        <div>${escapeHtml(brand.registrationLine1En)}</div>
        <div>${escapeHtml(brand.registrationLine2En)}</div>
      </div>
      <div class="header-ar" dir="rtl">
        <div class="capital-line">${escapeHtml(brand.paidUpCapitalAr)}</div>
        <div>${escapeHtml(brand.registrationLine1Ar)}</div>
        <div>${escapeHtml(brand.registrationLine2Ar)}</div>
      </div>
    </div>
    ${showQr ? `
    <div class="header-qr-box">
      <img src="${assets.qrDataUrl}" alt="Verification QR" class="header-qr-img" />
      <div class="header-qr-caption">Scan to Verify</div>
    </div>
    ` : ""}
  </div>
  `;
}

function buildFooterHtml(brand: BrandSettings, pageNum: number, totalPages: number): string {
  return `
  <div class="doc-footer">
    <div class="footer-rule"></div>
    <div class="footer-grid">
      <div class="footer-badge-left">
        <div class="seal-circle">
          <div class="seal-inner">
            <span class="seal-top">ISO 9001</span>
            <span class="seal-mid">CERTIFIED</span>
            <span class="seal-bot">UAE</span>
          </div>
        </div>
      </div>
      <div class="footer-en">
        <div><strong>${escapeHtml(brand.companyNameEn)}</strong> (Head Office)</div>
        <div>${escapeHtml(brand.addressEn)}</div>
        <div>Tel: ${escapeHtml(brand.phone)} · Fax: ${escapeHtml(brand.fax)}</div>
        <div>E-mail: ${escapeHtml(brand.email)} · ${escapeHtml(brand.website)}</div>
      </div>
      <div class="footer-center-badge">
        <div class="award-box">
          <div class="award-title">UAE</div>
          <div class="award-sub">LICENSED<br/>INSURER</div>
          <div class="award-foot">EST. 2007</div>
        </div>
      </div>
      <div class="footer-ar" dir="rtl">
        <div><strong>${escapeHtml(brand.companyNameAr)}</strong> (المكتب الرئيسي)</div>
        <div>${escapeHtml(brand.addressAr)}</div>
        <div>هاتف: <span dir="ltr" style="unicode-bidi:isolate">${escapeHtml(brand.phone)}</span> · فاكس: <span dir="ltr" style="unicode-bidi:isolate">${escapeHtml(brand.fax)}</span></div>
        <div>${escapeHtml(brand.email)} · ${escapeHtml(brand.website)}</div>
      </div>
      <div class="footer-badge-right">
        <div class="rating-pill">
          <span class="rating-top">FINANCIAL STRENGTH</span>
          <span class="rating-grade">A (EXCELLENT)</span>
          <span class="rating-sub">VERIFIED</span>
        </div>
      </div>
    </div>
    <div class="footer-subline">
      <span>${escapeHtml(brand.footerSublineEn)}</span>
      <span class="subline-dot">◆</span>
      <span class="ar-sub" dir="rtl">${escapeHtml(brand.footerSublineAr)}</span>
    </div>
    <div class="footer-page-num">Page ${pageNum} of ${totalPages}</div>
  </div>
  `;
}

export function buildCertificateHtml(
  cert: Certificate,
  brand: BrandSettings,
  assets: PdfRenderAssets
): string {
  const empCount = cert.employees.length;
  const empFontSize = empCount > 14 ? "7.6pt" : empCount > 9 ? "8.2pt" : "9pt";
  const empPad = empCount > 14 ? "3.5px 6px" : empCount > 9 ? "5px 7px" : "6.5px 8px";
  const stampHeight = empCount > 12 ? "74px" : "88px";

  const clausesHtml = cert.clauses
    .map(
      (cl, i) => `
      <tr>
        <td class="clause-sno">${i + 1}</td>
        <td class="clause-desc">
          ${cl.title ? `<div class="clause-title">${escapeHtml(cl.title)}:</div>` : ""}
          <div>${escapeHtml(cl.description)}</div>
        </td>
      </tr>
    `
    )
    .join("");

  const employeesHtml =
    cert.employees.length > 0
      ? cert.employees
          .map(
            (emp, idx) => `
      <tr>
        <td class="emp-sl">${idx + 1}</td>
        <td class="emp-name">${escapeHtml(emp.employeeName)}</td>
        <td class="emp-cat">${escapeHtml(emp.category)}</td>
        <td class="emp-desig">${escapeHtml(emp.designation)}</td>
        <td class="emp-sal">${escapeHtml(formatSalaryDisplay(emp.salary))}</td>
      </tr>
    `
          )
          .join("")
      : `
      <tr>
        <td colspan="5" style="text-align:center; padding:12px; color:#64748b;">No employees listed on this certificate schedule.</td>
      </tr>
    `;

  const issueDateDisplay = formatDateDMY(cert.issueDate);
  const periodFromDisplay = formatDateTimeDMY(cert.periodFrom);
  const periodToDisplay = formatDateTimeDMY(cert.periodTo);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Workmen's Compensation Certificate - ${escapeHtml(cert.policyNo)}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #FFFFFF;
    color: #0F172A;
    font-family: "Liberation Sans", "Inter", "Noto Sans", Arial, sans-serif;
  }
  .page {
    position: relative;
    width: 210mm;
    height: 297mm;
    padding: 8mm 10.5mm 9mm 10.5mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .page-body {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  /* Header */
  .doc-header {
    position: relative;
    padding-bottom: 6px;
    margin-bottom: 8px;
  }
  .header-logo-row {
    display: flex;
    justify-content: center;
    align-items: center;
    padding-top: 2px;
    padding-bottom: 6px;
    padding-right: 26mm;
    padding-left: 26mm;
  }
  .header-logo {
    height: 15.5mm;
    max-width: 100mm;
    object-fit: contain;
    mix-blend-mode: multiply;
  }
  .header-meta-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    padding-right: 26mm;
    padding-left: 4mm;
  }
  .header-meta-grid.no-qr {
    padding-right: 4mm;
  }
  .header-en {
    font-size: 7.4pt;
    line-height: 1.38;
    color: #1E293B;
    text-align: left;
    flex: 1;
  }
  .header-ar {
    font-family: "Cairo", "Noto Sans Arabic", "DejaVu Sans", sans-serif;
    font-size: 7.6pt;
    line-height: 1.48;
    color: #1E293B;
    text-align: right;
    flex: 1;
  }
  .capital-line {
    font-weight: 700;
    color: #0B2545;
  }
  .header-qr-box {
    position: absolute;
    top: 0;
    right: 0;
    width: 24mm;
    text-align: center;
  }
  .header-qr-img {
    width: 23.5mm;
    height: 23.5mm;
    display: block;
    border: 0.8px solid #CBD5E1;
    padding: 1.2mm;
    background: #FFFFFF;
  }
  .header-qr-caption {
    font-size: 5.8pt;
    font-weight: 700;
    color: #0B2545;
    letter-spacing: 0.25px;
    text-transform: uppercase;
    margin-top: 1px;
  }

  /* Shaded Section Title Bars (faithful to template-1.png) */
  .banner-main {
    background: #D1D5DB;
    border: 1.5px solid #000000;
    text-align: center;
    padding: 6.5px 10px;
    font-size: 10.6pt;
    font-weight: 800;
    letter-spacing: 0.35px;
    color: #000000;
  }
  .banner-sub-wrap {
    display: flex;
    justify-content: center;
    margin-top: 0;
  }
  .banner-sub {
    background: #D1D5DB;
    border-left: 1.5px solid #000000;
    border-right: 1.5px solid #000000;
    border-bottom: 0;
    text-align: center;
    padding: 5.5px 28px;
    font-size: 9.2pt;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: #000000;
    min-width: 96mm;
  }
  .banner-section {
    background: #D1D5DB;
    border: 1.5px solid #000000;
    border-bottom: 1.5px solid #000000;
    text-align: center;
    padding: 4px 10px;
    font-size: 9.4pt;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: #000000;
    margin-top: 9px;
  }

  /* Tables */
  table.cert-table {
    width: 100%;
    border-collapse: collapse;
    border: 1.5px solid #000000;
    font-size: 8.6pt;
    color: #000000;
  }
  table.cert-table.attached-top {
    border-top: none;
  }
  table.cert-table td, table.cert-table th {
    border: 1px solid #000000;
    padding: 3.6px 6.5px;
    vertical-align: top;
    line-height: 1.32;
  }
  .confirm-line {
    font-size: 8.9pt;
    line-height: 1.38;
    padding: 4.5px 7px !important;
    background: #FFFFFF;
  }
  .lbl {
    font-weight: 700;
    width: 39mm;
    background: #FFFFFF;
    color: #000000;
  }
  .val {
    color: #000000;
  }
  .sub-lbl {
    font-weight: 700;
    white-space: nowrap;
  }

  /* Clauses table */
  table.clauses-table {
    width: 100%;
    border-collapse: collapse;
    border: 1.5px solid #000000;
    border-top: none;
    font-size: 8.45pt;
    color: #000000;
  }
  table.clauses-table th {
    border: 1px solid #000000;
    padding: 3.8px 6px;
    font-weight: 700;
    background: #FFFFFF;
    text-align: left;
  }
  table.clauses-table th.col-sno {
    width: 13mm;
    text-align: center;
  }
  table.clauses-table td {
    border: 1px solid #000000;
    padding: 4.8px 7px;
    vertical-align: top;
    line-height: 1.36;
  }
  td.clause-sno {
    text-align: center;
    font-weight: 600;
  }
  .clause-title {
    font-weight: 700;
    margin-bottom: 1px;
  }

  /* Page 2 specific */
  .p2-header .header-logo-row,
  .p2-header .header-meta-grid {
    padding-right: 4mm;
    padding-left: 4mm;
  }
  .p2-intro {
    margin-top: 10mm;
    font-size: 9.2pt;
    line-height: 1.65;
    color: #000000;
  }
  .p2-intro p {
    margin: 0 0 11px 0;
  }
  .sign-block {
    margin-top: 14mm;
  }
  .sign-block-lower {
    margin-top: 6mm;
  }
  .for-company {
    font-size: 10pt;
    font-weight: 700;
    color: #000000;
    margin-bottom: 6px;
  }
  .stamp-img {
    height: ${stampHeight};
    width: auto;
    display: block;
    object-fit: contain;
    mix-blend-mode: multiply;
    margin: 2px 0 3px 0;
  }
  .sig-label {
    font-size: 9pt;
    font-weight: 700;
    color: #000000;
    margin-top: 3px;
  }
  .sig-date {
    font-size: 8.8pt;
    color: #000000;
    margin-top: 4px;
  }

  .list-title {
    text-align: center;
    font-size: 9.2pt;
    font-weight: 800;
    letter-spacing: 0.25px;
    color: #000000;
    margin-top: 9mm;
    margin-bottom: 5px;
  }
  table.emp-table {
    width: 100%;
    border-collapse: collapse;
    border: 1.5px solid #000000;
    font-size: ${empFontSize};
    color: #000000;
  }
  table.emp-table th {
    border: 1px solid #000000;
    padding: 5.5px 6px;
    font-weight: 700;
    background: #F1F5F9;
    text-align: center;
    font-size: 8.6pt;
  }
  table.emp-table td {
    border: 1px solid #000000;
    padding: ${empPad};
    vertical-align: middle;
    line-height: 1.3;
  }
  .emp-sl { width: 14mm; text-align: center; }
  .emp-name { width: 62mm; font-weight: 500; }
  .emp-cat { width: 41mm; }
  .emp-desig { width: 46mm; }
  .emp-sal { width: 26mm; text-align: right; font-variant-numeric: tabular-nums; }

  .verify-block {
    margin-top: 7mm;
    font-size: 8.7pt;
    line-height: 1.5;
  }
  .verify-heading {
    font-weight: 700;
    text-decoration: underline;
    color: #000000;
    margin-bottom: 3px;
  }
  .verify-url {
    color: #0D47A1;
    word-break: break-all;
    text-decoration: underline;
    font-size: 8.4pt;
  }

  /* Footer */
  .doc-footer {
    margin-top: 8px;
    padding-top: 3px;
  }
  .footer-rule {
    border-top: 1px solid #CBD5E1;
    margin-bottom: 6px;
  }
  .footer-grid {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .seal-circle {
    width: 14mm;
    height: 14mm;
    border-radius: 50%;
    border: 1.6px solid #0B2545;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.2mm;
    flex-shrink: 0;
  }
  .seal-inner {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 0.7px dashed #0D7C86;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    color: #0B2545;
    line-height: 1.05;
  }
  .seal-top { font-size: 4.5pt; font-weight: 800; }
  .seal-mid { font-size: 4.2pt; font-weight: 700; color: #0D7C86; }
  .seal-bot { font-size: 4.2pt; font-weight: 700; }

  .footer-en {
    font-size: 6.1pt;
    line-height: 1.38;
    color: #334155;
    flex: 1.35;
  }
  .footer-ar {
    font-family: "Cairo", "Noto Sans Arabic", "DejaVu Sans", sans-serif;
    font-size: 6.2pt;
    line-height: 1.48;
    color: #334155;
    text-align: right;
    flex: 1.35;
  }
  .award-box {
    width: 14mm;
    background: #0B2545;
    color: #FFFFFF;
    text-align: center;
    padding: 3px 2px;
    border-top: 2.5px solid #0D7C86;
    border-radius: 2px;
    line-height: 1.15;
    flex-shrink: 0;
  }
  .award-title { font-size: 5.5pt; font-weight: 800; letter-spacing: 0.4px; }
  .award-sub { font-size: 4.4pt; font-weight: 600; color: #E2E8F0; margin: 1px 0; }
  .award-foot { font-size: 4.2pt; color: #5EEAD4; font-weight: 700; }

  .rating-pill {
    width: 19mm;
    border: 1.2px solid #0B2545;
    border-radius: 3px;
    text-align: center;
    overflow: hidden;
    flex-shrink: 0;
  }
  .rating-top {
    display: block;
    background: #0D7C86;
    color: #FFFFFF;
    font-size: 3.7pt;
    font-weight: 700;
    padding: 1.2px 2px;
  }
  .rating-grade {
    display: block;
    background: #F8FAFC;
    color: #0B2545;
    font-size: 5pt;
    font-weight: 800;
    padding: 2px 1px;
  }
  .rating-sub {
    display: block;
    background: #0B2545;
    color: #FFFFFF;
    font-size: 3.6pt;
    font-weight: 600;
    padding: 1px;
  }
  .footer-subline {
    text-align: center;
    font-size: 6.2pt;
    font-weight: 700;
    color: #0B2545;
    margin-top: 4px;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
  }
  .footer-subline .subline-dot {
    color: #0D7C86;
    font-size: 6pt;
  }
  .footer-subline .ar-sub {
    font-family: "Cairo", "Noto Sans Arabic", "DejaVu Sans", sans-serif;
    font-size: 6.4pt;
    color: #0D7C86;
  }
  .footer-page-num {
    text-align: right;
    font-size: 7.4pt;
    color: #334155;
    margin-top: 2px;
    font-weight: 600;
  }
</style>
</head>
<body>
  <!-- PAGE 1 -->
  <section class="page">
    <div class="page-body">
      ${buildHeaderHtml(brand, assets, true)}

      <div class="banner-main">
        WORKMEN'S COMPENSATION / EMPLOYER'S LIABILITY INSURANCE CERTIFICATE
      </div>
      <div class="banner-sub-wrap">
        <div class="banner-sub">TO WHOMSOEVER IT MAY CONCERN</div>
      </div>

      <table class="cert-table">
        <tbody>
          <tr>
            <td colspan="4" class="confirm-line">
              We confirm that <strong>M/S. ${escapeHtml(cert.insuredName)}</strong> is insured with us under Workmen's Compensation / Employer's Liability Insurance Policy as per the following details :
            </td>
          </tr>
          <tr>
            <td class="lbl">Policy No</td>
            <td colspan="3" class="val"><strong>${escapeHtml(cert.policyNo)}</strong></td>
          </tr>
          <tr>
            <td class="lbl">Insured Name</td>
            <td colspan="3" class="val"><strong>${escapeHtml(cert.insuredName)}</strong></td>
          </tr>
          <tr>
            <td class="lbl">Period of Insurance</td>
            <td class="val" style="width:62mm;"><strong>From :</strong>&nbsp;&nbsp;${escapeHtml(periodFromDisplay)}</td>
            <td class="val" style="width:16mm; font-weight:700;">To :</td>
            <td class="val">${escapeHtml(periodToDisplay)}</td>
          </tr>
          <tr>
            <td class="lbl">Cover</td>
            <td colspan="3" class="val">${escapeHtml(cert.cover)}</td>
          </tr>
          <tr>
            <td class="lbl">Law &amp; Jurisdiction</td>
            <td class="val">${escapeHtml(cert.lawJurisdiction)}</td>
            <td class="sub-lbl">Territorial Limit</td>
            <td class="val">${escapeHtml(cert.territorialLimit)}</td>
          </tr>
          <tr>
            <td class="lbl">Employer's Liability</td>
            <td colspan="3" class="val">${escapeHtml(cert.employersLiability)}</td>
          </tr>
        </tbody>
      </table>

      <div class="banner-section">PROJECT DETAILS</div>
      <table class="cert-table attached-top">
        <tbody>
          <tr>
            <td class="lbl">Principal</td>
            <td class="val">${escapeHtml(cert.principal || ".")}</td>
          </tr>
          <tr>
            <td class="lbl">Project Period</td>
            <td class="val">${escapeHtml(cert.projectPeriod || ".")}</td>
          </tr>
          <tr>
            <td class="lbl">Project Details /<br/>Scope of Work</td>
            <td class="val">${escapeHtml(cert.scopeOfWork || ".")}</td>
          </tr>
          <tr>
            <td class="lbl">Project site - Onshore</td>
            <td class="val">${escapeHtml(cert.projectSite || ".")}</td>
          </tr>
          <tr>
            <td class="lbl">Contract No</td>
            <td class="val">${escapeHtml(cert.contractNo || "")}</td>
          </tr>
          <tr>
            <td class="lbl">Contract Value</td>
            <td class="val">${escapeHtml(cert.contractValue || "AED 0.00")}</td>
          </tr>
        </tbody>
      </table>

      <div class="banner-section">CLAUSES APPLICABLE</div>
      <table class="clauses-table">
        <thead>
          <tr>
            <th class="col-sno">S.No</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          ${clausesHtml}
        </tbody>
      </table>
    </div>

    ${buildFooterHtml(brand, 1, 2)}
  </section>

  <!-- PAGE 2 -->
  <section class="page">
    <div class="page-body">
      <div class="p2-header">
        <div class="doc-header">
          <div class="header-logo-row">
            <img src="${assets.logoDataUrl}" alt="${escapeHtml(brand.shortNameEn)}" class="header-logo" />
          </div>
          <div class="header-meta-grid no-qr">
            <div class="header-en">
              <div class="capital-line">${escapeHtml(brand.paidUpCapitalEn)}</div>
              <div>${escapeHtml(brand.registrationLine1En)}</div>
              <div>${escapeHtml(brand.registrationLine2En)}</div>
            </div>
            <div class="header-ar" dir="rtl">
              <div class="capital-line">${escapeHtml(brand.paidUpCapitalAr)}</div>
              <div>${escapeHtml(brand.registrationLine1Ar)}</div>
              <div>${escapeHtml(brand.registrationLine2Ar)}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="p2-intro">
        <p>All other Terms, Conditions, Exceptions as per the original Policy issued to the Insured.</p>
        <p>This Certificate is issued as per the request of the Insured.</p>
      </div>

      <div class="sign-block">
        <div class="for-company">For ${escapeHtml(brand.companyNameEn)}</div>
        <img src="${assets.stampDataUrl}" alt="${escapeHtml(brand.companyNameEn)} Official Stamp" class="stamp-img" />
        <div class="sig-label">${escapeHtml(brand.signatoryLabel)}</div>
        <div class="sig-date">${escapeHtml(issueDateDisplay)}</div>
      </div>

      <div class="list-title">
        LIST ATTACHING TO AND FORMING PART OF POLICY NO : ${escapeHtml(cert.policyNo)}
      </div>

      <table class="emp-table">
        <thead>
          <tr>
            <th class="emp-sl">Sl.No</th>
            <th class="emp-name">Employee Name</th>
            <th class="emp-cat">Category</th>
            <th class="emp-desig">Designation</th>
            <th class="emp-sal">Salary (Named)</th>
          </tr>
        </thead>
        <tbody>
          ${employeesHtml}
        </tbody>
      </table>

      <div class="sign-block-lower">
        <img src="${assets.stampDataUrl}" alt="${escapeHtml(brand.companyNameEn)} Official Stamp" class="stamp-img" />
        <div class="sig-label">${escapeHtml(brand.signatoryLabel)}</div>
        <div class="sig-date">${escapeHtml(issueDateDisplay)}</div>
      </div>

      <div class="verify-block">
        <div class="verify-heading">Project Certificate Verification URL :</div>
        <a href="${escapeHtml(assets.verificationUrl)}" class="verify-url">${escapeHtml(assets.verificationUrl)}</a>
      </div>
    </div>

    ${buildFooterHtml(brand, 2, 2)}
  </section>
</body>
</html>`;
}
