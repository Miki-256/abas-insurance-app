import {
  getBrandSettings,
  getCompaniesSummary,
  getDashboardStats,
  listCertificates,
} from "@/lib/db";
import { PortalShell } from "@/components/PortalShell";
import { PortalDashboardClient } from "@/components/PortalDashboardClient";

export const dynamic = "force-dynamic";

export default function PortalPage() {
  const brand = getBrandSettings();
  const certificates = listCertificates();
  const stats = getDashboardStats();
  const companies = getCompaniesSummary();

  return (
    <PortalShell brand={brand}>
      <PortalDashboardClient
        initialCertificates={certificates}
        initialStats={stats}
        initialCompanies={companies}
      />
    </PortalShell>
  );
}
