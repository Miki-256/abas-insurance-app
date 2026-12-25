"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Download,
  Plus,
  Trash2,
  Upload,
  RotateCcw,
  Eye,
  X,
  CheckCircle2,
  FileText,
  Building2,
  Users,
  ScrollText,
} from "lucide-react";
import { DEFAULT_CLAUSES, DEFAULT_POLICY_VALUES } from "@/lib/defaults";
import { formatDateDMY, formatDateTimeDMY, formatSalaryDisplay } from "@/lib/format";
import type {
  BrandSettings,
  Certificate,
  CertificateClause,
  CertificateStatus,
  EmployeeRow,
} from "@/lib/types";

type Mode = "create" | "edit";

export function CertificateForm({
  mode,
  brand,
  suggestedPolicyNo,
  initialCert,
}: {
  mode: Mode;
  brand: BrandSettings;
  suggestedPolicyNo?: string;
  initialCert?: Certificate;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const nextYear = new Date(Date.now() + 364 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [policyNo, setPolicyNo] = useState(
    initialCert?.policyNo || suggestedPolicyNo || "ABAS/WC/2026/6319"
  );
  const [verificationCode, setVerificationCode] = useState(
    initialCert?.verificationCode || ""
  );
  const [insuredName, setInsuredName] = useState(initialCert?.insuredName || "");
  const [periodFrom, setPeriodFrom] = useState(
    initialCert?.periodFrom?.slice(0, 19) || `${today}T00:00:00`
  );
  const [periodTo, setPeriodTo] = useState(
    initialCert?.periodTo?.slice(0, 19) || `${nextYear}T23:59:00`
  );
  const [cover, setCover] = useState(initialCert?.cover || DEFAULT_POLICY_VALUES.cover);
  const [lawJurisdiction, setLawJurisdiction] = useState(
    initialCert?.lawJurisdiction || DEFAULT_POLICY_VALUES.lawJurisdiction
  );
  const [territorialLimit, setTerritorialLimit] = useState(
    initialCert?.territorialLimit || DEFAULT_POLICY_VALUES.territorialLimit
  );
  const [employersLiability, setEmployersLiability] = useState(
    initialCert?.employersLiability || DEFAULT_POLICY_VALUES.employersLiability
  );
  const [principal, setPrincipal] = useState(initialCert?.principal || "");
  const [projectPeriod, setProjectPeriod] = useState(initialCert?.projectPeriod || "");
  const [scopeOfWork, setScopeOfWork] = useState(initialCert?.scopeOfWork || "");
  const [projectSite, setProjectSite] = useState(initialCert?.projectSite || "");
  const [contractNo, setContractNo] = useState(initialCert?.contractNo || "");
  const [contractValue, setContractValue] = useState(initialCert?.contractValue || "AED 0.00");
  const [issueDate, setIssueDate] = useState(initialCert?.issueDate || today);
  const [status, setStatus] = useState<CertificateStatus>(initialCert?.status || "Active");
  const [notes, setNotes] = useState(initialCert?.notes || "");

  const [clauses, setClauses] = useState<CertificateClause[]>(
    initialCert?.clauses?.length ? initialCert.clauses : DEFAULT_CLAUSES
  );
  const [employees, setEmployees] = useState<EmployeeRow[]>(
    initialCert?.employees?.length
      ? initialCert.employees
      : [
          {
            slNo: 1,
            employeeName: "",
            category: "Skilled Labourer",
            designation: "",
            salary: "",
          },
        ]
  );

  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pdfStep, setPdfStep] = useState<"" | "saving" | "generating">("");
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  function addEmployee() {
    setEmployees((prev) => [
      ...prev,
      {
        slNo: prev.length + 1,
        employeeName: "",
        category: "Skilled Labourer",
        designation: "",
        salary: "",
      },
    ]);
  }

  function updateEmployee(idx: number, key: keyof EmployeeRow, val: string) {
    setEmployees((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [key]: val } : row))
    );
  }

  function removeEmployee(idx: number) {
    setEmployees((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((row, i) => ({ ...row, slNo: i + 1 }))
    );
  }

  function handleBulkImport() {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return;

    const parsed: EmployeeRow[] = [];
    for (const line of lines) {
      // Split by tab, pipe, or comma
      const parts = line.includes("\t")
        ? line.split("\t")
        : line.includes("|")
        ? line.split("|")
        : line.split(",");
      const cleaned = parts.map((p) => p.trim());
      if (cleaned[0].toLowerCase().includes("employee name")) continue;
      if (!cleaned[0]) continue;
      parsed.push({
        slNo: parsed.length + 1,
        employeeName: cleaned[0] || "",
        category: cleaned[1] || "General Labourer",
        designation: cleaned[2] || "",
        salary: cleaned[3] || "0",
      });
    }

    if (parsed.length) {
      setEmployees((prev) => {
        const existingNonEmpty = prev.filter((e) => e.employeeName.trim() !== "");
        return [...existingNonEmpty, ...parsed].map((r, i) => ({ ...r, slNo: i + 1 }));
      });
      setBulkText("");
      setShowBulkPaste(false);
    }
  }

  function addClause() {
    setClauses((prev) => [...prev, { sno: prev.length + 1, title: "", description: "" }]);
  }

  function updateClause(idx: number, key: "title" | "description", val: string) {
    setClauses((prev) => prev.map((c, i) => (i === idx ? { ...c, [key]: val } : c)));
  }

  function removeClause(idx: number) {
    setClauses((prev) =>
      prev.filter((_, i) => i !== idx).map((c, i) => ({ ...c, sno: i + 1 }))
    );
  }

  async function saveCertificate(downloadPdfAfter: boolean) {
    if (!policyNo.trim() || !insuredName.trim()) {
      setError("Policy No and Insured Name are required.");
      return;
    }
    setSaving(true);
    setPdfStep("saving");
    setError(null);
    setSavedNotice(null);

    const payload = {
      policyNo: policyNo.trim(),
      verificationCode: verificationCode.trim() || undefined,
      insuredName: insuredName.trim(),
      periodFrom,
      periodTo,
      cover,
      lawJurisdiction,
      territorialLimit,
      employersLiability,
      principal,
      projectPeriod,
      scopeOfWork,
      projectSite,
      contractNo,
      contractValue,
      issueDate,
      status,
      notes,
      clauses: clauses
        .filter((c) => c.description.trim() || c.title.trim())
        .map((c, idx) => ({ sno: idx + 1, title: c.title, description: c.description })),
      employees: employees
        .filter((e) => e.employeeName.trim())
        .map((e, idx) => ({
          slNo: idx + 1,
          employeeName: e.employeeName.trim(),
          category: e.category.trim(),
          designation: e.designation.trim(),
          salary: e.salary.trim() || "0",
        })),
    };

    try {
      const url =
        mode === "create"
          ? "/api/certificates"
          : `/api/certificates/${initialCert!.id}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to save certificate");
      }
      const saved: Certificate = await res.json();

      if (downloadPdfAfter) {
        setPdfStep("generating");
        const pdfRes = await fetch(`/api/certificates/${saved.id}/pdf`);
        if (!pdfRes.ok) {
          const pdfErr = await pdfRes.json().catch(() => ({}));
          throw new Error(
            pdfErr.error || `Certificate saved, but PDF generation failed (HTTP ${pdfRes.status}).`
          );
        }
        const blob = await pdfRes.blob();
        const objectUrl = URL.createObjectURL(blob);
        const safeName = saved.policyNo.replace(/[^A-Za-z0-9_-]+/g, "-");
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = `Abas-Certificate-${safeName}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
        await new Promise((r) => setTimeout(r, 250));
      }

      if (mode === "create") {
        setSavedNotice(`Issued certificate ${saved.policyNo} (${saved.verificationCode})!`);
        router.push(`/portal/certificates/${saved.id}/edit?created=1`);
      } else {
        setVerificationCode(saved.verificationCode);
        setSavedNotice("Certificate changes saved and live QR verification updated.");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
      setPdfStep("");
    }
  }

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0D7C86]";
  const labelClass = "block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5";

  return (
    <div className="space-y-6 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Link
            href="/portal"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#0B2545] mb-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Certificates
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545] tracking-tight">
            {mode === "create"
              ? "Issue Workmen's Compensation Certificate"
              : `Edit Certificate — ${policyNo}`}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Generates a bilingual 2-page PDF with top-right QR verification and official{" "}
            {brand.shortNameEn} stamp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold cursor-pointer transition-colors"
          >
            <Eye className="w-4 h-4" />
            Live Preview
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveCertificate(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0D7C86] text-white text-sm font-semibold cursor-pointer transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveCertificate(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D7C86] hover:bg-[#0B2545] text-white text-sm font-semibold cursor-pointer transition-colors shadow-sm disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {pdfStep === "generating" ? "Generating PDF..." : pdfStep === "saving" ? "Saving..." : "Save & Download 2-Page PDF"}
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {savedNotice}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Section 1: Policy Details */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center gap-2 font-bold text-[#0B2545] mb-5 pb-3 border-b border-slate-100">
          <FileText className="w-4 h-4 text-[#0D7C86]" />
          1. Policy Details
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <label className={labelClass}>Policy No *</label>
            <input
              className={`${inputClass} font-mono font-semibold`}
              value={policyNo}
              onChange={(e) => setPolicyNo(e.target.value)}
              placeholder="ABAS/WC/2026/0001"
            />
          </div>
          <div className="lg:col-span-2">
            <label className={labelClass}>Insured Company Name *</label>
            <input
              className={inputClass}
              value={insuredName}
              onChange={(e) => setInsuredName(e.target.value)}
              placeholder="e.g. AKILIMA DELIVERY SERVICES L.L.C."
            />
          </div>
          <div>
            <label className={labelClass}>Period From</label>
            <input
              type="datetime-local"
              step={1}
              className={inputClass}
              value={periodFrom.slice(0, 19)}
              onChange={(e) => setPeriodFrom(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Period To</label>
            <input
              type="datetime-local"
              step={1}
              className={inputClass}
              value={periodTo.slice(0, 19)}
              onChange={(e) => setPeriodTo(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Issue Date</label>
              <input
                type="date"
                className={inputClass}
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select
                className={inputClass}
                value={status}
                onChange={(e) => setStatus(e.target.value as CertificateStatus)}
              >
                <option value="Active">Active</option>
                <option value="Expired">Expired</option>
                <option value="Revoked">Revoked</option>
              </select>
            </div>
          </div>
          <div className="lg:col-span-3">
            <label className={labelClass}>Cover</label>
            <input
              className={inputClass}
              value={cover}
              onChange={(e) => setCover(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Law &amp; Jurisdiction</label>
            <input
              className={inputClass}
              value={lawJurisdiction}
              onChange={(e) => setLawJurisdiction(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Territorial Limit</label>
            <input
              className={inputClass}
              value={territorialLimit}
              onChange={(e) => setTerritorialLimit(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Verification Code (auto if blank)</label>
            <input
              className={`${inputClass} font-mono`}
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="Auto-generated"
            />
          </div>
          <div className="lg:col-span-3">
            <label className={labelClass}>Employer&apos;s Liability Limit</label>
            <input
              className={inputClass}
              value={employersLiability}
              onChange={(e) => setEmployersLiability(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Project Details */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center gap-2 font-bold text-[#0B2545] mb-5 pb-3 border-b border-slate-100">
          <Building2 className="w-4 h-4 text-[#0D7C86]" />
          2. Project Details
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Principal</label>
            <input
              className={inputClass}
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              placeholder="Project principal / employer name"
            />
          </div>
          <div>
            <label className={labelClass}>Project Period</label>
            <input
              className={inputClass}
              value={projectPeriod}
              onChange={(e) => setProjectPeriod(e.target.value)}
              placeholder="e.g. 23/12/2026 to 22/11/2027"
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Project Details / Scope of Work</label>
            <textarea
              rows={2}
              className={inputClass}
              value={scopeOfWork}
              onChange={(e) => setScopeOfWork(e.target.value)}
              placeholder="Describe the onshore scope of work"
            />
          </div>
          <div>
            <label className={labelClass}>Project Site — Onshore</label>
            <input
              className={inputClass}
              value={projectSite}
              onChange={(e) => setProjectSite(e.target.value)}
              placeholder="e.g. Dubai, United Arab Emirates (Onshore)"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Contract No</label>
              <input
                className={`${inputClass} font-mono`}
                value={contractNo}
                onChange={(e) => setContractNo(e.target.value)}
                placeholder="ADS/WC/2026/0014"
              />
            </div>
            <div>
              <label className={labelClass}>Contract Value (AED)</label>
              <input
                className={inputClass}
                value={contractValue}
                onChange={(e) => setContractValue(e.target.value)}
                placeholder="AED 0.00"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Applicable Clauses */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 font-bold text-[#0B2545]">
            <ScrollText className="w-4 h-4 text-[#0D7C86]" />
            3. Applicable Clauses ({clauses.length})
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setClauses(DEFAULT_CLAUSES)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Standard 5
            </button>
            <button
              type="button"
              onClick={addClause}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#0D7C86] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Clause
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {clauses.map((cl, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex gap-3 items-start"
            >
              <div className="w-7 h-7 rounded-lg bg-[#0B2545] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-1">
                {idx + 1}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  className={inputClass}
                  value={cl.title}
                  onChange={(e) => updateClause(idx, "title", e.target.value)}
                  placeholder="Clause title (optional, e.g. Primary Insurance Clause)"
                />
                <textarea
                  rows={2}
                  className={inputClass}
                  value={cl.description}
                  onChange={(e) => updateClause(idx, "description", e.target.value)}
                  placeholder="Clause description..."
                />
              </div>
              <button
                type="button"
                onClick={() => removeClause(idx)}
                className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                title="Remove clause"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Employee / Labour Schedule */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 font-bold text-[#0B2545]">
            <Users className="w-4 h-4 text-[#0D7C86]" />
            4. Employee / Labour Schedule ({employees.filter((e) => e.employeeName.trim()).length})
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBulkPaste((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Bulk Paste / CSV Import
            </button>
            <button
              type="button"
              onClick={addEmployee}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0D7C86] hover:bg-[#0B2545] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Employee
            </button>
          </div>
        </div>

        {showBulkPaste && (
          <div className="mb-5 rounded-xl bg-[#F4F7FA] border border-slate-200 p-4">
            <div className="text-xs font-bold text-[#0B2545] mb-1">
              Paste one employee per line (CSV, tab, or pipe separated):
            </div>
            <div className="text-[11px] text-slate-500 mb-2 font-mono">
              Employee Name, Category, Designation, Salary
            </div>
            <textarea
              rows={4}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={"Abrham Akililu Kassa, White-Collar Labourer, Light Vehicle Driver, 12000\nFistum Gebeyew Asfaw, White-Collar Labourer, Motorcycle Driver, 12000"}
              className={`${inputClass} font-mono text-xs`}
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkPaste(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkImport}
                className="px-4 py-1.5 rounded-lg bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#0D7C86] cursor-pointer"
              >
                Import Rows
              </button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <th className="py-2 px-2 w-12 text-center">Sl</th>
                <th className="py-2 px-2 text-left">Employee Name</th>
                <th className="py-2 px-2 text-left">Category</th>
                <th className="py-2 px-2 text-left">Designation</th>
                <th className="py-2 px-2 text-right w-32">Salary (Named)</th>
                <th className="py-2 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((emp, idx) => (
                <tr key={idx}>
                  <td className="py-2 px-2 text-center font-semibold text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="py-2 px-2">
                    <input
                      className={inputClass}
                      value={emp.employeeName}
                      onChange={(e) => updateEmployee(idx, "employeeName", e.target.value)}
                      placeholder="Full Name"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      className={inputClass}
                      value={emp.category}
                      onChange={(e) => updateEmployee(idx, "category", e.target.value)}
                      placeholder="e.g. White-Collar Labourer"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      className={inputClass}
                      value={emp.designation}
                      onChange={(e) => updateEmployee(idx, "designation", e.target.value)}
                      placeholder="e.g. Light Vehicle Driver"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      className={`${inputClass} text-right font-mono`}
                      value={emp.salary}
                      onChange={(e) => updateEmployee(idx, "salary", e.target.value)}
                      placeholder="12000"
                    />
                  </td>
                  <td className="py-2 px-2 text-center">
                    <button
                      type="button"
                      onClick={() => removeEmployee(idx)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Remove employee"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Internal Notes */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <label className={labelClass}>Internal Notes (not printed on PDF)</label>
        <textarea
          rows={2}
          className={inputClass}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional underwriter or renewal notes..."
        />
      </section>

      {/* Live Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div className="font-bold text-[#0B2545]">
                Draft Certificate Preview — {policyNo}
              </div>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-6 space-y-6 bg-slate-100 text-slate-900">
              {/* Mini Page 1 Preview */}
              <div className="bg-white p-6 shadow border border-slate-200 rounded-sm text-xs">
                <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200 mb-3">
                  <div>
                    <div className="font-bold text-[#0B2545]">{brand.paidUpCapitalEn}</div>
                    <div>{brand.registrationLine1En}</div>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={brand.logoUrl} alt="Logo" className="h-9 object-contain" />
                  <div className="text-right font-arabic" dir="rtl">
                    <div className="font-bold text-[#0B2545]">{brand.paidUpCapitalAr}</div>
                    <div>{brand.registrationLine1Ar}</div>
                  </div>
                </div>
                <div className="bg-slate-300 border border-black text-center font-bold py-1.5">
                  WORKMEN&apos;S COMPENSATION / EMPLOYER&apos;S LIABILITY INSURANCE CERTIFICATE
                </div>
                <table className="w-full border-collapse border border-black mt-2 text-[11px]">
                  <tbody>
                    <tr>
                      <td className="border border-black p-1.5 font-bold w-36">Policy No</td>
                      <td className="border border-black p-1.5 font-bold">{policyNo}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 font-bold">Insured Name</td>
                      <td className="border border-black p-1.5 font-bold">{insuredName || "—"}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 font-bold">Period</td>
                      <td className="border border-black p-1.5">
                        From: {formatDateTimeDMY(periodFrom)} &nbsp;·&nbsp; To:{" "}
                        {formatDateTimeDMY(periodTo)}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 font-bold">Employer&apos;s Liability</td>
                      <td className="border border-black p-1.5">{employersLiability}</td>
                    </tr>
                  </tbody>
                </table>
                <div className="mt-3 text-[11px] font-semibold text-slate-600">
                  + {clauses.length} Applicable Clauses &amp; Project Details ({principal || "—"})
                </div>
              </div>

              {/* Mini Page 2 Preview */}
              <div className="bg-white p-6 shadow border border-slate-200 rounded-sm text-xs">
                <div className="font-bold mb-2">For {brand.companyNameEn}</div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brand.stampUrl} alt="Stamp" className="h-16 object-contain mb-1" />
                <div className="font-bold">{brand.signatoryLabel}</div>
                <div>{formatDateDMY(issueDate)}</div>
                <div className="text-center font-bold mt-4 mb-2">
                  LIST ATTACHING TO AND FORMING PART OF POLICY NO : {policyNo}
                </div>
                <table className="w-full border-collapse border border-black text-[11px]">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-black p-1 w-10">Sl.No</th>
                      <th className="border border-black p-1 text-left">Employee Name</th>
                      <th className="border border-black p-1 text-left">Category</th>
                      <th className="border border-black p-1 text-left">Designation</th>
                      <th className="border border-black p-1 text-right">Salary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees
                      .filter((e) => e.employeeName.trim())
                      .map((e, i) => (
                        <tr key={i}>
                          <td className="border border-black p-1 text-center">{i + 1}</td>
                          <td className="border border-black p-1">{e.employeeName}</td>
                          <td className="border border-black p-1">{e.category}</td>
                          <td className="border border-black p-1">{e.designation}</td>
                          <td className="border border-black p-1 text-right">
                            {formatSalaryDisplay(e.salary)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
