// A deliberately small projection of data/sample_work_orders.csv, not live tenders.
export const spendingPilot = {
  source: "https://data.opencity.in/dataset/bbmp-work-orders-by-ward-2013-2022",
  area: "Hemmigepura (historical BBMP Ward 198)",
  orders: [
    { id: "198-14-000001", title: "Building construction in Judicial Layout", amount: 1128842, place: ["Judicial Layout"] },
    { id: "198-14-000002", title: "Pothole filling in Judicial Layout", amount: 493994, place: ["Judicial Layout"] },
    { id: "198-14-000005", title: "Bus shelter construction in Judicial Layout", amount: 675521, place: ["Judicial Layout"] },
    { id: "198-15-000036", title: "Streetlights in Talagattapura, Judicial Layout, Saraswathi Nagar and surrounding areas", amount: 1499300, place: ["Talagattapura", "Judicial Layout", "Saraswathi Nagar"] },
    { id: "198-14-000015", title: "Drain improvements and asphalting in Brundhavan Layout", amount: 2988807, place: ["Brundhavan Layout"] },
    { id: "198-14-000013", title: "Drain improvements and asphalting in Annapurneshwari and Meenakashi layouts, Kodipalya", amount: 2836301, place: ["Annapurneshwari Layout", "Meenakashi Layout", "Kodipalya"] },
    { id: "198-12-000157", title: "Drain works on Uttarahalli Main Road and in front of Carmel School", amount: 992601, place: ["Uttarahalli Main Road", "Carmel School"] },
    { id: "198-14-000055", title: "Street name boards in historical Ward 198", amount: 1992666, place: [] },
    { id: "198-15-000013", title: "Annual underground drainage maintenance in historical Ward 198", amount: 908650, place: [] },
  ],
} as const
