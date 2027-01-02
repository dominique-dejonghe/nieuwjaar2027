import { CampaignApp } from "@/components/CampaignApp";
import { cleanName, isGroep } from "@/lib/campaign";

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
  const reset = first(params.reset) === "1";

  return <CampaignApp initialName={naam} initialGroep={groep} resetSpin={reset} />;
}

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}
