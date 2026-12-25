"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FilePlus2,
  Settings,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import type { BrandSettings } from "@/lib/types";

export function PortalShell({
  brand,
  children,
}: {
  brand: BrandSettings;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navItems = [
    { href: "/portal", label: "Certificates", icon: LayoutDashboard, exact: true },
    { href: "/portal/new", label: "Issue Certificate", icon: FilePlus2, exact: false },
    { href: "/portal/settings", label: "Brand Settings", icon: Settings, exact: false },
  ];

  return (
    <div className="min-h-screen bg-[#F4F7FA] flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/portal" className="flex items-center gap-3 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brand.logoUrl}
                alt={brand.shortNameEn}
                className="h-9 w-auto object-contain"
              />
              <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#0B2545]/8 text-[#0B2545] border border-[#0B2545]/10">
                Ops Portal
              </span>
            </Link>

            <nav className="hidden sm:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#0B2545] text-white"
                        : "text-slate-600 hover:text-[#0B2545] hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-[#0D7C86] hover:bg-slate-100 transition-colors"
            >
              Public Site
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/verify/ABAS-6296-AKILIMA"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-[#0D7C86] bg-[#0D7C86]/10 hover:bg-[#0D7C86]/20 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              Live Verify
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
        {children}
      </main>
    </div>
  );
}
