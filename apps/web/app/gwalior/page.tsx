import { CityMapPage } from "@/components/city-map/CityMapPage"
import { cityMapMetadata } from "@/lib/city-map-pages"

export const metadata = cityMapMetadata("gwalior")

export default function Page() {
  return <CityMapPage city="gwalior" />
}
