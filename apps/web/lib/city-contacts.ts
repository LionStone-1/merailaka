import type { CivicHelpCity } from "./civic-cities.ts"
import { civicContacts } from "./civic-help.ts"

type LocalLanguage = "kn" | "hi" | "ta" | "mr"

export type CityContact = { label: string; localLabel: string; href: string; phone?: string }

type CityContacts = {
  language: LocalLanguage
  utilities: readonly CityContact[]
  health: readonly CityContact[]
  offices: readonly CityContact[]
  transport?: readonly CityContact[]
  women: CityContact
  electricityHint?: boolean
}

export const contactLabels = {
  en: {
    shortcut: "Contacts and local services", quickDial: "Emergency",
    support: "Emergency and support", utilities: "Municipal and utility contacts", offices: "Public offices",
    source: "Official source", call: "Call",
    electricityHint: "For electricity, match the provider on your bill.",
  },
  kn: {
    shortcut: "ಸಂಪರ್ಕಗಳು ಮತ್ತು ಸ್ಥಳೀಯ ಸೇವೆಗಳು", quickDial: "ತುರ್ತು ಸಹಾಯ",
    support: "ತುರ್ತು ನೆರವು ಮತ್ತು ಸಹಾಯವಾಣಿಗಳು", utilities: "ನಗರ ಪಾಲಿಕೆ ಮತ್ತು ಅಗತ್ಯ ಸೇವೆಗಳ ಸಂಪರ್ಕಗಳು", offices: "ಸರ್ಕಾರಿ ಕಚೇರಿಗಳು",
    source: "ಅಧಿಕೃತ ಮೂಲ", call: "ಕರೆ ಮಾಡಿ",
    electricityHint: "ವಿದ್ಯುತ್‌ಗಾಗಿ ನಿಮ್ಮ ಬಿಲ್‌ನಲ್ಲಿರುವ ಸೇವಾ ಪೂರೈಕೆದಾರರನ್ನು ನೋಡಿ.",
  },
  hi: {
    shortcut: "संपर्क और स्थानीय सेवाएँ", quickDial: "आपातकालीन सहायता",
    support: "आपातकालीन सहायता और हेल्पलाइन", utilities: "नगर निकाय और उपयोगिता सेवाओं के संपर्क", offices: "सरकारी कार्यालय",
    source: "आधिकारिक स्रोत", call: "कॉल करें",
    electricityHint: "बिजली के लिए अपने बिल पर लिखी कंपनी से संपर्क करें।",
  },
  ta: {
    shortcut: "தொடர்புகளும் உள்ளூர் சேவைகளும்", quickDial: "அவசர உதவி",
    support: "அவசர உதவியும் உதவி எண்களும்", utilities: "மாநகராட்சி மற்றும் அத்தியாவசிய சேவைத் தொடர்புகள்", offices: "அரசு அலுவலகங்கள்",
    source: "அதிகாரப்பூர்வ ஆதாரம்", call: "அழைக்கவும்",
    electricityHint: "மின்சாரத்துக்கு உங்கள் கட்டணச் சீட்டில் உள்ள நிறுவனத்தைத் தொடர்புகொள்ளுங்கள்.",
  },
  mr: {
    shortcut: "संपर्क आणि स्थानिक सेवा", quickDial: "आपत्कालीन मदत",
    support: "आपत्कालीन मदत आणि हेल्पलाइन", utilities: "महापालिका आणि अत्यावश्यक सेवांचे संपर्क", offices: "सरकारी कार्यालये",
    source: "अधिकृत स्रोत", call: "फोन करा",
    electricityHint: "वीज सेवेसाठी बिलावर दिलेल्या कंपनीशी संपर्क साधा.",
  },
}

export const nationalEmergency = {
  label: "India emergency response (police, fire and ambulance)",
  localLabels: {
    kn: "ಭಾರತದ ತುರ್ತು ನೆರವು (ಪೊಲೀಸ್, ಅಗ್ನಿಶಾಮಕ ಮತ್ತು ಆಂಬುಲೆನ್ಸ್)",
    hi: "भारत की आपातकालीन सेवा (पुलिस, अग्निशमन और एम्बुलेंस)",
    ta: "இந்திய அவசர உதவி (காவல், தீயணைப்பு மற்றும் ஆம்புலன்ஸ்)",
    mr: "भारताची आपत्कालीन सेवा (पोलीस, अग्निशमन आणि रुग्णवाहिका)",
  },
  phone: "112",
  href: "https://www.mha.gov.in/emergency-response-support-system-erss",
}

