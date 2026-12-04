import { civicCityNames, type CivicHelpCity } from "./civic-cities.ts"

export const cityMapPaths = {
  bengaluru: "/",
  delhi: "/delhi",
  chennai: "/chennai",
  mumbai: "/mumbai",
  gwalior: "/gwalior",
  indore: "/indore",
} as const satisfies Record<CivicHelpCity, string>

type MapLabels = {
  city: string
  map: string
  help: string
  area: string
  reset: string
  loading: string
  unavailable: string
  zoomIn: string
  zoomOut: string
  note: string
}

type CityMap = { center: readonly [number, number]; zoom: number; labels: MapLabels }

export const cityMapLabels: MapLabels = {
  city: "", map: "Street map", help: "Start a complaint", area: "Official area lookup", reset: "Reset map",
  loading: "Loading map…", unavailable: "Map imagery is unavailable.", zoomIn: "Zoom in", zoomOut: "Zoom out",
  note: "Street map for orientation. Confirm service coverage with the official authority.",
}

export const cityMaps = {
  chennai: {
    center: [13.09, 80.27], zoom: 12,
    labels: {
      city: "சென்னை", map: "தெரு வரைபடம்", help: "புகார் அளிக்கத் தொடங்குங்கள்", area: "அதிகாரப்பூர்வ பகுதி தேடல்",
      reset: "வரைபடத்தை மீட்டமை", loading: "வரைபடம் ஏற்றப்படுகிறது…", unavailable: "வரைபடப் படங்கள் கிடைக்கவில்லை.",
      zoomIn: "பெரிதாக்கு", zoomOut: "சிறிதாக்கு",
      note: "இடத்தை அறிய இந்தத் தெரு வரைபடத்தைப் பயன்படுத்துங்கள். சேவைப் பகுதியை அதிகாரப்பூர்வ அமைப்பிடம் உறுதிசெய்யுங்கள்.",
    },
  },
  mumbai: {
    center: [19.03642, 72.85947], zoom: 11,
    labels: {
      city: "मुंबई", map: "रस्त्यांचा नकाशा", help: "तक्रार करायला सुरुवात करा", area: "अधिकृत प्रभाग शोध",
      reset: "नकाशा पूर्ववत करा", loading: "नकाशा लोड होत आहे…", unavailable: "नकाशाची चित्रे उपलब्ध नाहीत.",
      zoomIn: "मोठे करा", zoomOut: "लहान करा",
      note: "ठिकाण शोधण्यासाठी रस्त्यांचा नकाशा वापरा. सेवा क्षेत्राची खात्री संबंधित प्राधिकरणाकडून करा.",
    },
  },
  gwalior: {
    center: [26.2183, 78.1828], zoom: 12,
    labels: {
      city: "ग्वालियर", map: "सड़कों का नक्शा", help: "शिकायत शुरू करें", area: "आधिकारिक क्षेत्र खोज",
      reset: "नक्शा रीसेट करें", loading: "नक्शा लोड हो रहा है…", unavailable: "नक्शे की तस्वीरें उपलब्ध नहीं हैं।",
      zoomIn: "बड़ा करें", zoomOut: "छोटा करें",
      note: "जगह पहचानने के लिए नक्शा देखें। सेवा क्षेत्र की पुष्टि संबंधित प्राधिकरण से करें।",
    },
  },
  indore: {
    center: [22.7196, 75.8577], zoom: 12,
    labels: {
      city: "इंदौर", map: "सड़कों का नक्शा", help: "शिकायत शुरू करें", area: "आधिकारिक क्षेत्र खोज",
      reset: "नक्शा रीसेट करें", loading: "नक्शा लोड हो रहा है…", unavailable: "नक्शे की तस्वीरें उपलब्ध नहीं हैं।",
      zoomIn: "बड़ा करें", zoomOut: "छोटा करें",
      note: "जगह पहचानने के लिए नक्शा देखें। सेवा क्षेत्र की पुष्टि संबंधित प्राधिकरण से करें।",
    },
  },
} as const satisfies Partial<Record<CivicHelpCity, CityMap>>

export type StreetMapCity = keyof typeof cityMaps

export function isStreetMapCity(value: string): value is StreetMapCity {
  return Object.hasOwn(cityMaps, value)
}

export function cityMapMetadata(city: StreetMapCity) {
  return {
    title: `${civicCityNames[city]} map and Civic Help | Mera Elaka`,
    description: `Explore the ${civicCityNames[city]} street map and find official civic complaint channels.`,
  }
}
