import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Download,
  ArrowLeft,
  CalendarDays,
  Building2,
  FileText,
  Users,
  MapPin,
  Scale,
} from "lucide-react";
import { getBrandSettings, getCertificateByVerificationOrPolicy } from "@/lib/db";
import { formatDateDMY, formatDateTimeDMY, formatSalaryDisplay } from "@/lib/format";
import { Navbar } from "@/components/Navbar";

export const dynamic = "force-dynamic";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const brand = getBrandSettings();
  const cert = getCertificateByVerificationOrPolicy(code);

  if (!cert) {
    return (
      <div className="min-h-screen bg-[#F4F7FA] flex flex-col">
        <Navbar brand={brand} />
        <main className="flex-1 flex items-center justify-center px-5 py-16">
          <div className="max-w-lg w-full bg-white rounded-3xl p-8 sm:p-10 shadow-sm border border-slate-200 text-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-5">
              <ShieldX className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-[#0B2545]">Certificate Not Found</h1>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              No certificate matching{" "}
              <span className="font-mono font-semibold text-slate-900">
                {decodeURIComponent(code)}
              </span>{" "}
              was found in the {brand.shortNameEn} live registry. Please verify the policy number or
              verification code and try again.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/#verify"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B2545] text-white text-sm font-semibold hover:bg-[#0D7C86] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Try Another Code
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const isActive = cert.status === "Active";
  const isExpired = cert.status === "Expired";

  const statusConfig = isActive
    ? {
        badge: "VERIFIED · ACTIVE",
        bg: "bg-emerald-600",
        soft: "bg-emerald-50 border-emerald-200 text-emerald-900",
        icon: ShieldCheck,
        message: `This Workmen's Compensation / Employer's Liability certificate is authentic and currently active in the ${brand.companyNameEn} registry.`,
      }
    : isExpired
    ? {
        badge: "EXPIRED",
        bg: "bg-amber-600",
        soft: "bg-amber-50 border-amber-200 text-amber-900",
        icon: ShieldAlert,
        message: "This certificate record exists in our registry, but the policy period has expired.",
      }
    : {
        badge: "REVOKED",
        bg: "bg-rose-600",
        soft: "bg-rose-50 border-rose-200 text-rose-900",
        icon: ShieldX,
        message: "This certificate has been revoked and is no longer valid for reliance.",
      };

  const StatusIcon = statusConfig.icon;

  return (
    <div className="min-h-screen bg-[#F4F7FA] flex flex-col">
      <Navbar brand={brand} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-9">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link
            href="/#verify"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B2545]"
          >
            <ArrowLeft className="w-4 h-4" />
            Verify another certificate
          </Link>
          <a
            href={`/api/certificates/${cert.id}/pdf`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B2545] hover:bg-[#0D7C86] text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Download Official 2-Page PDF
          </a>
        </div>

        {/* Status Banner */}
        <div className={`rounded-2xl border p-6 sm:p-7 mb-7 ${statusConfig.soft}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-2xl ${statusConfig.bg} text-white flex items-center justify-center shrink-0 shadow-sm`}
              >
                <StatusIcon className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-extrabold tracking-wider text-white ${statusConfig.bg}`}
                  >
                    {statusConfig.badge}
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-600">
                    Code: {cert.verificationCode}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold mt-2 text-slate-900">
                  {cert.insuredName}
                </h1>
                <p className="text-sm mt-1 opacity-90">{statusConfig.message}</p>
              </div>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <div className="text-xs uppercase font-bold tracking-wider opacity-70">
                Policy Number
              </div>
              <div className="font-mono text-lg font-extrabold text-[#0B2545]">
                {cert.policyNo}
              </div>
              <div className="text-xs opacity-75 mt-1">
                Issued: {formatDateDMY(cert.issueDate)}
              </div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-7">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2 text-[#0B2545] font-bold mb-4 pb-3 border-b border-slate-100">
              <FileText className="w-4 h-4 text-[#0D7C86]" />
              Policy Coverage Summary
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Insurer</dt>
                <dd className="font-semibold text-right text-[#0B2545]">{brand.companyNameEn}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Policy Period</dt>
                <dd className="font-medium text-right">
                  <div>{formatDateTimeDMY(cert.periodFrom)}</div>
                  <div className="text-slate-500 text-xs">to {formatDateTimeDMY(cert.periodTo)}</div>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Employer&apos;s Liability</dt>
                <dd className="font-semibold text-right text-slate-900">
                  {cert.employersLiability}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-slate-400" /> Law &amp; Jurisdiction
                </dt>
                <dd className="font-medium text-right">{cert.lawJurisdiction}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Territorial Limit</dt>
                <dd className="font-medium text-right">{cert.territorialLimit}</dd>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <dt className="text-slate-500 text-xs mb-1">Cover</dt>
                <dd className="text-slate-800">{cert.cover}</dd>
              </div>
            </dl>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2 text-[#0B2545] font-bold mb-4 pb-3 border-b border-slate-100">
              <Building2 className="w-4 h-4 text-[#0D7C86]" />
              Project Details
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Principal</dt>
                <dd className="font-medium text-right text-slate-900">{cert.principal || "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 flex items-center gap-1">
                  <CalendarDays className="w-3.5 h-3.5 text-slate-400" /> Project Period
                </dt>
                <dd className="font-medium text-right">{cert.projectPeriod || "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> Project Site
                </dt>
                <dd className="font-medium text-right">{cert.projectSite || "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Contract No</dt>
                <dd className="font-mono font-semibold text-right">{cert.contractNo || "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Contract Value</dt>
                <dd className="font-semibold text-right">{cert.contractValue || "AED 0.00"}</dd>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <dt className="text-slate-500 text-xs mb-1">Scope of Work</dt>
                <dd className="text-slate-800">{cert.scopeOfWork || "—"}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Covered Employees Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs mb-7">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-[#0B2545]">
              <Users className="w-4 h-4 text-[#0D7C86]" />
              Covered Employees / Labour Schedule
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#0D7C86]/10 text-[#0D7C86]">
              {cert.employees.length} Listed
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5 w-16 text-center">Sl.No</th>
                  <th className="py-3 px-5">Employee Name</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5">Designation</th>
                  <th className="py-3 px-5 text-right">Salary (Named)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cert.employees.map((e, i) => (
                  <tr key={e.id || i} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 text-center font-medium text-slate-500">{i + 1}</td>
                    <td className="py-3 px-5 font-semibold text-[#0B2545]">{e.employeeName}</td>
                    <td className="py-3 px-5 text-slate-600">{e.category}</td>
                    <td className="py-3 px-5 text-slate-700">{e.designation}</td>
                    <td className="py-3 px-5 text-right font-mono text-slate-800">
                      {formatSalaryDisplay(e.salary)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer disclaimer */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <strong className="text-[#0B2545]">{brand.companyNameEn}</strong> · {brand.addressEn} ·{" "}
            {brand.phone} · {brand.email}
          </div>
          <div className="font-arabic text-slate-600" dir="rtl">
            {brand.companyNameAr}
          </div>
        </div>
      </main>
    </div>
  );
}
