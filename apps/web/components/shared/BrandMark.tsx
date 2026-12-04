import { ACCENT, PAPER } from "@/lib/design-tokens"

export function BrandMark({ size = 24 }: { size?: number }) {
  const pin = Math.round(size * 0.68)
  const dot = Math.round(size * 0.26)
  return (
    <span aria-hidden="true" style={{ width: size, height: size, display: "flex", flexShrink: 0, alignItems: "center", justifyContent: "center" }}>
      <span style={{
        display: "flex", alignItems: "center", justifyContent: "center", width: pin, height: pin,
        backgroundColor: ACCENT, borderRadius: "50% 50% 50% 12%", transform: "rotate(-45deg)",
      }}>
        <span style={{ width: dot, height: dot, borderRadius: "50%", backgroundColor: PAPER.DEFAULT }} />
      </span>
    </span>
  )
}
