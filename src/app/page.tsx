import { CampaignApp } from "@/components/CampaignApp";
import { cleanEmail, cleanName, isEmail, isGroep } from "@/lib/campaign";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const naam = cleanName(first(params.naam) || first(params.id));
  const groepRaw = first(params.groep).toLowerCase();
  const groep = isGroep(groepRaw) ? groepRaw : "";
  const emailRaw = cleanEmail(first(params.email));
  const email = isEmail(emailRaw) ? emailRaw : "";

  return <CampaignApp initialName={naam} initialGroep={groep} initialEmail={email} />;
}

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}
