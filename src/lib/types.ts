export type CertificateStatus = "Active" | "Expired" | "Revoked";

export interface BrandSettings {
  id: number;
  companyNameEn: string;
  shortNameEn: string;
  companyNameAr: string;
  paidUpCapitalEn: string;
  paidUpCapitalAr: string;
  registrationLine1En: string;
  registrationLine2En: string;
  registrationLine1Ar: string;
  registrationLine2Ar: string;
  addressEn: string;
  addressAr: string;
  phone: string;
  fax: string;
  email: string;
  website: string;
  signatoryLabel: string;
  taglineEn: string;
  logoUrl: string;
  stampUrl: string;
  footerSublineEn: string;
  footerSublineAr: string;
  updatedAt: string;
}

export interface CertificateClause {
  sno: number;
  title: string;
  description: string;
}

export interface EmployeeRow {
  id?: string;
  slNo: number;
  employeeName: string;
  category: string;
  designation: string;
  salary: string;
}

export interface Certificate {
  id: string;
  verificationCode: string;
  policyNo: string;
  insuredName: string;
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
  status: CertificateStatus;
  clauses: CertificateClause[];
  employees: EmployeeRow[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalCertificates: number;
  activePolicies: number;
  expiredPolicies: number;
  revokedPolicies: number;
  coveredEmployees: number;
  expiringSoon: number;
  uniqueCompanies: number;
}
