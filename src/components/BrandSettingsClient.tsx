"use client";

import { useState } from "react";
import { Save, Upload, CheckCircle2, Image as ImageIcon } from "lucide-react";
import type { BrandSettings } from "@/lib/types";

export function BrandSettingsClient({ initialBrand }: { initialBrand: BrandSettings }) {
  const [form, setForm] = useState<BrandSettings>(initialBrand);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"logo" | "stamp" | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function setField<K extends keyof BrandSettings>(key: K, value: BrandSettings[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/brand", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to save brand settings");
      }
      const updated = await res.json();
      setForm(updated);
      setSavedMsg("Brand settings saved! Website, verification pages, and PDFs updated immediately.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(kind: "logo" | "stamp", file: File | null) {
    if (!file) return;
    setUploading(kind);
    setError(null);
    setSavedMsg(null);
    try {
      const fd = new FormData();
      fd.append("kind", kind);
      fd.append("file", file);
      const res = await fetch("/api/brand/upload", { method: "POST", body: fd });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Upload failed");
      }
      const data = await res.json();
      setForm(data.brand);
      setSavedMsg(`${kind === "logo" ? "Logo" : "Stamp"} updated successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0D7C86]";
  const labelClass = "block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545] tracking-tight">
            Centralized Brand Settings
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Update company name, Arabic titles, licensing details, logo, or stamp once — every
            page and generated PDF updates immediately.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#0D7C86] hover:bg-[#0B2545] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Brand Settings"}
        </button>
      </div>

      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {savedMsg}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Logo & Stamp Assets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-[#0B2545] flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#0D7C86]" /> Official Bilingual Logo
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Used in navbar, footer, and Page 1 &amp; 2 PDF headers
              </p>
            </div>
          </div>
          <div className="h-32 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center p-4 mb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.logoUrl}
              alt="Company Logo"
              className="max-h-24 max-w-full object-contain"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            {uploading === "logo" ? "Uploading..." : "Replace Logo (PNG/JPG/SVG)"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="sr-only"
              onChange={(e) => handleUpload("logo", e.target.files?.[0] || null)}
            />
          </label>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-[#0B2545] flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#0D7C86]" /> Official Stamp &amp; Signature
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Embedded twice on Page 2 of every issued PDF certificate
              </p>
            </div>
          </div>
          <div className="h-32 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center p-4 mb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.stampUrl}
              alt="Company Stamp"
              className="max-h-24 max-w-full object-contain"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            {uploading === "stamp" ? "Uploading..." : "Replace Stamp (PNG/JPG/SVG)"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="sr-only"
              onChange={(e) => handleUpload("stamp", e.target.files?.[0] || null)}
            />
          </label>
        </div>
      </div>

      {/* Company Identity */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-bold text-[#0B2545] mb-5 pb-3 border-b border-slate-100">
          Company Identity (English &amp; Arabic)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Company Legal Name (EN)</label>
            <input
              className={inputClass}
              value={form.companyNameEn}
              onChange={(e) => setField("companyNameEn", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Company Name (AR)</label>
            <input
              className={`${inputClass} font-arabic`}
              dir="rtl"
              value={form.companyNameAr}
              onChange={(e) => setField("companyNameAr", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Short Name (EN)</label>
            <input
              className={inputClass}
              value={form.shortNameEn}
              onChange={(e) => setField("shortNameEn", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Authorized Signatory Label</label>
            <input
              className={inputClass}
              value={form.signatoryLabel}
              onChange={(e) => setField("signatoryLabel", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Paid Up Capital (EN)</label>
            <input
              className={inputClass}
              value={form.paidUpCapitalEn}
              onChange={(e) => setField("paidUpCapitalEn", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Paid Up Capital (AR)</label>
            <input
              className={`${inputClass} font-arabic`}
              dir="rtl"
              value={form.paidUpCapitalAr}
              onChange={(e) => setField("paidUpCapitalAr", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Registration Line 1 (EN)</label>
            <input
              className={inputClass}
              value={form.registrationLine1En}
              onChange={(e) => setField("registrationLine1En", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Registration Line 1 (AR)</label>
            <input
              className={`${inputClass} font-arabic`}
              dir="rtl"
              value={form.registrationLine1Ar}
              onChange={(e) => setField("registrationLine1Ar", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Registration Line 2 (EN)</label>
            <input
              className={inputClass}
              value={form.registrationLine2En}
              onChange={(e) => setField("registrationLine2En", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Registration Line 2 (AR)</label>
            <input
              className={`${inputClass} font-arabic`}
              dir="rtl"
              value={form.registrationLine2Ar}
              onChange={(e) => setField("registrationLine2Ar", e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Contact & Footer Details */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-bold text-[#0B2545] mb-5 pb-3 border-b border-slate-100">
          Head Office &amp; Contact Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Head Office Address (EN)</label>
            <input
              className={inputClass}
              value={form.addressEn}
              onChange={(e) => setField("addressEn", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Head Office Address (AR)</label>
            <input
              className={`${inputClass} font-arabic`}
              dir="rtl"
              value={form.addressAr}
              onChange={(e) => setField("addressAr", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input
              className={inputClass}
              value={form.phone}
              onChange={(e) => setField("phone", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Fax</label>
            <input
              className={inputClass}
              value={form.fax}
              onChange={(e) => setField("fax", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input
              className={inputClass}
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Website</label>
            <input
              className={inputClass}
              value={form.website}
              onChange={(e) => setField("website", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Footer Subline (EN)</label>
            <input
              className={inputClass}
              value={form.footerSublineEn}
              onChange={(e) => setField("footerSublineEn", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Footer Subline (AR)</label>
            <input
              className={`${inputClass} font-arabic`}
              dir="rtl"
              value={form.footerSublineAr}
              onChange={(e) => setField("footerSublineAr", e.target.value)}
            />
          </div>
        </div>
      </div>
    </form>
  );
}
