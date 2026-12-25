"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How do clients and project principals verify an Abas Insurance certificate?",
    a: "Every Workmen's Compensation / Employer's Liability certificate issued through our platform carries a unique QR code in the top-right corner of Page 1 and a live verification URL at the bottom of Page 2. Scanning the QR code opens the real-time verification page showing policy validity, insured company, coverage period, project details, and covered employee schedules.",
  },
  {
    q: "Are Abas Insurance Workmen's Compensation certificates compliant with UAE Federal Labor Law?",
    a: "Yes. Certificates cover statutory employer obligations as per UAE Federal Labor Law No. 8 of 1980 and subsequent amendments thereto, with configurable Employer's Liability limits, UAE law & jurisdiction, and standard contractual clauses including Primary Insurance, Cross Liability, 30 Days Notice of Cancellation, Indemnity to Principal, and Waiver of Subrogation.",
  },
  {
    q: "Can we update our employee / labour list after issuing a policy certificate?",
    a: "Yes. Authorized operations staff can open any certificate in the Management Portal to add, edit, or bulk-import employees via CSV paste, update designations or salaries, and regenerate the official 2-page PDF certificate immediately with the updated schedule.",
  },
  {
    q: "What happens when a policy expires or is revoked?",
    a: "If a certificate is marked as Expired or Revoked in the Management Portal, the QR code verification page immediately reflects the updated status banner so principals and compliance teams can confirm real-time coverage standing before site mobilization.",
  },
  {
    q: "Can company registration details, logo, or stamp be updated later?",
    a: "Yes. All legal names (English and Arabic), paid-up capital, licensing numbers, head office address, contact details, official logo, and rubber stamp are stored centrally under Brand Settings. Updating them once automatically refreshes the public website, verification pages, and every newly generated PDF.",
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
            >
              <span className="font-semibold text-[#0B2545] text-[15.5px] leading-snug">
                {item.q}
              </span>
              <ChevronDown
                className={`w-5 h-5 text-[#0D7C86] shrink-0 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-[14.5px] leading-relaxed text-slate-600">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
