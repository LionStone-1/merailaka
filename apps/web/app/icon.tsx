import { ImageResponse } from "next/og"
import { BrandMark } from "@/components/shared/BrandMark"
import { PAPER } from "@/lib/design-tokens"

export const size = { width: 32, height: 32 }
export const contentType = "image/png"

export default function Icon() {
  return new ImageResponse(
    <div style={{ ...size, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: PAPER.DEFAULT }}>
      <BrandMark size={30} />
    </div>,
    size,
  )
}
