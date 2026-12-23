import { ProfessionLanding, professionMetadata } from "@/components/profession-landing";
import { findProfessionPage } from "@/lib/profession-pages";

const page = findProfessionPage("psicologia")!;

export const generateMetadata = () => professionMetadata(page);

export default function Page() {
  return <ProfessionLanding page={page} />;
}
