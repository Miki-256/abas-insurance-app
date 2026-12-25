import { getBrandSettings } from "@/lib/db";
import { PortalShell } from "@/components/PortalShell";
import { BrandSettingsClient } from "@/components/BrandSettingsClient";

export const dynamic = "force-dynamic";

export default function BrandSettingsPage() {
  const brand = getBrandSettings();
  return (
    <PortalShell brand={brand}>
      <BrandSettingsClient initialBrand={brand} />
    </PortalShell>
  );
}
