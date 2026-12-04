import { ImageResponse } from "next/og"
import { BrandMark } from "@/components/shared/BrandMark"
import { PAPER } from "@/lib/design-tokens"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ ...size, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: PAPER.DEFAULT }}>
      <BrandMark size={145} />
    </div>,
    size,
  )
}