const nationalContacts = [
  nationalEmergency,
  {
    label: "Child helpline",
    localLabels: { kn: "ಮಕ್ಕಳ ಸಹಾಯವಾಣಿ", hi: "बाल सहायता हेल्पलाइन", ta: "குழந்தைகள் உதவி எண்", mr: "बाल मदत हेल्पलाइन" },
    phone: "1098",
    href: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2296048&lang=1&reg=48",
  },
  {
    label: "Elderline for senior citizens",
    localLabels: { kn: "ಹಿರಿಯ ನಾಗರಿಕರ ಸಹಾಯವಾಣಿ", hi: "वरिष्ठ नागरिकों की एल्डरलाइन", ta: "மூத்த குடிமக்கள் உதவி எண்", mr: "ज्येष्ठ नागरिकांसाठी एल्डरलाइन" },
    phone: "14567",
    href: "https://nisd.gov.in/elderline.html",
  },
  {
    label: "Financial cyber fraud helpline",
    localLabels: { kn: "ಆನ್‌ಲೈನ್ ಹಣಕಾಸು ವಂಚನೆ ಸಹಾಯವಾಣಿ", hi: "ऑनलाइन वित्तीय धोखाधड़ी हेल्पलाइन", ta: "இணைய நிதி மோசடி உதவி எண்", mr: "ऑनलाइन आर्थिक फसवणूक हेल्पलाइन" },
    phone: "1930",
    href: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2290377&lang=1&reg=3",
  },
]

export function nationalContactsFor(language: LocalLanguage): CityContact[] {
  return nationalContacts.map(({ localLabels, ...contact }) => ({ ...contact, localLabel: localLabels[language] }))
}

