import { CityMapPage } from "@/components/city-map/CityMapPage"
import { cityMapMetadata } from "@/lib/city-map-pages"

export const metadata = cityMapMetadata("chennai")

export default function Page() {
  return <CityMapPage city="chennai" />
}
