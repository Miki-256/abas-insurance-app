"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, ShieldCheck } from "lucide-react";

export function QuickVerifyForm({ sampleCode }: { sampleCode?: string }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = code.trim();
    if (!cleaned) {
      setError("Please enter a Policy Number or Verification Code.");
      return;
    }
    setError("");
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  }

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-3 items-stretch"
      >
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. ABAS-6296-AKILIMA or ABAS/WC/2026/6296"
            className="w-full h-13 pl-12 pr-4 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#0D7C86] focus:border-[#0D7C86]"
          />
        </div>
        <button
          type="submit"
          className="h-13 px-7 rounded-xl bg-[#0D7C86] hover:bg-[#0B2545] text-white font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-colors shadow-sm shrink-0 cursor-pointer"
        >
          <ShieldCheck className="w-5 h-5" />
          Verify Certificate
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
      {error && <p className="text-sm text-rose-600 mt-2">{error}</p>}
      {sampleCode && (
        <div className="mt-3 text-sm text-slate-600 flex flex-wrap items-center gap-2">
          <span>Try a live sample certificate:</span>
          <button
            type="button"
            onClick={() => router.push(`/verify/${encodeURIComponent(sampleCode)}`)}
            className="font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-[#0D7C86]/10 text-[#0D7C86] hover:bg-[#0D7C86] hover:text-white transition-colors cursor-pointer"
          >
            {sampleCode}
          </button>
        </div>
      )}
    </div>
  );
}
