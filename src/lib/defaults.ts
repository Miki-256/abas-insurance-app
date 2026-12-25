import type { BrandSettings, CertificateClause } from "./types";

export const DEFAULT_BRAND_SETTINGS: Omit<BrandSettings, "id" | "updatedAt"> = {
  companyNameEn: "Abas Insurance L.L.C.",
  shortNameEn: "Abas Insurance",
  companyNameAr: "أباس للتأمين ذ.م.م",
  paidUpCapitalEn: "Paid Up Capital: Dhs. 250,000,000",
  paidUpCapitalAr: "رأس المال المدفوع: ٢٥٠٬٠٠٠٬٠٠٠ درهم",
  registrationLine1En: "Registered under UAE Federal Law No. (6) of 2007",
  registrationLine2En: "License No. 114 · Commercial Registration 842910",
  registrationLine1Ar: "مسجلة طبقاً للقانون الإتحادي رقم (٦) لسنة ٢٠٠٧م",
  registrationLine2Ar: "ترخيص رقم ١١٤ · رقم السجل التجاري ٨٤٢٩١٠",
  addressEn: "Business Bay, P.O. Box 45820, Dubai, UAE",
  addressAr: "الخليج التجاري، ص.ب. ٤٥٨٢٠، دبي، إ.ع.م.",
  phone: "+971 4 512 8800",
  fax: "+971 4 512 8801",
  email: "info@abasinsurance.ae",
  website: "www.abasinsurance.ae",
  signatoryLabel: "Authorized Signatory",
  taglineEn: "Licensed UAE Corporate & Labour Insurance Provider",
  logoUrl: "/brand/abas-logo.png",
  stampUrl: "/brand/abas-stamp.png",
  footerSublineEn: "ABAS INSURANCE GROUP — UNITED ARAB EMIRATES",
  footerSublineAr: "مجموعة أباس للتأمين — الإمارات العربية المتحدة",
};

export const DEFAULT_CLAUSES: CertificateClause[] = [
  {
    sno: 1,
    title: "Primary Insurance Clause",
    description:
      "It is hereby noted and agreed by Insurers that this policy is primary. If at any time any claim arises under the policy, should there be any other insurance covering the same loss or damage such other insurance shall be considered as an excess coverage.",
  },
  {
    sno: 2,
    title: "Cross Liability Clause",
    description:
      "It is agreed and understood that otherwise subject to the terms, exclusions, provisions and conditions contained in the Policy or endorsed hereon, the cover under this Policy shall apply to the insured parties named in the Schedule as if a separate policy had been issued to each party. Nothing in this clause shall increase the limit of liability of the policy.",
  },
  {
    sno: 3,
    title: "",
    description:
      "30 Days Notice of Cancellation/alteration of Cover, termination or material change",
  },
  {
    sno: 4,
    title: "Indemnity to Principal",
    description:
      "In the event of a claim being made against any Principal of the insured whilst acting within the scope of their employment with the insured which if it has been made against the Insured would have been the subject of indemnity under this insurance, insurers agree to indemnify such Principal in a like manner to the insured unless the Claim has been brought about or contributed to by any dishonest, fraudulent, criminal or malicious act of the Principal.",
  },
  {
    sno: 5,
    title: "Waiver of subrogation against principal",
    description:
      "The insurer hereby agrees to hold harmless and to waive any rights and remedies of relief to which it may become entitled by subrogation against the Employer and/its subsidiaries and/or associated firms and/or parent companies and/or sister companies and/or their directors and/or officers and/or their employees and/or their agents and/or their representatives and/or their contractors, consultants, sub-contractors and subconsultants.",
  },
];

export const DEFAULT_POLICY_VALUES = {
  cover:
    "As per UAE Federal Labor Law No. 8 of 1980 and subsequent amendments thereto",
  lawJurisdiction: "United Arab Emirates",
  territorialLimit: "United Arab Emirates",
  employersLiability:
    "AED 1,000,000.00 Any one occurrence and in the aggregate",
};
