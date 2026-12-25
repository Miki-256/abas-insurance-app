import { NextResponse } from "next/server";
import {
  createCertificate,
  getCertificateById,
  suggestNextPolicyNo,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const src = getCertificateById(id);
  if (!src) {
    return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
  }
  const nextPolicyNo = suggestNextPolicyNo();
  const copy = createCertificate({
    policyNo: nextPolicyNo,
    insuredName: src.insuredName,
    periodFrom: src.periodFrom,
    periodTo: src.periodTo,
    cover: src.cover,
    lawJurisdiction: src.lawJurisdiction,
    territorialLimit: src.territorialLimit,
    employersLiability: src.employersLiability,
    principal: src.principal,
    projectPeriod: src.projectPeriod,
    scopeOfWork: src.scopeOfWork,
    projectSite: src.projectSite,
    contractNo: src.contractNo ? `${src.contractNo}-COPY` : "",
    contractValue: src.contractValue,
    issueDate: new Date().toISOString().slice(0, 10),
    status: "Active",
    clauses: src.clauses,
    employees: src.employees.map((e, idx) => ({
      slNo: idx + 1,
      employeeName: e.employeeName,
      category: e.category,
      designation: e.designation,
      salary: e.salary,
    })),
    notes: `Duplicated from ${src.policyNo}`,
  });
  return NextResponse.json(copy, { status: 201 });
}
