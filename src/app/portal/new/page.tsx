import { getBrandSettings, suggestNextPolicyNo } from "@/lib/db";
import { PortalShell } from "@/components/PortalShell";
import { CertificateForm } from "@/components/CertificateForm";

export const dynamic = "force-dynamic";

export default function NewCertificatePage() {
  const brand = getBrandSettings();
  const suggestedPolicyNo = suggestNextPolicyNo();

  return (
    <PortalShell brand={brand}>
      <CertificateForm
        mode="create"
        brand={brand}
        suggestedPolicyNo={suggestedPolicyNo}
      />
    </PortalShell>
  );
}
