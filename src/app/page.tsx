import Link from "next/link";
import {
  ShieldCheck,
  QrCode,
  HardHat,
  Clock,
  FileCheck2,
  Building2,
  HeartPulse,
  CarFront,
  Scale,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Globe,
  CheckCircle2,
  LayoutDashboard,
} from "lucide-react";
import { getBrandSettings, getDashboardStats, listCertificates } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { QuickVerifyForm } from "@/components/QuickVerifyForm";
import { FaqAccordion } from "@/components/FaqAccordion";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const brand = getBrandSettings();
  const stats = getDashboardStats();
  const latestCerts = listCertificates();
  const sampleCode = latestCerts[0]?.verificationCode || "ABAS-6296-AKILIMA";

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <Navbar brand={brand} />

      {/* Hero Section (damaninsurance.ae rounded container rhythm) */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
        <div className="relative rounded-3xl overflow-hidden shadow-xl min-h-[470px] sm:min-h-[520px] flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-uae.jpg"
            alt="Abas Insurance UAE Corporate Team"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07192F]/92 via-[#0B2545]/72 to-[#0D7C86]/30" />

          <div className="relative z-10 w-full px-7 sm:px-12 lg:px-14 py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold tracking-wide uppercase mb-5">
                <ShieldCheck className="w-4 h-4 text-[#5EEAD4]" />
                {brand.taglineEn}
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold text-white leading-[1.1] tracking-tight">
                Protecting People. Supporting UAE Businesses.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                Comprehensive corporate coverage, UAE Federal Labor Law compliant Workmen&apos;s
                Compensation certificates, and instant QR-code verification built for modern
                contractors and employers.
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <a
                  href="#verify"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0D7C86] hover:bg-[#139AA6] text-white font-semibold text-sm sm:text-[15px] transition-colors shadow-md"
                >
                  <QrCode className="w-4 h-4" />
                  Verify a Certificate
                </a>
                <Link
                  href="/portal"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#0B2545] hover:bg-slate-100 font-semibold text-sm sm:text-[15px] transition-colors shadow-md"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#0D7C86]" />
                  Open Management Portal
                </Link>
              </div>
            </div>

            {/* Floating Quick Action Card (echoing Daman hero right card) */}
            <div className="bg-white/95 backdrop-blur rounded-2xl p-5 shadow-xl max-w-xs w-full border border-white/60">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#0D7C86]/12 text-[#0D7C86] flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#0D7C86]">
                    Instant Certificates
                  </div>
                  <div className="font-bold text-[#0B2545] text-[15px] mt-0.5">
                    Workmen&apos;s Compensation
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Generate bilingual 2-page PDF certificates with live QR verification and stamp.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between pt-3.5 border-t border-slate-200">
                <div className="text-xs text-slate-500">
                  <strong className="text-[#0B2545]">{stats.activePolicies}</strong> active policies ·{" "}
                  <strong className="text-[#0B2545]">{stats.coveredEmployees}</strong> staff
                </div>
                <Link
                  href="/portal/new"
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#0B2545] hover:bg-[#0D7C86] text-white text-xs font-semibold transition-colors"
                >
                  Issue <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About / Trust Stats Strip */}
      <section className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="text-xs font-bold uppercase tracking-widest text-[#0D7C86] mb-3">
              About {brand.shortNameEn}
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0B2545] tracking-tight leading-tight">
              A Commitment Built on Trust, Compliance and Speed.
            </h2>
            <p className="mt-5 text-[15.5px] text-slate-600 leading-relaxed">
              {brand.companyNameEn} supports contracting, logistics, engineering, and commercial
              organizations across the United Arab Emirates with dependable insurance solutions
              and rapid digital documentation.
            </p>
            <p className="mt-3.5 text-[15.5px] text-slate-600 leading-relaxed">
              From protecting individual workers on onshore project sites to issuing verifiable
              2-page Workmen&apos;s Compensation certificates on demand, our operations platform
              keeps clients, principals, and compliance officers aligned in real time.
            </p>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-[#F4F7FA] p-4 border border-slate-200/70">
                <Scale className="w-5 h-5 text-[#0D7C86] mb-2" />
                <div className="text-xs font-bold text-[#0B2545]">UAE Labor Law</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Law No. 8 Compliant</div>
              </div>
              <div className="rounded-2xl bg-[#F4F7FA] p-4 border border-slate-200/70">
                <QrCode className="w-5 h-5 text-[#0D7C86] mb-2" />
                <div className="text-xs font-bold text-[#0B2545]">Instant QR</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Live Verification</div>
              </div>
              <div className="rounded-2xl bg-[#F4F7FA] p-4 border border-slate-200/70">
                <HardHat className="w-5 h-5 text-[#0D7C86] mb-2" />
                <div className="text-xs font-bold text-[#0B2545]">Labour Cover</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Onshore &amp; Fleet</div>
              </div>
              <div className="rounded-2xl bg-[#F4F7FA] p-4 border border-slate-200/70">
                <Clock className="w-5 h-5 text-[#0D7C86] mb-2" />
                <div className="text-xs font-bold text-[#0B2545]">24/7 Claims</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Dedicated Desk</div>
              </div>
            </div>
          </div>

          {/* Asymmetric image collage */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-center">
            <div className="col-span-7 space-y-4">
              <div className="rounded-2xl overflow-hidden shadow-md aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/about-team.jpg"
                  alt="Abas Insurance Leadership"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl bg-[#0B2545] text-white p-5 shadow-md flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs uppercase tracking-wider text-[#5EEAD4] font-semibold">
                    Live Registry
                  </div>
                  <div className="text-2xl font-bold mt-0.5">{stats.coveredEmployees}</div>
                  <div className="text-xs text-slate-300">Active Covered Workers</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-300 font-arabic" dir="rtl">
                    {brand.companyNameAr}
                  </div>
                  <div className="text-xs font-semibold text-white mt-1">
                    {stats.uniqueCompanies} Insured Companies
                  </div>
                </div>
              </div>
            </div>
            <div className="col-span-5">
              <div className="rounded-2xl overflow-hidden shadow-md aspect-[3/4]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/coverage-labour.jpg"
                  alt="UAE Workforce Safety"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Two-Column Insurance Plans (mirroring Daman layout) */}
      <section id="workmens-comp" className="bg-[#F4F7FA] py-16 sm:py-20 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0B2545] tracking-tight">
              Our Insurance Plans
            </h2>
            <p className="mt-3 text-slate-600 text-[15.5px]">
              From safeguarding your workforce on active project sites to protecting commercial
              assets and fleet operations across the UAE.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Primary Card: Workmen's Compensation */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 flex flex-col">
              <div className="flex items-center justify-center gap-2.5 text-[#0B2545] font-bold text-lg mb-5">
                <HardHat className="w-5 h-5 text-[#0D7C86]" />
                Workmen&apos;s Compensation &amp; Employer&apos;s Liability
              </div>
              <div className="rounded-2xl overflow-hidden aspect-[16/10] mb-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/coverage-labour.jpg"
                  alt="Workmen's Compensation UAE"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-center font-semibold text-[#0B2545] mb-4">
                Built for UAE labour &amp; contracting teams
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600 mb-7 flex-1">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D7C86] shrink-0 mt-0.5" />
                  <span>Full compliance with UAE Federal Labor Law No. 8 of 1980 &amp; amendments</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D7C86] shrink-0 mt-0.5" />
                  <span>Flexible Employer&apos;s Liability limits (AED 1M to AED 10M+ per occurrence)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D7C86] shrink-0 mt-0.5" />
                  <span>All 5 standard contractual clauses pre-loaded and editable per principal</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D7C86] shrink-0 mt-0.5" />
                  <span>Instant bilingual 2-page PDF certificate with top-right QR verification</span>
                </li>
              </ul>
              <Link
                href="/portal/new"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#0B2545] hover:bg-[#0D7C86] text-white font-semibold text-sm transition-colors"
              >
                Issue a Workmen&apos;s Comp Certificate
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Secondary Card: Commercial Line Insurance */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 flex flex-col">
              <div className="flex items-center justify-center gap-2.5 text-[#0B2545] font-bold text-lg mb-5">
                <Building2 className="w-5 h-5 text-[#0D7C86]" />
                Commercial &amp; Corporate Line Insurance
              </div>
              <div className="rounded-2xl overflow-hidden aspect-[16/10] mb-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/coverage-corporate.jpg"
                  alt="Commercial Insurance UAE"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-center font-semibold text-[#0B2545] mb-4">
                Because your business deserves reliable protection
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600 mb-7 flex-1">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D7C86] shrink-0 mt-0.5" />
                  <span>Group Health Insurance tailored for corporate teams and field staff</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D7C86] shrink-0 mt-0.5" />
                  <span>Commercial Property &amp; Public Liability protection for onshore sites</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D7C86] shrink-0 mt-0.5" />
                  <span>Contractors All Risk (CAR) for MEP, civil, and industrial projects</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D7C86] shrink-0 mt-0.5" />
                  <span>Commercial Fleet &amp; Last-Mile Delivery motorcycle/van coverage</span>
                </li>
              </ul>
              <a
                href="#solutions"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#0D7C86] hover:bg-[#0B2545] text-white font-semibold text-sm transition-colors"
              >
                Explore All Coverage Solutions
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Icon Strip */}
      <section className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2545] text-center mb-12">
          {brand.shortNameEn} Benefits
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-center">
          {[
            { icon: Scale, title: "UAE Labor Law Compliant", desc: "Covers statutory employer obligations & extensions" },
            { icon: QrCode, title: "Instant QR Verification", desc: "Principals verify policy status in seconds online" },
            { icon: FileCheck2, title: "Digital Certificate Portal", desc: "Issue, edit, duplicate & export 2-page PDFs" },
            { icon: Clock, title: "24/7 Claims Support", desc: "Dedicated UAE corporate & labour claims team" },
            { icon: Building2, title: "Central Brand Control", desc: "Manage bilingual legal details, logo & stamp in one place" },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="flex flex-col items-center px-3">
                <div className="w-14 h-14 rounded-2xl bg-[#0D7C86]/10 text-[#0D7C86] flex items-center justify-center mb-4">
                  <Icon className="w-7 h-7" />
                </div>
                <div className="text-sm font-bold text-[#0B2545]">{b.title}</div>
                <div className="text-xs text-slate-500 mt-1.5 leading-relaxed">{b.desc}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Inline Quick Certificate Verification Section */}
      <section id="verify" className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#0B2545] via-[#0B2545] to-[#0D7C86] p-8 sm:p-12 shadow-xl text-white">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 text-[#5EEAD4] text-xs font-semibold uppercase tracking-wider mb-3">
                <QrCode className="w-3.5 h-3.5" />
                Real-Time Certificate Registry
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                Verify an {brand.shortNameEn} Certificate
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                Enter the Policy Number or Verification Code printed on the certificate — or scan
                the QR code in the top-right corner of Page 1.
              </p>
            </div>
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 text-slate-900 shadow-lg">
              <QuickVerifyForm sampleCode={sampleCode} />
            </div>
          </div>
        </div>
      </section>

      {/* Popular Coverage Solutions Grid */}
      <section id="solutions" className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0B2545] tracking-tight">
            Our Most Popular Coverage Solutions
          </h2>
          <p className="mt-3 text-slate-600 text-[15px]">
            Tailored corporate protection programs built for UAE employers, contractors, and fleet
            operators.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              featured: true,
              icon: HardHat,
              title: "Workmen's Compensation & Employer's Liability",
              desc: "Statutory injury & employer liability cover for skilled, unskilled, driver, and technical workforces with instant QR-verified certificates.",
              tag: "Featured · Digital PDF",
            },
            {
              icon: HeartPulse,
              title: "Group Health Insurance",
              desc: "Compliant employee medical plans covering inpatient, outpatient, and emergency care across leading UAE hospital networks.",
              tag: "Corporate",
            },
            {
              icon: Building2,
              title: "Commercial Property",
              desc: "Protect offices, warehouses, equipment, and stock against fire, natural perils, and operational interruptions.",
              tag: "Assets",
            },
            {
              icon: ShieldCheck,
              title: "Public & Third-Party Liability",
              desc: "Safeguard your business against third-party bodily injury and property damage claims arising on project sites.",
              tag: "Liability",
            },
            {
              icon: FileCheck2,
              title: "Contractors All Risk (CAR)",
              desc: "Comprehensive project coverage for civil construction, MEP contracting, fit-outs, and infrastructure commissions.",
              tag: "Projects",
            },
            {
              icon: CarFront,
              title: "Fleet & Delivery Insurance",
              desc: "Commercial vehicle, light van, heavy truck, and delivery motorcycle policies built for UAE logistics operators.",
              tag: "Mobility",
            },
          ].map((sol) => {
            const Icon = sol.icon;
            return (
              <div
                key={sol.title}
                className={`rounded-2xl p-6 border transition-all flex flex-col ${
                  sol.featured
                    ? "bg-[#0B2545] text-white border-[#0B2545] shadow-lg"
                    : "bg-white text-slate-900 border-slate-200 hover:border-[#0D7C86]/60 hover:shadow-md"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      sol.featured ? "bg-[#0D7C86] text-white" : "bg-[#0D7C86]/10 text-[#0D7C86]"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      sol.featured
                        ? "bg-white/15 text-[#5EEAD4]"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {sol.tag}
                  </span>
                </div>
                <h3
                  className={`font-bold text-lg leading-snug mb-2 ${
                    sol.featured ? "text-white" : "text-[#0B2545]"
                  }`}
                >
                  {sol.title}
                </h3>
                <p
                  className={`text-sm leading-relaxed flex-1 ${
                    sol.featured ? "text-slate-200" : "text-slate-600"
                  }`}
                >
                  {sol.desc}
                </p>
                {sol.featured && (
                  <Link
                    href="/portal"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#5EEAD4] hover:text-white transition-colors"
                  >
                    Open Certificate Portal <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="bg-[#F4F7FA] py-16 sm:py-20 border-t border-slate-200/70">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-10">
            <div className="text-xs font-bold uppercase tracking-widest text-[#0D7C86] mb-2">
              Frequently Asked Questions
            </div>
            <h2 className="text-3xl font-bold text-[#0B2545]">
              Workmen&apos;s Compensation &amp; Verification
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* Footer pulling live Brand Settings */}
      <footer id="contact" className="bg-[#07192F] text-slate-300 mt-auto">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            <div className="md:col-span-5">
              <div className="bg-white rounded-xl p-3 inline-block mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={brand.logoUrl}
                  alt={brand.shortNameEn}
                  className="h-9 w-auto object-contain"
                />
              </div>
              <div className="text-white font-semibold">{brand.companyNameEn}</div>
              <div className="text-sm text-[#5EEAD4] font-arabic mt-0.5" dir="rtl" style={{ textAlign: "left" }}>
                {brand.companyNameAr}
              </div>
              <p className="mt-3 text-xs text-slate-400 leading-relaxed max-w-sm">
                {brand.registrationLine1En} · {brand.registrationLine2En}
              </p>
              <p className="mt-1 text-xs text-slate-400">{brand.paidUpCapitalEn}</p>
            </div>

            <div className="md:col-span-3">
              <div className="text-sm font-bold text-white mb-4">Quick Links</div>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="/#solutions" className="hover:text-[#5EEAD4] transition-colors">
                    Insurance Solutions
                  </a>
                </li>
                <li>
                  <a href="/#workmens-comp" className="hover:text-[#5EEAD4] transition-colors">
                    Workmen&apos;s Compensation
                  </a>
                </li>
                <li>
                  <a href="/#verify" className="hover:text-[#5EEAD4] transition-colors">
                    Verify Certificate
                  </a>
                </li>
                <li>
                  <Link href="/portal" className="hover:text-[#5EEAD4] transition-colors">
                    Management Portal
                  </Link>
                </li>
                <li>
                  <Link href="/portal/settings" className="hover:text-[#5EEAD4] transition-colors">
                    Brand Settings
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <div className="text-sm font-bold text-white mb-4">Head Office — UAE</div>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#5EEAD4] shrink-0 mt-0.5" />
                  <span>{brand.addressEn}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#5EEAD4] shrink-0" />
                  <span>
                    {brand.phone} <span className="text-slate-500">· Fax: {brand.fax}</span>
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#5EEAD4] shrink-0" />
                  <span>{brand.email}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-[#5EEAD4] shrink-0" />
                  <span>{brand.website}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <div>© 2026 {brand.companyNameEn}. All rights reserved.</div>
            <div className="font-arabic text-slate-300" dir="rtl">
              {brand.footerSublineAr}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
