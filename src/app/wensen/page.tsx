import { WensenInbox } from "@/components/WensenInbox";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Wensen — Dominique Dejonghe",
  robots: { index: false, follow: false },
};

export default function WensenPage() {
  return <WensenInbox />;
}
