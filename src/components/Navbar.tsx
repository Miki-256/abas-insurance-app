import Link from "next/link";
import { ShieldCheck, LayoutDashboard } from "lucide-react";
import type { BrandSettings } from "@/lib/types";

export function Navbar({ brand }: { brand: BrandSettings }) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={brand.logoUrl}
            alt={brand.shortNameEn}
            className="h-10 sm:h-11 w-auto object-contain"
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-slate-700">
          <Link href="/" className="hover:text-[#0D7C86] transition-colors">
            Home
          </Link>
          <a href="/#solutions" className="hover:text-[#0D7C86] transition-colors">
            Insurance Solutions
          </a>
          <a href="/#workmens-comp" className="hover:text-[#0D7C86] transition-colors">
            Workmen&apos;s Comp
          </a>
          <a href="/#verify" className="hover:text-[#0D7C86] transition-colors">
            Verify Certificate
          </a>
          <a href="/#faq" className="hover:text-[#0D7C86] transition-colors">
            FAQ
          </a>
          <a href="/#contact" className="hover:text-[#0D7C86] transition-colors">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/#verify"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold text-[#0B2545] hover:bg-slate-100 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-[#0D7C86]" />
            Verify
          </a>
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[#0B2545] text-white hover:bg-[#0D7C86] transition-colors shadow-sm"
          >
            <LayoutDashboard className="w-4 h-4" />
            Management Portal
          </Link>
        </div>
      </div>
    </header>
  );
}
