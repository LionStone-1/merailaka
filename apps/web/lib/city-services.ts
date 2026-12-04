import type { CivicHelpCity } from "./civic-cities"
import { civicCityOptions } from "./civic-help"
import { directorySources } from "./local-guide-data/directory"

type ServiceLink = {
  href: string
  label: string
  localLabel: string
  detail?: string
  localDetail?: string
}

type CityServices = {
  title: string
  healthcare: string
  daily: string
  healthLinks: readonly ServiceLink[]
  dailyLinks: readonly ServiceLink[]
}

export const cityServicesEnglish = {
  title: "Local services",
  healthcare: "Healthcare",
  daily: "Daily services",
}

const delhi = civicCityOptions("delhi")
const hindi = { title: "स्थानीय सेवाएँ", healthcare: "स्वास्थ्य सेवाएँ", daily: "रोज़मर्रा की सेवाएँ" }

export const cityServices: Record<CivicHelpCity, CityServices> = {
  bengaluru: {
    title: "ಸ್ಥಳೀಯ ಸೇವೆಗಳು", healthcare: "ಆರೋಗ್ಯ ಸೇವೆಗಳು", daily: "ದಿನನಿತ್ಯದ ಸೇವೆಗಳು",
    healthLinks: [{
      href: directorySources["jayadeva-hospital"].url,
      label: "Bengaluru Urban district hospital directory",
      localLabel: "ಬೆಂಗಳೂರು ನಗರ ಜಿಲ್ಲೆಯ ಆಸ್ಪತ್ರೆಗಳ ಪಟ್ಟಿ",
      detail: "Includes Jayadeva Institute of Cardiology in Jayanagar.",
      localDetail: "ಜಯನಗರದ ಜಯದೇವ ಹೃದ್ರೋಗ ಸಂಸ್ಥೆ ಈ ಪಟ್ಟಿಯಲ್ಲಿದೆ.",
    }],
    dailyLinks: [{
      href: "/bengaluru/local-guide",
      label: "Mera Elaka’s Jayanagar local guide",
      localLabel: "ಮೇರಾ ಇಲಾಕಾದ ಜಯನಗರ ಸ್ಥಳೀಯ ಮಾರ್ಗದರ್ಶಿ",
    }, {
      href: "/bengaluru/projects",
      label: "Mera Elaka’s Bengaluru civic project records",
      localLabel: "ಮೇರಾ ಇಲಾಕಾದ ಬೆಂಗಳೂರಿನ ನಾಗರಿಕ ಯೋಜನೆಗಳ ದಾಖಲೆಗಳು",
    }],
  },
  delhi: {
    ...hindi,
    healthLinks: [{
      href: "https://health.delhi.gov.in/health/delhi-government-hospitals",
      label: "Delhi Health Department’s government hospital directory",
      localLabel: "दिल्ली स्वास्थ्य विभाग की सरकारी अस्पतालों की सूची",
    }],
    dailyLinks: [{
      href: "https://www.delhimetrorail.com/network_map",
      label: "Delhi Metro network map",
      localLabel: "दिल्ली मेट्रो नेटवर्क का नक्शा",
    }, {
      href: "https://dtc.delhi.gov.in/",
      label: "Delhi Transport Corporation bus services",
      localLabel: "दिल्ली परिवहन निगम की बस सेवाएँ",
    }, {
      href: "https://mcdonline.nic.in/",
      label: "Municipal Corporation of Delhi service portal",
      localLabel: "दिल्ली नगर निगम की सेवाओं का पोर्टल",
    }, {
      href: "https://delhitourism.gov.in/",
      label: "Delhi Tourism’s guide to places to visit",
      localLabel: "दिल्ली पर्यटन की घूमने की जगहों की सूची",
    }, ...(delhi.wardViewerUrl ? [{
      href: delhi.wardViewerUrl,
      label: "Municipal Corporation of Delhi interactive ward map",
      localLabel: "दिल्ली नगर निगम का इंटरैक्टिव वार्ड नक्शा",
    }] : []), ...(delhi.wardMapUrl ? [{
      href: delhi.wardMapUrl,
      label: "Delhi State Election Commission’s MCD ward maps",
      localLabel: "दिल्ली राज्य निर्वाचन आयोग के नगर निगम वार्ड नक्शे",
    }] : [])],
  },
  chennai: {
    title: "உள்ளூர் சேவைகள்", healthcare: "சுகாதார சேவைகள்", daily: "அன்றாட சேவைகள்",
    healthLinks: [{
      href: "https://chennaicorporation.gov.in/gcc/medical-services/uphc-uchc/",
      label: "Greater Chennai Corporation health centre directory",
      localLabel: "பெருநகர சென்னை மாநகராட்சி சுகாதார மையங்களின் பட்டியல்",
      detail: "Citywide directory of urban primary and community health centres.",
      localDetail: "நகரம் முழுவதும் உள்ள நகர்ப்புற ஆரம்ப மற்றும் சமுதாய சுகாதார மையங்களின் பட்டியல்.",
    }, {
      href: "https://chennai.nic.in/public-utility/government-general-hospital/",
      label: "Government General Hospital, Park Town",
      localLabel: "அரசு பொது மருத்துவமனை, பார்க் டவுன்",
    }, {
      href: "https://chennai.nic.in/public-utility/govt-stanley-hospital/",
      label: "Government Stanley Hospital, Chennai",
      localLabel: "அரசு ஸ்டான்லி மருத்துவமனை, சென்னை",
    }],
    dailyLinks: [{
      href: "https://travelplanner.chennaimetrorail.org/",
      label: "Chennai Metro Rail journey planner",
      localLabel: "சென்னை மெட்ரோ ரயில் பயணத் திட்டமிடல்",
    }, {
      href: "https://chennaicorporation.gov.in/gcc/citizen-details/location-service/ser_ammaunavagam.jsp",
      label: "Greater Chennai Corporation’s Amma Unavagam locations",
      localLabel: "பெருநகர சென்னை மாநகராட்சியின் அம்மா உணவகங்கள் அமைந்துள்ள இடங்கள்",
    }],
  },
  mumbai: {
    title: "स्थानिक सेवा", healthcare: "आरोग्य सेवा", daily: "दैनंदिन सेवा",
    healthLinks: [{
      href: "https://bmchealth.in/en/health-facilites",
      label: "Brihanmumbai Municipal Corporation hospitals and clinics",
      localLabel: "बृहन्मुंबई महानगरपालिकेची रुग्णालये आणि दवाखाने",
    }, {
      href: "https://www.kem.edu/public/about-kem-hospital",
      label: "KEM Hospital, Mumbai",
      localLabel: "केईएम रुग्णालय, मुंबई",
    }, {
      href: "https://portal.mcgm.gov.in/irj/portal/anonymous/qlbylnairtopi?guest_user=english",
      label: "BMC’s BYL Nair Hospital",
      localLabel: "बृहन्मुंबई महानगरपालिकेचे बी. वाय. एल. नायर रुग्णालय",
    }],
    dailyLinks: [{
      href: "https://aquaptax.mcgm.gov.in/aqua/CitizenHome.html",
      label: "Brihanmumbai Municipal Corporation water billing",
      localLabel: "बृहन्मुंबई महानगरपालिकेचे पाणी बिल",
    }, {
      href: "https://play.google.com/store/apps/details?id=com.dimts.best.bestapplication",
      label: "BEST Prawas bus app for Android",
      localLabel: "अँड्रॉइडसाठी बेस्ट प्रवास बस ॲप",
    }],
  },
  gwalior: {
    ...hindi,
    healthLinks: [{
      href: "https://gwalior.nic.in/en/public-utility-category/hospitals/",
      label: "Gwalior district hospital directory",
      localLabel: "ग्वालियर ज़िले के अस्पतालों की सूची",
      detail: "Includes Jaya Arogya Hospital, Kampoo.",
      localDetail: "इस सूची में जयारोग्य अस्पताल, कम्पू शामिल है।",
    }, {
      href: "https://gwalior.nic.in/en/public-utility/district-hospital/",
      label: "District Hospital Morar, Gwalior",
      localLabel: "ज़िला अस्पताल मुरार, ग्वालियर",
    }],
    dailyLinks: [{
      href: "https://gwalior.nic.in/en/notice_category/announcements/",
      label: "Gwalior district announcements",
      localLabel: "ग्वालियर ज़िले की घोषणाएँ",
    }, {
      href: "https://gwalior.nic.in/en/gwalior-gis/",
      label: "Gwalior district infrastructure map overview",
      localLabel: "ग्वालियर ज़िले के बुनियादी ढाँचे के नक्शे की जानकारी",
    }],
  },
  indore: {
    ...hindi,
    healthLinks: [{
      href: "https://indore.nic.in/en/public-utility-category/government-hospitals/",
      label: "Indore district government hospital directory",
      localLabel: "इंदौर ज़िले के सरकारी अस्पतालों की सूची",
      detail: "Includes M.Y. Hospital and Government P. C. Sethi Hospital.",
      localDetail: "इस सूची में एम. वाई. अस्पताल और शासकीय पी. सी. सेठी अस्पताल शामिल हैं।",
    }],
    dailyLinks: [{
      href: "https://aictslportal.infinium.management/BusTiming/ViewBusTiming/1000",
      label: "AICTSL Indore bus routes and timings",
      localLabel: "एआईसीटीएसएल इंदौर बस मार्ग और समय",
    }, {
      href: "https://indore.nic.in/en/service/residence-certificate/",
      label: "Indore district residence certificate guide",
      localLabel: "इंदौर ज़िले में निवास प्रमाण पत्र बनवाने की जानकारी",
    }],
  },
}
