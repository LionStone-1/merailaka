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
  imageryUnavailable: string
  zoomIn: string
  zoomOut: string
  note: string
  allAreas: string
  record: string
  complaintGuide: string
}

type Seat = { code: string; name: string; localName: string }
type CityMap = {
  center: readonly [number, number]
  zoom: number
  stateCode: number
  seats: readonly Seat[]
  labels: MapLabels
}

export const cityMapLabels: MapLabels = {
  city: "", map: "Lok Sabha constituency", help: "Start a complaint", area: "Official area lookup", reset: "Reset map",
  loading: "Loading constituency boundaries…", unavailable: "Constituency boundaries are unavailable. Reload to try again.",
  imageryUnavailable: "Map imagery is unavailable.", zoomIn: "Zoom in", zoomOut: "Zoom out",
  note: "Select a Lok Sabha constituency on the map or from the list. For municipal services, check coverage with the responsible authority.",
  allAreas: "Choose a constituency", record: "View national constituency record",
  complaintGuide: "Choose an issue and find the official channel. Keep your reference for follow-up.",
}

const hindiMapLabels = {
  map: "लोकसभा निर्वाचन क्षेत्र", help: "शिकायत शुरू करें", area: "आधिकारिक क्षेत्र खोज",
  reset: "नक्शा रीसेट करें", loading: "निर्वाचन क्षेत्र की सीमाएँ लोड हो रही हैं…", unavailable: "निर्वाचन क्षेत्र की सीमाएँ उपलब्ध नहीं हैं। पेज दोबारा लोड करें।",
  imageryUnavailable: "नक्शे की तस्वीरें उपलब्ध नहीं हैं।",
  zoomIn: "बड़ा करें", zoomOut: "छोटा करें",
  note: "नक्शे या सूची से लोकसभा निर्वाचन क्षेत्र चुनें। नगर सेवाओं के लिए संबंधित प्राधिकरण से सेवा क्षेत्र की पुष्टि करें।",
  allAreas: "निर्वाचन क्षेत्र चुनें", record: "राष्ट्रीय निर्वाचन क्षेत्र का रिकॉर्ड देखें",
  complaintGuide: "समस्या चुनें और शिकायत का आधिकारिक माध्यम ढूँढें। बाद में स्थिति पूछने के लिए शिकायत नंबर रखें।",
}

export const cityMaps = {
  chennai: {
    center: [13.09, 80.27], zoom: 12, stateCode: 33,
    seats: [
      { code: "33-2", name: "Chennai North", localName: "வட சென்னை" },
      { code: "33-3", name: "Chennai South", localName: "தென் சென்னை" },
      { code: "33-4", name: "Chennai Central", localName: "மத்திய சென்னை" },
    ],
    labels: {
      city: "சென்னை", map: "மக்களவைத் தொகுதி", help: "புகார் அளிக்கத் தொடங்குங்கள்", area: "அதிகாரப்பூர்வ பகுதி தேடல்",
      reset: "வரைபடத்தை மீட்டமை", loading: "தொகுதி எல்லைகள் ஏற்றப்படுகின்றன…", unavailable: "தொகுதி எல்லைகள் கிடைக்கவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.",
      imageryUnavailable: "வரைபடப் படங்கள் கிடைக்கவில்லை.",
      zoomIn: "பெரிதாக்கு", zoomOut: "சிறிதாக்கு",
      note: "வரைபடத்திலோ பட்டியலிலோ மக்களவைத் தொகுதியைத் தேர்ந்தெடுக்கவும். மாநகராட்சி சேவைப் பகுதியை உரிய அமைப்பிடம் உறுதிசெய்யுங்கள்.",
      allAreas: "தொகுதியைத் தேர்ந்தெடுங்கள்", record: "தேசியத் தொகுதிப் பதிவைப் பாருங்கள்",
      complaintGuide: "பிரச்சினையைத் தேர்ந்தெடுத்து அதிகாரப்பூர்வ புகார் வழியைக் கண்டறியுங்கள். புகார் எண்ணைப் பாதுகாத்து வையுங்கள்.",
    },
  },
  mumbai: {
    center: [19.03642, 72.85947], zoom: 11, stateCode: 27,
    seats: [
      { code: "27-26", name: "Mumbai North", localName: "मुंबई उत्तर" },
      { code: "27-27", name: "Mumbai North West", localName: "मुंबई उत्तर पश्चिम" },
      { code: "27-28", name: "Mumbai North East", localName: "मुंबई उत्तर पूर्व" },
      { code: "27-29", name: "Mumbai North Central", localName: "मुंबई उत्तर मध्य" },
      { code: "27-30", name: "Mumbai South Central", localName: "मुंबई दक्षिण मध्य" },
      { code: "27-31", name: "Mumbai South", localName: "मुंबई दक्षिण" },
    ],
    labels: {
      city: "मुंबई", map: "लोकसभा मतदारसंघ", help: "तक्रार करायला सुरुवात करा", area: "अधिकृत प्रभाग शोध",
      reset: "नकाशा पूर्ववत करा", loading: "मतदारसंघांच्या सीमा लोड होत आहेत…", unavailable: "मतदारसंघांच्या सीमा उपलब्ध नाहीत. पृष्ठ पुन्हा लोड करा.",
      imageryUnavailable: "नकाशाची चित्रे उपलब्ध नाहीत.",
      zoomIn: "मोठे करा", zoomOut: "लहान करा",
      note: "नकाशातून किंवा यादीतून लोकसभा मतदारसंघ निवडा. महापालिका सेवेच्या क्षेत्राची खात्री संबंधित प्राधिकरणाकडून करा.",
      allAreas: "मतदारसंघ निवडा", record: "राष्ट्रीय मतदारसंघाची नोंद पाहा",
      complaintGuide: "समस्या निवडा आणि तक्रारीचे अधिकृत माध्यम शोधा. पाठपुराव्यासाठी तक्रार क्रमांक जतन करा.",
    },
  },
  gwalior: {
    center: [26.2183, 78.1828], zoom: 12, stateCode: 23,
    seats: [{ code: "23-3", name: "Gwalior", localName: "ग्वालियर" }],
    labels: {
      ...hindiMapLabels,
      city: "ग्वालियर",
    },
  },
  indore: {
    center: [22.7196, 75.8577], zoom: 12, stateCode: 23,
    seats: [{ code: "23-26", name: "Indore", localName: "इंदौर" }],
    labels: {
      ...hindiMapLabels,
      city: "इंदौर",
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
    description: `Explore Lok Sabha constituencies in ${civicCityNames[city]} and find official complaint channels and local services.`,
  }
}
