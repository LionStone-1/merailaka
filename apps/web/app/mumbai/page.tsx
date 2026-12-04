import { CityMapPage } from "@/components/city-map/CityMapPage"
import { cityMapMetadata } from "@/lib/city-map-pages"

export const metadata = cityMapMetadata("mumbai")

export default function Page() {
  return <CityMapPage city="mumbai" />
}
