"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  ShieldCheck,
  Users,
  AlertTriangle,
  Search,
  FilePlus2,
  Eye,
  Download,
  ExternalLink,
  Pencil,
  Copy,
  Ban,
  RotateCcw,
  Trash2,
  Building2,
  X,
} from "lucide-react";
import { formatDateDMY, isExpiringSoon } from "@/lib/format";
import type { Certificate, CertificateStatus, DashboardStats } from "@/lib/types";

interface CompanySummary {
  insuredName: string;
  policyCount: number;
  activeCount: number;
  totalEmployees: number;
  latestIssueDate: string;
  policies: { id: string; policyNo: string; status: CertificateStatus; employees: number }[];
}

export function PortalDashboardClient({
  initialCertificates,
  initialStats,
  initialCompanies,
}: {
  initialCertificates: Certificate[];
  initialStats: DashboardStats;
  initialCompanies: CompanySummary[];
}) {
  const [certs, setCerts] = useState<Certificate[]>(initialCertificates);
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [companies, setCompanies] = useState<CompanySummary[]>(initialCompanies);
  const [tab, setTab] = useState<"certificates" | "companies">("certificates");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  async function refreshData() {
    const [certRes, statsRes] = await Promise.all([
      fetch("/api/certificates"),
      fetch("/api/stats"),
    ]);
    if (certRes.ok) {
      const data = await certRes.json();
      setCerts(data.certificates);
      setStats(data.stats);
    }
    if (statsRes.ok) {
      const data = await statsRes.json();
      setCompanies(data.companies);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certs.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (!q) return true;
      const empMatch = c.employees.some(
        (e) =>
          e.employeeName.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q)
      );
      return (
        c.policyNo.toLowerCase().includes(q) ||
        c.insuredName.toLowerCase().includes(q) ||
        c.verificationCode.toLowerCase().includes(q) ||
        c.principal.toLowerCase().includes(q) ||
        empMatch
      );
    });
  }, [certs, search, statusFilter]);

  async function handleDuplicate(cert: Certificate) {
    setBusyId(cert.id);
    try {
      const res = await fetch(`/api/certificates/${cert.id}/duplicate`, {
        method: "POST",
      });
      if (res.ok) {
        const copy = await res.json();
        await refreshData();
        showToast(`Duplicated as ${copy.policyNo}`);
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleStatus(cert: Certificate) {
    setBusyId(cert.id);
    const nextStatus: CertificateStatus =
      cert.status === "Revoked" ? "Active" : "Revoked";
    try {
      const res = await fetch(`/api/certificates/${cert.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        await refreshData();
        showToast(`${cert.policyNo} marked ${nextStatus}`);
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(cert: Certificate) {
    if (!confirm(`Delete certificate ${cert.policyNo} for ${cert.insuredName}?`)) {
      return;
    }
    setBusyId(cert.id);
    try {
      const res = await fetch(`/api/certificates/${cert.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await refreshData();
        showToast(`Deleted ${cert.policyNo}`);
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B2545] text-white text-sm font-medium px-5 py-3 rounded-xl shadow-lg border border-white/10">
          {toast}
        </div>
      )}

      {/* Heading Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545] tracking-tight">
            Operations &amp; Certificate Management
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Issue, manage, verify, and export bilingual Workmen&apos;s Compensation 2-page PDF
            certificates.
          </p>
        </div>
        <Link
          href="/portal/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D7C86] hover:bg-[#0B2545] text-white text-sm font-semibold shadow-sm transition-colors shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          Issue New Certificate
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Certificates
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#0B2545]/8 text-[#0B2545] flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-[#0B2545] mt-3">{stats.totalCertificates}</div>
          <div className="text-xs text-slate-500 mt-1">{stats.uniqueCompanies} insured companies</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Policies
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-emerald-700 mt-3">{stats.activePolicies}</div>
          <div className="text-xs text-slate-500 mt-1">
            {stats.expiredPolicies} expired · {stats.revokedPolicies} revoked
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Covered Labour
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#0D7C86]/12 text-[#0D7C86] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-[#0B2545] mt-3">{stats.coveredEmployees}</div>
          <div className="text-xs text-slate-500 mt-1">Named employees on schedule</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Expiring Soon
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-amber-600 mt-3">{stats.expiringSoon}</div>
          <div className="text-xs text-slate-500 mt-1">Within next 45 days</div>
        </div>
      </div>

      {/* Tabs + Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setTab("certificates")}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                tab === "certificates"
                  ? "bg-white text-[#0B2545] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Certificates ({certs.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("companies")}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                tab === "companies"
                  ? "bg-white text-[#0B2545] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Insured Companies ({companies.length})
            </button>
          </div>

          {tab === "certificates" && (
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search policy, company, or employee..."
                  className="w-full sm:w-80 pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C86]"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7C86]"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Expired">Expired</option>
                <option value="Revoked">Revoked</option>
              </select>
            </div>
          )}
        </div>

        {tab === "certificates" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5">Policy No</th>
                  <th className="py-3 px-4">Insured Company</th>
                  <th className="py-3 px-4">Period</th>
                  <th className="py-3 px-4 text-center">Employees</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      No matching certificates found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((cert) => {
                    const expiring = cert.status === "Active" && isExpiringSoon(cert.periodTo, 45);
                    const badgeClass =
                      cert.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : cert.status === "Expired"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : "bg-rose-50 text-rose-700 border-rose-200";
                    return (
                      <tr key={cert.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <div className="font-mono font-bold text-[#0B2545]">{cert.policyNo}</div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {cert.verificationCode}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{cert.insuredName}</div>
                          <div className="text-xs text-slate-500 truncate max-w-xs">
                            {cert.principal || cert.projectSite || "—"}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600">
                          <div>{formatDateDMY(cert.periodFrom)}</div>
                          <div className="text-slate-400">to {formatDateDMY(cert.periodTo)}</div>
                          {expiring && (
                            <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                              Expiring soon
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0D7C86]/10 text-[#0D7C86]">
                            {cert.employees.length}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeClass}`}
                          >
                            {cert.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewCert(cert)}
                              title="Preview 2-Page PDF"
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#0B2545] transition-colors cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <a
                              href={`/api/certificates/${cert.id}/pdf`}
                              title="Download 2-Page PDF"
                              className="p-2 rounded-lg text-[#0D7C86] hover:bg-[#0D7C86]/10 transition-colors"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                            <Link
                              href={`/verify/${encodeURIComponent(cert.verificationCode)}`}
                              title="Open Public Verification Page"
                              target="_blank"
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#0D7C86] transition-colors"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                            <Link
                              href={`/portal/certificates/${cert.id}/edit`}
                              title="Edit Certificate"
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#0B2545] transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              disabled={busyId === cert.id}
                              onClick={() => handleDuplicate(cert)}
                              title="Duplicate Certificate"
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#0B2545] transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={busyId === cert.id}
                              onClick={() => handleToggleStatus(cert)}
                              title={cert.status === "Revoked" ? "Reactivate" : "Revoke"}
                              className="p-2 rounded-lg text-slate-600 hover:bg-amber-50 hover:text-amber-700 transition-colors cursor-pointer disabled:opacity-40"
                            >
                              {cert.status === "Revoked" ? (
                                <RotateCcw className="w-4 h-4" />
                              ) : (
                                <Ban className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === cert.id}
                              onClick={() => handleDelete(cert)}
                              title="Delete Certificate"
                              className="p-2 rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {companies.map((comp) => (
              <div
                key={comp.insuredName}
                className="rounded-2xl border border-slate-200 p-5 bg-slate-50/60"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0B2545] text-white flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-[#0B2545] leading-snug">
                      {comp.insuredName}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Latest Issue: {formatDateDMY(comp.latestIssueDate)}
                    </div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
                    <div className="text-lg font-bold text-[#0B2545]">{comp.policyCount}</div>
                    <div className="text-[10px] font-semibold uppercase text-slate-500">Policies</div>
                  </div>
                  <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
                    <div className="text-lg font-bold text-emerald-600">{comp.activeCount}</div>
                    <div className="text-[10px] font-semibold uppercase text-slate-500">Active</div>
                  </div>
                  <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
                    <div className="text-lg font-bold text-[#0D7C86]">{comp.totalEmployees}</div>
                    <div className="text-[10px] font-semibold uppercase text-slate-500">Workers</div>
                  </div>
                </div>
                <div className="mt-4 space-y-1.5">
                  {comp.policies.map((p) => (
                    <Link
                      key={p.id}
                      href={`/portal/certificates/${p.id}/edit`}
                      className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-lg border border-slate-200 hover:border-[#0D7C86] transition-colors"
                    >
                      <span className="font-mono font-semibold text-[#0B2545]">{p.policyNo}</span>
                      <span className="text-slate-500">{p.employees} staff</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inline PDF Preview Modal */}
      {previewCert && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <div className="font-bold text-[#0B2545] text-sm">
                  {previewCert.policyNo} — {previewCert.insuredName}
                </div>
                <div className="text-xs text-slate-500">
                  Official 2-page PDF with QR verification &amp; company stamp
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/certificates/${previewCert.id}/pdf`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0D7C86] hover:bg-[#0B2545] text-white text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe
              src={`/api/certificates/${previewCert.id}/pdf?inline=1`}
              className="flex-1 w-full bg-slate-100"
              title="Certificate PDF Preview"
            />
          </div>
        </div>
      )}
    </div>
  );
}
