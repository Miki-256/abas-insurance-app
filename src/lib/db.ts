import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { DEFAULT_BRAND_SETTINGS, DEFAULT_CLAUSES, DEFAULT_POLICY_VALUES } from "./defaults";
import { isExpiringSoon, sanitizeCodeSlug } from "./format";
import type {
  BrandSettings,
  Certificate,
  CertificateClause,
  CertificateStatus,
  DashboardStats,
  EmployeeRow,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "abas-insurance.db");

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  seedIfEmpty(db);
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS brand_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      company_name_en TEXT NOT NULL,
      short_name_en TEXT NOT NULL,
      company_name_ar TEXT NOT NULL,
      paid_up_capital_en TEXT NOT NULL,
      paid_up_capital_ar TEXT NOT NULL,
      registration_line1_en TEXT NOT NULL,
      registration_line2_en TEXT NOT NULL,
      registration_line1_ar TEXT NOT NULL,
      registration_line2_ar TEXT NOT NULL,
      address_en TEXT NOT NULL,
      address_ar TEXT NOT NULL,
      phone TEXT NOT NULL,
      fax TEXT NOT NULL,
      email TEXT NOT NULL,
      website TEXT NOT NULL,
      signatory_label TEXT NOT NULL,
      tagline_en TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      stamp_url TEXT NOT NULL,
      footer_subline_en TEXT NOT NULL,
      footer_subline_ar TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      verification_code TEXT UNIQUE NOT NULL,
      policy_no TEXT NOT NULL,
      insured_name TEXT NOT NULL,
      period_from TEXT NOT NULL,
      period_to TEXT NOT NULL,
      cover TEXT NOT NULL,
      law_jurisdiction TEXT NOT NULL,
      territorial_limit TEXT NOT NULL,
      employers_liability TEXT NOT NULL,
      principal TEXT NOT NULL,
      project_period TEXT NOT NULL,
      scope_of_work TEXT NOT NULL,
      project_site TEXT NOT NULL,
      contract_no TEXT NOT NULL,
      contract_value TEXT NOT NULL,
      issue_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active',
      clauses_json TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS certificate_employees (
      id TEXT PRIMARY KEY,
      certificate_id TEXT NOT NULL,
      sl_no INTEGER NOT NULL,
      employee_name TEXT NOT NULL,
      category TEXT NOT NULL,
      designation TEXT NOT NULL,
      salary TEXT NOT NULL,
      FOREIGN KEY (certificate_id) REFERENCES certificates(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_cert_verification ON certificates(verification_code);
    CREATE INDEX IF NOT EXISTS idx_cert_policy_no ON certificates(policy_no);
    CREATE INDEX IF NOT EXISTS idx_emp_cert ON certificate_employees(certificate_id, sl_no);
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  const now = new Date().toISOString();

  const brandRow = db.prepare("SELECT id FROM brand_settings WHERE id = 1").get();
  if (!brandRow) {
    const b = DEFAULT_BRAND_SETTINGS;
    db.prepare(`
      INSERT INTO brand_settings (
        id, company_name_en, short_name_en, company_name_ar,
        paid_up_capital_en, paid_up_capital_ar,
        registration_line1_en, registration_line2_en,
        registration_line1_ar, registration_line2_ar,
        address_en, address_ar, phone, fax, email, website,
        signatory_label, tagline_en, logo_url, stamp_url,
        footer_subline_en, footer_subline_ar, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      1,
      b.companyNameEn,
      b.shortNameEn,
      b.companyNameAr,
      b.paidUpCapitalEn,
      b.paidUpCapitalAr,
      b.registrationLine1En,
      b.registrationLine2En,
      b.registrationLine1Ar,
      b.registrationLine2Ar,
      b.addressEn,
      b.addressAr,
      b.phone,
      b.fax,
      b.email,
      b.website,
      b.signatoryLabel,
      b.taglineEn,
      b.logoUrl,
      b.stampUrl,
      b.footerSublineEn,
      b.footerSublineAr,
      now
    );
  }

  const certCount = db.prepare("SELECT COUNT(*) as cnt FROM certificates").get() as { cnt: number };
  if (certCount.cnt === 0) {
    const seedCertificates: Array<Omit<Certificate, "createdAt" | "updatedAt">> = [
      {
        id: "cert-akilima-6296",
        verificationCode: "ABAS-6296-AKILIMA",
        policyNo: "ABAS/WC/2026/6296",
        insuredName: "AKILIMA DELIVERY SERVICES L.L.C.",
        periodFrom: "2026-12-23T00:00:00",
        periodTo: "2027-11-22T23:59:00",
        cover: DEFAULT_POLICY_VALUES.cover,
        lawJurisdiction: DEFAULT_POLICY_VALUES.lawJurisdiction,
        territorialLimit: DEFAULT_POLICY_VALUES.territorialLimit,
        employersLiability: DEFAULT_POLICY_VALUES.employersLiability,
        principal: "Commercial Delivery & Last-Mile Fleet Operations",
        projectPeriod: "23/12/2026 to 22/11/2027",
        scopeOfWork: "Last-mile courier, parcel & light commercial delivery services across Dubai",
        projectSite: "Dubai, United Arab Emirates (Onshore)",
        contractNo: "ADS/WC/2026/0014",
        contractValue: "AED 0.00",
        issueDate: "2026-12-23",
        status: "Active",
        clauses: DEFAULT_CLAUSES,
        notes: "Primary fleet and driver Workmen's Compensation schedule.",
        employees: [
          {
            slNo: 1,
            employeeName: "Abrham Akililu Kassa",
            category: "White-Collar Labourer",
            designation: "Light Vehicle Driver",
            salary: "12000",
          },
          {
            slNo: 2,
            employeeName: "Fistum Gebeyew Asfaw",
            category: "White-Collar Labourer",
            designation: "Motorcycle Driver",
            salary: "12000",
          },
        ],
      },
      {
        id: "cert-alnoor-6318",
        verificationCode: "ABAS-6318-ALNOOR",
        policyNo: "ABAS/WC/2026/6318",
        insuredName: "AL NOOR ELECTROMECHANICAL CONTRACTING L.L.C.",
        periodFrom: "2026-11-01T00:00:00",
        periodTo: "2027-10-31T23:59:00",
        cover: DEFAULT_POLICY_VALUES.cover,
        lawJurisdiction: DEFAULT_POLICY_VALUES.lawJurisdiction,
        territorialLimit: DEFAULT_POLICY_VALUES.territorialLimit,
        employersLiability: "AED 2,000,000.00 Any one occurrence and in the aggregate",
        principal: "Emaar Hospitality Technical Services Division",
        projectPeriod: "01/11/2026 to 31/10/2027",
        scopeOfWork: "MEP installation, HVAC commissioning, electrical maintenance and testing",
        projectSite: "Dubai Creek Harbour, Plot C-14 (Onshore)",
        contractNo: "MEP/DCH/2026/0419",
        contractValue: "AED 1,850,000.00",
        issueDate: "2026-11-01",
        status: "Active",
        clauses: DEFAULT_CLAUSES,
        notes: "Annual project-specific endorsement for onshore MEP crew.",
        employees: [
          { slNo: 1, employeeName: "Rajesh Kumar Nair", category: "Skilled Labourer", designation: "Senior MEP Foreman", salary: "18500" },
          { slNo: 2, employeeName: "Tariq Mahmood Al Mansoori", category: "Technical Staff", designation: "Site Electrical Engineer", salary: "22000" },
          { slNo: 3, employeeName: "Bilal Ahmed Siddiqui", category: "Skilled Labourer", designation: "HVAC Technician", salary: "9500" },
          { slNo: 4, employeeName: "Suresh Babu Reddy", category: "Skilled Labourer", designation: "Industrial Electrician", salary: "8800" },
          { slNo: 5, employeeName: "Dawit Tesfaye Bekele", category: "General Labourer", designation: "MEP Helper", salary: "5400" },
          { slNo: 6, employeeName: "Imran Khan Qureshi", category: "Skilled Labourer", designation: "Plumbing Technician", salary: "8200" },
        ],
      },
      {
        id: "cert-gulf-4109",
        verificationCode: "ABAS-4109-GULF",
        policyNo: "ABAS/WC/2026/4109",
        insuredName: "GULF HORIZON LOGISTICS & FREIGHT L.L.C.",
        periodFrom: "2026-01-19T00:00:00",
        periodTo: "2027-01-18T23:59:00",
        cover: DEFAULT_POLICY_VALUES.cover,
        lawJurisdiction: DEFAULT_POLICY_VALUES.lawJurisdiction,
        territorialLimit: DEFAULT_POLICY_VALUES.territorialLimit,
        employersLiability: DEFAULT_POLICY_VALUES.employersLiability,
        principal: "Jebel Ali Industrial Warehousing Authority",
        projectPeriod: "19/01/2026 to 18/01/2027",
        scopeOfWork: "Bonded warehouse cargo handling, forklift operations and container haulage",
        projectSite: "Jebel Ali Free Zone South, Warehouse B-08 (Onshore)",
        contractNo: "GHL/JAFZA/2026/088",
        contractValue: "AED 920,000.00",
        issueDate: "2026-01-19",
        status: "Active",
        clauses: DEFAULT_CLAUSES,
        notes: "Renewal reminder scheduled 30 days prior to expiry.",
        employees: [
          { slNo: 1, employeeName: "Mohammed Ashraf Ali", category: "Technical Staff", designation: "Warehouse Operations Supervisor", salary: "15000" },
          { slNo: 2, employeeName: "Yonas Mekonnen Tadesse", category: "Skilled Labourer", designation: "Heavy Truck Driver", salary: "11000" },
          { slNo: 3, employeeName: "Arjun Singh Rathore", category: "Skilled Labourer", designation: "Forklift Operator", salary: "7600" },
          { slNo: 4, employeeName: "Hassan Omar Darwish", category: "General Labourer", designation: "Cargo Handling Specialist", salary: "6200" },
        ],
      },
    ];

    const insertCert = db.prepare(`
      INSERT INTO certificates (
        id, verification_code, policy_no, insured_name,
        period_from, period_to, cover, law_jurisdiction, territorial_limit, employers_liability,
        principal, project_period, scope_of_work, project_site, contract_no, contract_value,
        issue_date, status, clauses_json, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertEmp = db.prepare(`
      INSERT INTO certificate_employees (id, certificate_id, sl_no, employee_name, category, designation, salary)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of seedCertificates) {
      insertCert.run(
        c.id,
        c.verificationCode,
        c.policyNo,
        c.insuredName,
        c.periodFrom,
        c.periodTo,
        c.cover,
        c.lawJurisdiction,
        c.territorialLimit,
        c.employersLiability,
        c.principal,
        c.projectPeriod,
        c.scopeOfWork,
        c.projectSite,
        c.contractNo,
        c.contractValue,
        c.issueDate,
        c.status,
        JSON.stringify(c.clauses),
        c.notes,
        now,
        now
      );
      for (const e of c.employees) {
        insertEmp.run(
          `emp-${crypto.randomUUID()}`,
          c.id,
          e.slNo,
          e.employeeName,
          e.category,
          e.designation,
          e.salary
        );
      }
    }
  }
}

function mapBrandRow(row: Record<string, unknown>): BrandSettings {
  return {
    id: Number(row.id),
    companyNameEn: String(row.company_name_en),
    shortNameEn: String(row.short_name_en),
    companyNameAr: String(row.company_name_ar),
    paidUpCapitalEn: String(row.paid_up_capital_en),
    paidUpCapitalAr: String(row.paid_up_capital_ar),
    registrationLine1En: String(row.registration_line1_en),
    registrationLine2En: String(row.registration_line2_en),
    registrationLine1Ar: String(row.registration_line1_ar),
    registrationLine2Ar: String(row.registration_line2_ar),
    addressEn: String(row.address_en),
    addressAr: String(row.address_ar),
    phone: String(row.phone),
    fax: String(row.fax),
    email: String(row.email),
    website: String(row.website),
    signatoryLabel: String(row.signatory_label),
    taglineEn: String(row.tagline_en),
    logoUrl: String(row.logo_url),
    stampUrl: String(row.stamp_url),
    footerSublineEn: String(row.footer_subline_en),
    footerSublineAr: String(row.footer_subline_ar),
    updatedAt: String(row.updated_at),
  };
}

function mapCertRow(row: Record<string, unknown>, employees: EmployeeRow[]): Certificate {
  let clauses: CertificateClause[] = [];
  try {
    clauses = JSON.parse(String(row.clauses_json)) as CertificateClause[];
  } catch {
    clauses = DEFAULT_CLAUSES;
  }
  return {
    id: String(row.id),
    verificationCode: String(row.verification_code),
    policyNo: String(row.policy_no),
    insuredName: String(row.insured_name),
    periodFrom: String(row.period_from),
    periodTo: String(row.period_to),
    cover: String(row.cover),
    lawJurisdiction: String(row.law_jurisdiction),
    territorialLimit: String(row.territorial_limit),
    employersLiability: String(row.employers_liability),
    principal: String(row.principal),
    projectPeriod: String(row.project_period),
    scopeOfWork: String(row.scope_of_work),
    projectSite: String(row.project_site),
    contractNo: String(row.contract_no),
    contractValue: String(row.contract_value),
    issueDate: String(row.issue_date),
    status: (String(row.status) as CertificateStatus) || "Active",
    clauses,
    employees,
    notes: String(row.notes ?? ""),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function getBrandSettings(): BrandSettings {
  const db = getDb();
  const row = db.prepare("SELECT * FROM brand_settings WHERE id = 1").get() as Record<string, unknown> | undefined;
  if (!row) {
    return { id: 1, ...DEFAULT_BRAND_SETTINGS, updatedAt: new Date().toISOString() };
  }
  return mapBrandRow(row);
}

export function updateBrandSettings(input: Partial<Omit<BrandSettings, "id" | "updatedAt">>): BrandSettings {
  const db = getDb();
  const current = getBrandSettings();
  const merged = { ...current, ...input };
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE brand_settings SET
      company_name_en = ?, short_name_en = ?, company_name_ar = ?,
      paid_up_capital_en = ?, paid_up_capital_ar = ?,
      registration_line1_en = ?, registration_line2_en = ?,
      registration_line1_ar = ?, registration_line2_ar = ?,
      address_en = ?, address_ar = ?, phone = ?, fax = ?, email = ?, website = ?,
      signatory_label = ?, tagline_en = ?, logo_url = ?, stamp_url = ?,
      footer_subline_en = ?, footer_subline_ar = ?, updated_at = ?
    WHERE id = 1
  `).run(
    merged.companyNameEn,
    merged.shortNameEn,
    merged.companyNameAr,
    merged.paidUpCapitalEn,
    merged.paidUpCapitalAr,
    merged.registrationLine1En,
    merged.registrationLine2En,
    merged.registrationLine1Ar,
    merged.registrationLine2Ar,
    merged.addressEn,
    merged.addressAr,
    merged.phone,
    merged.fax,
    merged.email,
    merged.website,
    merged.signatoryLabel,
    merged.taglineEn,
    merged.logoUrl,
    merged.stampUrl,
    merged.footerSublineEn,
    merged.footerSublineAr,
    now
  );
  return getBrandSettings();
}

function getEmployeesForCert(db: DatabaseSync, certId: string): EmployeeRow[] {
  const rows = db
    .prepare(
      "SELECT id, sl_no, employee_name, category, designation, salary FROM certificate_employees WHERE certificate_id = ? ORDER BY sl_no ASC"
    )
    .all(certId) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    slNo: Number(r.sl_no),
    employeeName: String(r.employee_name),
    category: String(r.category),
    designation: String(r.designation),
    salary: String(r.salary),
  }));
}

export function listCertificates(opts?: { search?: string; status?: string }): Certificate[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM certificates ORDER BY created_at DESC, policy_no DESC")
    .all() as Array<Record<string, unknown>>;

  const certs = rows.map((row) => mapCertRow(row, getEmployeesForCert(db, String(row.id))));

  const statusFilter = opts?.status?.trim();
  const search = opts?.search?.trim().toLowerCase();

  return certs.filter((c) => {
    if (statusFilter && statusFilter !== "All" && c.status !== statusFilter) return false;
    if (search) {
      const empMatch = c.employees.some(
        (e) =>
          e.employeeName.toLowerCase().includes(search) ||
          e.designation.toLowerCase().includes(search)
      );
      const hay = [
        c.policyNo,
        c.insuredName,
        c.verificationCode,
        c.principal,
        c.contractNo,
        c.projectSite,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(search) && !empMatch) return false;
    }
    return true;
  });
}

export function getCertificateById(id: string): Certificate | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM certificates WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return mapCertRow(row, getEmployeesForCert(db, String(row.id)));
}

