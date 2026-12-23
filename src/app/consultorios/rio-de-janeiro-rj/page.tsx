import { CityLanding, cityMetadata } from "@/components/city-landing";
import { findCityPageBySlug } from "@/lib/city-pages";

const city = findCityPageBySlug("rio-de-janeiro-rj")!;

export const generateMetadata = () => cityMetadata(city);

export default function Page() {
  return <CityLanding city={city} />;
}