export function contactDialHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`
}

function contact(label: string, localLabel: string, href: string, phone?: string): CityContact {
  return { label, localLabel, href, phone }
}

export const cityContacts: Record<CivicHelpCity, CityContacts> = {
  bengaluru: {
    language: "kn",
    utilities: [
      contact("GBA municipal complaints", "ಜಿಬಿಎ ನಗರ ಪಾಲಿಕೆ ದೂರುಗಳು", civicContacts.municipal.source, civicContacts.municipal.phone),
      contact("BWSSB water and sewer", "ಬಿಡಬ್ಲ್ಯೂಎಸ್‌ಎಸ್‌ಬಿ ನೀರು ಮತ್ತು ಒಳಚರಂಡಿ", civicContacts.bwssb.source, civicContacts.bwssb.phone),
      contact("BESCOM electricity", "ಬೆಸ್ಕಾಂ ವಿದ್ಯುತ್ ಸೇವೆ", civicContacts.bescom.source, civicContacts.bescom.phone),
    ],
    health: [
      contact("Jayadeva Institute of Cardiology general enquiries", "ಜಯದೇವ ಹೃದ್ರೋಗ ಸಂಸ್ಥೆಯ ಸಾಮಾನ್ಯ ವಿಚಾರಣೆ", "https://bengaluruurban.nic.in/en/public-utility/jayadeva-institute-of-cardiology/", "080-26534600"),
    ],
    offices: [
      contact("Bengaluru Urban Deputy Commissioner’s office", "ಬೆಂಗಳೂರು ನಗರ ಜಿಲ್ಲೆಯ ಜಿಲ್ಲಾಧಿಕಾರಿ ಕಚೇರಿ", "https://bengaluruurban.nic.in/en/district-administration-contact-numbers/", "080-22211292"),
      contact("Bengaluru Urban district administration directory", "ಬೆಂಗಳೂರು ನಗರ ಜಿಲ್ಲಾಡಳಿತದ ಸಂಪರ್ಕ ಪಟ್ಟಿ", "https://bengaluruurban.nic.in/en/district-administration-contact-numbers/"),
    ],
    transport: [contact("Namma Metro", "ನಮ್ಮ ಮೆಟ್ರೋ", "https://english.bmrc.co.in/contact/", "1800-425-12345")],
    women: contact("Bengaluru women’s helpline", "ಬೆಂಗಳೂರು ಮಹಿಳಾ ಸಹಾಯವಾಣಿ", "https://bengaluruurban.nic.in/en/helpline/", "1091"),
  },
  delhi: {
    language: "hi",
    utilities: [
      contact("Municipal Corporation of Delhi (MCD) complaints", "दिल्ली नगर निगम (एमसीडी) की शिकायतें", "https://mcdonline.nic.in/portal/contactUs", "155305"),
      contact("New Delhi Municipal Council (NDMC) complaints", "नई दिल्ली नगरपालिका परिषद (एनडीएमसी) की शिकायतें", "https://www.ndmc.gov.in/complaints.aspx", "1533"),
      contact("Delhi Jal Board water and sewer", "दिल्ली जल बोर्ड की जल और सीवर सेवाएँ", "https://delhijalboard.delhi.gov.in/jalboard/contact-us", "1916"),
      contact("BSES Rajdhani electricity", "बीएसईएस राजधानी बिजली सेवा", "https://www.bsesdelhi.com/web/brpl/contact-customer-care", "19123"),
      contact("BSES Yamuna electricity", "बीएसईएस यमुना बिजली सेवा", "https://www.bsesdelhi.com/web/bypl/contact-customer-care", "19122"),
      contact("Tata Power-DDL electricity", "टाटा पावर-डीडीएल बिजली सेवा", "https://www.tatapower-ddl.com/Editor_UploadedDocuments/Content/Customer_Charter_2025.pdf#page=2", "19124"),
    ],
    health: [
      contact("Lok Nayak Hospital general enquiries", "लोक नायक अस्पताल की सामान्य पूछताछ", "https://lnjp.delhi.gov.in/lnjp/contact-us-13", "011-23236000"),
    ],
    offices: [contact("Municipal Corporation of Delhi (MCD) zone offices", "दिल्ली नगर निगम (एमसीडी) के क्षेत्रीय कार्यालय", "https://mcdonline.nic.in/portal/zones")],
    transport: [contact("Delhi Metro", "दिल्ली मेट्रो", "https://delhimetrorail.com/contact-us", "155370")],
    women: contact("Delhi women’s helpline", "दिल्ली महिला हेल्पलाइन", "https://wcd.delhi.gov.in/wcd/helplines-women-distress-delhi", "181"),
    electricityHint: true,
  },
  chennai: {
    language: "ta",
    utilities: [
      contact("Greater Chennai Corporation (GCC) civic complaints", "பெருநகர சென்னை மாநகராட்சிப் புகார்கள்", "https://chennaicorporation.gov.in/gcc/who-is-who", "1913"),
      contact("Chennai Metrowater water and sewer", "சென்னை குடிநீர் மற்றும் கழிவுநீர்ச் சேவைகள்", "https://www.tnurbantree.tn.gov.in/wp-content/uploads/2022/04/DIPR-TNLA-PN-MAWS-English-Date-07.04.2022.pdf#page=140", "044-45674567"),
      contact("TNPDCL Minnagam power outage line", "தமிழ்நாடு மின் பகிர்மானக் கழக மின்னகம் மின்தடை உதவி எண்", "https://www.tnpdcl.org/en/tnpdcl/reach-us/contact-information/", "9498794987"),
    ],
    health: [
      contact("Government General Hospital, Park Town", "அரசு பொது மருத்துவமனை, பார்க் டவுன்", "https://chennai.nic.in/public-utility/government-general-hospital/", "044-25305000"),
      contact("Government Stanley Hospital, Chennai", "அரசு ஸ்டான்லி மருத்துவமனை, சென்னை", "https://chennai.nic.in/public-utility/govt-stanley-hospital/", "044-25281347"),
    ],
    offices: [contact("Greater Chennai Corporation (GCC) zone and ward offices", "பெருநகர சென்னை மாநகராட்சியின் மண்டல மற்றும் வார்டு அலுவலகங்கள்", "https://chennaicorporation.gov.in/gcc/who-is-who")],
    women: contact("Chennai women’s helpline", "சென்னை மகளிர் உதவி எண்", "https://chennai.nic.in/helpline/", "181"),
  },
  mumbai: {
    language: "mr",
    utilities: [
      contact("BMC civic and water complaints", "बृहन्मुंबई महानगरपालिकेच्या नागरी सेवा व पाणी तक्रारी", "https://portal.mcgm.gov.in/irj/portal/anonymous?NavigationTarget=navurl%3A%2F%2F292767acb759a47eeb3b07911ad27c98&guest_user=english", "1916"),
      contact("Tata Power Mumbai electricity", "टाटा पॉवर मुंबई वीज सेवा", "https://www.tatapower.com/energy-solutions/distribution/mumbai", "19123"),
      contact("Adani Electricity Mumbai", "अदानी इलेक्ट्रिसिटी मुंबई", "https://connect.adani.com/annual_report/2025/aesl/social-customers.html", "19122"),
      contact("MSEDCL (Mahavitaran) electricity", "महावितरण वीज सेवा", "https://www.mahadiscom.in/centralized-customer-care/", "1912"),
      contact("BEST electricity area contacts for the island city", "मुंबई बेट शहरासाठी बेस्ट वीज विभागाचे क्षेत्रनिहाय संपर्क", "https://portal.mcgm.gov.in/irj/go/km/docs/documents/HomePage%20Data/BMC_English%20Civic%20Diary_2026.pdf#page=84"),
    ],
    health: [
      contact("KEM Hospital general enquiries", "केईएम रुग्णालयाची सर्वसाधारण चौकशी", "https://dm.mcgm.gov.in/assets/pdf/Final%20updated%20Final%20Connect%20Diary%202021.07.07.2021.pdf#page=32", "022-24107000"),
    ],
    offices: [contact("BMC administrative ward offices", "बृहन्मुंबई महानगरपालिकेची प्रशासकीय विभाग कार्यालये", "https://portal.mcgm.gov.in/irj/portal/anonymous/BMC-on-Map-Wards-Offices?guest_user=english")],
    transport: [contact("BEST bus enquiries", "बेस्ट बस चौकशी", "https://portal.mcgm.gov.in/irj/go/km/docs/documents/HomePage%20Data/FAQ/SANKALAN%20FAQ%20-ENGLISH%20COPY-%20MCGM%20MUMBAI.pdf#page=119", "1800-227-550")],
    women: contact("Mumbai women’s helpline", "मुंबई महिला हेल्पलाइन", "https://mumbaicity.gov.in/en/helpline/", "1091"),
    electricityHint: true,
  },
  gwalior: {
    language: "hi",
    utilities: [
      contact("Gwalior Municipal Corporation civic and water complaint portal", "ग्वालियर नगर निगम की नागरिक सेवाओं और पानी की शिकायतों का पोर्टल", "https://complaints.gwaliormunicipalcorporation.org/Home/Register_Complaint"),
      contact("Madhya Pradesh state grievance helpline", "मध्य प्रदेश राज्य शिकायत हेल्पलाइन", "https://cmhelpline.mp.gov.in/ContactUs.aspx", "181"),
      contact("MP Central electricity (MPCZ)", "मध्य प्रदेश मध्य क्षेत्र विद्युत वितरण (एमपीसीज़ेड)", "https://portal.mpcz.in/web/contact-us/", "1912"),
    ],
    health: [
      contact("Jaya Arogya Hospital general enquiries", "जयारोग्य अस्पताल की सामान्य पूछताछ", "https://gwalior.nic.in/en/public-utility/jaya-arogya-hospital/", "0751-2321441"),
    ],
    offices: [
      contact("Gwalior Municipal Commissioner’s office", "ग्वालियर नगर निगम आयुक्त का कार्यालय", "https://gwalior.nic.in/en/directory/gwalior-municipal-corporation/", "0751-2438300"),
      contact("Gwalior district Collector’s office", "ग्वालियर ज़िला कलेक्टर का कार्यालय", "https://gwalior.nic.in/en/about-district/whos-who/", "0751-2446200"),
    ],
    women: contact("Gwalior women’s helpline", "ग्वालियर महिला हेल्पलाइन", "https://gwalior.nic.in/en/helpline/", "1090"),
  },
  indore: {
    language: "hi",
    utilities: [
      contact("Indore 311 municipal complaint app", "नगर निगम की शिकायतों का इंदौर 311 ऐप", "https://www.smartcityindore.org/311-app/"),
      contact("Indore Municipal Corporation general enquiries and water service routing", "इंदौर नगर निगम की सामान्य पूछताछ और जल सेवा के लिए संपर्क", "https://www.imcindore.mp.gov.in/?page_id=1671", "0731-4071717"),
      contact("MP West electricity (MPWZ)", "मध्य प्रदेश पश्चिम क्षेत्र विद्युत वितरण (एमपीडब्ल्यूज़ेड)", "https://www.mpwz.co.in/assets/img/pdf/CCC_IR.pdf#page=1", "1912"),
    ],
    health: [
      contact("M.Y. Hospital general enquiries", "एम. वाई. अस्पताल की सामान्य पूछताछ", "https://indore.nic.in/en/helpline/", "0731-2438100"),
    ],
    offices: [
      contact("Indore district Collector’s office", "इंदौर ज़िला कलेक्टर का कार्यालय", "https://indore.nic.in/en/divisions/district-head/", "0731-2449111"),
      contact("Indore Municipal Corporation headquarters", "इंदौर नगर निगम मुख्यालय", "https://indore.nic.in/en/public-utility/indore-municipal-corporation-indore/"),
    ],
    women: contact("Indore women’s helpline", "इंदौर महिला हेल्पलाइन", "https://indore.nic.in/en/helpline/", "1091"),
  },
}
