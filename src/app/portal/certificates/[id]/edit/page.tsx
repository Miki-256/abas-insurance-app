import { notFound } from "next/navigation";
import { getBrandSettings, getCertificateById } from "@/lib/db";
import { PortalShell } from "@/components/PortalShell";
import { CertificateForm } from "@/components/CertificateForm";

export const dynamic = "force-dynamic";

export default async function EditCertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const brand = getBrandSettings();
  const cert = getCertificateById(id);
  if (!cert) notFound();

  return (
    <PortalShell brand={brand}>
      <CertificateForm mode="edit" brand={brand} initialCert={cert} />
    </PortalShell>
  );
}