export function getCertificateByVerificationOrPolicy(code: string): Certificate | null {
  const db = getDb();
  const trimmed = decodeURIComponent(code).trim();
  const row = db
    .prepare(
      "SELECT * FROM certificates WHERE UPPER(verification_code) = UPPER(?) OR UPPER(policy_no) = UPPER(?) OR id = ? LIMIT 1"
    )
    .get(trimmed, trimmed, trimmed) as Record<string, unknown> | undefined;
  if (!row) return null;
  return mapCertRow(row, getEmployeesForCert(db, String(row.id)));
}

export function generateUniqueVerificationCode(policyNo: string, insuredName: string): string {
  const db = getDb();
  const policyDigits = (policyNo.match(/\d{3,}/g) || []).pop() || String(Math.floor(1000 + Math.random() * 9000));
  const companyTag = sanitizeCodeSlug(insuredName.split(/\s+/)[0] || "CORP").slice(0, 8);
  let candidate = `ABAS-${policyDigits}-${companyTag}`;
  let attempt = 0;
  while (db.prepare("SELECT 1 FROM certificates WHERE UPPER(verification_code) = UPPER(?)").get(candidate)) {
    attempt += 1;
    candidate = `ABAS-${policyDigits}-${companyTag}-${Math.floor(10 + Math.random() * 89)}`;
    if (attempt > 10) {
      candidate = `ABAS-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
      break;
    }
  }
  return candidate;
}

export function suggestNextPolicyNo(): string {
  const db = getDb();
  const rows = db.prepare("SELECT policy_no FROM certificates").all() as Array<{ policy_no: string }>;
  const year = new Date().getFullYear();
  let maxSeq = 0;
  for (const r of rows) {
    const m = r.policy_no.match(/(\d{4})$/);
    if (m) {
      const n = Number(m[1]);
      if (n > maxSeq && n < 9999) maxSeq = n;
    }
  }
  const nextSeq = maxSeq >= 1000 ? maxSeq + 1 : 6319;
  return `ABAS/WC/${year}/${String(nextSeq).padStart(4, "0")}`;
}

export type CertificateInput = {
  policyNo: string;
  insuredName: string;
  verificationCode?: string;
  periodFrom: string;
  periodTo: string;
  cover: string;
  lawJurisdiction: string;
  territorialLimit: string;
  employersLiability: string;
  principal: string;
  projectPeriod: string;
  scopeOfWork: string;
  projectSite: string;
  contractNo: string;
  contractValue: string;
  issueDate: string;
  status?: CertificateStatus;
  clauses: CertificateClause[];
  employees: EmployeeRow[];
  notes?: string;
};

export function createCertificate(input: CertificateInput): Certificate {
  const db = getDb();
  const id = `cert-${crypto.randomUUID().slice(0, 12)}`;
  const verificationCode = input.verificationCode?.trim()
    ? sanitizeCodeSlug(input.verificationCode.trim())
    : generateUniqueVerificationCode(input.policyNo, input.insuredName);
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO certificates (
      id, verification_code, policy_no, insured_name,
      period_from, period_to, cover, law_jurisdiction, territorial_limit, employers_liability,
      principal, project_period, scope_of_work, project_site, contract_no, contract_value,
      issue_date, status, clauses_json, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    verificationCode,
    input.policyNo.trim(),
    input.insuredName.trim(),
    input.periodFrom,
    input.periodTo,
    input.cover,
    input.lawJurisdiction,
    input.territorialLimit,
    input.employersLiability,
    input.principal,
    input.projectPeriod,
    input.scopeOfWork,
    input.projectSite,
    input.contractNo,
    input.contractValue || "AED 0.00",
    input.issueDate,
    input.status || "Active",
    JSON.stringify(
      (input.clauses || []).map((cl, idx) => ({
        sno: idx + 1,
        title: cl.title || "",
        description: cl.description || "",
      }))
    ),
    input.notes || "",
    now,
    now
  );

  const insertEmp = db.prepare(`
    INSERT INTO certificate_employees (id, certificate_id, sl_no, employee_name, category, designation, salary)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  (input.employees || []).forEach((e, idx) => {
    if (!e.employeeName.trim()) return;
    insertEmp.run(
      `emp-${crypto.randomUUID()}`,
      id,
      idx + 1,
      e.employeeName.trim(),
      e.category.trim(),
      e.designation.trim(),
      String(e.salary ?? "0").trim()
    );
  });

  return getCertificateById(id)!;
}

export function updateCertificate(id: string, input: Partial<CertificateInput>): Certificate | null {
  const db = getDb();
  const existing = getCertificateById(id);
  if (!existing) return null;

  const merged = {
    ...existing,
    ...input,
    clauses: input.clauses !== undefined ? input.clauses : existing.clauses,
    employees: input.employees !== undefined ? input.employees : existing.employees,
  };
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE certificates SET
      policy_no = ?, insured_name = ?, verification_code = ?,
      period_from = ?, period_to = ?, cover = ?, law_jurisdiction = ?, territorial_limit = ?, employers_liability = ?,
      principal = ?, project_period = ?, scope_of_work = ?, project_site = ?, contract_no = ?, contract_value = ?,
      issue_date = ?, status = ?, clauses_json = ?, notes = ?, updated_at = ?
    WHERE id = ?
  `).run(
    merged.policyNo.trim(),
    merged.insuredName.trim(),
    sanitizeCodeSlug(merged.verificationCode) || existing.verificationCode,
    merged.periodFrom,
    merged.periodTo,
    merged.cover,
    merged.lawJurisdiction,
    merged.territorialLimit,
    merged.employersLiability,
    merged.principal,
    merged.projectPeriod,
    merged.scopeOfWork,
    merged.projectSite,
    merged.contractNo,
    merged.contractValue || "AED 0.00",
    merged.issueDate,
    merged.status,
    JSON.stringify(
      merged.clauses.map((cl, idx) => ({
        sno: idx + 1,
        title: cl.title || "",
        description: cl.description || "",
      }))
    ),
    merged.notes || "",
    now,
    id
  );

  if (input.employees !== undefined) {
    db.prepare("DELETE FROM certificate_employees WHERE certificate_id = ?").run(id);
    const insertEmp = db.prepare(`
      INSERT INTO certificate_employees (id, certificate_id, sl_no, employee_name, category, designation, salary)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    input.employees.forEach((e, idx) => {
      if (!e.employeeName.trim()) return;
      insertEmp.run(
        `emp-${crypto.randomUUID()}`,
        id,
        idx + 1,
        e.employeeName.trim(),
        e.category.trim(),
        e.designation.trim(),
        String(e.salary ?? "0").trim()
      );
    });
  }

  return getCertificateById(id);
}

export function deleteCertificate(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM certificates WHERE id = ?").run(id);
  return Number(res.changes) > 0;
}

export function getDashboardStats(): DashboardStats {
  const certs = listCertificates();
  const activePolicies = certs.filter((c) => c.status === "Active").length;
  const expiredPolicies = certs.filter((c) => c.status === "Expired").length;
  const revokedPolicies = certs.filter((c) => c.status === "Revoked").length;
  const coveredEmployees = certs.reduce((sum, c) => sum + c.employees.length, 0);
  const expiringSoon = certs.filter((c) => c.status === "Active" && isExpiringSoon(c.periodTo, 45)).length;
  const uniqueCompanies = new Set(certs.map((c) => c.insuredName.trim().toUpperCase())).size;

  return {
    totalCertificates: certs.length,
    activePolicies,
    expiredPolicies,
    revokedPolicies,
    coveredEmployees,
    expiringSoon,
    uniqueCompanies,
  };
}

export function getCompaniesSummary() {
  const certs = listCertificates();
  const map = new Map<
    string,
    {
      insuredName: string;
      policyCount: number;
      activeCount: number;
      totalEmployees: number;
      latestIssueDate: string;
      policies: { id: string; policyNo: string; status: CertificateStatus; employees: number }[];
    }
  >();

  for (const c of certs) {
    const key = c.insuredName.trim().toUpperCase();
    const cur = map.get(key) || {
      insuredName: c.insuredName,
      policyCount: 0,
      activeCount: 0,
      totalEmployees: 0,
      latestIssueDate: c.issueDate,
      policies: [],
    };
    cur.policyCount += 1;
    if (c.status === "Active") cur.activeCount += 1;
    cur.totalEmployees += c.employees.length;
    if (c.issueDate > cur.latestIssueDate) cur.latestIssueDate = c.issueDate;
    cur.policies.push({
      id: c.id,
      policyNo: c.policyNo,
      status: c.status,
      employees: c.employees.length,
    });
    map.set(key, cur);
  }

  return Array.from(map.values()).sort((a, b) => b.totalEmployees - a.totalEmployees);
}
