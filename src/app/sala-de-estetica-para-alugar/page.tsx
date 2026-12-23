import { ProfessionLanding, professionMetadata } from "@/components/profession-landing";
import { findProfessionPage } from "@/lib/profession-pages";

const page = findProfessionPage("estetica")!;

export const generateMetadata = () => professionMetadata(page);

export default function Page() {
  return <ProfessionLanding page={page} />;
}
