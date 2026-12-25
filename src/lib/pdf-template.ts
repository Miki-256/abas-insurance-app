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
  <div class="doc-header${showQr ? "" : " no-qr"}">
    <div class="header-logo-row${showQr ? "" : " no-qr"}">
      <img src="${assets.logoDataUrl}" alt="${escapeHtml(brand.shortNameEn)}" class="header-logo" />
    </div>
    <div class="header-meta-wrap${showQr ? "" : " no-qr"}"><table class="header-meta-table">
      <tr>
        <td class="header-en">
          <div class="capital-line">${escapeHtml(brand.paidUpCapitalEn)}</div>
          <div>${escapeHtml(brand.registrationLine1En)}</div>
          <div>${escapeHtml(brand.registrationLine2En)}</div>
        </td>
        <td class="header-ar" dir="rtl">
          <div class="capital-line">${escapeHtml(brand.paidUpCapitalAr)}</div>
          <div>${escapeHtml(brand.registrationLine1Ar)}</div>
          <div>${escapeHtml(brand.registrationLine2Ar)}</div>
        </td>
      </tr>
    </table></div>
    ${showQr ? `
    <div class="header-qr-box">
      <img src="${assets.qrDataUrl}" alt="Verification QR" class="header-qr-img" />
      <div class="header-qr-caption">SCAN TO VERIFY</div>
    </div>
    ` : ""}
  </div>
  `;
}

function buildFooterHtml(brand: BrandSettings, pageNum: number, totalPages: number): string {
  return `
  <div class="doc-footer">
    <div class="footer-rule"></div>
    <table class="footer-table">
      <tr>
        <td class="footer-cell-left-badge">
          <div class="seal-circle">
            <div class="seal-inner">
              <div class="seal-top">ISO 9001</div>
              <div class="seal-mid">CERTIFIED</div>
              <div class="seal-bot">UAE</div>
            </div>
          </div>
        </td>
        <td class="footer-en">
          <div><strong>${escapeHtml(brand.companyNameEn)}</strong> (Head Office)</div>
          <div>${escapeHtml(brand.addressEn)}</div>
          <div>Tel: ${escapeHtml(brand.phone)} · Fax: ${escapeHtml(brand.fax)}</div>
          <div>E-mail: ${escapeHtml(brand.email)} · ${escapeHtml(brand.website)}</div>
        </td>
        <td class="footer-cell-center-badge">
          <div class="award-box">
            <div class="award-title">UAE</div>
            <div class="award-sub">LICENSED<br/>INSURER</div>
            <div class="award-foot">EST. 2007</div>
          </div>
        </td>
        <td class="footer-ar" dir="rtl">
          <div><strong>${escapeHtml(brand.companyNameAr)}</strong> (المكتب الرئيسي)</div>
          <div>${escapeHtml(brand.addressAr)}</div>
          <div>هاتف: <span dir="ltr" class="ltr-num">${escapeHtml(brand.phone)}</span> · فاكس: <span dir="ltr" class="ltr-num">${escapeHtml(brand.fax)}</span></div>
          <div>${escapeHtml(brand.email)} · ${escapeHtml(brand.website)}</div>
        </td>
        <td class="footer-cell-right-badge">
          <div class="rating-pill">
            <div class="rating-top">FINANCIAL STRENGTH</div>
            <div class="rating-grade">A (EXCELLENT)</div>
            <div class="rating-sub">VERIFIED</div>
          </div>
        </td>
      </tr>
    </table>
    <div class="footer-subline">
      <span>${escapeHtml(brand.footerSublineEn)}</span>
      <span class="subline-dot"> &#9670; </span>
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
  const empFontSize = empCount > 14 ? "7.4pt" : empCount > 9 ? "8pt" : "8.8pt";
  const empPad = empCount > 14 ? "3px 5px" : empCount > 9 ? "4.5px 6px" : "6px 7px";
  const stampHeight = empCount > 12 ? "68px" : "84px";
  const signTopGap = empCount > 10 ? "8mm" : "12mm";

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
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #FFFFFF;
    color: #0F172A;
    font-family: "Liberation Sans", "Noto Sans", "DejaVu Sans", Arial, sans-serif;
  }
  .page {
    position: relative;
    width: 210mm;
    height: 296mm;
    padding: 8mm 10.5mm 32mm 10.5mm;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .page.last-page {
    page-break-after: auto;
    break-after: auto;
  }

  /* Header (table layout for bulletproof WeasyPrint 57 + Chromium rendering) */
  .doc-header {
    position: relative;
    margin-bottom: 7px;
    padding-bottom: 4px;
    min-height: 28mm;
  }
  .header-logo-row {
    text-align: center;
    padding-top: 2px;
    padding-bottom: 5px;
    padding-right: 26mm;
    padding-left: 26mm;
  }
  .header-logo-row.no-qr {
    padding-right: 4mm;
    padding-left: 4mm;
  }
  .header-logo {
    height: 14.5mm;
    max-width: 98mm;
  }
  .header-meta-wrap {
    margin-right: 26mm;
  }
  .header-meta-wrap.no-qr {
    margin-right: 0;
  }
  table.header-meta-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
  }
  table.header-meta-table td {
    border: none;
    vertical-align: top;
    padding: 0 2px;
  }
  .header-en {
    width: 50%;
    font-size: 7.3pt;
    line-height: 1.38;
    color: #1E293B;
    text-align: left;
  }
  .header-ar {
    width: 50%;
    font-family: "Noto Sans Arabic", "Cairo", "DejaVu Sans", sans-serif;
    font-size: 7.5pt;
    line-height: 1.48;
    color: #1E293B;
    text-align: right;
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
    width: 23mm;
    height: 23mm;
    display: block;
    margin: 0 auto;
    border: 0.8pt solid #CBD5E1;
    padding: 1mm;
    background: #FFFFFF;
  }
  .header-qr-caption {
    font-size: 5.5pt;
    font-weight: 700;
    color: #0B2545;
    letter-spacing: 0.2px;
    margin-top: 1.5px;
  }

  /* Shaded Section Title Bars (faithful to template-1.png) */
  .banner-main {
    background: #D1D5DB;
    border: 1.3pt solid #000000;
    text-align: center;
    padding: 6px 10px;
    font-size: 10.4pt;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: #000000;
  }
  .banner-sub-wrap {
    text-align: center;
  }
  .banner-sub {
    display: inline-block;
    background: #D1D5DB;
    border-left: 1.3pt solid #000000;
    border-right: 1.3pt solid #000000;
    text-align: center;
    padding: 4.5px 28px;
    font-size: 9pt;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: #000000;
    min-width: 96mm;
  }
  .banner-section {
    background: #D1D5DB;
    border: 1.3pt solid #000000;
    text-align: center;
    padding: 3.8px 10px;
    font-size: 9.2pt;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: #000000;
    margin-top: 8px;
  }

  /* Tables */
  table.cert-table {
    width: 100%;
    border-collapse: collapse;
    border: 1.3pt solid #000000;
    font-size: 8.4pt;
    color: #000000;
  }
  table.cert-table.attached-top {
    border-top: none;
  }
  table.cert-table td, table.cert-table th {
    border: 0.8pt solid #000000;
    padding: 3.5px 6px;
    vertical-align: top;
    line-height: 1.32;
  }
  .confirm-line {
    font-size: 8.7pt;
    line-height: 1.38;
    padding: 4.5px 7px;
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
    border: 1.3pt solid #000000;
    border-top: none;
    font-size: 8.2pt;
    color: #000000;
  }
  table.clauses-table th {
    border: 0.8pt solid #000000;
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
    border: 0.8pt solid #000000;
    padding: 4.5px 6.5px;
    vertical-align: top;
    line-height: 1.34;
  }
  td.clause-sno {
    text-align: center;
    font-weight: 700;
  }
  .clause-title {
    font-weight: 700;
    margin-bottom: 1px;
  }

  /* Page 2 specific */
  .p2-intro {
    margin-top: 9mm;
    font-size: 9.1pt;
    line-height: 1.6;
    color: #000000;
  }
  .p2-intro p {
    margin: 0 0 10px 0;
  }
  .sign-block {
    margin-top: ${signTopGap};
  }
  .sign-block-lower {
    margin-top: 6mm;
  }
  .for-company {
    font-size: 9.8pt;
    font-weight: 700;
    color: #000000;
    margin-bottom: 5px;
  }
  .stamp-img {
    height: ${stampHeight};
    width: auto;
    display: block;
    margin: 2px 0 3px 0;
  }
  .sig-label {
    font-size: 8.9pt;
    font-weight: 700;
    color: #000000;
    margin-top: 2px;
  }
  .sig-date {
    font-size: 8.6pt;
    color: #000000;
    margin-top: 3px;
  }

  .list-title {
    text-align: center;
    font-size: 9pt;
    font-weight: 700;
    letter-spacing: 0.2px;
    color: #000000;
    margin-top: 8mm;
    margin-bottom: 5px;
  }
  table.emp-table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    border: 1.3pt solid #000000;
    font-size: ${empFontSize};
    color: #000000;
  }
  table.emp-table th {
    border: 0.8pt solid #000000;
    padding: 5px 6px;
    font-weight: 700;
    background: #F1F5F9;
    text-align: center;
    font-size: 8.4pt;
  }
  table.emp-table td {
    border: 0.8pt solid #000000;
    padding: ${empPad};
    vertical-align: middle;
    line-height: 1.3;
  }
  .emp-sl { width: 8%; text-align: center; }
  .emp-name { width: 32%; word-wrap: break-word; }
  .emp-cat { width: 22%; word-wrap: break-word; }
  .emp-desig { width: 23%; word-wrap: break-word; }
  .emp-sal { width: 15%; text-align: right; white-space: nowrap; }

  .verify-block {
    margin-top: 6mm;
    font-size: 8.6pt;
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
    font-size: 8.3pt;
  }

  /* Footer pinned cleanly to bottom of every exact A4 page */
  .doc-footer {
    position: absolute;
    bottom: 7mm;
    left: 10.5mm;
    right: 10.5mm;
  }
  .footer-rule {
    border-top: 0.8pt solid #CBD5E1;
    margin-bottom: 5px;
  }
  table.footer-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
  }
  table.footer-table td {
    border: none;
    vertical-align: middle;
    padding: 0 3px;
  }
  .footer-cell-left-badge { width: 15.5mm; }
  .footer-cell-center-badge { width: 16mm; text-align: center; }
  .footer-cell-right-badge { width: 21mm; text-align: right; }
  .footer-en {
    font-size: 5.9pt;
    line-height: 1.38;
    color: #334155;
    text-align: left;
  }
  .footer-ar {
    font-family: "Noto Sans Arabic", "Cairo", "DejaVu Sans", sans-serif;
    font-size: 6pt;
    line-height: 1.48;
    color: #334155;
    text-align: right;
  }
  .ltr-num {
    direction: ltr;
    unicode-bidi: embed;
    display: inline-block;
  }

  .seal-circle {
    width: 13.5mm;
    height: 13.5mm;
    border-radius: 50%;
    border: 1.3pt solid #0B2545;
    padding: 1mm;
    text-align: center;
  }
  .seal-inner {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 0.7pt dashed #0D7C86;
    padding-top: 2mm;
    color: #0B2545;
    line-height: 1.1;
  }
  .seal-top { font-size: 4.3pt; font-weight: 700; }
  .seal-mid { font-size: 4pt; font-weight: 700; color: #0D7C86; }
  .seal-bot { font-size: 4pt; font-weight: 700; }

  .award-box {
    width: 13.5mm;
    margin: 0 auto;
    background: #0B2545;
    color: #FFFFFF;
    text-align: center;
    padding: 3px 2px;
    border-top: 2pt solid #0D7C86;
    border-radius: 2px;
    line-height: 1.15;
  }
  .award-title { font-size: 5.4pt; font-weight: 700; }
  .award-sub { font-size: 4.2pt; font-weight: 600; color: #E2E8F0; margin: 1px 0; }
  .award-foot { font-size: 4pt; color: #5EEAD4; font-weight: 700; }

  .rating-pill {
    width: 19.5mm;
    margin-left: auto;
    border: 1pt solid #0B2545;
    border-radius: 2px;
    text-align: center;
    overflow: hidden;
  }
  .rating-top {
    background: #0D7C86;
    color: #FFFFFF;
    font-size: 3.6pt;
    font-weight: 700;
    padding: 1.5px 1px;
  }
  .rating-grade {
    background: #F8FAFC;
    color: #0B2545;
    font-size: 4.8pt;
    font-weight: 700;
    padding: 2px 1px;
  }
  .rating-sub {
    background: #0B2545;
    color: #FFFFFF;
    font-size: 3.5pt;
    font-weight: 600;
    padding: 1px;
  }
  .footer-subline {
    text-align: center;
    font-size: 6pt;
    font-weight: 700;
    color: #0B2545;
    margin-top: 4px;
  }
  .footer-subline .subline-dot {
    color: #0D7C86;
    font-size: 5.8pt;
  }
  .footer-subline .ar-sub {
    font-family: "Noto Sans Arabic", "Cairo", "DejaVu Sans", sans-serif;
    font-size: 6.2pt;
    color: #0D7C86;
  }
  .footer-page-num {
    text-align: right;
    font-size: 7.2pt;
    color: #334155;
    margin-top: 2px;
    font-weight: 600;
  }
</style>
</head>
<body>
  <!-- PAGE 1 -->
  <section class="page">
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

    ${buildFooterHtml(brand, 1, 2)}
  </section>

  <!-- PAGE 2 -->
  <section class="page last-page">
    ${buildHeaderHtml(brand, assets, false)}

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

    ${buildFooterHtml(brand, 2, 2)}
  </section>
</body>
</html>`;
}
